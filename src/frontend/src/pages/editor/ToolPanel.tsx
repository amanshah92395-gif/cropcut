import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Slider } from "@/components/ui/slider";
import {
  FlipHorizontal2,
  FlipVertical2,
  RefreshCw,
  RotateCw,
  Volume2,
  VolumeX,
} from "lucide-react";
import { useRef } from "react";
import { AudioTab } from "./AudioTab";
// VoiceoverPanel is now used inside AudioTab
import { BeatSyncPanel } from "./BeatSyncPanel";
import { ChromaKeyPanel } from "./ChromaKeyPanel";
import { PiPPanel } from "./PiPPanel";
import type { EditorAction, EditorState } from "./editorReducer";

const FILTERS = [
  { id: "original", label: "Original", bg: "bg-muted" },
  { id: "vintage", label: "Vintage", bg: "bg-amber-900/40" },
  { id: "b&w", label: "B&W", bg: "bg-muted-foreground/20" },
  { id: "sepia", label: "Sepia", bg: "bg-yellow-900/40" },
  { id: "cool", label: "Cool", bg: "bg-blue-900/40" },
  { id: "warm", label: "Warm", bg: "bg-orange-900/40" },
];

const FONTS = ["Sans", "Serif", "Mono", "Display"];
const STICKERS = [
  "🎬",
  "🎵",
  "🌟",
  "⚡",
  "🔥",
  "💫",
  "✨",
  "🎯",
  "🎨",
  "🎭",
  "🎤",
  "🎸",
  "🎹",
  "🎺",
  "🎻",
  "🥁",
];
const TEXT_COLORS = [
  "#00D084",
  "#FFFFFF",
  "#FF4757",
  "#FFA502",
  "#1E90FF",
  "#FF6B9D",
  "#F8E800",
  "#A29BFE",
];
const TRANSITION_TYPES = ["fade", "slide", "dissolve", "zoom"] as const;

interface Props {
  state: EditorState;
  dispatch: React.Dispatch<EditorAction>;
  transitionTarget: number | null;
  onTransitionClose: () => void;
  newTextState: {
    text: string;
    font: string;
    size: number;
    color: string;
    bold: boolean;
    italic: boolean;
  };
  setNewTextState: React.Dispatch<React.SetStateAction<Props["newTextState"]>>;
}

export function ToolPanel({
  state,
  dispatch,
  transitionTarget,
  onTransitionClose,
  newTextState,
  setNewTextState,
}: Props) {
  const selectedClip = state.clips.find((c) => c.id === state.selectedClipId);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const addText = () => {
    if (!newTextState.text.trim()) return;
    dispatch({
      type: "ADD_TEXT",
      layer: {
        id: `text-${Date.now()}`,
        text: newTextState.text,
        fontFamily: newTextState.font,
        fontSize: newTextState.size,
        color: newTextState.color,
        x: 0.5,
        y: 0.5,
        startTime: state.playheadPosition,
        duration: 3,
        animation: "fadeIn",
      },
    });
    setNewTextState((s) => ({ ...s, text: "" }));
  };

  if (transitionTarget !== null) {
    const current =
      state.transitions.find((t) => t.position === transitionTarget)?.type ??
      "fade";
    return (
      <div
        className="px-4 py-3 space-y-3 fade-in"
        data-ocid="toolpanel.transitions.panel"
      >
        <div className="flex items-center justify-between">
          <span className="text-sm font-semibold">
            Transition at clip {transitionTarget}
          </span>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={onTransitionClose}
            data-ocid="toolpanel.transitions.close_button"
          >
            ✕
          </Button>
        </div>
        <div className="grid grid-cols-4 gap-2">
          {TRANSITION_TYPES.map((t) => (
            <button
              key={t}
              type="button"
              className={`py-2 rounded-lg border text-xs font-medium capitalize transition-smooth ${
                current === t
                  ? "border-primary bg-primary/15 text-primary"
                  : "border-border/40 text-muted-foreground hover:border-primary/40"
              }`}
              onClick={() =>
                dispatch({
                  type: "SET_TRANSITION",
                  position: transitionTarget,
                  transType: t,
                })
              }
              data-ocid={`toolpanel.transition.${t}`}
            >
              {t === "fade"
                ? "🌫"
                : t === "slide"
                  ? "➡"
                  : t === "dissolve"
                    ? "💠"
                    : "🔍"}{" "}
              {t}
            </button>
          ))}
        </div>
      </div>
    );
  }

  switch (state.activeToolTab) {
    case "clip":
      return (
        <div
          className="px-3 py-2 space-y-3 fade-in"
          data-ocid="toolpanel.clip.panel"
        >
          {selectedClip ? (
            <>
              <div className="flex items-center gap-1 flex-wrap">
                <Badge
                  variant="outline"
                  className="text-primary border-primary/40"
                >
                  {selectedClip.type}
                </Badge>
                <span className="text-xs text-muted-foreground">
                  {selectedClip.duration}s • starts {selectedClip.startTime}s
                </span>
              </div>
              <div className="grid grid-cols-3 gap-1.5">
                {[
                  ["✂", "Trim"],
                  ["🔪", "Split"],
                  ["🗑", "Cut"],
                  ["🔗", "Merge"],
                ].map(([icon, label]) => (
                  <button
                    key={label}
                    type="button"
                    className={`flex flex-col items-center gap-1 py-2 rounded-lg border transition-smooth text-muted-foreground hover:text-foreground hover:border-primary/40 border-border/40 ${
                      label === "Cut"
                        ? "hover:text-destructive hover:border-destructive/40"
                        : ""
                    }`}
                    onClick={() => {
                      if (label === "Split")
                        dispatch({
                          type: "SPLIT_CLIP",
                          clipId: selectedClip.id,
                          atTime: state.playheadPosition,
                        });
                      if (label === "Cut")
                        dispatch({
                          type: "REMOVE_CLIP",
                          clipId: selectedClip.id,
                        });
                    }}
                    data-ocid={`toolpanel.clip.${label.toLowerCase()}_button`}
                  >
                    <span className="text-base">{icon}</span>
                    <span className="text-[10px] font-medium">{label}</span>
                  </button>
                ))}
                <button
                  type="button"
                  className="flex flex-col items-center gap-1 py-2 rounded-lg border border-border/40 hover:border-primary/40 transition-smooth text-muted-foreground hover:text-foreground"
                  onClick={() => fileInputRef.current?.click()}
                  data-ocid="toolpanel.clip.import_button"
                >
                  <span className="text-base">📥</span>
                  <span className="text-[10px] font-medium">Import</span>
                </button>
              </div>
              <div>
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xs text-muted-foreground">Speed</span>
                  <span className="text-xs font-bold text-primary">
                    {selectedClip.speed}x
                  </span>
                </div>
                <Slider
                  min={0.5}
                  max={2}
                  step={0.1}
                  value={[selectedClip.speed]}
                  onValueChange={([v]) =>
                    dispatch({
                      type: "SET_CLIP_SPEED",
                      clipId: selectedClip.id,
                      speed: v,
                    })
                  }
                  data-ocid="toolpanel.clip.speed_slider"
                />
                <div className="flex justify-between text-[9px] text-muted-foreground mt-0.5">
                  <span>0.5×</span>
                  <span>2×</span>
                </div>
              </div>
              <div className="flex gap-2 flex-wrap">
                {[90, 180, 270].map((deg) => (
                  <button
                    key={deg}
                    type="button"
                    className="flex items-center gap-1 px-2 py-1 rounded border border-border/40 hover:border-primary/40 text-xs text-muted-foreground hover:text-primary transition-smooth"
                    data-ocid={`toolpanel.rotate_${deg}_button`}
                  >
                    <RotateCw className="w-3 h-3" />
                    {deg}°
                  </button>
                ))}
                <button
                  type="button"
                  className="flex items-center gap-1 px-2 py-1 rounded border border-border/40 hover:border-primary/40 text-xs text-muted-foreground hover:text-primary transition-smooth"
                  data-ocid="toolpanel.flip_h_button"
                >
                  <FlipHorizontal2 className="w-3 h-3" /> H
                </button>
                <button
                  type="button"
                  className="flex items-center gap-1 px-2 py-1 rounded border border-border/40 hover:border-primary/40 text-xs text-muted-foreground hover:text-primary transition-smooth"
                  data-ocid="toolpanel.flip_v_button"
                >
                  <FlipVertical2 className="w-3 h-3" /> V
                </button>
              </div>
            </>
          ) : (
            <div
              className="flex flex-col items-center gap-2 py-4 text-center"
              data-ocid="toolpanel.clip.empty_state"
            >
              <span className="text-2xl">🎬</span>
              <p className="text-xs text-muted-foreground">
                Select a clip on the timeline to edit it
              </p>
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={() => fileInputRef.current?.click()}
                data-ocid="toolpanel.clip.import_button"
              >
                Import Clip
              </Button>
            </div>
          )}
          <input
            ref={fileInputRef}
            type="file"
            accept="video/*,audio/*"
            className="sr-only"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (!file) return;
              dispatch({
                type: "ADD_CLIP",
                clip: {
                  id: `clip-${Date.now()}`,
                  type: file.type.startsWith("audio") ? "audio" : "video",
                  src: URL.createObjectURL(file),
                  startTime: 0,
                  duration: 5,
                  trimStart: 0,
                  trimEnd: 5,
                  track: 0,
                  speed: 1,
                  volume: 100,
                  filters: [],
                },
              });
            }}
          />
        </div>
      );

    case "text":
      return (
        <div
          className="px-3 py-2 space-y-2.5 fade-in"
          data-ocid="toolpanel.text.panel"
        >
          <Input
            placeholder="Enter text..."
            value={newTextState.text}
            onChange={(e) =>
              setNewTextState((s) => ({ ...s, text: e.target.value }))
            }
            className="bg-muted/40 border-border/40"
            data-ocid="toolpanel.text.input"
          />
          <div className="grid grid-cols-4 gap-1">
            {FONTS.map((f) => (
              <button
                key={f}
                type="button"
                className={`py-1.5 rounded border text-xs transition-smooth ${
                  newTextState.font === f
                    ? "border-primary bg-primary/10 text-primary"
                    : "border-border/40 text-muted-foreground hover:border-primary/40"
                }`}
                onClick={() => setNewTextState((s) => ({ ...s, font: f }))}
                data-ocid={`toolpanel.text.font_${f.toLowerCase()}`}
              >
                {f}
              </button>
            ))}
          </div>
          <div>
            <div className="flex justify-between mb-1">
              <span className="text-xs text-muted-foreground">Size</span>
              <span className="text-xs text-primary font-bold">
                {newTextState.size}px
              </span>
            </div>
            <Slider
              min={12}
              max={96}
              step={2}
              value={[newTextState.size]}
              onValueChange={([v]) =>
                setNewTextState((s) => ({ ...s, size: v }))
              }
              data-ocid="toolpanel.text.size_slider"
            />
          </div>
          <div className="flex gap-1.5 flex-wrap">
            {TEXT_COLORS.map((c) => (
              <button
                key={c}
                type="button"
                className={`w-6 h-6 rounded-full border-2 transition-smooth ${
                  newTextState.color === c
                    ? "border-foreground scale-110"
                    : "border-transparent hover:border-foreground/50"
                }`}
                style={{ backgroundColor: c }}
                onClick={() => setNewTextState((s) => ({ ...s, color: c }))}
                data-ocid="toolpanel.text.color_button"
                aria-label={`Color ${c}`}
              />
            ))}
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              className={`px-3 py-1 rounded border text-xs font-bold transition-smooth ${
                newTextState.bold
                  ? "border-primary bg-primary/10 text-primary"
                  : "border-border/40 text-muted-foreground"
              }`}
              onClick={() => setNewTextState((s) => ({ ...s, bold: !s.bold }))}
              data-ocid="toolpanel.text.bold_toggle"
            >
              B
            </button>
            <button
              type="button"
              className={`px-3 py-1 rounded border text-xs italic transition-smooth ${
                newTextState.italic
                  ? "border-primary bg-primary/10 text-primary"
                  : "border-border/40 text-muted-foreground"
              }`}
              onClick={() =>
                setNewTextState((s) => ({ ...s, italic: !s.italic }))
              }
              data-ocid="toolpanel.text.italic_toggle"
            >
              I
            </button>
          </div>
          <Button
            type="button"
            size="sm"
            className="w-full gradient-accent text-black font-semibold"
            onClick={addText}
            data-ocid="toolpanel.text.add_button"
          >
            Add Text
          </Button>
        </div>
      );

    case "stickers":
      return (
        <div className="px-3 py-2 fade-in" data-ocid="toolpanel.stickers.panel">
          <p className="text-xs text-muted-foreground mb-2">
            Tap to add sticker at playhead
          </p>
          <div className="grid grid-cols-8 gap-1.5">
            {STICKERS.map((s, i) => (
              <button
                key={s}
                type="button"
                className="w-8 h-8 text-lg rounded-lg hover:bg-primary/10 flex items-center justify-center transition-smooth"
                onClick={() =>
                  dispatch({
                    type: "ADD_STICKER",
                    sticker: {
                      id: `sticker-${Date.now()}`,
                      src: s,
                      x: 0.5,
                      y: 0.5,
                      scale: 1,
                      rotation: 0,
                      startTime: state.playheadPosition,
                      duration: 3,
                    },
                  })
                }
                data-ocid={`toolpanel.sticker.item.${i + 1}`}
                aria-label={`Add ${s} sticker`}
              >
                {s}
              </button>
            ))}
          </div>
        </div>
      );

    case "filters":
      return (
        <div className="px-3 py-2 fade-in" data-ocid="toolpanel.filters.panel">
          <div className="grid grid-cols-3 gap-2">
            {FILTERS.map((f) => (
              <button
                key={f.id}
                type="button"
                className={`flex flex-col items-center gap-1.5 p-2 rounded-xl border transition-smooth ${
                  state.activeFilter === f.id
                    ? "border-primary bg-primary/10"
                    : "border-border/40 hover:border-primary/40"
                }`}
                onClick={() => dispatch({ type: "SET_FILTER", filter: f.id })}
                data-ocid={`toolpanel.filter.${f.id}`}
              >
                <div
                  className={`w-full aspect-video rounded ${f.bg} flex items-center justify-center`}
                >
                  <span className="text-xs text-muted-foreground">🎥</span>
                </div>
                <span
                  className={`text-[10px] font-medium ${
                    state.activeFilter === f.id
                      ? "text-primary"
                      : "text-muted-foreground"
                  }`}
                >
                  {f.label}
                </span>
              </button>
            ))}
          </div>
        </div>
      );

    case "color":
      return (
        <div
          className="px-3 py-2 space-y-3 fade-in"
          data-ocid="toolpanel.color.panel"
        >
          {(["brightness", "contrast", "saturation", "hue"] as const).map(
            (field) => {
              const range = field === "hue" ? [-180, 180] : [-100, 100];
              return (
                <div key={field}>
                  <div className="flex justify-between mb-1">
                    <span className="text-xs text-muted-foreground capitalize">
                      {field}
                    </span>
                    <span className="text-xs font-bold text-primary">
                      {state.colorGrade[field] > 0 ? "+" : ""}
                      {state.colorGrade[field]}
                    </span>
                  </div>
                  <Slider
                    min={range[0]}
                    max={range[1]}
                    step={1}
                    value={[state.colorGrade[field]]}
                    onValueChange={([v]) =>
                      dispatch({ type: "SET_COLOR_GRADE", field, value: v })
                    }
                    data-ocid={`toolpanel.color.${field}_slider`}
                  />
                </div>
              );
            },
          )}
          <Button
            type="button"
            size="sm"
            variant="outline"
            className="w-full"
            onClick={() => dispatch({ type: "RESET_COLOR_GRADE" })}
            data-ocid="toolpanel.color.reset_button"
          >
            <RefreshCw className="w-3 h-3 mr-2" />
            Reset All
          </Button>
        </div>
      );

    case "chroma":
      return <ChromaKeyPanel state={state} dispatch={dispatch} />;

    case "pip":
      return <PiPPanel state={state} dispatch={dispatch} />;

    case "audio":
      return <AudioTab state={state} dispatch={dispatch} />;

    case "beat":
      return <BeatSyncPanel state={state} dispatch={dispatch} />;

    default:
      return null;
  }
}
