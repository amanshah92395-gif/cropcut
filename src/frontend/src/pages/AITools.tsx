import {
  CheckCircle,
  ChevronDown,
  Download,
  Lock,
  Pause,
  Play,
  Sparkles,
  X,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useCallback, useEffect, useRef, useState } from "react";
import { PageTransition } from "../components/PageTransition";
import { PremiumBadge } from "../components/PremiumBadge";
import { ProgressBar } from "../components/ProgressBar";
import { Button } from "../components/ui/button";
import { useAuth } from "../hooks/useAuth";
import type { AIToolStage } from "../types";

type ToolId = "captions" | "bg-remove" | "beautify" | "voice" | "thumbnail";

const WAVEFORM_BARS = Array.from({ length: 28 }, (_, i) => ({
  id: `wb${i}`,
  idleH: `${4 + Math.abs(Math.sin(i * 0.9)) * 6}px`,
  activeH: `${8 + Math.abs(Math.sin(i * 0.9)) * 10}px`,
}));

// ─── Toast system ──────────────────────────────────────────────────────────
interface Toast {
  id: number;
  message: string;
  type: "success" | "error";
}

let toastSeq = 0;
let toastDispatch: ((t: Toast) => void) | null = null;

function pushToast(message: string, type: "success" | "error" = "success") {
  toastDispatch?.({ id: ++toastSeq, message, type });
}

function ToastContainer() {
  const [toasts, setToasts] = useState<Toast[]>([]);

  useEffect(() => {
    toastDispatch = (t) => {
      setToasts((prev) => [...prev, t]);
      setTimeout(() => {
        setToasts((prev) => prev.filter((x) => x.id !== t.id));
      }, 4500);
    };
    return () => {
      toastDispatch = null;
    };
  }, []);

  return (
    <div
      className="fixed top-4 right-4 z-[100] flex flex-col gap-2 pointer-events-none"
      data-ocid="ai_tools.toast_container"
    >
      <AnimatePresence>
        {toasts.map((t) => (
          <motion.div
            key={t.id}
            initial={{ opacity: 0, x: 60, scale: 0.94 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            exit={{ opacity: 0, x: 60, scale: 0.92 }}
            transition={{ type: "spring", stiffness: 380, damping: 34 }}
            data-ocid="ai_tools.toast"
            className={`pointer-events-auto flex items-center gap-2.5 rounded-xl px-4 py-3 text-xs font-semibold shadow-lg border backdrop-blur-sm ${
              t.type === "success"
                ? "bg-primary/20 border-primary/40 text-primary"
                : "bg-destructive/20 border-destructive/40 text-destructive"
            }`}
          >
            {t.type === "success" ? (
              <CheckCircle size={14} className="flex-shrink-0" />
            ) : (
              <X size={14} className="flex-shrink-0" />
            )}
            {t.message}
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}

// ─── Multi-stage simulation hook ──────────────────────────────────────────
interface SimState {
  file: File | null;
  isProcessing: boolean;
  isDone: boolean;
  isApplied: boolean;
  currentStage: number;
  progress: number;
  secsRemaining: number;
}

function useStagedSim(stages: AIToolStage[]) {
  const [state, setState] = useState<SimState>({
    file: null,
    isProcessing: false,
    isDone: false,
    isApplied: false,
    currentStage: 0,
    progress: 0,
    secsRemaining: 0,
  });
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const totalMs = stages.reduce((sum, s) => sum + s.durationMs, 0);

  function clearTimer() {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
  }

  const setFile = useCallback((f: File | null) => {
    setState((s) => ({
      ...s,
      file: f,
      isDone: false,
      progress: 0,
      isApplied: false,
    }));
  }, []);

  function start() {
    clearTimer();
    const initialRemaining = Math.ceil(totalMs / 1000);
    setState((s) => ({
      ...s,
      isProcessing: true,
      isDone: false,
      isApplied: false,
      currentStage: 0,
      progress: 0,
      secsRemaining: initialRemaining,
    }));

    const TICK = 80;
    let elapsed = 0;

    timerRef.current = setInterval(() => {
      elapsed += TICK;

      let acc = 0;
      let stageIdx = 0;
      for (let i = 0; i < stages.length; i++) {
        if (elapsed <= acc + stages[i].durationMs) {
          stageIdx = i;
          break;
        }
        acc += stages[i].durationMs;
        stageIdx = i;
      }

      const globalProgress = Math.min(
        100,
        Math.round((elapsed / totalMs) * 100),
      );
      const remaining = Math.max(0, Math.ceil((totalMs - elapsed) / 1000));

      if (elapsed >= totalMs) {
        clearTimer();
        setState((s) => ({
          ...s,
          isProcessing: false,
          isDone: true,
          currentStage: stages.length - 1,
          progress: 100,
          secsRemaining: 0,
        }));
      } else {
        setState((s) => ({
          ...s,
          currentStage: stageIdx,
          progress: globalProgress,
          secsRemaining: remaining,
        }));
      }
    }, TICK);
  }

  function cancel() {
    clearTimer();
    setState({
      file: null,
      isProcessing: false,
      isDone: false,
      isApplied: false,
      currentStage: 0,
      progress: 0,
      secsRemaining: 0,
    });
    pushToast("Processing cancelled", "error");
  }

  function apply(successMessage: string) {
    setState((s) => ({ ...s, isApplied: true }));
    pushToast(successMessage, "success");
  }

  function discard() {
    setState({
      file: null,
      isProcessing: false,
      isDone: false,
      isApplied: false,
      currentStage: 0,
      progress: 0,
      secsRemaining: 0,
    });
  }

  // biome-ignore lint/correctness/useExhaustiveDependencies: cleanup-only effect
  useEffect(() => () => clearTimer(), []);

  return { ...state, stages, setFile, start, cancel, apply, discard };
}

// ─── Stage progress display ────────────────────────────────────────────────
function StageProgress({
  stages,
  currentStage,
  progress,
  secsRemaining,
  onCancel,
}: {
  stages: AIToolStage[];
  currentStage: number;
  progress: number;
  secsRemaining: number;
  onCancel: () => void;
}) {
  return (
    <div className="flex flex-col gap-3">
      <ProgressBar value={progress} size="md" animated />
      <div className="flex items-center justify-between">
        <span className="text-xs text-primary font-semibold">
          {stages[currentStage]?.label ?? "Processing…"}
        </span>
        <span className="text-[11px] text-muted-foreground">
          {secsRemaining > 0 ? `~${secsRemaining}s remaining` : "Almost done…"}
        </span>
      </div>
      <div className="flex gap-1.5 items-center">
        {stages.map((s, i) => (
          <div
            key={s.label}
            title={s.label}
            className={`h-1 flex-1 rounded-full transition-all duration-300 ${
              i < currentStage
                ? "gradient-accent opacity-100"
                : i === currentStage
                  ? "gradient-accent opacity-60"
                  : "bg-muted"
            }`}
          />
        ))}
      </div>
      <button
        type="button"
        onClick={onCancel}
        data-ocid="ai_tools.cancel_button"
        className="self-end text-[11px] text-muted-foreground hover:text-destructive transition-colors flex items-center gap-1"
      >
        <X size={11} /> Cancel
      </button>
    </div>
  );
}

// ─── Result action buttons ─────────────────────────────────────────────────
function ResultActions({
  onApply,
  onDiscard,
  applyLabel = "Apply to Project",
  applyOcid,
  discardOcid,
}: {
  onApply: () => void;
  onDiscard: () => void;
  applyLabel?: string;
  applyOcid: string;
  discardOcid: string;
}) {
  return (
    <div className="flex gap-2 mt-1">
      <Button
        type="button"
        className="flex-1 gradient-accent text-primary-foreground font-semibold"
        onClick={onApply}
        data-ocid={applyOcid}
      >
        <CheckCircle size={14} className="mr-1.5" /> {applyLabel}
      </Button>
      <Button
        type="button"
        variant="outline"
        className="flex-1 border-border text-muted-foreground hover:border-destructive/50 hover:text-destructive"
        onClick={onDiscard}
        data-ocid={discardOcid}
      >
        Discard
      </Button>
    </div>
  );
}

// ─── Applied state banner ─────────────────────────────────────────────────
function AppliedBanner({
  onDiscard,
  ocid,
}: { onDiscard: () => void; ocid: string }) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.96 }}
      animate={{ opacity: 1, scale: 1 }}
      className="rounded-xl border border-primary/40 bg-primary/10 p-4 flex items-center gap-3"
      data-ocid={ocid}
    >
      <div className="w-9 h-9 rounded-full gradient-accent flex items-center justify-center flex-shrink-0">
        <CheckCircle size={16} className="text-primary-foreground" />
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-xs font-bold text-primary">Applied to timeline!</p>
        <p className="text-[11px] text-muted-foreground mt-0.5">
          Result added to your project.
        </p>
      </div>
      <button
        type="button"
        onClick={onDiscard}
        aria-label="Dismiss"
        className="text-muted-foreground hover:text-foreground transition-colors"
      >
        <X size={14} />
      </button>
    </motion.div>
  );
}

// ─── File drop zone ────────────────────────────────────────────────────────
function FileDropZone({
  accept,
  label,
  file,
  onChange,
  ocid,
}: {
  accept: string;
  label: string;
  file: File | null;
  onChange: (f: File | null) => void;
  ocid: string;
}) {
  return (
    <label
      data-ocid={ocid}
      className="flex flex-col items-center justify-center gap-2 w-full rounded-xl border-2 border-dashed border-border hover:border-primary/60 transition-smooth cursor-pointer p-5 bg-muted/30"
    >
      <input
        type="file"
        accept={accept}
        className="hidden"
        onChange={(e) => onChange(e.target.files?.[0] ?? null)}
      />
      <div className="w-10 h-10 rounded-full bg-muted flex items-center justify-center">
        <Download size={18} className="text-primary rotate-180" />
      </div>
      <p className="text-xs text-muted-foreground text-center">
        {file ? (
          <span className="text-primary font-medium truncate max-w-[180px] block">
            {file.name}
          </span>
        ) : (
          label
        )}
      </p>
    </label>
  );
}

// ─── SRT mock ───────────────────────────────────────────────────────────────
const MOCK_SRT =
  "1\n00:00:01,000 --> 00:00:03,500\nWelcome to CropCut \u2014 the AI-powered editor.\n\n2\n00:00:04,000 --> 00:00:06,800\nTrim, cut, and export in seconds.\n\n3\n00:00:07,200 --> 00:00:09,500\nEnjoy professional results, every time.\n\n4\n00:00:10,100 --> 00:00:12,800\nShare directly to TikTok, Reels, and YouTube.\n\n5\n00:00:13,300 --> 00:00:15,900\nThanks for using CropCut.";

// ─── Auto Captions ───────────────────────────────────────────────────────────
const CAPTIONS_STAGES: AIToolStage[] = [
  { label: "Uploading video...", durationMs: 800 },
  { label: "Analyzing speech patterns...", durationMs: 1200 },
  { label: "Generating captions...", durationMs: 1500 },
  { label: "Formatting SRT output...", durationMs: 600 },
  { label: "Done!", durationMs: 400 },
];

function AutoCaptionsFlow() {
  const sim = useStagedSim(CAPTIONS_STAGES);
  return (
    <div
      className="flex flex-col gap-4 mt-4"
      data-ocid="ai_tools.captions.panel"
    >
      {!sim.isProcessing && !sim.isDone && !sim.isApplied && (
        <>
          <FileDropZone
            accept="video/*"
            label="Tap to upload a video file"
            file={sim.file}
            onChange={sim.setFile}
            ocid="ai_tools.captions.upload_button"
          />
          <Button
            type="button"
            className="w-full gradient-accent text-primary-foreground font-semibold"
            disabled={!sim.file}
            onClick={sim.start}
            data-ocid="ai_tools.captions.submit_button"
          >
            Generate Captions
          </Button>
        </>
      )}
      {sim.isProcessing && (
        <StageProgress
          stages={sim.stages}
          currentStage={sim.currentStage}
          progress={sim.progress}
          secsRemaining={sim.secsRemaining}
          onCancel={sim.cancel}
        />
      )}
      {sim.isDone && !sim.isApplied && (
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex flex-col gap-3"
          data-ocid="ai_tools.captions.success_state"
        >
          <div className="rounded-xl border border-primary/20 bg-muted/50 overflow-hidden">
            <div className="flex items-center gap-2 px-3 py-2 border-b border-border bg-muted">
              <div className="w-2 h-2 rounded-full gradient-accent" />
              <span className="text-[11px] font-mono font-semibold text-muted-foreground">
                captions.srt
              </span>
            </div>
            <textarea
              readOnly
              rows={6}
              value={MOCK_SRT}
              className="w-full bg-transparent border-none text-xs font-mono text-foreground p-3 resize-none outline-none"
            />
          </div>
          <button
            type="button"
            onClick={() => {
              const blob = new Blob([MOCK_SRT], { type: "text/plain" });
              const a = document.createElement("a");
              a.href = URL.createObjectURL(blob);
              a.download = "captions.srt";
              a.click();
            }}
            data-ocid="ai_tools.captions.download_button"
            className="text-[11px] text-primary hover:underline flex items-center gap-1 self-start"
          >
            <Download size={11} /> Download .srt
          </button>
          <ResultActions
            onApply={() => sim.apply("Caption applied to timeline!")}
            onDiscard={sim.discard}
            applyLabel="Apply to Project"
            applyOcid="ai_tools.captions.apply_button"
            discardOcid="ai_tools.captions.discard_button"
          />
        </motion.div>
      )}
      {sim.isApplied && (
        <AppliedBanner
          onDiscard={sim.discard}
          ocid="ai_tools.captions.applied_state"
        />
      )}
    </div>
  );
}

// ─── Background Remover ───────────────────────────────────────────────────
const BG_REMOVE_STAGES: AIToolStage[] = [
  { label: "Scanning foreground...", durationMs: 700 },
  { label: "Detecting edges...", durationMs: 1000 },
  { label: "Removing background...", durationMs: 1400 },
  { label: "Applying transparency...", durationMs: 800 },
  { label: "Finalizing...", durationMs: 500 },
];

function BackgroundRemoverFlow() {
  const sim = useStagedSim(BG_REMOVE_STAGES);
  const [showProcessed, setShowProcessed] = useState(false);

  useEffect(() => {
    if (sim.isDone) setShowProcessed(true);
  }, [sim.isDone]);

  return (
    <div
      className="flex flex-col gap-4 mt-4"
      data-ocid="ai_tools.bg_remove.panel"
    >
      {!sim.isProcessing && !sim.isDone && !sim.isApplied && (
        <>
          <FileDropZone
            accept="image/*"
            label="Tap to upload an image"
            file={sim.file}
            onChange={sim.setFile}
            ocid="ai_tools.bg_remove.upload_button"
          />
          <Button
            type="button"
            className="w-full gradient-accent text-primary-foreground font-semibold"
            disabled={!sim.file}
            onClick={sim.start}
            data-ocid="ai_tools.bg_remove.submit_button"
          >
            Remove Background
          </Button>
        </>
      )}
      {sim.isProcessing && (
        <StageProgress
          stages={sim.stages}
          currentStage={sim.currentStage}
          progress={sim.progress}
          secsRemaining={sim.secsRemaining}
          onCancel={sim.cancel}
        />
      )}
      {sim.isDone && !sim.isApplied && (
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex flex-col gap-3"
          data-ocid="ai_tools.bg_remove.success_state"
        >
          <div className="flex gap-2 rounded-xl overflow-hidden border border-border">
            <button
              type="button"
              onClick={() => setShowProcessed(false)}
              data-ocid="ai_tools.bg_remove.toggle_original"
              className={`flex-1 py-2 text-xs font-semibold transition-smooth ${
                !showProcessed
                  ? "gradient-accent text-primary-foreground"
                  : "bg-muted text-muted-foreground"
              }`}
            >
              Before
            </button>
            <button
              type="button"
              onClick={() => setShowProcessed(true)}
              data-ocid="ai_tools.bg_remove.toggle_processed"
              className={`flex-1 py-2 text-xs font-semibold transition-smooth ${
                showProcessed
                  ? "gradient-accent text-primary-foreground"
                  : "bg-muted text-muted-foreground"
              }`}
            >
              After
            </button>
          </div>
          <div
            className="rounded-xl overflow-hidden bg-muted relative"
            style={{ aspectRatio: "16/9" }}
          >
            <AnimatePresence mode="wait">
              {!showProcessed ? (
                <motion.div
                  key="original"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="absolute inset-0 flex items-center justify-center"
                  style={{
                    background:
                      "linear-gradient(135deg, oklch(0.25 0.04 142) 0%, oklch(0.18 0.03 160) 100%)",
                  }}
                >
                  <div className="flex flex-col items-center gap-2">
                    <div className="w-16 h-16 rounded-full bg-muted/60 border border-border" />
                    <p className="text-[10px] text-muted-foreground">
                      Original
                    </p>
                  </div>
                </motion.div>
              ) : (
                <motion.div
                  key="processed"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="absolute inset-0 flex items-center justify-center"
                  style={{
                    background:
                      "repeating-conic-gradient(oklch(0.28 0.02 142) 0% 25%, oklch(0.22 0.01 142) 0% 50%) 0 0 / 16px 16px",
                  }}
                >
                  <div className="flex flex-col items-center gap-2">
                    <div className="w-20 h-20 rounded-full gradient-accent opacity-85" />
                    <p className="text-[10px] text-primary font-semibold">
                      Background removed ✓
                    </p>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
          <ResultActions
            onApply={() => sim.apply("Background removed & applied!")}
            onDiscard={sim.discard}
            applyOcid="ai_tools.bg_remove.apply_button"
            discardOcid="ai_tools.bg_remove.discard_button"
          />
        </motion.div>
      )}
      {sim.isApplied && (
        <AppliedBanner
          onDiscard={sim.discard}
          ocid="ai_tools.bg_remove.applied_state"
        />
      )}
    </div>
  );
}

// ─── Face Beautify ────────────────────────────────────────────────────────
const BEAUTIFY_STAGES: AIToolStage[] = [
  { label: "Loading model...", durationMs: 700 },
  { label: "Detecting faces...", durationMs: 800 },
  { label: "Applying enhancement...", durationMs: 1100 },
  { label: "Smoothing skin...", durationMs: 900 },
  { label: "Done!", durationMs: 400 },
];

function FaceBeautifyFlow() {
  const sim = useStagedSim(BEAUTIFY_STAGES);
  const [showProcessed, setShowProcessed] = useState(false);

  useEffect(() => {
    if (sim.isDone) setShowProcessed(true);
  }, [sim.isDone]);

  return (
    <div
      className="flex flex-col gap-4 mt-4"
      data-ocid="ai_tools.beautify.panel"
    >
      {!sim.isProcessing && !sim.isDone && !sim.isApplied && (
        <>
          <FileDropZone
            accept="image/*"
            label="Tap to upload a portrait photo"
            file={sim.file}
            onChange={sim.setFile}
            ocid="ai_tools.beautify.upload_button"
          />
          <Button
            type="button"
            className="w-full gradient-accent text-primary-foreground font-semibold"
            disabled={!sim.file}
            onClick={sim.start}
            data-ocid="ai_tools.beautify.submit_button"
          >
            Enhance Face
          </Button>
        </>
      )}
      {sim.isProcessing && (
        <StageProgress
          stages={sim.stages}
          currentStage={sim.currentStage}
          progress={sim.progress}
          secsRemaining={sim.secsRemaining}
          onCancel={sim.cancel}
        />
      )}
      {sim.isDone && !sim.isApplied && (
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex flex-col gap-3"
          data-ocid="ai_tools.beautify.success_state"
        >
          <div className="flex gap-2 rounded-xl overflow-hidden border border-border">
            <button
              type="button"
              onClick={() => setShowProcessed(false)}
              data-ocid="ai_tools.beautify.toggle_original"
              className={`flex-1 py-2 text-xs font-semibold transition-smooth ${
                !showProcessed
                  ? "gradient-accent text-primary-foreground"
                  : "bg-muted text-muted-foreground"
              }`}
            >
              Before
            </button>
            <button
              type="button"
              onClick={() => setShowProcessed(true)}
              data-ocid="ai_tools.beautify.toggle_processed"
              className={`flex-1 py-2 text-xs font-semibold transition-smooth ${
                showProcessed
                  ? "gradient-accent text-primary-foreground"
                  : "bg-muted text-muted-foreground"
              }`}
            >
              After
            </button>
          </div>
          <div
            className="rounded-xl overflow-hidden bg-muted relative flex items-center justify-center"
            style={{ aspectRatio: "1/1" }}
          >
            <AnimatePresence mode="wait">
              {!showProcessed ? (
                <motion.div
                  key="before"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="absolute inset-0 flex items-center justify-center"
                >
                  <div className="flex flex-col items-center gap-2">
                    <div className="w-20 h-20 rounded-full bg-muted/80 border-2 border-border" />
                    <p className="text-[10px] text-muted-foreground">
                      Original portrait
                    </p>
                  </div>
                </motion.div>
              ) : (
                <motion.div
                  key="after"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="absolute inset-0 flex items-center justify-center"
                  style={{
                    background:
                      "radial-gradient(ellipse at center, oklch(0.25 0.06 142 / 0.4) 0%, transparent 70%)",
                  }}
                >
                  <div className="flex flex-col items-center gap-2">
                    <div
                      className="w-20 h-20 rounded-full gradient-accent opacity-80"
                      style={{
                        filter: "blur(0.5px) brightness(1.08)",
                        boxShadow: "0 0 24px oklch(0.72 0.196 142 / 0.5)",
                      }}
                    />
                    <p className="text-[10px] text-primary font-semibold">
                      ✨ Enhanced
                    </p>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
          <ResultActions
            onApply={() => sim.apply("Face enhancement applied!")}
            onDiscard={sim.discard}
            applyOcid="ai_tools.beautify.apply_button"
            discardOcid="ai_tools.beautify.discard_button"
          />
        </motion.div>
      )}
      {sim.isApplied && (
        <AppliedBanner
          onDiscard={sim.discard}
          ocid="ai_tools.beautify.applied_state"
        />
      )}
    </div>
  );
}

// ─── Voice Changer ────────────────────────────────────────────────────────
const VOICE_EFFECTS = ["Deep", "High", "Robotic", "Echo"] as const;
type VoiceEffect = (typeof VOICE_EFFECTS)[number];

const VOICE_STAGES: AIToolStage[] = [
  { label: "Processing audio...", durationMs: 700 },
  { label: "Extracting frequencies...", durationMs: 1000 },
  { label: "Applying effect...", durationMs: 1200 },
  { label: "Rendering output...", durationMs: 900 },
  { label: "Done!", durationMs: 400 },
];

function VoiceChangerFlow() {
  const sim = useStagedSim(VOICE_STAGES);
  const [effect, setEffect] = useState<VoiceEffect>("Robotic");
  const [isPlaying, setIsPlaying] = useState(false);
  const playTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  function handlePlay() {
    setIsPlaying((p) => !p);
    if (playTimerRef.current) clearTimeout(playTimerRef.current);
    if (!isPlaying) {
      playTimerRef.current = setTimeout(() => setIsPlaying(false), 4000);
    }
  }

  useEffect(
    () => () => {
      if (playTimerRef.current) clearTimeout(playTimerRef.current);
    },
    [],
  );

  return (
    <div className="flex flex-col gap-4 mt-4" data-ocid="ai_tools.voice.panel">
      {!sim.isProcessing && !sim.isDone && !sim.isApplied && (
        <>
          <FileDropZone
            accept="audio/*,video/*"
            label="Tap to upload audio or video"
            file={sim.file}
            onChange={sim.setFile}
            ocid="ai_tools.voice.upload_button"
          />
          <div className="grid grid-cols-4 gap-2">
            {VOICE_EFFECTS.map((e) => (
              <button
                key={e}
                type="button"
                onClick={() => setEffect(e)}
                data-ocid={`ai_tools.voice.effect_${e.toLowerCase()}`}
                className={`py-2.5 rounded-xl text-xs font-bold border transition-smooth ${
                  effect === e
                    ? "gradient-accent text-primary-foreground border-transparent"
                    : "bg-muted text-muted-foreground border-border hover:border-primary/40"
                }`}
              >
                {e}
              </button>
            ))}
          </div>
          <Button
            type="button"
            className="w-full gradient-accent text-primary-foreground font-semibold"
            disabled={!sim.file}
            onClick={sim.start}
            data-ocid="ai_tools.voice.submit_button"
          >
            Apply {effect} Effect
          </Button>
        </>
      )}
      {sim.isProcessing && (
        <StageProgress
          stages={sim.stages}
          currentStage={sim.currentStage}
          progress={sim.progress}
          secsRemaining={sim.secsRemaining}
          onCancel={sim.cancel}
        />
      )}
      {sim.isDone && !sim.isApplied && (
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex flex-col gap-3"
          data-ocid="ai_tools.voice.success_state"
        >
          <div className="rounded-xl bg-muted border border-border p-4 flex items-center gap-3">
            <button
              type="button"
              onClick={handlePlay}
              data-ocid="ai_tools.voice.play_toggle"
              className="w-11 h-11 rounded-full gradient-accent flex items-center justify-center flex-shrink-0 transition-smooth hover:scale-105"
              style={{ boxShadow: "0 0 16px oklch(0.72 0.196 142 / 0.4)" }}
            >
              {isPlaying ? (
                <Pause size={15} className="text-primary-foreground" />
              ) : (
                <Play size={15} className="text-primary-foreground ml-0.5" />
              )}
            </button>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-semibold text-foreground truncate">
                voice_{effect.toLowerCase()}_output.mp3
              </p>
              <div className="flex items-end gap-0.5 mt-2 h-5">
                {WAVEFORM_BARS.map((bar) => (
                  <div
                    key={bar.id}
                    className={`rounded-full transition-all duration-150 ${
                      isPlaying ? "gradient-accent" : "bg-border"
                    }`}
                    style={{
                      width: 2,
                      height: isPlaying ? bar.activeH : bar.idleH,
                    }}
                  />
                ))}
              </div>
            </div>
            <div className="flex-shrink-0 rounded-lg bg-primary/10 border border-primary/30 px-2 py-1">
              <span className="text-[10px] text-primary font-bold">
                {effect}
              </span>
            </div>
          </div>
          <ResultActions
            onApply={() => sim.apply(`${effect} voice effect applied!`)}
            onDiscard={sim.discard}
            applyLabel="Apply Effect"
            applyOcid="ai_tools.voice.apply_button"
            discardOcid="ai_tools.voice.discard_button"
          />
        </motion.div>
      )}
      {sim.isApplied && (
        <AppliedBanner
          onDiscard={sim.discard}
          ocid="ai_tools.voice.applied_state"
        />
      )}
    </div>
  );
}

// ─── Thumbnail Maker ──────────────────────────────────────────────────────
const THUMB_GRADIENTS = [
  "linear-gradient(135deg, oklch(0.72 0.196 142), oklch(0.45 0.15 200))",
  "linear-gradient(135deg, oklch(0.55 0.22 280), oklch(0.72 0.196 142))",
  "linear-gradient(135deg, oklch(0.68 0.19 22), oklch(0.72 0.196 142))",
];

const THUMBNAIL_STAGES: AIToolStage[] = [
  { label: "Extracting frames...", durationMs: 800 },
  { label: "Analyzing composition...", durationMs: 1000 },
  { label: "Generating thumbnails...", durationMs: 1200 },
  { label: "Optimizing quality...", durationMs: 700 },
  { label: "Done!", durationMs: 400 },
];

function ThumbnailMakerFlow() {
  const sim = useStagedSim(THUMBNAIL_STAGES);
  const [projectName, setProjectName] = useState("");
  const [selected, setSelected] = useState<number | null>(null);

  useEffect(() => {
    if (sim.isDone) setSelected(0);
  }, [sim.isDone]);

  function handleGenerate() {
    if (!projectName.trim() || sim.isProcessing) return;
    sim.setFile(new File(["mock"], "project.txt"));
    setTimeout(() => sim.start(), 0);
  }

  return (
    <div
      className="flex flex-col gap-4 mt-4"
      data-ocid="ai_tools.thumbnail.panel"
    >
      {!sim.isProcessing && !sim.isDone && !sim.isApplied && (
        <>
          <input
            type="text"
            placeholder="Enter your project / video name…"
            value={projectName}
            onChange={(e) => setProjectName(e.target.value)}
            data-ocid="ai_tools.thumbnail.input"
            className="w-full rounded-xl bg-muted border border-border text-sm text-foreground placeholder:text-muted-foreground px-4 py-3 outline-none focus:border-primary/60 transition-smooth"
          />
          <Button
            type="button"
            className="w-full gradient-accent text-primary-foreground font-semibold"
            disabled={!projectName.trim()}
            onClick={handleGenerate}
            data-ocid="ai_tools.thumbnail.submit_button"
          >
            Generate Thumbnails
          </Button>
        </>
      )}
      {sim.isProcessing && (
        <StageProgress
          stages={sim.stages}
          currentStage={sim.currentStage}
          progress={sim.progress}
          secsRemaining={sim.secsRemaining}
          onCancel={sim.cancel}
        />
      )}
      {sim.isDone && !sim.isApplied && (
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex flex-col gap-3"
          data-ocid="ai_tools.thumbnail.success_state"
        >
          <p className="text-xs text-muted-foreground">
            Pick your favourite thumbnail:
          </p>
          <div className="grid grid-cols-3 gap-2">
            {THUMB_GRADIENTS.map((grad, i) => (
              <button
                // biome-ignore lint/suspicious/noArrayIndexKey: static 3-item list
                key={i}
                type="button"
                onClick={() => setSelected(i)}
                data-ocid={`ai_tools.thumbnail.variant.${i + 1}`}
                className={`rounded-xl overflow-hidden border-2 transition-smooth relative ${
                  selected === i
                    ? "border-primary"
                    : "border-transparent opacity-75 hover:opacity-100"
                }`}
                style={{ aspectRatio: "16/9" }}
              >
                <div
                  className="w-full h-full flex items-end p-2"
                  style={{ background: grad }}
                >
                  <p className="text-[9px] font-bold text-white/90 leading-tight truncate">
                    {projectName || "My Video"}
                  </p>
                </div>
                {selected === i && (
                  <div className="absolute top-1 right-1 w-4 h-4 rounded-full bg-primary flex items-center justify-center">
                    <CheckCircle
                      size={10}
                      className="text-primary-foreground"
                    />
                  </div>
                )}
              </button>
            ))}
          </div>
          <ResultActions
            onApply={() =>
              sim.apply(`Thumbnail #${(selected ?? 0) + 1} applied to project!`)
            }
            onDiscard={sim.discard}
            applyLabel={`Use Thumbnail ${selected !== null ? `#${selected + 1}` : ""}`}
            applyOcid="ai_tools.thumbnail.apply_button"
            discardOcid="ai_tools.thumbnail.discard_button"
          />
        </motion.div>
      )}
      {sim.isApplied && (
        <AppliedBanner
          onDiscard={sim.discard}
          ocid="ai_tools.thumbnail.applied_state"
        />
      )}
    </div>
  );
}

// ─── Tool definitions ──────────────────────────────────────────────────────────
const TOOLS: {
  id: ToolId;
  emoji: string;
  name: string;
  desc: string;
  isPremium: boolean;
  flow: React.FC;
}[] = [
  {
    id: "captions",
    emoji: "🎙️",
    name: "Auto Captions",
    desc: "Generate accurate subtitles from any video in seconds",
    isPremium: false,
    flow: AutoCaptionsFlow,
  },
  {
    id: "bg-remove",
    emoji: "🖼️",
    name: "Background Remover",
    desc: "Erase any background with one tap",
    isPremium: false,
    flow: BackgroundRemoverFlow,
  },
  {
    id: "beautify",
    emoji: "✨",
    name: "Face Beautify",
    desc: "AI skin smoothing and facial enhancement",
    isPremium: false,
    flow: FaceBeautifyFlow,
  },
  {
    id: "voice",
    emoji: "🎤",
    name: "Voice Changer",
    desc: "Transform your voice with studio-grade effects",
    isPremium: true,
    flow: VoiceChangerFlow,
  },
  {
    id: "thumbnail",
    emoji: "🎨",
    name: "Thumbnail Maker",
    desc: "Auto-generate scroll-stopping thumbnails",
    isPremium: true,
    flow: ThumbnailMakerFlow,
  },
];

// ─── Auth gate ─────────────────────────────────────────────────────────────
function AuthGate({ onLogin }: { onLogin: () => void }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className="mt-6 rounded-2xl border border-primary/20 bg-card p-6 flex flex-col items-center gap-4 text-center"
      data-ocid="ai_tools.auth_gate"
    >
      <div className="w-14 h-14 rounded-full gradient-accent flex items-center justify-center">
        <Lock size={24} className="text-primary-foreground" />
      </div>
      <div>
        <p className="text-base font-display font-bold text-foreground">
          Login to Use AI Tools
        </p>
        <p className="text-xs text-muted-foreground mt-1 leading-relaxed">
          Sign in with Internet Identity to unlock all AI-powered features.
        </p>
      </div>
      <Button
        type="button"
        className="w-full gradient-accent text-primary-foreground font-semibold"
        onClick={onLogin}
        data-ocid="ai_tools.login_button"
      >
        <Sparkles size={14} className="mr-2" /> Login Free
      </Button>
    </motion.div>
  );
}

// ─── Main Page ─────────────────────────────────────────────────────────────
export function AITools() {
  const { isAuthenticated, login } = useAuth();
  const [activeId, setActiveId] = useState<ToolId | null>(null);

  function toggleTool(id: ToolId) {
    setActiveId((prev) => (prev === id ? null : id));
  }

  return (
    <PageTransition className="min-h-screen pb-6">
      <ToastContainer />

      {/* Sticky Header */}
      <header
        className="sticky top-0 z-30 bg-card border-b border-border px-4 pt-12 pb-4"
        data-ocid="ai_tools.header"
      >
        <div className="flex items-center gap-2">
          <Sparkles size={20} className="text-primary" />
          <h1 className="text-xl font-display font-bold ai-gradient-text">
            AI Tools
          </h1>
        </div>
        <p className="text-xs text-muted-foreground mt-0.5">Powered by AI</p>
      </header>

      <div className="px-4 pt-5 pb-2">
        {/* Hero banner */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.05 }}
          className="relative rounded-2xl overflow-hidden gradient-accent p-5 mb-5"
          data-ocid="ai_tools.hero_banner"
        >
          <div
            className="absolute inset-0 pointer-events-none opacity-20"
            style={{
              background:
                "radial-gradient(ellipse at 20% 50%, white, transparent 60%)",
            }}
          />
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-white/20 flex items-center justify-center flex-shrink-0">
              <Sparkles size={22} className="text-white" />
            </div>
            <div className="min-w-0">
              <p className="text-sm font-display font-bold text-white leading-tight">
                AI Studio — 5 Tools
              </p>
              <p className="text-[11px] text-white/75 mt-0.5 leading-relaxed">
                Save hours of editing with AI. Tap any tool below to get
                started.
              </p>
            </div>
          </div>
        </motion.div>

        {/* Auth gate */}
        {!isAuthenticated && <AuthGate onLogin={login} />}

        {/* Authenticated tools */}
        {isAuthenticated && (
          <div className="flex flex-col gap-3">
            {TOOLS.map((tool, i) => {
              const isOpen = activeId === tool.id;
              const Flow = tool.flow;
              return (
                <motion.div
                  key={tool.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.06 }}
                  data-ocid={`ai_tools.card.${i + 1}`}
                  className={`rounded-2xl border bg-card transition-smooth overflow-hidden ${
                    isOpen
                      ? "border-primary/60 shadow-[0_0_0_1px_oklch(0.72_0.196_142/0.3),0_4px_24px_oklch(0.72_0.196_142/0.15)]"
                      : "border-border hover:border-primary/30 hover:shadow-[0_0_0_1px_oklch(0.72_0.196_142/0.15)]"
                  }`}
                >
                  <button
                    type="button"
                    className="w-full flex items-center gap-3 p-4 cursor-pointer"
                    onClick={() => toggleTool(tool.id)}
                    data-ocid={`ai_tools.card_toggle.${i + 1}`}
                  >
                    <div className="w-11 h-11 rounded-xl bg-muted flex items-center justify-center text-2xl flex-shrink-0">
                      {tool.emoji}
                    </div>
                    <div className="flex-1 min-w-0 text-left">
                      <div className="flex items-center gap-2">
                        <p className="text-sm font-semibold text-foreground leading-tight">
                          {tool.name}
                        </p>
                        {tool.isPremium && <PremiumBadge size="sm" />}
                      </div>
                      <p className="text-[11px] text-muted-foreground mt-0.5 leading-relaxed line-clamp-2">
                        {tool.desc}
                      </p>
                    </div>
                    <div
                      className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center transition-smooth ${
                        isOpen ? "gradient-accent" : "bg-muted"
                      }`}
                    >
                      {isOpen ? (
                        <X size={14} className="text-primary-foreground" />
                      ) : (
                        <ChevronDown
                          size={14}
                          className="text-muted-foreground"
                        />
                      )}
                    </div>
                  </button>

                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        key="flow"
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.3, ease: [0.4, 0, 0.2, 1] }}
                        className="overflow-hidden"
                      >
                        <div className="px-4 pb-5 border-t border-border">
                          <Flow />
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </motion.div>
              );
            })}
          </div>
        )}

        {/* Unauthenticated blurred preview */}
        {!isAuthenticated && (
          <div
            className="mt-6 grid grid-cols-2 gap-3 pointer-events-none select-none opacity-40"
            aria-hidden="true"
          >
            {TOOLS.map((tool) => (
              <div
                key={tool.id}
                className="rounded-2xl border border-border bg-card p-4 flex flex-col gap-3"
              >
                <div className="flex items-start justify-between">
                  <div className="w-10 h-10 rounded-xl bg-muted flex items-center justify-center text-xl">
                    {tool.emoji}
                  </div>
                  {tool.isPremium && <PremiumBadge size="sm" />}
                </div>
                <div>
                  <p className="text-sm font-semibold text-foreground leading-tight">
                    {tool.name}
                  </p>
                  <p className="text-[11px] text-muted-foreground mt-0.5 line-clamp-2">
                    {tool.desc}
                  </p>
                </div>
                <div className="mt-auto rounded-lg gradient-accent py-2 text-center text-xs font-semibold text-primary-foreground">
                  Try It
                </div>
              </div>
            ))}
          </div>
        )}

        <div className="h-8" />
      </div>
    </PageTransition>
  );
}
