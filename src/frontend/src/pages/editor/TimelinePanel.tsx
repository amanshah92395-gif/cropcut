import type { TimelineClip } from "@/types";
import { Video } from "lucide-react";
import { motion } from "motion/react";
import { useRef, useState } from "react";
import type {
  EditorAction,
  EditorState,
  TransitionData,
} from "./editorReducer";

const TRACK_LABELS = ["Video 1", "Video 2", "Audio", "Text", "Stickers"];
const PIXELS_PER_SEC = 32;

const CLIP_COLORS: Record<TimelineClip["type"], string> = {
  video: "bg-primary/20 border-primary/50",
  image: "bg-blue-500/20 border-blue-500/50",
  audio: "bg-purple-500/20 border-purple-500/50",
};

const TRANSITION_LABELS: Record<TransitionData["type"], string> = {
  fade: "F",
  slide: "S",
  dissolve: "D",
  zoom: "Z",
};

interface Props {
  state: EditorState;
  dispatch: React.Dispatch<EditorAction>;
  onTransitionClick: (position: number) => void;
}

export function TimelinePanel({ state, dispatch, onTransitionClick }: Props) {
  const [dragging, setDragging] = useState<string | null>(null);
  const [dragStart, setDragStart] = useState(0);
  const [clipStartTime, setClipStartTime] = useState(0);
  const scrollRef = useRef<HTMLDivElement>(null);

  const handleDragStart = (
    e: React.MouseEvent,
    clipId: string,
    startTime: number,
  ) => {
    e.preventDefault();
    setDragging(clipId);
    setDragStart(e.clientX);
    setClipStartTime(startTime);
    dispatch({ type: "SELECT_CLIP", id: clipId });
  };

  const handleDragMove = (e: React.MouseEvent) => {
    if (!dragging) return;
    const deltaX = e.clientX - dragStart;
    const deltaSecs = deltaX / PIXELS_PER_SEC;
    let newStart = clipStartTime + deltaSecs;

    // Snap to nearest beat marker when enabled
    if (state.beatSync.snapToBeat && state.beatSync.beatMarkers.length > 0) {
      const nearest = state.beatSync.beatMarkers.reduce((prev, cur) =>
        Math.abs(cur - newStart) < Math.abs(prev - newStart) ? cur : prev,
      );
      if (Math.abs(nearest - newStart) < 0.5) newStart = nearest;
    }

    dispatch({
      type: "MOVE_CLIP",
      clipId: dragging,
      startTime: newStart,
    });
  };

  const handleDragEnd = () => setDragging(null);

  const totalWidth = state.totalDuration * PIXELS_PER_SEC + 80;

  return (
    <div
      className="flex flex-col bg-card border-t border-border/40"
      data-ocid="timeline.panel"
    >
      <div className="flex items-center justify-between px-3 py-1.5 border-b border-border/30">
        <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
          Timeline
        </span>
        <div className="flex items-center gap-1">
          {/* Playhead position */}
          <span className="font-mono text-xs text-primary bg-primary/10 px-2 py-0.5 rounded">
            {String(Math.floor(state.playheadPosition / 60)).padStart(2, "0")}:
            {String(Math.floor(state.playheadPosition % 60)).padStart(2, "0")}
          </span>
        </div>
      </div>

      <div
        className="overflow-x-auto flex"
        ref={scrollRef}
        onMouseMove={handleDragMove}
        onMouseUp={handleDragEnd}
        onMouseLeave={handleDragEnd}
      >
        {/* Track labels */}
        <div className="flex flex-col flex-shrink-0 w-16 border-r border-border/30">
          {TRACK_LABELS.map((label) => (
            <div
              key={label}
              className="h-11 flex items-center px-2 border-b border-border/20"
            >
              <span className="text-[9px] text-muted-foreground font-medium truncate">
                {label}
              </span>
            </div>
          ))}
          {/* Ruler spacer */}
          <div className="h-5" />
        </div>

        {/* Scrollable track area */}
        <div
          className="relative flex-1 min-w-0"
          style={{ width: `${totalWidth}px`, minWidth: `${totalWidth}px` }}
        >
          {/* Ruler */}
          <div className="h-5 bg-muted/30 border-b border-border/30 flex items-center relative">
            {Array.from({ length: Math.ceil(state.totalDuration / 5) + 1 }).map(
              (_, i) => (
                <div
                  // biome-ignore lint/suspicious/noArrayIndexKey: ruler ticks are positional
                  key={i}
                  className="absolute flex flex-col items-center"
                  style={{ left: `${i * 5 * PIXELS_PER_SEC}px` }}
                >
                  <div className="w-px h-2 bg-border/60" />
                  <span className="text-[8px] text-muted-foreground mt-0.5">
                    {i * 5}s
                  </span>
                </div>
              ),
            )}

            {/* Beat marker ticks */}
            {state.beatSync.beatMarkers.map((t, i) => (
              <div
                // biome-ignore lint/suspicious/noArrayIndexKey: beat ticks are positional
                key={i}
                className="absolute top-0 flex flex-col items-center pointer-events-none"
                style={{
                  left: `${t * PIXELS_PER_SEC}px`,
                  opacity: 0.6,
                }}
              >
                <div className="w-px h-3 bg-amber-400" />
                {i > 0 && i % 4 === 0 && (
                  <span
                    className="text-[7px] text-amber-400 mt-px leading-none"
                    style={{ marginTop: "1px" }}
                  >
                    {i / 4 + 1}
                  </span>
                )}
              </div>
            ))}
          </div>

          {/* Track rows */}
          {TRACK_LABELS.map((label, trackIdx) => {
            const trackClips = state.clips.filter((c) => c.track === trackIdx);
            return (
              <div
                key={label}
                className="relative h-11 border-b border-border/20 bg-background/50"
              >
                {/* Empty track drop zone */}
                {trackClips.length === 0 && (
                  <label
                    className="absolute inset-1 flex items-center justify-center border border-dashed border-border/40 rounded cursor-pointer hover:border-primary/50 transition-smooth"
                    data-ocid={`timeline.track_${trackIdx}.dropzone`}
                  >
                    <span className="text-[9px] text-muted-foreground">
                      + Drop or import
                    </span>
                    <input
                      type="file"
                      accept={trackIdx === 2 ? "audio/*" : "video/*,image/*"}
                      className="sr-only"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (!file) return;
                        const newClip: TimelineClip = {
                          id: `clip-${Date.now()}`,
                          type: trackIdx === 2 ? "audio" : "video",
                          src: URL.createObjectURL(file),
                          startTime: 0,
                          duration: 5,
                          trimStart: 0,
                          trimEnd: 5,
                          track: trackIdx,
                          speed: 1,
                          volume: 100,
                          filters: [],
                        };
                        dispatch({ type: "ADD_CLIP", clip: newClip });
                      }}
                    />
                  </label>
                )}

                {/* Clips */}
                {trackClips.map((clip, clipIdx) => {
                  const isDragging = dragging === clip.id;
                  const isSelected = state.selectedClipId === clip.id;
                  const left = clip.startTime * PIXELS_PER_SEC;
                  const width = Math.max(30, clip.duration * PIXELS_PER_SEC);
                  // Use imported thumbnail for video track clips
                  const showThumb =
                    trackIdx === 0 &&
                    clip.type === "video" &&
                    !!state.videoImport.thumbnailUrl;
                  const videoDuration =
                    trackIdx === 0 &&
                    clip.type === "video" &&
                    state.videoImport.videoDuration > 0
                      ? state.videoImport.videoDuration
                      : clip.duration;

                  return (
                    <motion.div
                      key={clip.id}
                      className={`absolute top-1 bottom-1 rounded border cursor-grab active:cursor-grabbing select-none overflow-hidden ${
                        CLIP_COLORS[clip.type]
                      } ${
                        isSelected
                          ? "ring-1 ring-primary ring-offset-1 ring-offset-background"
                          : ""
                      } ${isDragging ? "opacity-70 ring-1 ring-primary" : ""}`}
                      style={{
                        left,
                        width,
                        backgroundImage: showThumb
                          ? `url(${state.videoImport.thumbnailUrl})`
                          : undefined,
                        backgroundSize: "cover",
                        backgroundPosition: "center",
                      }}
                      onMouseDown={(e) =>
                        handleDragStart(e, clip.id, clip.startTime)
                      }
                      onClick={() =>
                        dispatch({ type: "SELECT_CLIP", id: clip.id })
                      }
                      data-ocid={`timeline.clip.${clipIdx + 1}`}
                      animate={isDragging ? { scale: 1.02 } : { scale: 1 }}
                    >
                      {/* Thumb dim overlay so text stays legible */}
                      {showThumb && (
                        <div className="absolute inset-0 bg-black/40" />
                      )}
                      <div className="relative px-1.5 py-0.5 h-full flex flex-col justify-center overflow-hidden">
                        <span className="text-[9px] font-semibold text-foreground truncate flex items-center gap-0.5">
                          {clip.type === "video" ? (
                            <Video className="w-2.5 h-2.5 flex-shrink-0 text-primary" />
                          ) : clip.type === "audio" ? (
                            "🎵"
                          ) : (
                            "🖼"
                          )}{" "}
                          Clip {clipIdx + 1}
                        </span>
                        <span className="text-[8px] text-muted-foreground">
                          {videoDuration.toFixed(1)}s
                        </span>
                      </div>

                      {/* Transition dot */}
                      {trackIdx === 0 &&
                        clipIdx < trackClips.length - 1 &&
                        (() => {
                          const pos = clipIdx + 1;
                          const trans = state.transitions.find(
                            (t) => t.position === pos,
                          );
                          return (
                            <button
                              type="button"
                              className="absolute -right-2.5 top-1/2 -translate-y-1/2 w-5 h-5 rounded-full bg-card border border-primary/60 flex items-center justify-center z-10 hover:bg-primary/20 transition-smooth"
                              onClick={(e) => {
                                e.stopPropagation();
                                onTransitionClick(pos);
                              }}
                              data-ocid={`timeline.transition.${pos}`}
                              aria-label="Edit transition"
                            >
                              <span className="text-[8px] font-bold text-primary">
                                {trans ? TRANSITION_LABELS[trans.type] : "+"}
                              </span>
                            </button>
                          );
                        })()}
                    </motion.div>
                  );
                })}
              </div>
            );
          })}

          {/* Playhead */}
          <div
            className="absolute top-0 bottom-0 w-px bg-primary z-20 pointer-events-none"
            style={{ left: `${state.playheadPosition * PIXELS_PER_SEC}px` }}
          >
            <div className="w-3 h-3 bg-primary rounded-full -translate-x-1.5 -translate-y-0.5" />
          </div>
        </div>
      </div>
    </div>
  );
}
