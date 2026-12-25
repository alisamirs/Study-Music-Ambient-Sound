import * as Tone from 'tone';
import { AudioPreset, MixerState } from '../types';

class AudioEngine {
  private isInitialized = false;
  private isPlaying = false;

  // Master & Effects
  private masterVolumeNode!: Tone.Volume;
  private limiter!: Tone.Limiter;
  private reverb!: Tone.Reverb;
  private delay!: Tone.FeedbackDelay;
  private filter!: Tone.Filter;
  public analyser!: Tone.Analyser;

  // Synths
  private keysSynth!: Tone.PolySynth;
  private padSynth!: Tone.PolySynth;
  private arpSynth!: Tone.PolySynth;

  // Binaural Beat Oscillators
  private binauralLeft!: Tone.Oscillator;
  private binauralRight!: Tone.Oscillator;
  private binauralPannerL!: Tone.Panner;
  private binauralPannerR!: Tone.Panner;
  private binauralGain!: Tone.Gain;

  // Noise Generators
  private rainNoise!: Tone.Noise;
  private rainFilter!: Tone.Filter;
  private rainVolume!: Tone.Volume;

  private windNoise!: Tone.Noise;
  private windFilter!: Tone.Filter;
  private windLFO!: Tone.LFO;
  private windVolume!: Tone.Volume;

  private fireNoise!: Tone.Noise;
  private fireFilter!: Tone.Filter;
  private fireVolume!: Tone.Volume;

  private vinylNoise!: Tone.Noise;
  private vinylFilter!: Tone.Filter;
  private vinylVolume!: Tone.Volume;

  // Sequencer / Loops
  private chordLoop?: Tone.Loop;
  private arpLoop?: Tone.Loop;

  // State
  private currentPreset: AudioPreset | null = null;
  private lastMixerState: MixerState | null = null;
  private currentChordIndex = 0;
  private currentArpIndex = 0;

  public async init() {
    if (this.isInitialized) return;

    await Tone.start();

    // Master bus
    this.masterVolumeNode = new Tone.Volume(0).toDestination();
    this.limiter = new Tone.Limiter(-1).connect(this.masterVolumeNode);

    // Analyser for visualizer
    this.analyser = new Tone.Analyser('fft', 64);

    // Shared Reverb & Delay
    this.reverb = new Tone.Reverb({ decay: 4.5, preDelay: 0.1, wet: 0.4 });
    await this.reverb.generate();

    this.delay = new Tone.FeedbackDelay({
      delayTime: '8n.',
      feedback: 0.25,
      wet: 0.2,
    });

    this.filter = new Tone.Filter({
      frequency: 2400,
      type: 'lowpass',
      rolloff: -12,
    });

    // Chain effect routing
    this.filter.connect(this.delay);
    this.delay.connect(this.reverb);
    this.reverb.connect(this.limiter);
    this.reverb.connect(this.analyser);

    // 1. Keys Synth (Warm Electric Piano / Rhodes)
    this.keysSynth = new Tone.PolySynth(Tone.FMSynth, {
      harmonicity: 1.5,
      modulationIndex: 2.5,
      oscillator: { type: 'sine' },
      envelope: {
        attack: 0.15,
        decay: 1.8,
        sustain: 0.4,
        release: 2.0,
      },
      modulation: { type: 'sine' },
      modulationEnvelope: {
        attack: 0.2,
        decay: 1.5,
        sustain: 0.2,
        release: 1.8,
      },
    });
    this.keysSynth.volume.value = -6;
    this.keysSynth.connect(this.filter);

    // 2. Ambient Pad Synth
    this.padSynth = new Tone.PolySynth(Tone.Synth, {
      oscillator: { type: 'triangle' },
      envelope: {
        attack: 2.5,
        decay: 3.0,
        sustain: 0.7,
        release: 3.5,
      },
    });
    this.padSynth.volume.value = -12;
    this.padSynth.connect(this.filter);

    // 3. Arp / Chime Synth
    this.arpSynth = new Tone.PolySynth(Tone.Synth, {
      oscillator: { type: 'sine' },
      envelope: {
        attack: 0.05,
        decay: 1.2,
        sustain: 0.1,
        release: 1.5,
      },
    });
    this.arpSynth.volume.value = -14;
    this.arpSynth.connect(this.filter);

    // 4. Binaural Beat setup (Pure Sine Waves with L/R panning)
    const baseCarrierFreq = 180; // 180 Hz base
    this.binauralLeft = new Tone.Oscillator(baseCarrierFreq, 'sine');
    this.binauralRight = new Tone.Oscillator(baseCarrierFreq + 10, 'sine');

    this.binauralPannerL = new Tone.Panner(-1);
    this.binauralPannerR = new Tone.Panner(1);
    this.binauralGain = new Tone.Gain(0.15);

    this.binauralLeft.connect(this.binauralPannerL);
    this.binauralRight.connect(this.binauralPannerR);
    this.binauralPannerL.connect(this.binauralGain);
    this.binauralPannerR.connect(this.binauralGain);
    this.binauralGain.connect(this.limiter);

    this.binauralLeft.start();
    this.binauralRight.start();

    // 5. Rain Noise Generator
    this.rainNoise = new Tone.Noise('pink');
    this.rainFilter = new Tone.Filter({ frequency: 1200, type: 'lowpass' });
    this.rainVolume = new Tone.Volume(-20);
    this.rainNoise.chain(this.rainFilter, this.rainVolume, this.limiter);
    this.rainNoise.start();

    // 6. Wind / Ocean Noise Generator
    this.windNoise = new Tone.Noise('brown');
    this.windFilter = new Tone.Filter({ frequency: 350, type: 'lowpass' });
    this.windLFO = new Tone.LFO({ frequency: 0.12, min: 200, max: 700 });
    this.windLFO.connect(this.windFilter.frequency);
    this.windVolume = new Tone.Volume(-24);
    this.windNoise.chain(this.windFilter, this.windVolume, this.limiter);
    this.windNoise.start();
    this.windLFO.start();

    // 7. Fireplace Crackle Generator
    this.fireNoise = new Tone.Noise('brown');
    this.fireFilter = new Tone.Filter({ frequency: 800, type: 'bandpass' });
    this.fireVolume = new Tone.Volume(-28);
    this.fireNoise.chain(this.fireFilter, this.fireVolume, this.limiter);
    this.fireNoise.start();

    // 8. Vinyl Crackle Generator
    this.vinylNoise = new Tone.Noise('white');
    this.vinylFilter = new Tone.Filter({ frequency: 3000, type: 'highpass' });
    this.vinylVolume = new Tone.Volume(-32);
    this.vinylNoise.chain(this.vinylFilter, this.vinylVolume, this.limiter);
    this.vinylNoise.start();

    this.isInitialized = true;
  }

  public async startPreset(preset: AudioPreset, mixer: MixerState) {
    await this.init();

    this.currentPreset = preset;
    this.lastMixerState = mixer;
    Tone.getTransport().bpm.value = mixer.tempo || preset.bpm;

    // Ensure master is unmuted and playing state is active before applying volumes
    this.isPlaying = true;
    this.masterVolumeNode.mute = false;
    this.applyMixerState(mixer);
    this.setBinauralFrequency(preset.binauralFreq);

    // Setup sequence loops if not running
    this.setupLoops();

    Tone.getTransport().start();
  }

  private setupLoops() {
    if (this.chordLoop) this.chordLoop.dispose();
    if (this.arpLoop) this.arpLoop.dispose();

    // Chord Loop: Plays every 2 bars (2m)
    this.chordLoop = new Tone.Loop((time) => {
      if (!this.currentPreset) return;
      const chords = this.currentPreset.chordProgression;
      const currentChord = chords[this.currentChordIndex % chords.length];

      // Play Keys
      this.keysSynth.triggerAttackRelease(currentChord, '1m', time);

      // Play Pad (slightly longer release)
      this.padSynth.triggerAttackRelease(currentChord, '2m', time);

      this.currentChordIndex++;
    }, '2m');

    // Arp / Melody Loop: Plays gentle 8th/4th notes inside the chord
    this.arpLoop = new Tone.Loop((time) => {
      if (!this.currentPreset) return;
      const chords = this.currentPreset.chordProgression;
      const currentChord = chords[(this.currentChordIndex - 1 + chords.length) % chords.length];

      // 60% chance to play soft arp note
      if (Math.random() < 0.65) {
        const note = currentChord[this.currentArpIndex % currentChord.length];
        // Shift octave up for delicate chime effect
        const pitchedNote = Tone.Frequency(note).transpose(12).toNote();
        this.arpSynth.triggerAttackRelease(pitchedNote, '8n', time);
      }

      this.currentArpIndex++;
    }, '4n');

    this.chordLoop.start(0);
    this.arpLoop.start('8n');
  }

  public setBinauralFrequency(freqHz: number) {
    if (!this.isInitialized) return;
    const base = 180;
    this.binauralLeft.frequency.rampTo(base, 0.5);
    this.binauralRight.frequency.rampTo(base + freqHz, 0.5);
  }

  public applyMixerState(mixer: MixerState) {
    this.lastMixerState = mixer;
    if (!this.isInitialized) return;

    // Master
    if (mixer.isMuted || !this.isPlaying) {
      this.masterVolumeNode.volume.rampTo(-100, 0.1);
    } else {
      // Convert 0..1 to dB (-40 dB to +3 dB)
      const masterDb = mixer.masterVolume > 0 ? 20 * Math.log10(mixer.masterVolume) : -100;
      this.masterVolumeNode.volume.rampTo(masterDb, 0.1);
    }

    // BPM
    if (Tone.getTransport().bpm.value !== mixer.tempo) {
      Tone.getTransport().bpm.rampTo(mixer.tempo, 0.5);
    }

    // Individual Instrument Channels
    const toDb = (val: number, baseOffset = 0) =>
      val > 0.01 ? 20 * Math.log10(val) + baseOffset : -100;

    this.keysSynth.volume.rampTo(toDb(mixer.keysVol, -3), 0.1);
    this.padSynth.volume.rampTo(toDb(mixer.padVol, -6), 0.1);
    this.arpSynth.volume.rampTo(toDb(mixer.arpVol, -8), 0.1);
    this.binauralGain.gain.rampTo(mixer.binauralVol * 0.25, 0.1);

    this.rainVolume.volume.rampTo(toDb(mixer.rainVol, -12), 0.1);
    this.windVolume.volume.rampTo(toDb(mixer.windVol, -14), 0.1);
    this.fireVolume.volume.rampTo(toDb(mixer.fireVol, -18), 0.1);
    this.vinylVolume.volume.rampTo(toDb(mixer.vinylVol, -22), 0.1);
  }

  public pause() {
    if (!this.isInitialized) return;
    Tone.getTransport().pause();
    this.keysSynth.releaseAll();
    this.padSynth.releaseAll();
    this.arpSynth.releaseAll();
    
    // Mute master output node so all background noise & binaural oscillators stop playing
    this.masterVolumeNode.mute = true;
    this.isPlaying = false;
  }

  public resume() {
    if (!this.isInitialized) return;
    this.masterVolumeNode.mute = false;
    this.isPlaying = true;
    if (this.lastMixerState) {
      this.applyMixerState(this.lastMixerState);
    }
    Tone.getTransport().start();
  }

  public togglePlay() {
    if (this.isPlaying) {
      this.pause();
    } else {
      this.resume();
    }
    return this.isPlaying;
  }

  public getIsPlaying() {
    return this.isPlaying;
  }
}

export const audioEngine = new AudioEngine();
