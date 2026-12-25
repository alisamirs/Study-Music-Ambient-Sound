export type PresetCategory = 'lofi' | 'ambient' | 'binaural' | 'nature' | 'focus';

export interface AudioPreset {
  id: string;
  name: string;
  category: PresetCategory;
  description: string;
  icon: string;
  bpm: number;
  key: string;
  scale: 'major' | 'minor' | 'pentatonic' | 'dorian';
  chordProgression: string[][]; // Array of chord note arrays e.g. [["C3", "E3", "G3", "B3"], ...]
  levels: {
    keys: number;
    pad: number;
    arp: number;
    binaural: number;
    rain: number;
    wind: number;
    fire: number;
    vinyl: number;
  };
  binauralFreq: number; // e.g. 40 for Gamma focus, 10 for Alpha relaxed, 6 for Theta memory
  visualizerTheme: VisualizerMode;
  tags: string[];
}

export interface MixerState {
  masterVolume: number; // 0 to 1
  tempo: number; // 50 to 100 BPM
  pitchKey: string; // "C", "D", "Eb", "F", "G", "A", "Bb"
  keysVol: number;
  padVol: number;
  arpVol: number;
  binauralVol: number;
  rainVol: number;
  windVol: number;
  fireVol: number;
  vinylVol: number;
  isMuted: boolean;
}

export type TimerMode = 'focus' | 'shortBreak' | 'longBreak';

export interface TimerState {
  mode: TimerMode;
  timeLeft: number; // seconds
  duration: number; // total seconds for current mode
  isRunning: boolean;
  sessionsCompleted: number;
  focusTimeMinutes: number; // total focus time logged today
  shortBreakMinutes: number;
  longBreakMinutes: number;
}

export interface StudyGoal {
  subject: string;
  goal: string;
  targetMinutes: number;
  completedMinutes: number;
}

export interface StudyLog {
  id: string;
  timestamp: number;
  subject: string;
  durationMinutes: number;
  presetUsed: string;
}

export type VisualizerMode = 'waves' | 'aura' | 'starfield' | 'equalizer' | 'zen';

export interface MotivationQuote {
  id: string;
  quote: string;
  author: string;
  tag: string;
}
