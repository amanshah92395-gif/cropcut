import { Slider } from "@/components/ui/slider";
import type { PiPLayer } from "@/types";
import { GripIcon, Pause, Play, Volume2, X } from "lucide-react";
import { motion } from "motion/react";
import { useCallback, useEffect, useRef } from "react";
import type { EditorAction, EditorState } from "./editorReducer";

interface Props {
  state: EditorState;
  dispatch: React.Dispatch<EditorAction>;
}

function formatTime(secs: number) {
  const m = Math.floor(secs / 60)
    .toString()
    .padStart(2, "0");
  const s = Math.floor(secs % 60)
    .toString()
    .padStart(2, "0");
  return `${m}:${s}`;
}

const FILTER_CSS: Record<string, string> = {
  original: "none",
  vintage: "sepia(0.5) contrast(1.1) saturate(0.8)",
  "b&w": "grayscale(1)",
  sepia: "sepia(1)",
  cool: "hue-rotate(30deg) saturate(1.1)",
  warm: "hue-rotate(-20deg) saturate(1.2) brightness(1.05)",
};

// ─── PiP Layer Overlay ─────────────────────────────────────────────────────

interface PiPOverlayProps {
  layer: PiPLayer;
  containerRef: React.RefObject<HTMLDivElement | null>;
  dispatch: React.Dispatch<EditorAction>;
}

function PiPLayerOverlay({ layer, containerRef, dispatch }: PiPOverlayProps) {
  const isDragging = useRef(false);
  const dragStart = useRef({ px: 0, py: 0, lx: 0, ly: 0 });
  const isResizing = useRef<string | null>(null);
  const resizeStart = useRef({ px: 0, py: 0, lx: 0, ly: 0, lw: 0, lh: 0 });

  const getContainerSize = useCallback(() => {
    const el = containerRef.current;
    return el ? { w: el.clientWidth, h: el.clientHeight } : { w: 1, h: 1 };
  }, [containerRef]);

  // ── Drag ──
  const onDragPointerDown = useCallback(
    (e: React.PointerEvent) => {
      e.stopPropagation();
      e.currentTarget.setPointerCapture(e.pointerId);
      isDragging.current = true;
      dragStart.current = {
        px: e.clientX,
        py: e.clientY,
        lx: layer.x,
        ly: layer.y,
      };
    },
    [layer.x, layer.y],
  );

  const onDragPointerMove = useCallback(
    (e: React.PointerEvent) => {
      if (!isDragging.current) return;
      const { w, h } = getContainerSize();
      const dx = ((e.clientX - dragStart.current.px) / w) * 100;
      const dy = ((e.clientY - dragStart.current.py) / h) * 100;
      const nx = Math.max(
        0,
        Math.min(100 - layer.width, dragStart.current.lx + dx),
      );
      const ny = Math.max(
        0,
        Math.min(100 - layer.height, dragStart.current.ly + dy),
      );
      dispatch({
        type: "UPDATE_PIP_LAYER",
        id: layer.id,
        changes: { x: nx, y: ny },
      });
    },
    [dispatch, layer.id, layer.width, layer.height, getContainerSize],
  );

  const onDragPointerUp = useCallback(() => {
    isDragging.current = false;
  }, []);

  // ── Resize ──
  const onResizePointerDown = useCallback(
    (corner: string) => (e: React.PointerEvent) => {
      e.stopPropagation();
      e.currentTarget.setPointerCapture(e.pointerId);
      isResizing.current = corner;
      resizeStart.current = {
        px: e.clientX,
        py: e.clientY,
        lx: layer.x,
        ly: layer.y,
        lw: layer.width,
        lh: layer.height,
      };
    },
    [layer.x, layer.y, layer.width, layer.height],
  );

  const onResizePointerMove = useCallback(
    (e: React.PointerEvent) => {
      const corner = isResizing.current;
      if (!corner) return;
      const { w, h } = getContainerSize();
      const dx = ((e.clientX - resizeStart.current.px) / w) * 100;
      const dy = ((e.clientY - resizeStart.current.py) / h) * 100;
      const rs = resizeStart.current;

      let nx = rs.lx;
      let ny = rs.ly;
      let nw = rs.lw;
      let nh = rs.lh;

      if (corner.includes("e")) nw = Math.max(5, rs.lw + dx);
      if (corner.includes("s")) nh = Math.max(5, rs.lh + dy);
      if (corner.includes("w")) {
        const dw = Math.min(dx, rs.lw - 5);
        nx = rs.lx + dw;
        nw = rs.lw - dw;
      }
      if (corner.includes("n")) {
        const dh = Math.min(dy, rs.lh - 5);
        ny = rs.ly + dh;
        nh = rs.lh - dh;
      }

      // Clamp
      nw = Math.min(nw, 100 - nx);
      nh = Math.min(nh, 100 - ny);

      dispatch({
        type: "UPDATE_PIP_LAYER",
        id: layer.id,
        changes: { x: nx, y: ny, width: nw, height: nh },
      });
    },
    [dispatch, layer.id, getContainerSize],
  );

  const onResizePointerUp = useCallback(() => {
    isResizing.current = null;
  }, []);

  const CORNERS = [
    { key: "nw", style: { top: -4, left: -4, cursor: "nw-resize" } },
    { key: "ne", style: { top: -4, right: -4, cursor: "ne-resize" } },
    { key: "se", style: { bottom: -4, right: -4, cursor: "se-resize" } },
    { key: "sw", style: { bottom: -4, left: -4, cursor: "sw-resize" } },
  ];

  return (
    <div
      className="absolute"
      style={{
        left: `${layer.x}%`,
        top: `${layer.y}%`,
        width: `${layer.width}%`,
        height: `${layer.height}%`,
        opacity: layer.opacity,
        zIndex: 10,
      }}
      onPointerMove={(e) => {
        onDragPointerMove(e);
        onResizePointerMove(e);
      }}
      onPointerUp={() => {
        onDragPointerUp();
        onResizePointerUp();
      }}
      onPointerLeave={() => {
        onDragPointerUp();
        onResizePointerUp();
      }}
      data-ocid={`preview.pip_layer.${layer.id}`}
    >
      {/* Border frame */}
      <div className="absolute inset-0 border-2 border-primary/70 rounded-sm pointer-events-none" />

      {/* Content */}
      <div className="w-full h-full overflow-hidden rounded-sm bg-black/60">
        {layer.videoUrl ? (
          <video
            src={layer.videoUrl}
            className="w-full h-full object-cover"
            autoPlay
            muted
            loop
            playsInline
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <span className="text-[10px] text-primary/70 font-mono">
              PiP Layer
            </span>
          </div>
        )}
      </div>

      {/* Drag handle */}
      <button
        type="button"
        className="absolute top-0.5 left-0.5 w-5 h-5 flex items-center justify-center bg-primary/80 rounded cursor-grab active:cursor-grabbing touch-none z-20"
        onPointerDown={onDragPointerDown}
        aria-label="Drag PiP layer"
        data-ocid={`preview.pip_drag.${layer.id}`}
      >
        <GripIcon className="w-2.5 h-2.5 text-black" />
      </button>

      {/* Remove button */}
      <button
        type="button"
        className="absolute top-0.5 right-0.5 w-5 h-5 flex items-center justify-center bg-destructive/80 rounded z-20 hover:bg-destructive transition-smooth"
        onClick={() => dispatch({ type: "REMOVE_PIP_LAYER", id: layer.id })}
        aria-label="Remove PiP layer"
        data-ocid={`preview.pip_remove.${layer.id}`}
      >
        <X className="w-2.5 h-2.5 text-white" />
      </button>

      {/* Corner resize handles */}
      {CORNERS.map(({ key, style }) => (
        <div
          key={key}
          className="absolute w-3 h-3 bg-primary rounded-sm z-20 touch-none"
          style={{ ...style, position: "absolute" }}
          onPointerDown={onResizePointerDown(key)}
        />
      ))}
    </div>
  );
}

// ─── Main VideoPreview ──────────────────────────────────────────────────────

export function VideoPreview({ state, dispatch }: Props) {
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const isScrubbing = useRef(false);
  const previewContainerRef = useRef<HTMLDivElement>(null);

  const { brightness, contrast, saturation, hue } = state.colorGrade;
  const colorFilter = `brightness(${1 + brightness / 100}) contrast(${1 + contrast / 100}) saturate(${1 + saturation / 100}) hue-rotate(${hue}deg)`;
  const activeFilterCss = FILTER_CSS[state.activeFilter] ?? "none";
  const combinedFilter =
    activeFilterCss === "none"
      ? colorFilter
      : `${activeFilterCss} ${colorFilter}`;

  const chromaSimOverlay = state.chromaKeySettings.enabled
    ? { opacity: state.chromaKeySettings.tolerance * 0.4 }
    : null;

  useEffect(() => {
    const video = videoRef.current;
    if (!video || !state.videoImport.videoUrl) return;
    if (state.isPlaying) {
      video.play().catch(() => {});
    } else {
      video.pause();
    }
  }, [state.isPlaying, state.videoImport.videoUrl]);

  useEffect(() => {
    const video = videoRef.current;
    if (!video || !state.videoImport.videoUrl || state.isPlaying) return;
    if (!isScrubbing.current) {
      video.currentTime = state.playheadPosition;
    }
  }, [state.playheadPosition, state.videoImport.videoUrl, state.isPlaying]);

  useEffect(() => {
    if (state.isPlaying) {
      intervalRef.current = setInterval(() => {
        const video = videoRef.current;
        if (video) {
          dispatch({ type: "SET_PLAYHEAD", position: video.currentTime });
        } else {
          dispatch({
            type: "SET_PLAYHEAD",
            position: Math.min(
              state.playheadPosition + 0.1,
              state.totalDuration,
            ),
          });
        }
      }, 100);
    } else {
      if (intervalRef.current) clearInterval(intervalRef.current);
    }
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [state.isPlaying, state.playheadPosition, state.totalDuration, dispatch]);

  const handleLoadedMetadata = useCallback(() => {
    const video = videoRef.current;
    if (!video) return;
    dispatch({
      type: "SET_VIDEO_IMPORT",
      payload: {
        videoDuration: video.duration,
        videoWidth: video.videoWidth,
        videoHeight: video.videoHeight,
      },
    });
  }, [dispatch]);

  useEffect(() => {
    const urlToRevoke = state.videoImport.videoUrl;
    return () => {
      if (urlToRevoke?.startsWith("blob:")) {
        URL.revokeObjectURL(urlToRevoke);
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.videoImport.videoUrl]);

  const currentText = state.textLayers.find(
    (t) =>
      state.playheadPosition >= t.startTime &&
      state.playheadPosition < t.startTime + t.duration,
  );

  const hasVideo = !!state.videoImport.videoUrl;

  return (
    <div
      className="relative w-full bg-black rounded-xl overflow-hidden border border-border/40 shadow-lg"
      data-ocid="preview.canvas_target"
    >
      {/* 16:9 container */}
      <div
        ref={previewContainerRef}
        className="relative w-full"
        style={{ paddingTop: "56.25%" }}
      >
        <div
          className="absolute inset-0 flex items-center justify-center"
          style={{ filter: combinedFilter }}
        >
          {hasVideo ? (
            <video
              ref={videoRef}
              src={state.videoImport.videoUrl ?? undefined}
              className="w-full h-full object-contain"
              onLoadedMetadata={handleLoadedMetadata}
              onEnded={() => dispatch({ type: "TOGGLE_PLAY" })}
              playsInline
              preload="metadata"
            >
              <track kind="captions" />
            </video>
          ) : (
            <div className="w-full h-full bg-[#0a0a0a] flex items-center justify-center">
              <div className="flex flex-col items-center gap-3 opacity-40">
                <svg
                  width="64"
                  height="64"
                  viewBox="0 0 64 64"
                  fill="none"
                  role="img"
                  aria-label="CropCut logo"
                >
                  <rect
                    width="64"
                    height="64"
                    rx="12"
                    fill="#00D084"
                    fillOpacity="0.15"
                  />
                  <path d="M20 20 L44 32 L20 44 Z" fill="#00D084" />
                  <path d="M46 20 L50 20 L50 44 L46 44 Z" fill="#00D084" />
                </svg>
                <span className="text-primary font-display font-bold text-lg tracking-wider">
                  CropCut
                </span>
                <span className="text-xs text-muted-foreground">
                  Import a video to start
                </span>
              </div>
            </div>
          )}
        </div>

        {/* Chroma key visual simulation overlay */}
        {chromaSimOverlay && hasVideo && (
          <div
            className="absolute inset-0 pointer-events-none mix-blend-color"
            style={{
              backgroundColor: state.chromaKeySettings.keyColor,
              ...chromaSimOverlay,
            }}
          />
        )}

        {/* Overlaid text layers */}
        {currentText && (
          <div
            className="absolute inset-0 flex items-start justify-center pointer-events-none"
            style={{ paddingTop: `${currentText.y * 100}%` }}
          >
            <motion.div
              key={currentText.id}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="font-display font-bold px-3 py-1 rounded"
              style={{
                color: currentText.color,
                fontSize: Math.min(currentText.fontSize, 36),
              }}
            >
              {currentText.text}
            </motion.div>
          </div>
        )}

        {/* Speed badge */}
        {state.selectedClipId &&
          (() => {
            const clip = state.clips.find((c) => c.id === state.selectedClipId);
            return clip && clip.speed !== 1 ? (
              <div className="absolute top-2 right-2 bg-primary/20 border border-primary/40 rounded px-2 py-0.5">
                <span className="text-primary text-xs font-bold">
                  {clip.speed}x
                </span>
              </div>
            ) : null;
          })()}

        {/* PiP layer overlays */}
        {state.pipLayers.map((layer) => (
          <PiPLayerOverlay
            key={layer.id}
            layer={layer}
            containerRef={previewContainerRef}
            dispatch={dispatch}
          />
        ))}
      </div>

      {/* Controls bar */}
      <div className="bg-[#0d0d0d] border-t border-border/30 px-3 py-2 flex flex-col gap-2">
        <Slider
          min={0}
          max={Math.max(state.totalDuration, state.videoImport.videoDuration)}
          step={0.1}
          value={[state.playheadPosition]}
          onValueChange={([v]) => {
            isScrubbing.current = true;
            dispatch({ type: "SET_PLAYHEAD", position: v });
            if (videoRef.current) videoRef.current.currentTime = v;
            isScrubbing.current = false;
          }}
          className="w-full"
          data-ocid="preview.scrubber"
        />

        <div className="flex items-center justify-between">
          <span className="font-mono text-xs text-muted-foreground">
            {formatTime(state.playheadPosition)} /{" "}
            {formatTime(
              Math.max(state.totalDuration, state.videoImport.videoDuration),
            )}
          </span>

          <motion.button
            type="button"
            whileTap={{ scale: 0.88 }}
            whileHover={{ scale: 1.1 }}
            onClick={() => dispatch({ type: "TOGGLE_PLAY" })}
            className="w-9 h-9 rounded-full bg-primary flex items-center justify-center shadow-md"
            data-ocid="preview.play_button"
            aria-label={state.isPlaying ? "Pause" : "Play"}
          >
            {state.isPlaying ? (
              <Pause className="w-4 h-4 text-black" fill="black" />
            ) : (
              <Play className="w-4 h-4 text-black" fill="black" />
            )}
          </motion.button>

          <div className="flex items-center gap-1.5">
            <Volume2 className="w-3 h-3 text-muted-foreground" />
            {state.selectedClipId &&
              (() => {
                const clip = state.clips.find(
                  (c) => c.id === state.selectedClipId,
                );
                return (
                  <span className="text-xs text-muted-foreground">
                    {clip?.speed ?? 1}x
                  </span>
                );
              })()}
          </div>
        </div>
      </div>
    </div>
  );
}
