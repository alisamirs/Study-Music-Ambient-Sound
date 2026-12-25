import { AudioPreset } from '../types';

export const STUDY_PRESETS: AudioPreset[] = [
  {
    id: 'deep-alpha',
    name: 'Deep Alpha Study',
    category: 'focus',
    description: 'Warm electric piano chords infused with 10Hz Alpha binaural beats for relaxed, steady mental clarity.',
    icon: 'Brain',
    bpm: 62,
    key: 'Eb',
    scale: 'major',
    chordProgression: [
      ['Eb3', 'G3', 'Bb3', 'D4'], // Ebmaj7
      ['C3', 'Eb3', 'G3', 'Bb3'],  // Cm7
      ['Ab3', 'C4', 'Eb4', 'G4'],  // Abmaj7
      ['Bb3', 'D4', 'F4', 'Ab4'],  // Bb7
    ],
    levels: {
      keys: 0.8,
      pad: 0.6,
      arp: 0.4,
      binaural: 0.6,
      rain: 0.3,
      wind: 0.1,
      fire: 0.0,
      vinyl: 0.2,
    },
    binauralFreq: 10, // Alpha wave for calm focus
    visualizerTheme: 'waves',
    tags: ['Alpha Waves', 'Relaxing Chords', 'High Concentration'],
  },
  {
    id: 'lofi-library',
    name: 'Rainy Library Lofi',
    category: 'lofi',
    description: 'Nostalgic lofi rhodes progressions accompanied by steady library rain and vinyl crackle.',
    icon: 'CloudRain',
    bpm: 68,
    key: 'C',
    scale: 'major',
    chordProgression: [
      ['C3', 'E3', 'G3', 'B3', 'D4'], // Cmaj9
      ['A2', 'C3', 'E3', 'G3', 'B3'], // Am9
      ['F2', 'A2', 'C3', 'E3', 'G3'], // Fmaj9
      ['G2', 'B2', 'D3', 'F3', 'A3'], // G9
    ],
    levels: {
      keys: 0.85,
      pad: 0.4,
      arp: 0.5,
      binaural: 0.2,
      rain: 0.7,
      wind: 0.2,
      fire: 0.1,
      vinyl: 0.5,
    },
    binauralFreq: 12,
    visualizerTheme: 'equalizer',
    tags: ['Lofi Beats', 'Rain Ambience', 'Late Night Study'],
  },
  {
    id: 'celestial-space',
    name: 'Celestial Ambient',
    category: 'ambient',
    description: 'Expansive, slow-moving synth pads and shimmering glass chimes for deep reading and creative writing.',
    icon: 'Sparkles',
    bpm: 54,
    key: 'F',
    scale: 'pentatonic',
    chordProgression: [
      ['F3', 'A3', 'C4', 'E4'], // Fmaj7
      ['D3', 'F3', 'A3', 'C4'], // Dm7
      ['Bb2', 'D3', 'F3', 'A3'], // Bbmaj7
      ['C3', 'E3', 'G3', 'Bb3'], // C7
    ],
    levels: {
      keys: 0.3,
      pad: 0.9,
      arp: 0.7,
      binaural: 0.4,
      rain: 0.1,
      wind: 0.5,
      fire: 0.0,
      vinyl: 0.0,
    },
    binauralFreq: 7, // Theta wave for deep creativity
    visualizerTheme: 'starfield',
    tags: ['Ethereal', 'Deep Meditation', 'No Distractions'],
  },
  {
    id: 'forest-sanctuary',
    name: 'Forest Sanctuary',
    category: 'nature',
    description: 'Wooden kalimba notes, gentle forest winds, and soothing organic chords inspired by nature.',
    icon: 'Trees',
    bpm: 60,
    key: 'G',
    scale: 'dorian',
    chordProgression: [
      ['G3', 'Bb3', 'D4', 'F4'], // Gm7
      ['C3', 'E3', 'G3', 'Bb3'], // C7
      ['F3', 'A3', 'C4', 'E4'], // Fmaj7
      ['D3', 'F3', 'A3', 'C4'], // Dm7
    ],
    levels: {
      keys: 0.5,
      pad: 0.5,
      arp: 0.8,
      binaural: 0.2,
      rain: 0.3,
      wind: 0.6,
      fire: 0.0,
      vinyl: 0.1,
    },
    binauralFreq: 8,
    visualizerTheme: 'aura',
    tags: ['Organic Kalimba', 'Natural Flow', 'Stress Relief'],
  },
  {
    id: 'cozy-fireplace',
    name: 'Cozy Cafe & Fireplace',
    category: 'lofi',
    description: 'Warm jazz-tinged chord voicings and soft crackling embers create a comfortable study corner.',
    icon: 'Flame',
    bpm: 72,
    key: 'Ab',
    scale: 'major',
    chordProgression: [
      ['Ab2', 'C3', 'Eb3', 'G3'], // Abmaj7
      ['F2', 'Ab2', 'C3', 'Eb3'], // Fm7
      ['Db2', 'F2', 'Ab2', 'C3'], // Dbmaj7
      ['Eb2', 'G2', 'Bb2', 'Db3'], // Eb7
    ],
    levels: {
      keys: 0.9,
      pad: 0.3,
      arp: 0.4,
      binaural: 0.1,
      rain: 0.2,
      wind: 0.0,
      fire: 0.8,
      vinyl: 0.4,
    },
    binauralFreq: 14,
    visualizerTheme: 'zen',
    tags: ['Cozy Atmosphere', 'Focus Jazz', 'Warmth'],
  },
  {
    id: 'gamma-grind',
    name: '40Hz Gamma Grind',
    category: 'binaural',
    description: 'Engineered for peak cognitive processing, problem solving, exam prep, and complex analytical tasks.',
    icon: 'Zap',
    bpm: 60,
    key: 'A',
    scale: 'minor',
    chordProgression: [
      ['A2', 'C3', 'E3', 'G3'],
      ['F2', 'A2', 'C3', 'E3'],
      ['D2', 'F2', 'A2', 'C3'],
      ['E2', 'G#2', 'B2', 'D3'],
    ],
    levels: {
      keys: 0.4,
      pad: 0.7,
      arp: 0.3,
      binaural: 0.95,
      rain: 0.1,
      wind: 0.2,
      fire: 0.0,
      vinyl: 0.0,
    },
    binauralFreq: 40, // 40Hz Gamma wave for maximum cognitive processing
    visualizerTheme: 'waves',
    tags: ['40Hz Gamma', 'Peak Focus', 'Exam Prep'],
  },
];
