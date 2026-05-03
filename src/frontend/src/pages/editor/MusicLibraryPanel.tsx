import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { MusicTrack } from "@/types";
import { Pause, Play, Plus } from "lucide-react";
import { useState } from "react";
import type { EditorAction } from "./editorReducer";

// ─── Static music library data ──────────────────────────────────────────────

function makeWave(seed: number): number[] {
  return Array.from({ length: 40 }, (_, i) => {
    const v =
      0.3 +
      0.4 * Math.abs(Math.sin((i * seed * 0.4) % Math.PI)) +
      0.15 * Math.abs(Math.cos((i * 0.7 + seed) % Math.PI)) +
      0.1 * ((((i * seed * 7) % 97) / 97) * 2 - 1);
    return Math.min(1, Math.max(0.1, v));
  });
}

const MUSIC_TRACKS: MusicTrack[] = [
  {
    id: "mt-1",
    title: "Neon Drive",
    artist: "Synthwave Labs",
    genre: "Electronic",
    mood: "Energetic",
    duration: 183,
    bpm: 128,
    url: "mock://neon-drive.mp3",
    waveformData: makeWave(1.3),
  },
  {
    id: "mt-2",
    title: "Golden Hour",
    artist: "Chill Collective",
    genre: "Calm",
    mood: "Happy",
    duration: 212,
    bpm: 74,
    url: "mock://golden-hour.mp3",
    waveformData: makeWave(2.1),
  },
  {
    id: "mt-3",
    title: "City Nights",
    artist: "Urban Beats",
    genre: "Hip-Hop",
    mood: "Dark",
    duration: 195,
    bpm: 90,
    url: "mock://city-nights.mp3",
    waveformData: makeWave(3.7),
  },
  {
    id: "mt-4",
    title: "Epic Horizon",
    artist: "Cinematic Studio",
    genre: "Cinematic",
    mood: "Energetic",
    duration: 245,
    bpm: 112,
    url: "mock://epic-horizon.mp3",
    waveformData: makeWave(4.2),
  },
  {
    id: "mt-5",
    title: "Summer Groove",
    artist: "Funk Factory",
    genre: "Upbeat",
    mood: "Happy",
    duration: 178,
    bpm: 118,
    url: "mock://summer-groove.mp3",
    waveformData: makeWave(5.5),
  },
  {
    id: "mt-6",
    title: "Midnight Pulse",
    artist: "Deep Signal",
    genre: "Electronic",
    mood: "Dark",
    duration: 222,
    bpm: 138,
    url: "mock://midnight-pulse.mp3",
    waveformData: makeWave(6.8),
  },
  {
    id: "mt-7",
    title: "Floating World",
    artist: "Ambient Horizons",
    genre: "Calm",
    mood: "Chill",
    duration: 300,
    bpm: 60,
    url: "mock://floating-world.mp3",
    waveformData: makeWave(7.1),
  },
  {
    id: "mt-8",
    title: "Trap Kingdom",
    artist: "808 Republic",
    genre: "Hip-Hop",
    mood: "Energetic",
    duration: 168,
    bpm: 140,
    url: "mock://trap-kingdom.mp3",
    waveformData: makeWave(8.4),
  },
  {
    id: "mt-9",
    title: "Rise & Shine",
    artist: "Morning Vibes",
    genre: "Upbeat",
    mood: "Happy",
    duration: 196,
    bpm: 124,
    url: "mock://rise-shine.mp3",
    waveformData: makeWave(9.6),
  },
  {
    id: "mt-10",
    title: "Descent",
    artist: "Noir Cinema",
    genre: "Cinematic",
    mood: "Dark",
    duration: 258,
    bpm: 85,
    url: "mock://descent.mp3",
    waveformData: makeWave(10.3),
  },
];

const GENRES = [
  "All",
  "Upbeat",
  "Calm",
  "Cinematic",
  "Hip-Hop",
  "Electronic",
] as const;
const MOODS = ["All", "Happy", "Dark", "Energetic", "Chill"] as const;

type GenreFilter = (typeof GENRES)[number];
type MoodFilter = (typeof MOODS)[number];

function formatDuration(secs: number): string {
  const m = Math.floor(secs / 60);
  const s = secs % 60;
  return `${m}:${String(s).padStart(2, "0")}`;
}

function calcBeatMarkers(duration: number, bpm: number): number[] {
  const interval = 60 / bpm;
  const markers: number[] = [];
  for (let t = 0; t < duration; t += interval) {
    markers.push(Math.round(t * 100) / 100);
  }
  return markers;
}

interface MiniWaveformProps {
  data: number[];
  isPlaying: boolean;
}

function MiniWaveform({ data, isPlaying }: MiniWaveformProps) {
  return (
    <svg
      viewBox="0 0 120 28"
      className="w-full h-7"
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      {data.map((v, i) => {
        const barH = v * 24;
        const x = i * 3 + 0.5;
        const y = (28 - barH) / 2;
        return (
          <rect
            // biome-ignore lint/suspicious/noArrayIndexKey: decorative waveform
            key={i}
            x={x}
            y={y}
            width={2}
            height={barH}
            rx={1}
            className={isPlaying ? "fill-primary" : "fill-primary/40"}
          />
        );
      })}
    </svg>
  );
}

interface Props {
  dispatch: React.Dispatch<EditorAction>;
  addedTrackIds: Set<string>;
}

export function MusicLibraryPanel({ dispatch, addedTrackIds }: Props) {
  const [search, setSearch] = useState("");
  const [genre, setGenre] = useState<GenreFilter>("All");
  const [mood, setMood] = useState<MoodFilter>("All");
  const [playingId, setPlayingId] = useState<string | null>(null);

  const filtered = MUSIC_TRACKS.filter((t) => {
    const q = search.toLowerCase();
    if (
      q &&
      !t.title.toLowerCase().includes(q) &&
      !t.artist.toLowerCase().includes(q)
    )
      return false;
    if (genre !== "All" && t.genre !== genre) return false;
    if (mood !== "All" && t.mood !== mood) return false;
    return true;
  });

  function togglePlay(id: string) {
    setPlayingId((prev) => (prev === id ? null : id));
  }

  function addToTimeline(track: MusicTrack) {
    const beatMarkers = calcBeatMarkers(track.duration, track.bpm);
    dispatch({
      type: "ADD_AUDIO_TRACK",
      track: {
        id: `music-${track.id}-${Date.now()}`,
        src: track.url,
        name: `${track.title} — ${track.artist}`,
        startTime: 0,
        duration: track.duration,
        volume: 80,
        isMuted: false,
        waveformData: track.waveformData,
        bpm: track.bpm,
        beatMarkers,
        isMusicLibrary: true,
        isVoiceover: false,
      },
    });
  }

  return (
    <div className="space-y-2.5" data-ocid="music_library.panel">
      {/* Search */}
      <div className="relative">
        <Input
          placeholder="Search tracks or artists…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="bg-muted/40 border-border/40 text-xs h-8 pl-3 pr-3"
          data-ocid="music_library.search_input"
        />
      </div>

      {/* Genre chips */}
      <div className="flex gap-1 flex-wrap">
        {GENRES.map((g) => (
          <button
            key={g}
            type="button"
            className={`px-2 py-0.5 rounded-full text-[10px] font-medium border transition-smooth ${
              genre === g
                ? "border-primary bg-primary/15 text-primary"
                : "border-border/40 text-muted-foreground hover:border-primary/40"
            }`}
            onClick={() => setGenre(g)}
            data-ocid={`music_library.genre_filter.${g.toLowerCase().replace("-", "_")}`}
          >
            {g}
          </button>
        ))}
      </div>

      {/* Mood chips */}
      <div className="flex gap-1 flex-wrap">
        {MOODS.map((m) => (
          <button
            key={m}
            type="button"
            className={`px-2 py-0.5 rounded-full text-[10px] font-medium border transition-smooth ${
              mood === m
                ? "border-accent bg-accent/15 text-accent-foreground"
                : "border-border/40 text-muted-foreground hover:border-accent/40"
            }`}
            onClick={() => setMood(m)}
            data-ocid={`music_library.mood_filter.${m.toLowerCase()}`}
          >
            {m}
          </button>
        ))}
      </div>

      {/* Track list */}
      <div className="space-y-2 max-h-[340px] overflow-y-auto pr-0.5 scrollbar-thin">
        {filtered.length === 0 && (
          <div
            className="text-center py-6 text-muted-foreground text-xs"
            data-ocid="music_library.empty_state"
          >
            No tracks match your search
          </div>
        )}
        {filtered.map((track, i) => {
          const isPlaying = playingId === track.id;
          const isAdded = addedTrackIds.has(track.id);
          return (
            <div
              key={track.id}
              className={`p-2.5 rounded-xl border transition-smooth ${
                isPlaying
                  ? "border-primary/60 bg-primary/5"
                  : "border-border/30 bg-muted/20 hover:border-border/60"
              }`}
              data-ocid={`music_library.track.${i + 1}`}
            >
              <div className="flex items-start gap-2">
                {/* Play button */}
                <button
                  type="button"
                  className={`flex-shrink-0 w-7 h-7 rounded-full border flex items-center justify-center transition-smooth mt-0.5 ${
                    isPlaying
                      ? "border-primary bg-primary text-black"
                      : "border-border/60 text-muted-foreground hover:border-primary hover:text-primary"
                  }`}
                  onClick={() => togglePlay(track.id)}
                  aria-label={isPlaying ? "Pause preview" : "Play preview"}
                  data-ocid={`music_library.play_button.${i + 1}`}
                >
                  {isPlaying ? (
                    <Pause className="w-3 h-3" />
                  ) : (
                    <Play className="w-3 h-3 ml-0.5" />
                  )}
                </button>

                {/* Track info */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-1">
                    <span className="text-xs font-semibold truncate leading-tight">
                      {track.title}
                    </span>
                    <div className="flex items-center gap-1 flex-shrink-0">
                      <Badge
                        variant="outline"
                        className="text-[9px] px-1 py-0 h-4 border-amber-500/50 text-amber-400 bg-amber-500/10"
                      >
                        {track.bpm} BPM
                      </Badge>
                      <span className="text-[10px] text-muted-foreground">
                        {formatDuration(track.duration)}
                      </span>
                    </div>
                  </div>
                  <span className="text-[10px] text-muted-foreground leading-tight block truncate">
                    {track.artist}
                  </span>

                  {/* Mini waveform */}
                  <div className="mt-1.5 mb-1">
                    <MiniWaveform
                      data={track.waveformData}
                      isPlaying={isPlaying}
                    />
                  </div>

                  {/* Genre + Add button */}
                  <div className="flex items-center justify-between gap-1">
                    <div className="flex gap-1">
                      <span className="text-[9px] px-1.5 py-0.5 rounded-full bg-muted border border-border/30 text-muted-foreground">
                        {track.genre}
                      </span>
                      <span className="text-[9px] px-1.5 py-0.5 rounded-full bg-muted border border-border/30 text-muted-foreground">
                        {track.mood}
                      </span>
                    </div>
                    <Button
                      type="button"
                      size="sm"
                      variant={isAdded ? "outline" : "default"}
                      className={`h-5 px-2 text-[10px] font-semibold ${
                        isAdded
                          ? "border-primary/40 text-primary"
                          : "bg-primary hover:bg-primary/90 text-black"
                      }`}
                      onClick={() => addToTimeline(track)}
                      data-ocid={`music_library.add_button.${i + 1}`}
                    >
                      <Plus className="w-2.5 h-2.5 mr-0.5" />
                      {isAdded ? "Added" : "Add"}
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
