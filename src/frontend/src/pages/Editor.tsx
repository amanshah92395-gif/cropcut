import { Button } from "@/components/ui/button";
import type { TimelineClip } from "@/types";
import {
  Download,
  Film,
  Music,
  Music2,
  Palette,
  PictureInPicture2,
  Redo2,
  Save,
  Scissors,
  Sliders,
  Smile,
  Type,
  Undo2,
} from "lucide-react";
import { motion } from "motion/react";
import { useCallback, useReducer, useRef, useState } from "react";
import { toast } from "sonner";
import { ExportModal } from "./editor/ExportModal";
import { TimelinePanel } from "./editor/TimelinePanel";
import { ToolPanel } from "./editor/ToolPanel";
import { VideoPreview } from "./editor/VideoPreview";
import { INITIAL_STATE, editorReducer } from "./editor/editorReducer";

const TOOL_TABS = [
  {
    id: "clip" as const,
    icon: <Scissors className="w-4 h-4" />,
    label: "Clip",
  },
  { id: "text" as const, icon: <Type className="w-4 h-4" />, label: "Text" },
  {
    id: "stickers" as const,
    icon: <Smile className="w-4 h-4" />,
    label: "Stickers",
  },
  {
    id: "filters" as const,
    icon: <Sliders className="w-4 h-4" />,
    label: "Filters",
  },
  {
    id: "color" as const,
    icon: <Palette className="w-4 h-4" />,
    label: "Color",
  },
  {
    id: "chroma" as const,
    icon: <Scissors className="w-4 h-4" />,
    label: "Chroma",
  },
  {
    id: "pip" as const,
    icon: <PictureInPicture2 className="w-4 h-4" />,
    label: "PiP",
  },
  { id: "audio" as const, icon: <Music className="w-4 h-4" />, label: "Audio" },
  { id: "beat" as const, icon: <Music2 className="w-4 h-4" />, label: "Beat" },
  {
    id: "export" as const,
    icon: <Download className="w-4 h-4" />,
    label: "Export",
  },
] as const;

const ACCEPTED_VIDEO_TYPES = ["video/mp4", "video/webm", "video/quicktime"];

export function Editor() {
  const [state, dispatch] = useReducer(editorReducer, INITIAL_STATE);
  const [saving, setSaving] = useState(false);
  const [transitionTarget, setTransitionTarget] = useState<number | null>(null);
  const [exportOpen, setExportOpen] = useState(false);
  const [dragActive, setDragActive] = useState(false);
  const [newText, setNewText] = useState({
    text: "",
    font: "Sans",
    size: 32,
    color: "#00D084",
    bold: false,
    italic: false,
  });
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleSave = useCallback(async () => {
    setSaving(true);
    await new Promise((r) => setTimeout(r, 1200));
    setSaving(false);
    toast.success("Project saved!");
  }, []);

  const handleTabClick = (tab: (typeof TOOL_TABS)[number]["id"]) => {
    if (tab === "export") {
      setExportOpen(true);
      return;
    }
    dispatch({ type: "SET_TOOL_TAB", tab });
    setTransitionTarget(null);
  };

  // biome-ignore lint/correctness/useExhaustiveDependencies: dispatch from useReducer is stable
  const importVideoFile = useCallback((file: File) => {
    if (!ACCEPTED_VIDEO_TYPES.includes(file.type)) {
      toast.error("Unsupported format. Use MP4, WebM, or MOV.");
      return;
    }
    const videoUrl = URL.createObjectURL(file);
    dispatch({
      type: "SET_VIDEO_IMPORT",
      payload: { videoUrl, videoBlob: file },
    });
    // Auto-add a clip on video track 0
    const newClip: TimelineClip = {
      id: `clip-${Date.now()}`,
      type: "video",
      src: videoUrl,
      startTime: 0,
      duration: 0, // will be updated by onLoadedMetadata
      trimStart: 0,
      trimEnd: 0,
      track: 0,
      speed: 1,
      volume: 100,
      filters: [],
    };
    dispatch({ type: "ADD_CLIP", clip: newClip });
    toast.success(`Imported: ${file.name}`);
  }, []);

  const handleFilePickerChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) importVideoFile(file);
    // Reset input so same file can be re-picked
    e.target.value = "";
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setDragActive(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    // Only deactivate when leaving the editor area entirely
    if (!e.currentTarget.contains(e.relatedTarget as Node)) {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragActive(false);
    const file = e.dataTransfer.files?.[0];
    if (file) importVideoFile(file);
  };

  return (
    <div
      className="flex flex-col h-full bg-[#0F0F0F] overflow-hidden"
      data-ocid="editor.page"
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
    >
      {/* Drag active overlay */}
      {dragActive && (
        <div className="absolute inset-0 z-50 pointer-events-none border-2 border-primary rounded-xl animate-pulse bg-primary/5" />
      )}

      {/* Hidden file input */}
      <input
        ref={fileInputRef}
        type="file"
        accept={ACCEPTED_VIDEO_TYPES.join(",")}
        className="sr-only"
        onChange={handleFilePickerChange}
        data-ocid="editor.file_input"
      />

      {/* Header */}
      <div className="flex items-center justify-between px-3 py-2 bg-card border-b border-border/40 flex-shrink-0">
        <div className="flex items-center gap-2">
          <span className="text-sm font-display font-bold text-primary">
            CropCut
          </span>
          <span className="text-xs text-muted-foreground">
            • Untitled Project
          </span>
        </div>
        <div className="flex items-center gap-1.5">
          <motion.button
            type="button"
            whileTap={{ scale: 0.88 }}
            className="p-1.5 rounded-lg hover:bg-muted disabled:opacity-30 transition-smooth text-muted-foreground hover:text-foreground"
            onClick={() => dispatch({ type: "UNDO" })}
            disabled={!state.undoStack.length}
            aria-label="Undo"
            data-ocid="editor.undo_button"
          >
            <Undo2 className="w-4 h-4" />
          </motion.button>
          <motion.button
            type="button"
            whileTap={{ scale: 0.88 }}
            className="p-1.5 rounded-lg hover:bg-muted disabled:opacity-30 transition-smooth text-muted-foreground hover:text-foreground"
            onClick={() => dispatch({ type: "REDO" })}
            disabled={!state.redoStack.length}
            aria-label="Redo"
            data-ocid="editor.redo_button"
          >
            <Redo2 className="w-4 h-4" />
          </motion.button>

          {/* Import Video button */}
          <motion.button
            type="button"
            whileTap={{ scale: 0.92 }}
            className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-primary/10 hover:bg-primary/20 border border-primary/30 text-primary text-xs font-semibold transition-smooth"
            onClick={() => fileInputRef.current?.click()}
            data-ocid="editor.import_button"
            aria-label="Import Video"
          >
            <Film className="w-3.5 h-3.5" />
            Import
          </motion.button>

          <Button
            type="button"
            size="sm"
            className="gradient-accent text-black font-semibold text-xs h-7 px-3"
            onClick={handleSave}
            disabled={saving}
            data-ocid="editor.save_button"
          >
            {saving ? (
              <span className="flex items-center gap-1">
                <motion.span
                  animate={{ rotate: 360 }}
                  transition={{
                    repeat: Number.POSITIVE_INFINITY,
                    duration: 1,
                    ease: "linear",
                  }}
                >
                  ⚙
                </motion.span>
                Saving…
              </span>
            ) : (
              <span className="flex items-center gap-1">
                <Save className="w-3 h-3" /> Save
              </span>
            )}
          </Button>
        </div>
      </div>

      {/* Video Preview (top) */}
      <div
        className={`flex-shrink-0 px-3 pt-2 pb-1 relative transition-all duration-200 ${
          dragActive ? "ring-2 ring-primary/50 rounded-xl" : ""
        }`}
      >
        {dragActive && (
          <div className="absolute inset-2 z-10 flex items-center justify-center rounded-xl border-2 border-dashed border-primary bg-primary/5 pointer-events-none">
            <div className="flex flex-col items-center gap-2 text-primary">
              <Film className="w-8 h-8" />
              <span className="text-sm font-semibold">
                Drop video to import
              </span>
            </div>
          </div>
        )}
        <VideoPreview state={state} dispatch={dispatch} />
      </div>

      {/* Timeline (middle) */}
      <div className="flex-shrink-0">
        <TimelinePanel
          state={state}
          dispatch={dispatch}
          onTransitionClick={(pos) => setTransitionTarget(pos)}
        />
      </div>

      {/* Tool Tabs + Panel (bottom) */}
      <div className="flex-1 flex flex-col min-h-0 bg-card border-t border-border/40">
        {/* Tab bar */}
        <div className="flex overflow-x-auto scrollbar-none border-b border-border/30 flex-shrink-0">
          {TOOL_TABS.map((tab) => {
            const isActive =
              state.activeToolTab === tab.id && tab.id !== "export";
            return (
              <button
                key={tab.id}
                type="button"
                className={`flex flex-col items-center gap-1 px-3 py-2 min-w-[52px] flex-shrink-0 border-b-2 transition-smooth ${
                  isActive
                    ? "border-primary text-primary bg-primary/5"
                    : "border-transparent text-muted-foreground hover:text-foreground hover:bg-muted/40"
                }`}
                onClick={() => handleTabClick(tab.id)}
                data-ocid={`editor.tool_tab.${tab.id}`}
                aria-label={tab.label}
              >
                {tab.icon}
                <span className="text-[9px] font-medium">{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Tool panel scroll area */}
        <div className="flex-1 overflow-y-auto overscroll-contain">
          <ToolPanel
            state={state}
            dispatch={dispatch}
            transitionTarget={transitionTarget}
            onTransitionClose={() => setTransitionTarget(null)}
            newTextState={newText}
            setNewTextState={setNewText}
          />
        </div>
      </div>

      {/* Export Modal */}
      <ExportModal open={exportOpen} onClose={() => setExportOpen(false)} />
    </div>
  );
}
