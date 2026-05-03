import { Button } from "@/components/ui/button";
import type { AudioTrack } from "@/types";
import {
  ChevronDown,
  ChevronRight,
  Mic,
  MicOff,
  Pause,
  Play,
  Square,
  Trash2,
} from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import type { EditorAction, EditorState } from "./editorReducer";

const BAR_COUNT = 20;

function formatTime(ms: number): string {
  const total = Math.floor(ms / 1000);
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = total % 60;
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

type RecordingPhase = "idle" | "recording" | "paused" | "done" | "denied";

interface RecordedVoiceover {
  url: string;
  durationMs: number;
  waveformData: number[];
}

interface Props {
  state: EditorState;
  dispatch: React.Dispatch<EditorAction>;
}

export function VoiceoverPanel({ state, dispatch }: Props) {
  const [expanded, setExpanded] = useState(false);
  const [phase, setPhase] = useState<RecordingPhase>("idle");
  const [durationMs, setDurationMs] = useState(0);
  const [levels, setLevels] = useState<number[]>(Array(BAR_COUNT).fill(0));
  const [recorded, setRecorded] = useState<RecordedVoiceover | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const rafRef = useRef<number>(0);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const startTimeRef = useRef<number>(0);
  const pausedAtRef = useRef<number>(0);
  const waveformSamplesRef = useRef<number[]>([]);
  const playbackAudioRef = useRef<HTMLAudioElement | null>(null);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      stopLevelAnimation();
      clearTimer();
      if (audioContextRef.current?.state !== "closed") {
        audioContextRef.current?.close();
      }
    };
  }, []);

  const stopLevelAnimation = () => {
    if (rafRef.current) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = 0;
    }
  };

  const clearTimer = () => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
  };

  const animateLevels = useCallback(() => {
    const analyser = analyserRef.current;
    if (!analyser) return;
    const data = new Uint8Array(analyser.frequencyBinCount);
    analyser.getByteFrequencyData(data);
    const step = Math.floor(data.length / BAR_COUNT);
    const bars = Array.from({ length: BAR_COUNT }, (_, i) => {
      const val = data[i * step] / 255;
      return val;
    });
    setLevels(bars);
    // Sample for waveform data
    const avg = bars.reduce((a, b) => a + b, 0) / bars.length;
    waveformSamplesRef.current.push(avg);
    rafRef.current = requestAnimationFrame(animateLevels);
  }, []);

  const startRecording = async () => {
    chunksRef.current = [];
    waveformSamplesRef.current = [];

    let stream: MediaStream;
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    } catch {
      setPhase("denied");
      return;
    }

    // Set up analyser
    const ctx = new AudioContext();
    audioContextRef.current = ctx;
    const source = ctx.createMediaStreamSource(stream);
    const analyser = ctx.createAnalyser();
    analyser.fftSize = 256;
    source.connect(analyser);
    analyserRef.current = analyser;

    // Set up MediaRecorder
    const recorder = new MediaRecorder(stream);
    mediaRecorderRef.current = recorder;
    recorder.ondataavailable = (e) => {
      if (e.data.size > 0) chunksRef.current.push(e.data);
    };
    recorder.onstop = () => {
      const blob = new Blob(chunksRef.current, { type: "audio/webm" });
      const url = URL.createObjectURL(blob);
      // Sample 40 values from the collected waveform data
      const samples = waveformSamplesRef.current;
      const waveform = Array.from({ length: 40 }, (_, i) => {
        const idx = Math.floor((i / 40) * samples.length);
        return Math.round((samples[idx] ?? 0) * 100) / 100;
      });
      setRecorded({
        url,
        durationMs: pausedAtRef.current,
        waveformData: waveform,
      });
      setPhase("done");
      setLevels(Array(BAR_COUNT).fill(0));
      // stop all tracks
      for (const track of stream.getTracks()) track.stop();
      if (ctx.state !== "closed") ctx.close();
    };

    recorder.start();
    startTimeRef.current = Date.now();
    pausedAtRef.current = 0;
    setDurationMs(0);
    setPhase("recording");

    // Start timer
    timerRef.current = setInterval(() => {
      setDurationMs(Date.now() - startTimeRef.current + pausedAtRef.current);
    }, 100);

    animateLevels();

    dispatch({
      type: "SET_VOICEOVER_STATE",
      payload: { isRecording: true, isPaused: false },
    });
  };

  const pauseRecording = () => {
    if (mediaRecorderRef.current?.state === "recording") {
      mediaRecorderRef.current.pause();
      pausedAtRef.current += Date.now() - startTimeRef.current;
      clearTimer();
      stopLevelAnimation();
      setLevels(Array(BAR_COUNT).fill(0));
      setPhase("paused");
      dispatch({
        type: "SET_VOICEOVER_STATE",
        payload: { isRecording: true, isPaused: true },
      });
    }
  };

  const resumeRecording = () => {
    if (mediaRecorderRef.current?.state === "paused") {
      mediaRecorderRef.current.resume();
      startTimeRef.current = Date.now();
      timerRef.current = setInterval(() => {
        setDurationMs(Date.now() - startTimeRef.current + pausedAtRef.current);
      }, 100);
      setPhase("recording");
      animateLevels();
      dispatch({
        type: "SET_VOICEOVER_STATE",
        payload: { isRecording: true, isPaused: false },
      });
    }
  };

  const stopRecording = () => {
    clearTimer();
    stopLevelAnimation();
    pausedAtRef.current +=
      phase === "recording" ? Date.now() - startTimeRef.current : 0;
    mediaRecorderRef.current?.stop();
    dispatch({
      type: "SET_VOICEOVER_STATE",
      payload: { isRecording: false, isPaused: false },
    });
  };

  const addToTimeline = () => {
    if (!recorded) return;
    const now = new Date();
    const timestamp = `${now.getHours().toString().padStart(2, "0")}:${now.getMinutes().toString().padStart(2, "0")}`;
    const track: AudioTrack = {
      id: `voiceover-${Date.now()}`,
      src: recorded.url,
      name: `Voiceover (${timestamp})`,
      startTime: state.playheadPosition,
      duration: Math.round(recorded.durationMs / 1000),
      volume: 100,
      isMuted: false,
      waveformData: recorded.waveformData,
      bpm: null,
      beatMarkers: [],
      isMusicLibrary: false,
      isVoiceover: true,
    };
    dispatch({ type: "ADD_AUDIO_TRACK", track });
    setRecorded(null);
    setPhase("idle");
    setDurationMs(0);
  };

  const discard = () => {
    if (recorded) URL.revokeObjectURL(recorded.url);
    setRecorded(null);
    setPhase("idle");
    setDurationMs(0);
    setLevels(Array(BAR_COUNT).fill(0));
  };

  const togglePlayback = () => {
    if (!recorded) return;
    if (!playbackAudioRef.current) {
      playbackAudioRef.current = new Audio(recorded.url);
      playbackAudioRef.current.onended = () => setIsPlaying(false);
    }
    if (isPlaying) {
      playbackAudioRef.current.pause();
      setIsPlaying(false);
    } else {
      playbackAudioRef.current.currentTime = 0;
      playbackAudioRef.current.play();
      setIsPlaying(true);
    }
  };

  const retryPermission = () => {
    setPhase("idle");
  };

  return (
    <div
      className="border border-border/30 rounded-xl overflow-hidden"
      data-ocid="voiceover.panel"
    >
      {/* Header toggle */}
      <button
        type="button"
        className="w-full flex items-center justify-between px-3 py-2.5 bg-muted/20 hover:bg-muted/30 transition-smooth"
        onClick={() => setExpanded((v) => !v)}
        data-ocid="voiceover.toggle"
      >
        <div className="flex items-center gap-2">
          <Mic className="w-4 h-4 text-primary" />
          <span className="text-sm font-semibold">Microphone</span>
          {phase === "recording" && (
            <span
              className="w-2 h-2 rounded-full bg-red-500 animate-pulse"
              aria-label="Recording"
            />
          )}
        </div>
        {expanded ? (
          <ChevronDown className="w-4 h-4 text-muted-foreground" />
        ) : (
          <ChevronRight className="w-4 h-4 text-muted-foreground" />
        )}
      </button>

      {/* Expanded body */}
      {expanded && (
        <div className="px-3 py-3 space-y-3 fade-in">
          {/* Permission denied */}
          {phase === "denied" && (
            <div
              className="flex flex-col items-center gap-2 py-3 text-center"
              data-ocid="voiceover.denied_state"
            >
              <MicOff className="w-8 h-8 text-destructive" />
              <p className="text-xs text-muted-foreground">
                Microphone permission denied — please allow access in browser
                settings
              </p>
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={retryPermission}
                data-ocid="voiceover.retry_button"
              >
                Retry
              </Button>
            </div>
          )}

          {/* Idle */}
          {phase === "idle" && (
            <div
              className="flex flex-col items-center gap-3 py-2"
              data-ocid="voiceover.idle_state"
            >
              <p className="text-xs text-muted-foreground">
                Record a voiceover at the current playhead position
              </p>
              <button
                type="button"
                className="w-14 h-14 rounded-full bg-red-600 hover:bg-red-500 flex items-center justify-center transition-smooth shadow-lg hover:shadow-red-500/30"
                onClick={startRecording}
                data-ocid="voiceover.record_button"
                aria-label="Start recording"
              >
                <Mic className="w-6 h-6 text-white" />
              </button>
            </div>
          )}

          {/* Recording / Paused */}
          {(phase === "recording" || phase === "paused") && (
            <div className="space-y-3">
              {/* Timer */}
              <div className="text-center" data-ocid="voiceover.timer">
                <span
                  className={`text-2xl font-mono font-bold tabular-nums ${
                    phase === "recording"
                      ? "text-red-400"
                      : "text-muted-foreground"
                  }`}
                >
                  {formatTime(durationMs)}
                </span>
                {phase === "paused" && (
                  <p className="text-xs text-muted-foreground mt-0.5">Paused</p>
                )}
              </div>

              {/* Live waveform meter */}
              <div
                className="flex items-end gap-[2px] h-12 bg-card/50 rounded-lg px-2 py-1.5 overflow-hidden"
                data-ocid="voiceover.level_meter"
                aria-hidden="true"
              >
                {levels.map((lvl, i) => (
                  <div
                    // biome-ignore lint/suspicious/noArrayIndexKey: decorative level bars
                    key={i}
                    className={`flex-1 rounded-full transition-all duration-75 ${
                      phase === "recording"
                        ? "bg-red-500"
                        : "bg-muted-foreground/30"
                    }`}
                    style={{ height: `${Math.max(6, lvl * 100)}%` }}
                  />
                ))}
              </div>

              {/* Controls */}
              <div className="flex items-center justify-center gap-3">
                {/* Pause / Resume */}
                {phase === "recording" ? (
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={pauseRecording}
                    className="gap-1.5"
                    data-ocid="voiceover.pause_button"
                  >
                    <Pause className="w-3.5 h-3.5" />
                    Pause
                  </Button>
                ) : (
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={resumeRecording}
                    className="gap-1.5"
                    data-ocid="voiceover.resume_button"
                  >
                    <Play className="w-3.5 h-3.5" />
                    Resume
                  </Button>
                )}

                {/* Stop */}
                <Button
                  type="button"
                  size="sm"
                  className="gap-1.5 bg-red-600 hover:bg-red-500 text-white"
                  onClick={stopRecording}
                  data-ocid="voiceover.stop_button"
                >
                  <Square className="w-3.5 h-3.5" />
                  Stop
                </Button>
              </div>
            </div>
          )}

          {/* Done — recorded */}
          {phase === "done" && recorded && (
            <div className="space-y-2.5" data-ocid="voiceover.done_state">
              <div className="flex items-center gap-2 p-2 bg-muted/30 rounded-lg border border-border/30">
                <button
                  type="button"
                  className="w-8 h-8 flex items-center justify-center rounded-full bg-primary/20 hover:bg-primary/30 transition-smooth"
                  onClick={togglePlayback}
                  data-ocid="voiceover.playback_button"
                  aria-label={isPlaying ? "Pause playback" : "Play voiceover"}
                >
                  {isPlaying ? (
                    <Pause className="w-3.5 h-3.5 text-primary" />
                  ) : (
                    <Play className="w-3.5 h-3.5 text-primary" />
                  )}
                </button>
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-medium truncate">
                    Voiceover recorded
                  </p>
                  <p className="text-[10px] text-muted-foreground">
                    {formatTime(recorded.durationMs)}
                  </p>
                </div>
              </div>

              {/* Mini waveform preview */}
              <div
                className="flex items-end gap-[2px] h-8 bg-card/50 rounded-lg px-2 py-1 overflow-hidden"
                aria-hidden="true"
              >
                {recorded.waveformData.map((val, i) => (
                  <div
                    // biome-ignore lint/suspicious/noArrayIndexKey: decorative waveform bars
                    key={i}
                    className="flex-1 rounded-full bg-primary/50"
                    style={{ height: `${Math.max(8, val * 100)}%` }}
                  />
                ))}
              </div>

              <div className="grid grid-cols-2 gap-2">
                <Button
                  type="button"
                  size="sm"
                  className="gradient-accent text-black font-semibold gap-1.5"
                  onClick={addToTimeline}
                  data-ocid="voiceover.add_to_timeline_button"
                >
                  Add to Timeline
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  className="gap-1.5 text-destructive hover:text-destructive border-destructive/30 hover:border-destructive/60"
                  onClick={discard}
                  data-ocid="voiceover.discard_button"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  Discard
                </Button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
