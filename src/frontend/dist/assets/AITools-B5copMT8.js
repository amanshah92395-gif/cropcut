import { c as createLucideIcon, r as reactExports, j as jsxRuntimeExports, S as Sparkles, m as motion, A as AnimatePresence } from "./index-BCxknQoB.js";
import { P as PageTransition } from "./PageTransition-C3cIu1_l.js";
import { P as PremiumBadge } from "./PremiumBadge-CbTeeTFn.js";
import { C as ChevronDown, D as Download, a as Pause, b as Play, P as ProgressBar } from "./ProgressBar-B5A8E084.js";
import { B as Button } from "./button-yGdcMVuM.js";
import { u as useAuth } from "./useAuth-DyQiwwkj.js";
import { X } from "./x-DaLiTRvH.js";
/**
 * @license lucide-react v0.511.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const __iconNode$1 = [
  ["path", { d: "M21.801 10A10 10 0 1 1 17 3.335", key: "yps3ct" }],
  ["path", { d: "m9 11 3 3L22 4", key: "1pflzl" }]
];
const CircleCheckBig = createLucideIcon("circle-check-big", __iconNode$1);
/**
 * @license lucide-react v0.511.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const __iconNode = [
  ["rect", { width: "18", height: "11", x: "3", y: "11", rx: "2", ry: "2", key: "1w4ew1" }],
  ["path", { d: "M7 11V7a5 5 0 0 1 10 0v4", key: "fwvmzm" }]
];
const Lock = createLucideIcon("lock", __iconNode);
const WAVEFORM_BARS = Array.from({ length: 28 }, (_, i) => ({
  id: `wb${i}`,
  idleH: `${4 + Math.abs(Math.sin(i * 0.9)) * 6}px`,
  activeH: `${8 + Math.abs(Math.sin(i * 0.9)) * 10}px`
}));
let toastSeq = 0;
let toastDispatch = null;
function pushToast(message, type = "success") {
  toastDispatch == null ? void 0 : toastDispatch({ id: ++toastSeq, message, type });
}
function ToastContainer() {
  const [toasts, setToasts] = reactExports.useState([]);
  reactExports.useEffect(() => {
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
  return /* @__PURE__ */ jsxRuntimeExports.jsx(
    "div",
    {
      className: "fixed top-4 right-4 z-[100] flex flex-col gap-2 pointer-events-none",
      "data-ocid": "ai_tools.toast_container",
      children: /* @__PURE__ */ jsxRuntimeExports.jsx(AnimatePresence, { children: toasts.map((t) => /* @__PURE__ */ jsxRuntimeExports.jsxs(
        motion.div,
        {
          initial: { opacity: 0, x: 60, scale: 0.94 },
          animate: { opacity: 1, x: 0, scale: 1 },
          exit: { opacity: 0, x: 60, scale: 0.92 },
          transition: { type: "spring", stiffness: 380, damping: 34 },
          "data-ocid": "ai_tools.toast",
          className: `pointer-events-auto flex items-center gap-2.5 rounded-xl px-4 py-3 text-xs font-semibold shadow-lg border backdrop-blur-sm ${t.type === "success" ? "bg-primary/20 border-primary/40 text-primary" : "bg-destructive/20 border-destructive/40 text-destructive"}`,
          children: [
            t.type === "success" ? /* @__PURE__ */ jsxRuntimeExports.jsx(CircleCheckBig, { size: 14, className: "flex-shrink-0" }) : /* @__PURE__ */ jsxRuntimeExports.jsx(X, { size: 14, className: "flex-shrink-0" }),
            t.message
          ]
        },
        t.id
      )) })
    }
  );
}
function useStagedSim(stages) {
  const [state, setState] = reactExports.useState({
    file: null,
    isProcessing: false,
    isDone: false,
    isApplied: false,
    currentStage: 0,
    progress: 0,
    secsRemaining: 0
  });
  const timerRef = reactExports.useRef(null);
  const totalMs = stages.reduce((sum, s) => sum + s.durationMs, 0);
  function clearTimer() {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
  }
  const setFile = reactExports.useCallback((f) => {
    setState((s) => ({
      ...s,
      file: f,
      isDone: false,
      progress: 0,
      isApplied: false
    }));
  }, []);
  function start() {
    clearTimer();
    const initialRemaining = Math.ceil(totalMs / 1e3);
    setState((s) => ({
      ...s,
      isProcessing: true,
      isDone: false,
      isApplied: false,
      currentStage: 0,
      progress: 0,
      secsRemaining: initialRemaining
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
        Math.round(elapsed / totalMs * 100)
      );
      const remaining = Math.max(0, Math.ceil((totalMs - elapsed) / 1e3));
      if (elapsed >= totalMs) {
        clearTimer();
        setState((s) => ({
          ...s,
          isProcessing: false,
          isDone: true,
          currentStage: stages.length - 1,
          progress: 100,
          secsRemaining: 0
        }));
      } else {
        setState((s) => ({
          ...s,
          currentStage: stageIdx,
          progress: globalProgress,
          secsRemaining: remaining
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
      secsRemaining: 0
    });
    pushToast("Processing cancelled", "error");
  }
  function apply(successMessage) {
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
      secsRemaining: 0
    });
  }
  reactExports.useEffect(() => () => clearTimer(), []);
  return { ...state, stages, setFile, start, cancel, apply, discard };
}
function StageProgress({
  stages,
  currentStage,
  progress,
  secsRemaining,
  onCancel
}) {
  var _a;
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex flex-col gap-3", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsx(ProgressBar, { value: progress, size: "md", animated: true }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center justify-between", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-xs text-primary font-semibold", children: ((_a = stages[currentStage]) == null ? void 0 : _a.label) ?? "Processing…" }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-[11px] text-muted-foreground", children: secsRemaining > 0 ? `~${secsRemaining}s remaining` : "Almost done…" })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "flex gap-1.5 items-center", children: stages.map((s, i) => /* @__PURE__ */ jsxRuntimeExports.jsx(
      "div",
      {
        title: s.label,
        className: `h-1 flex-1 rounded-full transition-all duration-300 ${i < currentStage ? "gradient-accent opacity-100" : i === currentStage ? "gradient-accent opacity-60" : "bg-muted"}`
      },
      s.label
    )) }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs(
      "button",
      {
        type: "button",
        onClick: onCancel,
        "data-ocid": "ai_tools.cancel_button",
        className: "self-end text-[11px] text-muted-foreground hover:text-destructive transition-colors flex items-center gap-1",
        children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(X, { size: 11 }),
          " Cancel"
        ]
      }
    )
  ] });
}
function ResultActions({
  onApply,
  onDiscard,
  applyLabel = "Apply to Project",
  applyOcid,
  discardOcid
}) {
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex gap-2 mt-1", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsxs(
      Button,
      {
        type: "button",
        className: "flex-1 gradient-accent text-primary-foreground font-semibold",
        onClick: onApply,
        "data-ocid": applyOcid,
        children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(CircleCheckBig, { size: 14, className: "mr-1.5" }),
          " ",
          applyLabel
        ]
      }
    ),
    /* @__PURE__ */ jsxRuntimeExports.jsx(
      Button,
      {
        type: "button",
        variant: "outline",
        className: "flex-1 border-border text-muted-foreground hover:border-destructive/50 hover:text-destructive",
        onClick: onDiscard,
        "data-ocid": discardOcid,
        children: "Discard"
      }
    )
  ] });
}
function AppliedBanner({
  onDiscard,
  ocid
}) {
  return /* @__PURE__ */ jsxRuntimeExports.jsxs(
    motion.div,
    {
      initial: { opacity: 0, scale: 0.96 },
      animate: { opacity: 1, scale: 1 },
      className: "rounded-xl border border-primary/40 bg-primary/10 p-4 flex items-center gap-3",
      "data-ocid": ocid,
      children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "w-9 h-9 rounded-full gradient-accent flex items-center justify-center flex-shrink-0", children: /* @__PURE__ */ jsxRuntimeExports.jsx(CircleCheckBig, { size: 16, className: "text-primary-foreground" }) }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex-1 min-w-0", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-xs font-bold text-primary", children: "Applied to timeline!" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-[11px] text-muted-foreground mt-0.5", children: "Result added to your project." })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          "button",
          {
            type: "button",
            onClick: onDiscard,
            "aria-label": "Dismiss",
            className: "text-muted-foreground hover:text-foreground transition-colors",
            children: /* @__PURE__ */ jsxRuntimeExports.jsx(X, { size: 14 })
          }
        )
      ]
    }
  );
}
function FileDropZone({
  accept,
  label,
  file,
  onChange,
  ocid
}) {
  return /* @__PURE__ */ jsxRuntimeExports.jsxs(
    "label",
    {
      "data-ocid": ocid,
      className: "flex flex-col items-center justify-center gap-2 w-full rounded-xl border-2 border-dashed border-border hover:border-primary/60 transition-smooth cursor-pointer p-5 bg-muted/30",
      children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          "input",
          {
            type: "file",
            accept,
            className: "hidden",
            onChange: (e) => {
              var _a;
              return onChange(((_a = e.target.files) == null ? void 0 : _a[0]) ?? null);
            }
          }
        ),
        /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "w-10 h-10 rounded-full bg-muted flex items-center justify-center", children: /* @__PURE__ */ jsxRuntimeExports.jsx(Download, { size: 18, className: "text-primary rotate-180" }) }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-xs text-muted-foreground text-center", children: file ? /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-primary font-medium truncate max-w-[180px] block", children: file.name }) : label })
      ]
    }
  );
}
const MOCK_SRT = "1\n00:00:01,000 --> 00:00:03,500\nWelcome to CropCut — the AI-powered editor.\n\n2\n00:00:04,000 --> 00:00:06,800\nTrim, cut, and export in seconds.\n\n3\n00:00:07,200 --> 00:00:09,500\nEnjoy professional results, every time.\n\n4\n00:00:10,100 --> 00:00:12,800\nShare directly to TikTok, Reels, and YouTube.\n\n5\n00:00:13,300 --> 00:00:15,900\nThanks for using CropCut.";
const CAPTIONS_STAGES = [
  { label: "Uploading video...", durationMs: 800 },
  { label: "Analyzing speech patterns...", durationMs: 1200 },
  { label: "Generating captions...", durationMs: 1500 },
  { label: "Formatting SRT output...", durationMs: 600 },
  { label: "Done!", durationMs: 400 }
];
function AutoCaptionsFlow() {
  const sim = useStagedSim(CAPTIONS_STAGES);
  return /* @__PURE__ */ jsxRuntimeExports.jsxs(
    "div",
    {
      className: "flex flex-col gap-4 mt-4",
      "data-ocid": "ai_tools.captions.panel",
      children: [
        !sim.isProcessing && !sim.isDone && !sim.isApplied && /* @__PURE__ */ jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            FileDropZone,
            {
              accept: "video/*",
              label: "Tap to upload a video file",
              file: sim.file,
              onChange: sim.setFile,
              ocid: "ai_tools.captions.upload_button"
            }
          ),
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            Button,
            {
              type: "button",
              className: "w-full gradient-accent text-primary-foreground font-semibold",
              disabled: !sim.file,
              onClick: sim.start,
              "data-ocid": "ai_tools.captions.submit_button",
              children: "Generate Captions"
            }
          )
        ] }),
        sim.isProcessing && /* @__PURE__ */ jsxRuntimeExports.jsx(
          StageProgress,
          {
            stages: sim.stages,
            currentStage: sim.currentStage,
            progress: sim.progress,
            secsRemaining: sim.secsRemaining,
            onCancel: sim.cancel
          }
        ),
        sim.isDone && !sim.isApplied && /* @__PURE__ */ jsxRuntimeExports.jsxs(
          motion.div,
          {
            initial: { opacity: 0, y: 8 },
            animate: { opacity: 1, y: 0 },
            className: "flex flex-col gap-3",
            "data-ocid": "ai_tools.captions.success_state",
            children: [
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "rounded-xl border border-primary/20 bg-muted/50 overflow-hidden", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2 px-3 py-2 border-b border-border bg-muted", children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "w-2 h-2 rounded-full gradient-accent" }),
                  /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-[11px] font-mono font-semibold text-muted-foreground", children: "captions.srt" })
                ] }),
                /* @__PURE__ */ jsxRuntimeExports.jsx(
                  "textarea",
                  {
                    readOnly: true,
                    rows: 6,
                    value: MOCK_SRT,
                    className: "w-full bg-transparent border-none text-xs font-mono text-foreground p-3 resize-none outline-none"
                  }
                )
              ] }),
              /* @__PURE__ */ jsxRuntimeExports.jsxs(
                "button",
                {
                  type: "button",
                  onClick: () => {
                    const blob = new Blob([MOCK_SRT], { type: "text/plain" });
                    const a = document.createElement("a");
                    a.href = URL.createObjectURL(blob);
                    a.download = "captions.srt";
                    a.click();
                  },
                  "data-ocid": "ai_tools.captions.download_button",
                  className: "text-[11px] text-primary hover:underline flex items-center gap-1 self-start",
                  children: [
                    /* @__PURE__ */ jsxRuntimeExports.jsx(Download, { size: 11 }),
                    " Download .srt"
                  ]
                }
              ),
              /* @__PURE__ */ jsxRuntimeExports.jsx(
                ResultActions,
                {
                  onApply: () => sim.apply("Caption applied to timeline!"),
                  onDiscard: sim.discard,
                  applyLabel: "Apply to Project",
                  applyOcid: "ai_tools.captions.apply_button",
                  discardOcid: "ai_tools.captions.discard_button"
                }
              )
            ]
          }
        ),
        sim.isApplied && /* @__PURE__ */ jsxRuntimeExports.jsx(
          AppliedBanner,
          {
            onDiscard: sim.discard,
            ocid: "ai_tools.captions.applied_state"
          }
        )
      ]
    }
  );
}
const BG_REMOVE_STAGES = [
  { label: "Scanning foreground...", durationMs: 700 },
  { label: "Detecting edges...", durationMs: 1e3 },
  { label: "Removing background...", durationMs: 1400 },
  { label: "Applying transparency...", durationMs: 800 },
  { label: "Finalizing...", durationMs: 500 }
];
function BackgroundRemoverFlow() {
  const sim = useStagedSim(BG_REMOVE_STAGES);
  const [showProcessed, setShowProcessed] = reactExports.useState(false);
  reactExports.useEffect(() => {
    if (sim.isDone) setShowProcessed(true);
  }, [sim.isDone]);
  return /* @__PURE__ */ jsxRuntimeExports.jsxs(
    "div",
    {
      className: "flex flex-col gap-4 mt-4",
      "data-ocid": "ai_tools.bg_remove.panel",
      children: [
        !sim.isProcessing && !sim.isDone && !sim.isApplied && /* @__PURE__ */ jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            FileDropZone,
            {
              accept: "image/*",
              label: "Tap to upload an image",
              file: sim.file,
              onChange: sim.setFile,
              ocid: "ai_tools.bg_remove.upload_button"
            }
          ),
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            Button,
            {
              type: "button",
              className: "w-full gradient-accent text-primary-foreground font-semibold",
              disabled: !sim.file,
              onClick: sim.start,
              "data-ocid": "ai_tools.bg_remove.submit_button",
              children: "Remove Background"
            }
          )
        ] }),
        sim.isProcessing && /* @__PURE__ */ jsxRuntimeExports.jsx(
          StageProgress,
          {
            stages: sim.stages,
            currentStage: sim.currentStage,
            progress: sim.progress,
            secsRemaining: sim.secsRemaining,
            onCancel: sim.cancel
          }
        ),
        sim.isDone && !sim.isApplied && /* @__PURE__ */ jsxRuntimeExports.jsxs(
          motion.div,
          {
            initial: { opacity: 0, y: 8 },
            animate: { opacity: 1, y: 0 },
            className: "flex flex-col gap-3",
            "data-ocid": "ai_tools.bg_remove.success_state",
            children: [
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex gap-2 rounded-xl overflow-hidden border border-border", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx(
                  "button",
                  {
                    type: "button",
                    onClick: () => setShowProcessed(false),
                    "data-ocid": "ai_tools.bg_remove.toggle_original",
                    className: `flex-1 py-2 text-xs font-semibold transition-smooth ${!showProcessed ? "gradient-accent text-primary-foreground" : "bg-muted text-muted-foreground"}`,
                    children: "Before"
                  }
                ),
                /* @__PURE__ */ jsxRuntimeExports.jsx(
                  "button",
                  {
                    type: "button",
                    onClick: () => setShowProcessed(true),
                    "data-ocid": "ai_tools.bg_remove.toggle_processed",
                    className: `flex-1 py-2 text-xs font-semibold transition-smooth ${showProcessed ? "gradient-accent text-primary-foreground" : "bg-muted text-muted-foreground"}`,
                    children: "After"
                  }
                )
              ] }),
              /* @__PURE__ */ jsxRuntimeExports.jsx(
                "div",
                {
                  className: "rounded-xl overflow-hidden bg-muted relative",
                  style: { aspectRatio: "16/9" },
                  children: /* @__PURE__ */ jsxRuntimeExports.jsx(AnimatePresence, { mode: "wait", children: !showProcessed ? /* @__PURE__ */ jsxRuntimeExports.jsx(
                    motion.div,
                    {
                      initial: { opacity: 0 },
                      animate: { opacity: 1 },
                      exit: { opacity: 0 },
                      className: "absolute inset-0 flex items-center justify-center",
                      style: {
                        background: "linear-gradient(135deg, oklch(0.25 0.04 142) 0%, oklch(0.18 0.03 160) 100%)"
                      },
                      children: /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex flex-col items-center gap-2", children: [
                        /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "w-16 h-16 rounded-full bg-muted/60 border border-border" }),
                        /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-[10px] text-muted-foreground", children: "Original" })
                      ] })
                    },
                    "original"
                  ) : /* @__PURE__ */ jsxRuntimeExports.jsx(
                    motion.div,
                    {
                      initial: { opacity: 0 },
                      animate: { opacity: 1 },
                      exit: { opacity: 0 },
                      className: "absolute inset-0 flex items-center justify-center",
                      style: {
                        background: "repeating-conic-gradient(oklch(0.28 0.02 142) 0% 25%, oklch(0.22 0.01 142) 0% 50%) 0 0 / 16px 16px"
                      },
                      children: /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex flex-col items-center gap-2", children: [
                        /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "w-20 h-20 rounded-full gradient-accent opacity-85" }),
                        /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-[10px] text-primary font-semibold", children: "Background removed ✓" })
                      ] })
                    },
                    "processed"
                  ) })
                }
              ),
              /* @__PURE__ */ jsxRuntimeExports.jsx(
                ResultActions,
                {
                  onApply: () => sim.apply("Background removed & applied!"),
                  onDiscard: sim.discard,
                  applyOcid: "ai_tools.bg_remove.apply_button",
                  discardOcid: "ai_tools.bg_remove.discard_button"
                }
              )
            ]
          }
        ),
        sim.isApplied && /* @__PURE__ */ jsxRuntimeExports.jsx(
          AppliedBanner,
          {
            onDiscard: sim.discard,
            ocid: "ai_tools.bg_remove.applied_state"
          }
        )
      ]
    }
  );
}
const BEAUTIFY_STAGES = [
  { label: "Loading model...", durationMs: 700 },
  { label: "Detecting faces...", durationMs: 800 },
  { label: "Applying enhancement...", durationMs: 1100 },
  { label: "Smoothing skin...", durationMs: 900 },
  { label: "Done!", durationMs: 400 }
];
function FaceBeautifyFlow() {
  const sim = useStagedSim(BEAUTIFY_STAGES);
  const [showProcessed, setShowProcessed] = reactExports.useState(false);
  reactExports.useEffect(() => {
    if (sim.isDone) setShowProcessed(true);
  }, [sim.isDone]);
  return /* @__PURE__ */ jsxRuntimeExports.jsxs(
    "div",
    {
      className: "flex flex-col gap-4 mt-4",
      "data-ocid": "ai_tools.beautify.panel",
      children: [
        !sim.isProcessing && !sim.isDone && !sim.isApplied && /* @__PURE__ */ jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            FileDropZone,
            {
              accept: "image/*",
              label: "Tap to upload a portrait photo",
              file: sim.file,
              onChange: sim.setFile,
              ocid: "ai_tools.beautify.upload_button"
            }
          ),
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            Button,
            {
              type: "button",
              className: "w-full gradient-accent text-primary-foreground font-semibold",
              disabled: !sim.file,
              onClick: sim.start,
              "data-ocid": "ai_tools.beautify.submit_button",
              children: "Enhance Face"
            }
          )
        ] }),
        sim.isProcessing && /* @__PURE__ */ jsxRuntimeExports.jsx(
          StageProgress,
          {
            stages: sim.stages,
            currentStage: sim.currentStage,
            progress: sim.progress,
            secsRemaining: sim.secsRemaining,
            onCancel: sim.cancel
          }
        ),
        sim.isDone && !sim.isApplied && /* @__PURE__ */ jsxRuntimeExports.jsxs(
          motion.div,
          {
            initial: { opacity: 0, y: 8 },
            animate: { opacity: 1, y: 0 },
            className: "flex flex-col gap-3",
            "data-ocid": "ai_tools.beautify.success_state",
            children: [
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex gap-2 rounded-xl overflow-hidden border border-border", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx(
                  "button",
                  {
                    type: "button",
                    onClick: () => setShowProcessed(false),
                    "data-ocid": "ai_tools.beautify.toggle_original",
                    className: `flex-1 py-2 text-xs font-semibold transition-smooth ${!showProcessed ? "gradient-accent text-primary-foreground" : "bg-muted text-muted-foreground"}`,
                    children: "Before"
                  }
                ),
                /* @__PURE__ */ jsxRuntimeExports.jsx(
                  "button",
                  {
                    type: "button",
                    onClick: () => setShowProcessed(true),
                    "data-ocid": "ai_tools.beautify.toggle_processed",
                    className: `flex-1 py-2 text-xs font-semibold transition-smooth ${showProcessed ? "gradient-accent text-primary-foreground" : "bg-muted text-muted-foreground"}`,
                    children: "After"
                  }
                )
              ] }),
              /* @__PURE__ */ jsxRuntimeExports.jsx(
                "div",
                {
                  className: "rounded-xl overflow-hidden bg-muted relative flex items-center justify-center",
                  style: { aspectRatio: "1/1" },
                  children: /* @__PURE__ */ jsxRuntimeExports.jsx(AnimatePresence, { mode: "wait", children: !showProcessed ? /* @__PURE__ */ jsxRuntimeExports.jsx(
                    motion.div,
                    {
                      initial: { opacity: 0 },
                      animate: { opacity: 1 },
                      exit: { opacity: 0 },
                      className: "absolute inset-0 flex items-center justify-center",
                      children: /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex flex-col items-center gap-2", children: [
                        /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "w-20 h-20 rounded-full bg-muted/80 border-2 border-border" }),
                        /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-[10px] text-muted-foreground", children: "Original portrait" })
                      ] })
                    },
                    "before"
                  ) : /* @__PURE__ */ jsxRuntimeExports.jsx(
                    motion.div,
                    {
                      initial: { opacity: 0 },
                      animate: { opacity: 1 },
                      exit: { opacity: 0 },
                      className: "absolute inset-0 flex items-center justify-center",
                      style: {
                        background: "radial-gradient(ellipse at center, oklch(0.25 0.06 142 / 0.4) 0%, transparent 70%)"
                      },
                      children: /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex flex-col items-center gap-2", children: [
                        /* @__PURE__ */ jsxRuntimeExports.jsx(
                          "div",
                          {
                            className: "w-20 h-20 rounded-full gradient-accent opacity-80",
                            style: {
                              filter: "blur(0.5px) brightness(1.08)",
                              boxShadow: "0 0 24px oklch(0.72 0.196 142 / 0.5)"
                            }
                          }
                        ),
                        /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-[10px] text-primary font-semibold", children: "✨ Enhanced" })
                      ] })
                    },
                    "after"
                  ) })
                }
              ),
              /* @__PURE__ */ jsxRuntimeExports.jsx(
                ResultActions,
                {
                  onApply: () => sim.apply("Face enhancement applied!"),
                  onDiscard: sim.discard,
                  applyOcid: "ai_tools.beautify.apply_button",
                  discardOcid: "ai_tools.beautify.discard_button"
                }
              )
            ]
          }
        ),
        sim.isApplied && /* @__PURE__ */ jsxRuntimeExports.jsx(
          AppliedBanner,
          {
            onDiscard: sim.discard,
            ocid: "ai_tools.beautify.applied_state"
          }
        )
      ]
    }
  );
}
const VOICE_EFFECTS = ["Deep", "High", "Robotic", "Echo"];
const VOICE_STAGES = [
  { label: "Processing audio...", durationMs: 700 },
  { label: "Extracting frequencies...", durationMs: 1e3 },
  { label: "Applying effect...", durationMs: 1200 },
  { label: "Rendering output...", durationMs: 900 },
  { label: "Done!", durationMs: 400 }
];
function VoiceChangerFlow() {
  const sim = useStagedSim(VOICE_STAGES);
  const [effect, setEffect] = reactExports.useState("Robotic");
  const [isPlaying, setIsPlaying] = reactExports.useState(false);
  const playTimerRef = reactExports.useRef(null);
  function handlePlay() {
    setIsPlaying((p) => !p);
    if (playTimerRef.current) clearTimeout(playTimerRef.current);
    if (!isPlaying) {
      playTimerRef.current = setTimeout(() => setIsPlaying(false), 4e3);
    }
  }
  reactExports.useEffect(
    () => () => {
      if (playTimerRef.current) clearTimeout(playTimerRef.current);
    },
    []
  );
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex flex-col gap-4 mt-4", "data-ocid": "ai_tools.voice.panel", children: [
    !sim.isProcessing && !sim.isDone && !sim.isApplied && /* @__PURE__ */ jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx(
        FileDropZone,
        {
          accept: "audio/*,video/*",
          label: "Tap to upload audio or video",
          file: sim.file,
          onChange: sim.setFile,
          ocid: "ai_tools.voice.upload_button"
        }
      ),
      /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "grid grid-cols-4 gap-2", children: VOICE_EFFECTS.map((e) => /* @__PURE__ */ jsxRuntimeExports.jsx(
        "button",
        {
          type: "button",
          onClick: () => setEffect(e),
          "data-ocid": `ai_tools.voice.effect_${e.toLowerCase()}`,
          className: `py-2.5 rounded-xl text-xs font-bold border transition-smooth ${effect === e ? "gradient-accent text-primary-foreground border-transparent" : "bg-muted text-muted-foreground border-border hover:border-primary/40"}`,
          children: e
        },
        e
      )) }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs(
        Button,
        {
          type: "button",
          className: "w-full gradient-accent text-primary-foreground font-semibold",
          disabled: !sim.file,
          onClick: sim.start,
          "data-ocid": "ai_tools.voice.submit_button",
          children: [
            "Apply ",
            effect,
            " Effect"
          ]
        }
      )
    ] }),
    sim.isProcessing && /* @__PURE__ */ jsxRuntimeExports.jsx(
      StageProgress,
      {
        stages: sim.stages,
        currentStage: sim.currentStage,
        progress: sim.progress,
        secsRemaining: sim.secsRemaining,
        onCancel: sim.cancel
      }
    ),
    sim.isDone && !sim.isApplied && /* @__PURE__ */ jsxRuntimeExports.jsxs(
      motion.div,
      {
        initial: { opacity: 0, y: 8 },
        animate: { opacity: 1, y: 0 },
        className: "flex flex-col gap-3",
        "data-ocid": "ai_tools.voice.success_state",
        children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "rounded-xl bg-muted border border-border p-4 flex items-center gap-3", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              "button",
              {
                type: "button",
                onClick: handlePlay,
                "data-ocid": "ai_tools.voice.play_toggle",
                className: "w-11 h-11 rounded-full gradient-accent flex items-center justify-center flex-shrink-0 transition-smooth hover:scale-105",
                style: { boxShadow: "0 0 16px oklch(0.72 0.196 142 / 0.4)" },
                children: isPlaying ? /* @__PURE__ */ jsxRuntimeExports.jsx(Pause, { size: 15, className: "text-primary-foreground" }) : /* @__PURE__ */ jsxRuntimeExports.jsx(Play, { size: 15, className: "text-primary-foreground ml-0.5" })
              }
            ),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex-1 min-w-0", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "text-xs font-semibold text-foreground truncate", children: [
                "voice_",
                effect.toLowerCase(),
                "_output.mp3"
              ] }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "flex items-end gap-0.5 mt-2 h-5", children: WAVEFORM_BARS.map((bar) => /* @__PURE__ */ jsxRuntimeExports.jsx(
                "div",
                {
                  className: `rounded-full transition-all duration-150 ${isPlaying ? "gradient-accent" : "bg-border"}`,
                  style: {
                    width: 2,
                    height: isPlaying ? bar.activeH : bar.idleH
                  }
                },
                bar.id
              )) })
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "flex-shrink-0 rounded-lg bg-primary/10 border border-primary/30 px-2 py-1", children: /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-[10px] text-primary font-bold", children: effect }) })
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            ResultActions,
            {
              onApply: () => sim.apply(`${effect} voice effect applied!`),
              onDiscard: sim.discard,
              applyLabel: "Apply Effect",
              applyOcid: "ai_tools.voice.apply_button",
              discardOcid: "ai_tools.voice.discard_button"
            }
          )
        ]
      }
    ),
    sim.isApplied && /* @__PURE__ */ jsxRuntimeExports.jsx(
      AppliedBanner,
      {
        onDiscard: sim.discard,
        ocid: "ai_tools.voice.applied_state"
      }
    )
  ] });
}
const THUMB_GRADIENTS = [
  "linear-gradient(135deg, oklch(0.72 0.196 142), oklch(0.45 0.15 200))",
  "linear-gradient(135deg, oklch(0.55 0.22 280), oklch(0.72 0.196 142))",
  "linear-gradient(135deg, oklch(0.68 0.19 22), oklch(0.72 0.196 142))"
];
const THUMBNAIL_STAGES = [
  { label: "Extracting frames...", durationMs: 800 },
  { label: "Analyzing composition...", durationMs: 1e3 },
  { label: "Generating thumbnails...", durationMs: 1200 },
  { label: "Optimizing quality...", durationMs: 700 },
  { label: "Done!", durationMs: 400 }
];
function ThumbnailMakerFlow() {
  const sim = useStagedSim(THUMBNAIL_STAGES);
  const [projectName, setProjectName] = reactExports.useState("");
  const [selected, setSelected] = reactExports.useState(null);
  reactExports.useEffect(() => {
    if (sim.isDone) setSelected(0);
  }, [sim.isDone]);
  function handleGenerate() {
    if (!projectName.trim() || sim.isProcessing) return;
    sim.setFile(new File(["mock"], "project.txt"));
    setTimeout(() => sim.start(), 0);
  }
  return /* @__PURE__ */ jsxRuntimeExports.jsxs(
    "div",
    {
      className: "flex flex-col gap-4 mt-4",
      "data-ocid": "ai_tools.thumbnail.panel",
      children: [
        !sim.isProcessing && !sim.isDone && !sim.isApplied && /* @__PURE__ */ jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            "input",
            {
              type: "text",
              placeholder: "Enter your project / video name…",
              value: projectName,
              onChange: (e) => setProjectName(e.target.value),
              "data-ocid": "ai_tools.thumbnail.input",
              className: "w-full rounded-xl bg-muted border border-border text-sm text-foreground placeholder:text-muted-foreground px-4 py-3 outline-none focus:border-primary/60 transition-smooth"
            }
          ),
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            Button,
            {
              type: "button",
              className: "w-full gradient-accent text-primary-foreground font-semibold",
              disabled: !projectName.trim(),
              onClick: handleGenerate,
              "data-ocid": "ai_tools.thumbnail.submit_button",
              children: "Generate Thumbnails"
            }
          )
        ] }),
        sim.isProcessing && /* @__PURE__ */ jsxRuntimeExports.jsx(
          StageProgress,
          {
            stages: sim.stages,
            currentStage: sim.currentStage,
            progress: sim.progress,
            secsRemaining: sim.secsRemaining,
            onCancel: sim.cancel
          }
        ),
        sim.isDone && !sim.isApplied && /* @__PURE__ */ jsxRuntimeExports.jsxs(
          motion.div,
          {
            initial: { opacity: 0, y: 8 },
            animate: { opacity: 1, y: 0 },
            className: "flex flex-col gap-3",
            "data-ocid": "ai_tools.thumbnail.success_state",
            children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-xs text-muted-foreground", children: "Pick your favourite thumbnail:" }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "grid grid-cols-3 gap-2", children: THUMB_GRADIENTS.map((grad, i) => /* @__PURE__ */ jsxRuntimeExports.jsxs(
                "button",
                {
                  type: "button",
                  onClick: () => setSelected(i),
                  "data-ocid": `ai_tools.thumbnail.variant.${i + 1}`,
                  className: `rounded-xl overflow-hidden border-2 transition-smooth relative ${selected === i ? "border-primary" : "border-transparent opacity-75 hover:opacity-100"}`,
                  style: { aspectRatio: "16/9" },
                  children: [
                    /* @__PURE__ */ jsxRuntimeExports.jsx(
                      "div",
                      {
                        className: "w-full h-full flex items-end p-2",
                        style: { background: grad },
                        children: /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-[9px] font-bold text-white/90 leading-tight truncate", children: projectName || "My Video" })
                      }
                    ),
                    selected === i && /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "absolute top-1 right-1 w-4 h-4 rounded-full bg-primary flex items-center justify-center", children: /* @__PURE__ */ jsxRuntimeExports.jsx(
                      CircleCheckBig,
                      {
                        size: 10,
                        className: "text-primary-foreground"
                      }
                    ) })
                  ]
                },
                i
              )) }),
              /* @__PURE__ */ jsxRuntimeExports.jsx(
                ResultActions,
                {
                  onApply: () => sim.apply(`Thumbnail #${(selected ?? 0) + 1} applied to project!`),
                  onDiscard: sim.discard,
                  applyLabel: `Use Thumbnail ${selected !== null ? `#${selected + 1}` : ""}`,
                  applyOcid: "ai_tools.thumbnail.apply_button",
                  discardOcid: "ai_tools.thumbnail.discard_button"
                }
              )
            ]
          }
        ),
        sim.isApplied && /* @__PURE__ */ jsxRuntimeExports.jsx(
          AppliedBanner,
          {
            onDiscard: sim.discard,
            ocid: "ai_tools.thumbnail.applied_state"
          }
        )
      ]
    }
  );
}
const TOOLS = [
  {
    id: "captions",
    emoji: "🎙️",
    name: "Auto Captions",
    desc: "Generate accurate subtitles from any video in seconds",
    isPremium: false,
    flow: AutoCaptionsFlow
  },
  {
    id: "bg-remove",
    emoji: "🖼️",
    name: "Background Remover",
    desc: "Erase any background with one tap",
    isPremium: false,
    flow: BackgroundRemoverFlow
  },
  {
    id: "beautify",
    emoji: "✨",
    name: "Face Beautify",
    desc: "AI skin smoothing and facial enhancement",
    isPremium: false,
    flow: FaceBeautifyFlow
  },
  {
    id: "voice",
    emoji: "🎤",
    name: "Voice Changer",
    desc: "Transform your voice with studio-grade effects",
    isPremium: true,
    flow: VoiceChangerFlow
  },
  {
    id: "thumbnail",
    emoji: "🎨",
    name: "Thumbnail Maker",
    desc: "Auto-generate scroll-stopping thumbnails",
    isPremium: true,
    flow: ThumbnailMakerFlow
  }
];
function AuthGate({ onLogin }) {
  return /* @__PURE__ */ jsxRuntimeExports.jsxs(
    motion.div,
    {
      initial: { opacity: 0, y: 12 },
      animate: { opacity: 1, y: 0 },
      className: "mt-6 rounded-2xl border border-primary/20 bg-card p-6 flex flex-col items-center gap-4 text-center",
      "data-ocid": "ai_tools.auth_gate",
      children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "w-14 h-14 rounded-full gradient-accent flex items-center justify-center", children: /* @__PURE__ */ jsxRuntimeExports.jsx(Lock, { size: 24, className: "text-primary-foreground" }) }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-base font-display font-bold text-foreground", children: "Login to Use AI Tools" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-xs text-muted-foreground mt-1 leading-relaxed", children: "Sign in with Internet Identity to unlock all AI-powered features." })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs(
          Button,
          {
            type: "button",
            className: "w-full gradient-accent text-primary-foreground font-semibold",
            onClick: onLogin,
            "data-ocid": "ai_tools.login_button",
            children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(Sparkles, { size: 14, className: "mr-2" }),
              " Login Free"
            ]
          }
        )
      ]
    }
  );
}
function AITools() {
  const { isAuthenticated, login } = useAuth();
  const [activeId, setActiveId] = reactExports.useState(null);
  function toggleTool(id) {
    setActiveId((prev) => prev === id ? null : id);
  }
  return /* @__PURE__ */ jsxRuntimeExports.jsxs(PageTransition, { className: "min-h-screen pb-6", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsx(ToastContainer, {}),
    /* @__PURE__ */ jsxRuntimeExports.jsxs(
      "header",
      {
        className: "sticky top-0 z-30 bg-card border-b border-border px-4 pt-12 pb-4",
        "data-ocid": "ai_tools.header",
        children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(Sparkles, { size: 20, className: "text-primary" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("h1", { className: "text-xl font-display font-bold ai-gradient-text", children: "AI Tools" })
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-xs text-muted-foreground mt-0.5", children: "Powered by AI" })
        ]
      }
    ),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "px-4 pt-5 pb-2", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs(
        motion.div,
        {
          initial: { opacity: 0, y: 10 },
          animate: { opacity: 1, y: 0 },
          transition: { delay: 0.05 },
          className: "relative rounded-2xl overflow-hidden gradient-accent p-5 mb-5",
          "data-ocid": "ai_tools.hero_banner",
          children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              "div",
              {
                className: "absolute inset-0 pointer-events-none opacity-20",
                style: {
                  background: "radial-gradient(ellipse at 20% 50%, white, transparent 60%)"
                }
              }
            ),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-3", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "w-12 h-12 rounded-2xl bg-white/20 flex items-center justify-center flex-shrink-0", children: /* @__PURE__ */ jsxRuntimeExports.jsx(Sparkles, { size: 22, className: "text-white" }) }),
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "min-w-0", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-sm font-display font-bold text-white leading-tight", children: "AI Studio — 5 Tools" }),
                /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-[11px] text-white/75 mt-0.5 leading-relaxed", children: "Save hours of editing with AI. Tap any tool below to get started." })
              ] })
            ] })
          ]
        }
      ),
      !isAuthenticated && /* @__PURE__ */ jsxRuntimeExports.jsx(AuthGate, { onLogin: login }),
      isAuthenticated && /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "flex flex-col gap-3", children: TOOLS.map((tool, i) => {
        const isOpen = activeId === tool.id;
        const Flow = tool.flow;
        return /* @__PURE__ */ jsxRuntimeExports.jsxs(
          motion.div,
          {
            initial: { opacity: 0, y: 10 },
            animate: { opacity: 1, y: 0 },
            transition: { delay: i * 0.06 },
            "data-ocid": `ai_tools.card.${i + 1}`,
            className: `rounded-2xl border bg-card transition-smooth overflow-hidden ${isOpen ? "border-primary/60 shadow-[0_0_0_1px_oklch(0.72_0.196_142/0.3),0_4px_24px_oklch(0.72_0.196_142/0.15)]" : "border-border hover:border-primary/30 hover:shadow-[0_0_0_1px_oklch(0.72_0.196_142/0.15)]"}`,
            children: [
              /* @__PURE__ */ jsxRuntimeExports.jsxs(
                "button",
                {
                  type: "button",
                  className: "w-full flex items-center gap-3 p-4 cursor-pointer",
                  onClick: () => toggleTool(tool.id),
                  "data-ocid": `ai_tools.card_toggle.${i + 1}`,
                  children: [
                    /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "w-11 h-11 rounded-xl bg-muted flex items-center justify-center text-2xl flex-shrink-0", children: tool.emoji }),
                    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex-1 min-w-0 text-left", children: [
                      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2", children: [
                        /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-sm font-semibold text-foreground leading-tight", children: tool.name }),
                        tool.isPremium && /* @__PURE__ */ jsxRuntimeExports.jsx(PremiumBadge, { size: "sm" })
                      ] }),
                      /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-[11px] text-muted-foreground mt-0.5 leading-relaxed line-clamp-2", children: tool.desc })
                    ] }),
                    /* @__PURE__ */ jsxRuntimeExports.jsx(
                      "div",
                      {
                        className: `flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center transition-smooth ${isOpen ? "gradient-accent" : "bg-muted"}`,
                        children: isOpen ? /* @__PURE__ */ jsxRuntimeExports.jsx(X, { size: 14, className: "text-primary-foreground" }) : /* @__PURE__ */ jsxRuntimeExports.jsx(
                          ChevronDown,
                          {
                            size: 14,
                            className: "text-muted-foreground"
                          }
                        )
                      }
                    )
                  ]
                }
              ),
              /* @__PURE__ */ jsxRuntimeExports.jsx(AnimatePresence, { initial: false, children: isOpen && /* @__PURE__ */ jsxRuntimeExports.jsx(
                motion.div,
                {
                  initial: { height: 0, opacity: 0 },
                  animate: { height: "auto", opacity: 1 },
                  exit: { height: 0, opacity: 0 },
                  transition: { duration: 0.3, ease: [0.4, 0, 0.2, 1] },
                  className: "overflow-hidden",
                  children: /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "px-4 pb-5 border-t border-border", children: /* @__PURE__ */ jsxRuntimeExports.jsx(Flow, {}) })
                },
                "flow"
              ) })
            ]
          },
          tool.id
        );
      }) }),
      !isAuthenticated && /* @__PURE__ */ jsxRuntimeExports.jsx(
        "div",
        {
          className: "mt-6 grid grid-cols-2 gap-3 pointer-events-none select-none opacity-40",
          "aria-hidden": "true",
          children: TOOLS.map((tool) => /* @__PURE__ */ jsxRuntimeExports.jsxs(
            "div",
            {
              className: "rounded-2xl border border-border bg-card p-4 flex flex-col gap-3",
              children: [
                /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-start justify-between", children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "w-10 h-10 rounded-xl bg-muted flex items-center justify-center text-xl", children: tool.emoji }),
                  tool.isPremium && /* @__PURE__ */ jsxRuntimeExports.jsx(PremiumBadge, { size: "sm" })
                ] }),
                /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-sm font-semibold text-foreground leading-tight", children: tool.name }),
                  /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-[11px] text-muted-foreground mt-0.5 line-clamp-2", children: tool.desc })
                ] }),
                /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "mt-auto rounded-lg gradient-accent py-2 text-center text-xs font-semibold text-primary-foreground", children: "Try It" })
              ]
            },
            tool.id
          ))
        }
      ),
      /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "h-8" })
    ] })
  ] });
}
export {
  AITools
};
