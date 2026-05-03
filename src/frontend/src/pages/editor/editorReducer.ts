import type {
  AudioTrack,
  BeatSyncState,
  ChromaKeySettings,
  ExportFPS,
  ExportResolution,
  PiPLayer,
  StickerLayer,
  TextLayer,
  TimelineClip,
  VideoImportState,
  VoiceoverRecordingState,
} from "@/types";

export interface ColorGrade {
  brightness: number;
  contrast: number;
  saturation: number;
  hue: number;
}

export interface TransitionData {
  id: string;
  type: "fade" | "slide" | "dissolve" | "zoom";
  position: number; // between clip index
}

export interface EditorState {
  clips: TimelineClip[];
  textLayers: TextLayer[];
  stickerLayers: StickerLayer[];
  audioTracks: AudioTrack[];
  transitions: TransitionData[];
  selectedClipId: string | null;
  playheadPosition: number; // seconds
  isPlaying: boolean;
  totalDuration: number;
  colorGrade: ColorGrade;
  activeToolTab:
    | "clip"
    | "text"
    | "stickers"
    | "filters"
    | "color"
    | "chroma"
    | "pip"
    | "audio"
    | "beat"
    | "export";
  activeFilter: string;
  undoStack: EditorSnapshot[];
  redoStack: EditorSnapshot[];
  // ─── Extended state ────────────────────────────────────────────────────────
  videoImport: VideoImportState;
  chromaKeySettings: ChromaKeySettings;
  pipLayers: PiPLayer[];
  beatSync: BeatSyncState;
  voiceoverState: VoiceoverRecordingState;
  musicLibraryOpen: boolean;
}

export interface EditorSnapshot {
  clips: TimelineClip[];
  textLayers: TextLayer[];
  stickerLayers: StickerLayer[];
  audioTracks: AudioTrack[];
  transitions: TransitionData[];
  colorGrade: ColorGrade;
  activeFilter: string;
}

const INITIAL_CLIPS: TimelineClip[] = [
  {
    id: "clip-1",
    type: "video",
    src: "",
    startTime: 0,
    duration: 8,
    trimStart: 0,
    trimEnd: 8,
    track: 0,
    speed: 1,
    volume: 100,
    filters: [],
  },
  {
    id: "clip-2",
    type: "video",
    src: "",
    startTime: 8,
    duration: 6,
    trimStart: 0,
    trimEnd: 6,
    track: 0,
    speed: 1,
    volume: 100,
    filters: [],
  },
  {
    id: "clip-3",
    type: "video",
    src: "",
    startTime: 14,
    duration: 6,
    trimStart: 0,
    trimEnd: 6,
    track: 0,
    speed: 1,
    volume: 100,
    filters: [],
  },
  {
    id: "clip-4",
    type: "image",
    src: "",
    startTime: 0,
    duration: 4,
    trimStart: 0,
    trimEnd: 4,
    track: 1,
    speed: 1,
    volume: 0,
    filters: [],
  },
  {
    id: "clip-5",
    type: "audio",
    src: "",
    startTime: 2,
    duration: 10,
    trimStart: 0,
    trimEnd: 10,
    track: 3,
    speed: 1,
    volume: 80,
    filters: [],
  },
];

const INITIAL_TEXT: TextLayer[] = [
  {
    id: "text-1",
    text: "CropCut Demo",
    fontFamily: "Display",
    fontSize: 48,
    color: "#00D084",
    x: 0.5,
    y: 0.15,
    startTime: 0,
    duration: 5,
    animation: "fadeIn",
  },
];

const INITIAL_STICKERS: StickerLayer[] = [
  {
    id: "sticker-1",
    src: "🎬",
    x: 0.8,
    y: 0.8,
    scale: 1,
    rotation: 0,
    startTime: 0,
    duration: 3,
  },
];

const INITIAL_AUDIO: AudioTrack[] = [
  {
    id: "audio-1",
    src: "",
    name: "Background Music",
    startTime: 0,
    duration: 20,
    volume: 70,
    isMuted: false,
    waveformData: [],
    bpm: null,
    beatMarkers: [],
    isMusicLibrary: false,
    isVoiceover: false,
  },
];

const INITIAL_TRANSITIONS: TransitionData[] = [
  { id: "trans-1", type: "fade", position: 1 },
  { id: "trans-2", type: "slide", position: 2 },
];

export const INITIAL_STATE: EditorState = {
  clips: INITIAL_CLIPS,
  textLayers: INITIAL_TEXT,
  stickerLayers: INITIAL_STICKERS,
  audioTracks: INITIAL_AUDIO,
  transitions: INITIAL_TRANSITIONS,
  selectedClipId: null,
  playheadPosition: 0,
  isPlaying: false,
  totalDuration: 30,
  colorGrade: { brightness: 0, contrast: 0, saturation: 0, hue: 0 },
  activeToolTab: "clip",
  activeFilter: "original",
  undoStack: [],
  redoStack: [],
  videoImport: {
    videoUrl: null,
    videoBlob: null,
    videoDuration: 0,
    videoWidth: 0,
    videoHeight: 0,
    thumbnailUrl: null,
  },
  chromaKeySettings: {
    enabled: false,
    keyColor: "#00ff00",
    tolerance: 0.3,
    edgeSoftness: 0.1,
  },
  pipLayers: [],
  beatSync: {
    bpm: null,
    beatMarkers: [],
    autocut: false,
    snapToBeat: false,
  },
  voiceoverState: {
    isRecording: false,
    isPaused: false,
    durationMs: 0,
    levelData: [],
  },
  musicLibraryOpen: false,
};

function snapshot(state: EditorState): EditorSnapshot {
  return {
    clips: structuredClone(state.clips),
    textLayers: structuredClone(state.textLayers),
    stickerLayers: structuredClone(state.stickerLayers),
    audioTracks: structuredClone(state.audioTracks),
    transitions: structuredClone(state.transitions),
    colorGrade: { ...state.colorGrade },
    activeFilter: state.activeFilter,
  };
}

function withUndo(state: EditorState): EditorState {
  const stack = [snapshot(state), ...state.undoStack].slice(0, 5);
  return { ...state, undoStack: stack, redoStack: [] };
}

export type EditorAction =
  | { type: "SET_TOOL_TAB"; tab: EditorState["activeToolTab"] }
  | { type: "SELECT_CLIP"; id: string | null }
  | { type: "SET_PLAYHEAD"; position: number }
  | { type: "TOGGLE_PLAY" }
  | { type: "SPLIT_CLIP"; clipId: string; atTime: number }
  | { type: "REMOVE_CLIP"; clipId: string }
  | { type: "SET_CLIP_SPEED"; clipId: string; speed: number }
  | { type: "MOVE_CLIP"; clipId: string; startTime: number }
  | { type: "SET_COLOR_GRADE"; field: keyof ColorGrade; value: number }
  | { type: "RESET_COLOR_GRADE" }
  | { type: "SET_FILTER"; filter: string }
  | { type: "ADD_TEXT"; layer: TextLayer }
  | { type: "UPDATE_TEXT"; id: string; changes: Partial<TextLayer> }
  | { type: "ADD_STICKER"; sticker: StickerLayer }
  | { type: "SET_AUDIO_VOLUME"; trackId: string; volume: number }
  | { type: "TOGGLE_AUDIO_MUTE"; trackId: string }
  | {
      type: "SET_TRANSITION";
      position: number;
      transType: TransitionData["type"];
    }
  | { type: "ADD_CLIP"; clip: TimelineClip }
  | { type: "UNDO" }
  | { type: "REDO" }
  // ─── Extended actions ────────────────────────────────────────────────────
  | { type: "SET_VIDEO_IMPORT"; payload: Partial<VideoImportState> }
  | { type: "SET_CHROMA_KEY"; payload: Partial<ChromaKeySettings> }
  | { type: "ADD_PIP_LAYER"; layer: PiPLayer }
  | { type: "UPDATE_PIP_LAYER"; id: string; changes: Partial<PiPLayer> }
  | { type: "REMOVE_PIP_LAYER"; id: string }
  | { type: "SET_BEAT_SYNC"; payload: Partial<BeatSyncState> }
  | { type: "SET_VOICEOVER_STATE"; payload: Partial<VoiceoverRecordingState> }
  | { type: "TOGGLE_MUSIC_LIBRARY" }
  | { type: "ADD_AUDIO_TRACK"; track: AudioTrack };

export function editorReducer(
  state: EditorState,
  action: EditorAction,
): EditorState {
  switch (action.type) {
    case "SET_TOOL_TAB":
      return { ...state, activeToolTab: action.tab };
    case "SELECT_CLIP":
      return { ...state, selectedClipId: action.id };
    case "SET_PLAYHEAD":
      return { ...state, playheadPosition: action.position };
    case "TOGGLE_PLAY":
      return { ...state, isPlaying: !state.isPlaying };
    case "ADD_CLIP": {
      const next = withUndo(state);
      return { ...next, clips: [...state.clips, action.clip] };
    }
    case "SPLIT_CLIP": {
      const clip = state.clips.find((c) => c.id === action.clipId);
      if (!clip) return state;
      const splitAt = action.atTime - clip.startTime;
      if (splitAt <= 0 || splitAt >= clip.duration) return state;
      const a: TimelineClip = {
        ...clip,
        duration: splitAt,
        trimEnd: clip.trimStart + splitAt,
      };
      const b: TimelineClip = {
        ...clip,
        id: `${clip.id}-b`,
        startTime: clip.startTime + splitAt,
        duration: clip.duration - splitAt,
        trimStart: clip.trimStart + splitAt,
      };
      const next = withUndo(state);
      return {
        ...next,
        clips: state.clips
          .map((c) => (c.id === action.clipId ? a : c))
          .concat(b),
      };
    }
    case "REMOVE_CLIP": {
      const next = withUndo(state);
      return {
        ...next,
        clips: state.clips.filter((c) => c.id !== action.clipId),
        selectedClipId: null,
      };
    }
    case "SET_CLIP_SPEED": {
      const next = withUndo(state);
      return {
        ...next,
        clips: state.clips.map((c) =>
          c.id === action.clipId ? { ...c, speed: action.speed } : c,
        ),
      };
    }
    case "MOVE_CLIP": {
      const next = withUndo(state);
      return {
        ...next,
        clips: state.clips.map((c) =>
          c.id === action.clipId
            ? { ...c, startTime: Math.max(0, action.startTime) }
            : c,
        ),
      };
    }
    case "SET_COLOR_GRADE": {
      const next = withUndo(state);
      return {
        ...next,
        colorGrade: { ...state.colorGrade, [action.field]: action.value },
      };
    }
    case "RESET_COLOR_GRADE": {
      const next = withUndo(state);
      return {
        ...next,
        colorGrade: { brightness: 0, contrast: 0, saturation: 0, hue: 0 },
      };
    }
    case "SET_FILTER": {
      const next = withUndo(state);
      return { ...next, activeFilter: action.filter };
    }
    case "ADD_TEXT": {
      const next = withUndo(state);
      return { ...next, textLayers: [...state.textLayers, action.layer] };
    }
    case "UPDATE_TEXT": {
      const next = withUndo(state);
      return {
        ...next,
        textLayers: state.textLayers.map((t) =>
          t.id === action.id ? { ...t, ...action.changes } : t,
        ),
      };
    }
    case "ADD_STICKER": {
      const next = withUndo(state);
      return {
        ...next,
        stickerLayers: [...state.stickerLayers, action.sticker],
      };
    }
    case "SET_AUDIO_VOLUME": {
      return {
        ...state,
        audioTracks: state.audioTracks.map((a) =>
          a.id === action.trackId ? { ...a, volume: action.volume } : a,
        ),
      };
    }
    case "TOGGLE_AUDIO_MUTE": {
      return {
        ...state,
        audioTracks: state.audioTracks.map((a) =>
          a.id === action.trackId ? { ...a, isMuted: !a.isMuted } : a,
        ),
      };
    }
    case "SET_TRANSITION": {
      const exists = state.transitions.find(
        (t) => t.position === action.position,
      );
      const next = withUndo(state);
      if (exists) {
        return {
          ...next,
          transitions: state.transitions.map((t) =>
            t.position === action.position
              ? { ...t, type: action.transType }
              : t,
          ),
        };
      }
      const newTrans: TransitionData = {
        id: `trans-${Date.now()}`,
        type: action.transType,
        position: action.position,
      };
      return { ...next, transitions: [...state.transitions, newTrans] };
    }
    case "UNDO": {
      if (!state.undoStack.length) return state;
      const [prev, ...rest] = state.undoStack;
      const redoSnap = snapshot(state);
      return {
        ...state,
        ...prev,
        undoStack: rest,
        redoStack: [redoSnap, ...state.redoStack].slice(0, 5),
      };
    }
    case "REDO": {
      if (!state.redoStack.length) return state;
      const [next, ...rest] = state.redoStack;
      const undoSnap = snapshot(state);
      return {
        ...state,
        ...next,
        undoStack: [undoSnap, ...state.undoStack].slice(0, 5),
        redoStack: rest,
      };
    }
    case "SET_VIDEO_IMPORT":
      return {
        ...state,
        videoImport: { ...state.videoImport, ...action.payload },
      };
    case "SET_CHROMA_KEY":
      return {
        ...state,
        chromaKeySettings: { ...state.chromaKeySettings, ...action.payload },
      };
    case "ADD_PIP_LAYER": {
      const next = withUndo(state);
      return { ...next, pipLayers: [...state.pipLayers, action.layer] };
    }
    case "UPDATE_PIP_LAYER": {
      const next = withUndo(state);
      return {
        ...next,
        pipLayers: state.pipLayers.map((p) =>
          p.id === action.id ? { ...p, ...action.changes } : p,
        ),
      };
    }
    case "REMOVE_PIP_LAYER": {
      const next = withUndo(state);
      return {
        ...next,
        pipLayers: state.pipLayers.filter((p) => p.id !== action.id),
      };
    }
    case "SET_BEAT_SYNC":
      return { ...state, beatSync: { ...state.beatSync, ...action.payload } };
    case "SET_VOICEOVER_STATE":
      return {
        ...state,
        voiceoverState: { ...state.voiceoverState, ...action.payload },
      };
    case "TOGGLE_MUSIC_LIBRARY":
      return { ...state, musicLibraryOpen: !state.musicLibraryOpen };
    case "ADD_AUDIO_TRACK": {
      const next = withUndo(state);
      return { ...next, audioTracks: [...state.audioTracks, action.track] };
    }
    default:
      return state;
  }
}
