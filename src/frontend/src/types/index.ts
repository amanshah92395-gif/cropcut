// ─── Backend-reflected types ────────────────────────────────────────────────

export interface UserProfile {
  userId: string;
  displayName: string;
  avatarUrl?: string;
  isPremium: boolean;
  projectCount: number;
  createdAt: number;
}

export interface Project {
  projectId: string;
  userId: string;
  title: string;
  timelineJson: string;
  thumbnailUrl?: string;
  duration: number;
  createdAt: number;
  updatedAt: number;
}

export interface Template {
  templateId: string;
  name: string;
  category: string;
  presetJson: string;
  thumbnailUrl?: string;
  tags: string[];
  createdAt: number;
}

export interface ExportRecord {
  exportId: string;
  projectId: string;
  resolution: string;
  fps: number;
  fileUrl: string;
  createdAt: number;
}

// ─── Editor state types ──────────────────────────────────────────────────────

export interface TimelineClip {
  id: string;
  type: "video" | "image" | "audio";
  src: string;
  startTime: number;
  duration: number;
  trimStart: number;
  trimEnd: number;
  track: number;
  speed: number;
  volume: number;
  filters: string[];
}

export interface TextLayer {
  id: string;
  text: string;
  fontFamily: string;
  fontSize: number;
  color: string;
  x: number;
  y: number;
  startTime: number;
  duration: number;
  animation: string;
}

export interface StickerLayer {
  id: string;
  src: string;
  x: number;
  y: number;
  scale: number;
  rotation: number;
  startTime: number;
  duration: number;
}

export interface AudioTrack {
  id: string;
  src: string;
  name: string;
  startTime: number;
  duration: number;
  volume: number;
  isMuted: boolean;
  waveformData: number[];
  bpm: number | null;
  beatMarkers: number[];
  isMusicLibrary: boolean;
  isVoiceover: boolean;
}

export type ExportResolution = "480p" | "720p" | "1080p" | "4K";
export type ExportFPS = 24 | 30 | 60;

export interface AIToolStage {
  label: string;
  durationMs: number;
}

export interface AIResult {
  requestId: string;
  status: "pending" | "processing" | "done" | "error";
  resultUrl?: string;
  error?: string;
  stages: AIToolStage[];
  currentStage: number;
  estimatedSecsRemaining: number;
  resultPreviewUrl?: string;
}

// ─── Advanced editor types ───────────────────────────────────────────────────

export interface VideoImportState {
  videoUrl: string | null;
  videoBlob: Blob | null;
  videoDuration: number;
  videoWidth: number;
  videoHeight: number;
  thumbnailUrl: string | null;
}

export interface MusicTrack {
  id: string;
  title: string;
  artist: string;
  genre: string;
  mood: string;
  duration: number;
  bpm: number;
  url: string;
  waveformData: number[];
}

export interface ChromaKeySettings {
  enabled: boolean;
  keyColor: string;
  tolerance: number;
  edgeSoftness: number;
}

export interface PiPLayer {
  id: string;
  videoUrl: string;
  x: number;
  y: number;
  width: number;
  height: number;
  opacity: number;
}

export interface BeatSyncState {
  bpm: number | null;
  beatMarkers: number[];
  autocut: boolean;
  snapToBeat: boolean;
}

export interface VoiceoverRecordingState {
  isRecording: boolean;
  isPaused: boolean;
  durationMs: number;
  levelData: number[];
}
