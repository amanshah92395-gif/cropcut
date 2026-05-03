import { ProgressBar } from "@/components/ProgressBar";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import type { ExportFPS, ExportResolution } from "@/types";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useState } from "react";

const RESOLUTIONS: ExportResolution[] = ["480p", "720p", "1080p"];
const FPS_OPTIONS: ExportFPS[] = [24, 30, 60];

const SHARE_APPS = [
  {
    name: "Instagram",
    emoji: "📸",
    color: "bg-pink-500/10 border-pink-500/40 text-pink-400",
  },
  {
    name: "YouTube",
    emoji: "▶️",
    color: "bg-red-500/10 border-red-500/40 text-red-400",
  },
  {
    name: "WhatsApp",
    emoji: "💬",
    color: "bg-green-500/10 border-green-500/40 text-green-400",
  },
  {
    name: "TikTok",
    emoji: "🎵",
    color: "bg-muted border-border/40 text-foreground",
  },
];

interface Props {
  open: boolean;
  onClose: () => void;
  projectTitle?: string;
}

export function ExportModal({
  open,
  onClose,
  projectTitle = "My Project",
}: Props) {
  const [resolution, setResolution] = useState<ExportResolution>("1080p");
  const [fps, setFps] = useState<ExportFPS>(30);
  const [stage, setStage] = useState<"config" | "exporting" | "done">("config");
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    if (stage === "exporting") {
      const duration = 5000 + Math.random() * 5000;
      const steps = 80;
      const interval = duration / steps;
      let current = 0;
      const timer = setInterval(() => {
        current += 100 / steps;
        setProgress(Math.min(Math.round(current), 99));
        if (current >= 99) {
          clearInterval(timer);
          setTimeout(() => {
            setProgress(100);
            setStage("done");
          }, 400);
        }
      }, interval);
      return () => clearInterval(timer);
    }
  }, [stage]);

  const reset = () => {
    setStage("config");
    setProgress(0);
  };

  return (
    <Dialog
      open={open}
      onOpenChange={(v) => {
        if (!v) {
          reset();
          onClose();
        }
      }}
    >
      <DialogContent
        className="bg-card border-border/40 max-w-sm"
        data-ocid="export.dialog"
      >
        <DialogHeader>
          <DialogTitle className="font-display text-foreground">
            Export Video
          </DialogTitle>
        </DialogHeader>

        <AnimatePresence mode="wait">
          {stage === "config" && (
            <motion.div
              key="config"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              className="space-y-4"
            >
              <div>
                <p className="text-xs text-muted-foreground mb-2 font-medium">
                  Resolution
                </p>
                <div className="grid grid-cols-3 gap-2">
                  {RESOLUTIONS.map((r) => (
                    <button
                      key={r}
                      type="button"
                      className={`py-2.5 rounded-xl border text-sm font-semibold transition-smooth ${
                        resolution === r
                          ? "border-primary bg-primary/15 text-primary"
                          : "border-border/40 text-muted-foreground hover:border-primary/40"
                      }`}
                      onClick={() => setResolution(r)}
                      data-ocid={`export.resolution.${r}`}
                    >
                      {r}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <p className="text-xs text-muted-foreground mb-2 font-medium">
                  Frame Rate
                </p>
                <div className="grid grid-cols-3 gap-2">
                  {FPS_OPTIONS.map((f) => (
                    <button
                      key={f}
                      type="button"
                      className={`py-2.5 rounded-xl border text-sm font-semibold transition-smooth ${
                        fps === f
                          ? "border-primary bg-primary/15 text-primary"
                          : "border-border/40 text-muted-foreground hover:border-primary/40"
                      }`}
                      onClick={() => setFps(f)}
                      data-ocid={`export.fps.${f}`}
                    >
                      {f} fps
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex items-center gap-2 px-3 py-2 bg-muted/30 rounded-xl border border-border/30">
                <span className="text-lg">🎬</span>
                <div>
                  <p className="text-xs font-medium">{projectTitle}</p>
                  <p className="text-xs text-muted-foreground">
                    Format: MP4 · {resolution} · {fps}fps · Watermark Free
                  </p>
                </div>
              </div>

              <Button
                type="button"
                className="w-full gradient-accent text-black font-bold text-sm"
                onClick={() => setStage("exporting")}
                data-ocid="export.export_button"
              >
                Export Video
              </Button>
            </motion.div>
          )}

          {stage === "exporting" && (
            <motion.div
              key="exporting"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="space-y-4 py-2"
            >
              <div className="text-center" data-ocid="export.loading_state">
                <motion.div
                  className="text-4xl mb-3"
                  animate={{ rotate: 360 }}
                  transition={{
                    repeat: Number.POSITIVE_INFINITY,
                    duration: 2,
                    ease: "linear",
                  }}
                >
                  ⚙️
                </motion.div>
                <p className="font-display font-semibold">Rendering…</p>
                <p className="text-xs text-muted-foreground mt-1">
                  {resolution} · {fps}fps · MP4
                </p>
              </div>
              <ProgressBar value={progress} showLabel size="lg" animated />
              <p className="text-center text-xs text-muted-foreground">
                This may take a few seconds
              </p>
            </motion.div>
          )}

          {stage === "done" && (
            <motion.div
              key="done"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="space-y-4 py-2"
            >
              <div className="text-center" data-ocid="export.success_state">
                <motion.div
                  className="text-5xl mb-3"
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ type: "spring", stiffness: 400, damping: 18 }}
                >
                  ✅
                </motion.div>
                <p className="font-display font-semibold text-primary">
                  Export Complete!
                </p>
                <p className="text-xs text-muted-foreground mt-1">
                  {resolution} · {fps}fps · MP4
                </p>
              </div>
              <Button
                type="button"
                className="w-full gradient-accent text-black font-bold"
                data-ocid="export.download_button"
              >
                ⬇ Download Video
              </Button>
              <div>
                <p className="text-xs text-muted-foreground mb-2 text-center">
                  Share to
                </p>
                <div className="grid grid-cols-4 gap-1.5">
                  {SHARE_APPS.map((app) => (
                    <button
                      key={app.name}
                      type="button"
                      className={`flex flex-col items-center gap-1 py-2 rounded-xl border text-xs transition-smooth ${app.color}`}
                      data-ocid={`export.share.${app.name.toLowerCase()}_button`}
                    >
                      <span>{app.emoji}</span>
                      <span className="text-[9px]">{app.name}</span>
                    </button>
                  ))}
                </div>
              </div>
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="w-full"
                onClick={reset}
                data-ocid="export.export_again_button"
              >
                Export Again
              </Button>
            </motion.div>
          )}
        </AnimatePresence>
      </DialogContent>
    </Dialog>
  );
}
