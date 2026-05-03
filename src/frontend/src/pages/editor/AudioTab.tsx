import { Badge } from "@/components/ui/badge";
import { Slider } from "@/components/ui/slider";
import { Volume2, VolumeX } from "lucide-react";
import { useMemo } from "react";
import { MusicLibraryPanel } from "./MusicLibraryPanel";
import { VoiceoverPanel } from "./VoiceoverPanel";
import type { EditorAction, EditorState } from "./editorReducer";

interface Props {
  state: EditorState;
  dispatch: React.Dispatch<EditorAction>;
}

export function AudioTab({ state, dispatch }: Props) {
  const addedTrackIds = useMemo(
    () =>
      new Set(
        state.audioTracks
          .filter((t) => t.isMusicLibrary)
          .flatMap((t) => {
            const m = t.id.match(/^music-(mt-\d+)-\d+$/);
            return m ? [m[1]] : [];
          }),
      ),
    [state.audioTracks],
  );

  return (
    <div
      className="px-3 py-2 space-y-4 fade-in"
      data-ocid="toolpanel.audio.panel"
    >
      {/* ── Music Library ── */}
      <div>
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs font-semibold text-foreground flex items-center gap-1.5">
            <span className="text-primary">♪</span> Music Library
          </span>
          <Badge
            variant="outline"
            className="text-[9px] px-1.5 py-0 h-4 border-primary/40 text-primary"
          >
            {state.audioTracks.filter((t) => t.isMusicLibrary).length} added
          </Badge>
        </div>
        <MusicLibraryPanel dispatch={dispatch} addedTrackIds={addedTrackIds} />
      </div>

      {/* ── Timeline Tracks ── */}
      {state.audioTracks.length > 0 && (
        <>
          <div className="border-t border-border/30 pt-1">
            <span className="text-xs font-semibold text-muted-foreground">
              Timeline Tracks
            </span>
          </div>
          {state.audioTracks.map((track, i) => (
            <div
              key={track.id}
              className="space-y-1.5 p-2.5 rounded-xl bg-muted/30 border border-border/30"
              data-ocid={`toolpanel.audio.track.${i + 1}`}
            >
              {/* Header: name + mute */}
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1.5 min-w-0">
                  {track.isMusicLibrary && (
                    <span className="text-[9px] px-1 py-0 rounded bg-primary/15 text-primary font-medium flex-shrink-0">
                      ♪
                    </span>
                  )}
                  {track.isVoiceover && (
                    <span className="text-[9px] px-1 py-0 rounded bg-accent/15 text-accent-foreground font-medium flex-shrink-0">
                      🎙
                    </span>
                  )}
                  <span className="text-xs font-medium truncate">
                    {track.name}
                  </span>
                </div>
                <button
                  type="button"
                  className={`p-1 rounded transition-smooth ${
                    track.isMuted
                      ? "text-destructive"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                  onClick={() =>
                    dispatch({ type: "TOGGLE_AUDIO_MUTE", trackId: track.id })
                  }
                  data-ocid={`toolpanel.audio.mute_toggle.${i + 1}`}
                  aria-label={track.isMuted ? "Unmute" : "Mute"}
                >
                  {track.isMuted ? (
                    <VolumeX className="w-4 h-4" />
                  ) : (
                    <Volume2 className="w-4 h-4" />
                  )}
                </button>
              </div>

              {/* Waveform SVG */}
              <div className="h-7 bg-card rounded overflow-hidden">
                <svg
                  viewBox="0 0 120 28"
                  className="w-full h-full"
                  preserveAspectRatio="none"
                  aria-hidden="true"
                >
                  {(track.waveformData.length > 0
                    ? track.waveformData
                    : Array.from({ length: 40 }, (_, j) =>
                        Math.min(
                          1,
                          Math.max(
                            0.1,
                            0.3 + 0.4 * Math.abs(Math.sin(j * 0.5 + i)),
                          ),
                        ),
                      )
                  ).map((v, j) => {
                    const barH = v * 24;
                    const x = j * 3 + 0.5;
                    const y = (28 - barH) / 2;
                    return (
                      <rect
                        // biome-ignore lint/suspicious/noArrayIndexKey: waveform bars
                        key={j}
                        x={x}
                        y={y}
                        width={2}
                        height={barH}
                        rx={1}
                        className="fill-primary/40"
                      />
                    );
                  })}
                </svg>
              </div>

              {/* BPM */}
              {track.bpm && (
                <div className="flex items-center gap-1">
                  <Badge
                    variant="outline"
                    className="text-[9px] px-1 py-0 h-3.5 border-amber-500/50 text-amber-400 bg-amber-500/10"
                  >
                    {track.bpm} BPM
                  </Badge>
                  <span className="text-[9px] text-muted-foreground">
                    {track.beatMarkers.length} beats
                  </span>
                </div>
              )}

              {/* Volume slider */}
              <div className="flex items-center gap-2">
                <Volume2 className="w-3 h-3 text-muted-foreground flex-shrink-0" />
                <Slider
                  min={0}
                  max={100}
                  step={1}
                  value={[track.isMuted ? 0 : track.volume]}
                  onValueChange={([v]) =>
                    dispatch({
                      type: "SET_AUDIO_VOLUME",
                      trackId: track.id,
                      volume: v,
                    })
                  }
                  disabled={track.isMuted}
                  data-ocid={`toolpanel.audio.volume_slider.${i + 1}`}
                />
                <span className="text-xs text-muted-foreground w-6 text-right">
                  {track.volume}
                </span>
              </div>
            </div>
          ))}
        </>
      )}

      {state.audioTracks.length === 0 && (
        <div
          className="text-center py-2 text-xs text-muted-foreground"
          data-ocid="toolpanel.audio.empty_state"
        >
          Add tracks from the library above
        </div>
      )}

      <VoiceoverPanel state={state} dispatch={dispatch} />
    </div>
  );
}
