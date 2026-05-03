import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import type { TimelineClip } from "@/types";
import { Music2, Zap } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import type { EditorAction, EditorState } from "./editorReducer";

// Realistic BPM pool — seeded by first char of track name
const BPM_POOL = [112, 118, 120, 124, 128, 130, 134, 138, 140];

function seedBpm(name: string): number {
  const code = (name.charCodeAt(0) || 65) + (name.charCodeAt(1) || 0);
  return BPM_POOL[code % BPM_POOL.length];
}

function computeBeats(bpm: number, duration: number): number[] {
  const beatInterval = 60 / bpm;
  return Array.from(
    { length: Math.ceil(duration / beatInterval) },
    (_, i) => i * beatInterval,
  );
}

interface Props {
  state: EditorState;
  dispatch: React.Dispatch<EditorAction>;
}

export function BeatSyncPanel({ state, dispatch }: Props) {
  const [detecting, setDetecting] = useState(false);
  const [progress, setProgress] = useState(0);

  const { bpm, beatMarkers, snapToBeat } = state.beatSync;

  // Find the first audio track to use as reference
  const audioTrack = state.audioTracks[0];
  const duration = state.totalDuration;

  const detectBpm = async () => {
    if (detecting) return;
    setDetecting(true);
    setProgress(0);

    // Simulate scanning progress over ~2 seconds
    const steps = 20;
    for (let i = 1; i <= steps; i++) {
      await new Promise((r) => setTimeout(r, 100));
      setProgress(Math.round((i / steps) * 100));
    }

    const detectedBpm = seedBpm(audioTrack?.name ?? "Track");
    const markers = computeBeats(detectedBpm, duration);

    dispatch({
      type: "SET_BEAT_SYNC",
      payload: { bpm: detectedBpm, beatMarkers: markers },
    });

    setDetecting(false);
    setProgress(0);
    toast.success(`Detected ${detectedBpm} BPM`);
  };

  const adjustBpm = (delta: number) => {
    const current = bpm ?? 120;
    const next = Math.min(200, Math.max(60, current + delta));
    const markers = computeBeats(next, duration);
    dispatch({
      type: "SET_BEAT_SYNC",
      payload: { bpm: next, beatMarkers: markers },
    });
  };

  const handleManualBpm = (value: string) => {
    const parsed = Number.parseInt(value, 10);
    if (Number.isNaN(parsed)) return;
    const clamped = Math.min(200, Math.max(60, parsed));
    const markers = computeBeats(clamped, duration);
    dispatch({
      type: "SET_BEAT_SYNC",
      payload: { bpm: clamped, beatMarkers: markers },
    });
  };

  const toggleBeatMarkers = (enabled: boolean) => {
    if (!bpm) return;
    const markers = enabled ? computeBeats(bpm, duration) : [];
    dispatch({ type: "SET_BEAT_SYNC", payload: { beatMarkers: markers } });
  };

  const toggleSnapToBeat = (enabled: boolean) => {
    dispatch({ type: "SET_BEAT_SYNC", payload: { snapToBeat: enabled } });
  };

  const handleAutoCut = () => {
    if (!bpm) {
      toast.error("Detect or set a BPM first");
      return;
    }
    const videoClips = state.clips.filter(
      (c: TimelineClip) => c.type === "video",
    );
    if (videoClips.length === 0) {
      toast.error("No video clips on timeline");
      return;
    }

    const beatInterval = 60 / bpm;
    const baseClip = videoClips[0];
    const totalBeats = Math.floor(state.totalDuration / beatInterval);
    const newClips: TimelineClip[] = Array.from(
      { length: Math.min(totalBeats, 8) },
      (_, i) => ({
        id: `beat-clip-${Date.now()}-${i}`,
        type: "video" as const,
        src: baseClip.src,
        startTime: i * beatInterval,
        duration: beatInterval,
        trimStart: 0,
        trimEnd: beatInterval,
        track: 0,
        speed: 1,
        volume: 100,
        filters: [],
      }),
    );

    for (const clip of newClips) {
      dispatch({ type: "ADD_CLIP", clip });
    }

    toast.success(`Auto-cut applied at ${bpm} BPM`);
  };

  const markersActive = beatMarkers.length > 0;

  return (
    <div
      className="px-3 py-2 space-y-4 fade-in"
      data-ocid="toolpanel.beat.panel"
    >
      {/* Header */}
      <div className="flex items-center gap-2">
        <Music2 className="w-4 h-4 text-amber-400" />
        <span className="text-sm font-semibold text-foreground">Beat Sync</span>
      </div>

      {/* BPM Display */}
      <div className="flex flex-col items-center gap-1 py-3 rounded-xl bg-amber-500/5 border border-amber-500/20">
        <span className="text-[10px] text-muted-foreground uppercase tracking-widest">
          Current BPM
        </span>
        <div className="flex items-center gap-2">
          <span
            className="text-4xl font-black font-mono text-foreground"
            data-ocid="toolpanel.beat.bpm_display"
          >
            {bpm ?? "—"}
          </span>
          <Badge
            variant="outline"
            className="text-amber-400 border-amber-400/40 bg-amber-400/10 text-xs"
          >
            BPM
          </Badge>
        </div>
      </div>

      {/* Detect BPM button */}
      <Button
        type="button"
        size="sm"
        variant={detecting ? "outline" : "default"}
        className={`w-full font-semibold ${
          detecting
            ? "border-amber-500/40 text-amber-400"
            : "bg-amber-500 hover:bg-amber-400 text-black"
        }`}
        onClick={detectBpm}
        disabled={detecting}
        data-ocid="toolpanel.beat.detect_button"
      >
        {detecting ? (
          <span className="flex items-center gap-2">
            <span className="relative w-3 h-3 flex-shrink-0">
              <span className="absolute inset-0 rounded-full bg-amber-400 animate-ping opacity-75" />
              <span className="absolute inset-0 rounded-full bg-amber-400" />
            </span>
            Scanning… {progress}%
          </span>
        ) : (
          <span className="flex items-center gap-1.5">
            <Music2 className="w-3.5 h-3.5" /> Detect BPM
          </span>
        )}
      </Button>

      {/* Manual BPM */}
      <div className="space-y-1.5">
        <span className="text-xs text-muted-foreground">
          Manual BPM (60–200)
        </span>
        <div className="flex items-center gap-2">
          <button
            type="button"
            className="w-8 h-8 rounded-lg border border-border/40 hover:border-amber-500/50 text-lg font-bold text-muted-foreground hover:text-amber-400 transition-smooth flex items-center justify-center flex-shrink-0"
            onClick={() => adjustBpm(-1)}
            data-ocid="toolpanel.beat.bpm_minus"
            aria-label="Decrease BPM"
          >
            −
          </button>
          <input
            type="number"
            min={60}
            max={200}
            value={bpm ?? ""}
            placeholder="120"
            onChange={(e) => handleManualBpm(e.target.value)}
            className="flex-1 h-8 text-center text-sm font-mono font-bold bg-muted/40 border border-border/40 rounded-lg text-foreground focus:outline-none focus:ring-1 focus:ring-amber-500/60 [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none"
            data-ocid="toolpanel.beat.bpm_input"
          />
          <button
            type="button"
            className="w-8 h-8 rounded-lg border border-border/40 hover:border-amber-500/50 text-lg font-bold text-muted-foreground hover:text-amber-400 transition-smooth flex items-center justify-center flex-shrink-0"
            onClick={() => adjustBpm(1)}
            data-ocid="toolpanel.beat.bpm_plus"
            aria-label="Increase BPM"
          >
            +
          </button>
        </div>
      </div>

      {/* Beat Markers toggle */}
      <div className="flex items-center justify-between py-2 px-3 rounded-lg bg-muted/20 border border-border/30">
        <div>
          <p className="text-xs font-medium text-foreground">Beat Markers</p>
          <p className="text-[10px] text-muted-foreground">
            Show ticks on timeline ruler
          </p>
        </div>
        <Switch
          checked={markersActive}
          onCheckedChange={toggleBeatMarkers}
          disabled={!bpm}
          data-ocid="toolpanel.beat.markers_toggle"
          aria-label="Toggle beat markers"
        />
      </div>

      {/* Snap to Beat toggle */}
      <div className="flex items-center justify-between py-2 px-3 rounded-lg bg-muted/20 border border-border/30">
        <div>
          <p className="text-xs font-medium text-foreground">Snap to Beat</p>
          <p className="text-[10px] text-muted-foreground">
            Clips snap to nearest beat
          </p>
        </div>
        <Switch
          checked={snapToBeat}
          onCheckedChange={toggleSnapToBeat}
          disabled={!bpm}
          data-ocid="toolpanel.beat.snap_toggle"
          aria-label="Toggle snap to beat"
        />
      </div>

      {/* Auto-Cut button */}
      <Button
        type="button"
        size="sm"
        variant="outline"
        className="w-full border-amber-500/30 hover:border-amber-500/60 hover:bg-amber-500/10 text-amber-400 hover:text-amber-300 font-semibold"
        onClick={handleAutoCut}
        disabled={!bpm}
        data-ocid="toolpanel.beat.autocut_button"
      >
        <Zap className="w-3.5 h-3.5 mr-1.5" />
        Auto-Cut to Beat
      </Button>

      {/* Info hint when no BPM */}
      {!bpm && (
        <div
          className="text-center py-2"
          data-ocid="toolpanel.beat.empty_state"
        >
          <p className="text-[10px] text-muted-foreground">
            Detect or enter a BPM to enable beat-sync features.
          </p>
        </div>
      )}
    </div>
  );
}
