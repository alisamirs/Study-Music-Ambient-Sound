import React, { useState, useEffect, useCallback } from 'react';
import { Header } from './components/Header';
import { AudioVisualizer } from './components/AudioVisualizer';
import { PresetSelector } from './components/PresetSelector';
import { SoundMixer } from './components/SoundMixer';
import { PomodoroTimer } from './components/PomodoroTimer';
import { MotivationQuote } from './components/MotivationQuote';
import { StudyGoals } from './components/StudyGoals';

import { STUDY_PRESETS } from './data/presets';
import { AudioPreset, MixerState, TimerState, StudyGoal, StudyLog, VisualizerMode, TimerMode } from './types';
import { audioEngine } from './lib/audioEngine';
import { Sparkles, Sliders, Music, Target, Brain, Info } from 'lucide-react';

export default function App() {
  // 1. Audio State
  const [activePreset, setActivePreset] = useState<AudioPreset>(STUDY_PRESETS[0]);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [visualizerMode, setVisualizerMode] = useState<VisualizerMode>(STUDY_PRESETS[0].visualizerTheme);

  // 2. Mixer State initialized from preset
  const [mixer, setMixer] = useState<MixerState>({
    masterVolume: 0.85,
    tempo: STUDY_PRESETS[0].bpm,
    pitchKey: STUDY_PRESETS[0].key,
    keysVol: STUDY_PRESETS[0].levels.keys,
    padVol: STUDY_PRESETS[0].levels.pad,
    arpVol: STUDY_PRESETS[0].levels.arp,
    binauralVol: STUDY_PRESETS[0].levels.binaural,
    rainVol: STUDY_PRESETS[0].levels.rain,
    windVol: STUDY_PRESETS[0].levels.wind,
    fireVol: STUDY_PRESETS[0].levels.fire,
    vinylVol: STUDY_PRESETS[0].levels.vinyl,
    isMuted: false,
  });

  // 3. Timer State
  const [timer, setTimer] = useState<TimerState>({
    mode: 'focus',
    timeLeft: 25 * 60,
    duration: 25 * 60,
    isRunning: false,
    sessionsCompleted: 0,
    focusTimeMinutes: 25,
    shortBreakMinutes: 5,
    longBreakMinutes: 15,
  });

  // 4. Study Goals & History Logs
  const [goal, setGoal] = useState<StudyGoal>(() => {
    try {
      const saved = localStorage.getItem('study_goal');
      return saved ? JSON.parse(saved) : {
        subject: 'Deep Study & Learning',
        goal: 'Maintain relaxed concentration for 90 minutes',
        targetMinutes: 90,
        completedMinutes: 0,
      };
    } catch {
      return {
        subject: 'Deep Study & Learning',
        goal: 'Maintain relaxed concentration for 90 minutes',
        targetMinutes: 90,
        completedMinutes: 0,
      };
    }
  });

  const [logs, setLogs] = useState<StudyLog[]>(() => {
    try {
      const saved = localStorage.getItem('study_logs');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  // Active Tab View on Mobile / Tablet
  const [activeTab, setActiveTab] = useState<'presets' | 'mixer' | 'goals'>('presets');

  // Save Goal & Logs to LocalStorage
  useEffect(() => {
    try {
      localStorage.setItem('study_goal', JSON.stringify(goal));
    } catch {
      // Ignore
    }
  }, [goal]);

  useEffect(() => {
    try {
      localStorage.setItem('study_logs', JSON.stringify(logs));
    } catch {
      // Ignore
    }
  }, [logs]);

  // Handle Preset Change
  const handleSelectPreset = async (preset: AudioPreset) => {
    setActivePreset(preset);
    setVisualizerMode(preset.visualizerTheme);

    const newMixer: MixerState = {
      ...mixer,
      tempo: preset.bpm,
      pitchKey: preset.key,
      keysVol: preset.levels.keys,
      padVol: preset.levels.pad,
      arpVol: preset.levels.arp,
      binauralVol: preset.levels.binaural,
      rainVol: preset.levels.rain,
      windVol: preset.levels.wind,
      fireVol: preset.levels.fire,
      vinylVol: preset.levels.vinyl,
    };
    setMixer(newMixer);

    await audioEngine.startPreset(preset, newMixer);
    setIsPlaying(true);
  };

  // Toggle Master Play / Pause
  const handleTogglePlay = async () => {
    if (!isPlaying) {
      await audioEngine.startPreset(activePreset, mixer);
      setIsPlaying(true);
    } else {
      audioEngine.pause();
      setIsPlaying(false);
    }
  };

  // Handle Mixer Level Adjustments
  const handleChangeMixer = (newMixer: MixerState) => {
    setMixer(newMixer);
    audioEngine.applyMixerState(newMixer);
  };

  const handleResetMixer = () => {
    const defaultMixer: MixerState = {
      ...mixer,
      tempo: activePreset.bpm,
      keysVol: activePreset.levels.keys,
      padVol: activePreset.levels.pad,
      arpVol: activePreset.levels.arp,
      binauralVol: activePreset.levels.binaural,
      rainVol: activePreset.levels.rain,
      windVol: activePreset.levels.wind,
      fireVol: activePreset.levels.fire,
      vinylVol: activePreset.levels.vinyl,
      isMuted: false,
    };
    setMixer(defaultMixer);
    audioEngine.applyMixerState(defaultMixer);
  };

  // Handle Timer Completion
  const handleTimerComplete = useCallback((completedMode: TimerMode) => {
    if (completedMode === 'focus') {
      const minsToAdd = timer.focusTimeMinutes;
      // Log completed focus time
      setGoal((prev) => ({
        ...prev,
        completedMinutes: prev.completedMinutes + minsToAdd,
      }));

      const newLog: StudyLog = {
        id: Date.now().toString(),
        timestamp: Date.now(),
        subject: goal.subject || 'Focus Interval',
        durationMinutes: minsToAdd,
        presetUsed: activePreset.name,
      };

      setLogs((prev) => [...prev, newLog]);
    }
  }, [timer.focusTimeMinutes, goal.subject, activePreset.name]);

  const handleAddManualLog = (logData: Omit<StudyLog, 'id' | 'timestamp'>) => {
    const newLog: StudyLog = {
      ...logData,
      id: Date.now().toString(),
      timestamp: Date.now(),
    };
    setLogs((prev) => [...prev, newLog]);
    setGoal((prev) => ({
      ...prev,
      completedMinutes: prev.completedMinutes + logData.durationMinutes,
    }));
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans selection:bg-indigo-500 selection:text-white antialiased">
      {/* Top Header */}
      <Header
        activePreset={activePreset}
        isPlaying={isPlaying}
        onTogglePlay={handleTogglePlay}
        visualizerMode={visualizerMode}
        onChangeVisualizerMode={setVisualizerMode}
      />

      {/* Main Workspace Layout */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 lg:p-8 space-y-6">
        {/* Top Hero Soundscape Canvas & Active HUD */}
        <section className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          {/* Main Visualizer Stage */}
          <div className="lg:col-span-2 relative flex flex-col justify-between p-6 rounded-3xl bg-slate-900/60 border border-slate-800 shadow-xl overflow-hidden min-h-[320px]">
            {/* Visualizer Canvas in background */}
            <AudioVisualizer
              mode={visualizerMode}
              isPlaying={isPlaying}
              className="absolute inset-0 w-full h-full opacity-60 pointer-events-none"
            />

            {/* Overlaid Soundscape Information */}
            <div className="relative z-10 flex items-start justify-between">
              <div className="space-y-1">
                <span className="px-3 py-1 rounded-full text-[11px] font-semibold bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 backdrop-blur-md inline-flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5" />
                  {activePreset.category.toUpperCase()} SOUNDSCAPE
                </span>
                <h2 className="text-2xl md:text-3xl font-extrabold text-white tracking-tight pt-1">
                  {activePreset.name}
                </h2>
                <p className="text-xs md:text-sm text-slate-300 max-w-lg leading-relaxed">
                  {activePreset.description}
                </p>
              </div>

              {/* Status Badge */}
              <div className="flex items-center gap-2 bg-slate-950/70 backdrop-blur-md px-3 py-1.5 rounded-2xl border border-slate-800">
                <div
                  className={`w-2.5 h-2.5 rounded-full ${
                    isPlaying ? 'bg-emerald-400 animate-pulse' : 'bg-slate-500'
                  }`}
                />
                <span className="text-xs font-mono font-medium text-slate-300">
                  {isPlaying ? 'LIVE AUDIO' : 'PAUSED'}
                </span>
              </div>
            </div>

            {/* Bottom HUD bar on visualizer */}
            <div className="relative z-10 flex flex-wrap items-center justify-between gap-3 pt-6 border-t border-slate-800/60 mt-auto">
              <div className="flex items-center gap-4 text-xs font-mono text-slate-300">
                <span>Key: <strong className="text-indigo-300">{activePreset.key}</strong></span>
                <span>Tempo: <strong className="text-emerald-300">{mixer.tempo} BPM</strong></span>
                <span>Binaural Wave: <strong className="text-yellow-300">{activePreset.binauralFreq}Hz</strong></span>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={handleTogglePlay}
                  className={`px-5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-2 ${
                    isPlaying
                      ? 'bg-amber-500 hover:bg-amber-400 text-slate-950'
                      : 'bg-indigo-600 hover:bg-indigo-500 text-white'
                  }`}
                >
                  {isPlaying ? 'Pause Sound' : 'Start Music'}
                </button>
              </div>
            </div>
          </div>

          {/* Pomodoro Timer Side Panel */}
          <div className="lg:col-span-1">
            <PomodoroTimer
              timer={timer}
              onUpdateTimer={setTimer}
              onTimerComplete={handleTimerComplete}
            />
          </div>
        </section>

        {/* AI Inspiration Quote Banner */}
        <MotivationQuote
          subject={goal.subject}
          goal={goal.goal}
        />

        {/* Section Navigation Tabs (Presets / Mixer / Goals) */}
        <div className="flex items-center justify-between border-b border-slate-800 pb-2">
          <div className="flex items-center gap-2">
            <button
              onClick={() => setActiveTab('presets')}
              className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer flex items-center gap-2 ${
                activeTab === 'presets'
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'bg-slate-900/60 text-slate-400 hover:text-slate-200 border border-slate-800'
              }`}
            >
              <Music className="w-4 h-4" />
              Music Presets
            </button>
            <button
              onClick={() => setActiveTab('mixer')}
              className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer flex items-center gap-2 ${
                activeTab === 'mixer'
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'bg-slate-900/60 text-slate-400 hover:text-slate-200 border border-slate-800'
              }`}
            >
              <Sliders className="w-4 h-4" />
              Sound Mixer
            </button>
            <button
              onClick={() => setActiveTab('goals')}
              className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer flex items-center gap-2 ${
                activeTab === 'goals'
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'bg-slate-900/60 text-slate-400 hover:text-slate-200 border border-slate-800'
              }`}
            >
              <Target className="w-4 h-4" />
              Study Goals & Logs
            </button>
          </div>

          <div className="hidden sm:flex items-center gap-2 text-xs text-slate-400">
            <Brain className="w-4 h-4 text-indigo-400" />
            <span>Optimal study music frequency: <strong>60-70 BPM + Alpha Waves</strong></span>
          </div>
        </div>

        {/* Tab Content Display */}
        {activeTab === 'presets' && (
          <PresetSelector
            activePreset={activePreset}
            isPlaying={isPlaying}
            onSelectPreset={handleSelectPreset}
            onTogglePlay={handleTogglePlay}
          />
        )}

        {activeTab === 'mixer' && (
          <SoundMixer
            mixer={mixer}
            onChangeMixer={handleChangeMixer}
            onReset={handleResetMixer}
          />
        )}

        {activeTab === 'goals' && (
          <StudyGoals
            goal={goal}
            onUpdateGoal={setGoal}
            logs={logs}
            onAddLog={handleAddManualLog}
          />
        )}

        {/* Tip Banner */}
        <footer className="pt-6 border-t border-slate-800/60 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-500 gap-3">
          <div className="flex items-center gap-2">
            <Info className="w-4 h-4 text-indigo-400" />
            <span>Use headphones for best binaural beat focus effect. Click any preset to generate relaxing study soundscapes.</span>
          </div>
          <p>© Study Beats & Soundscape • Web Audio Synthesis</p>
        </footer>
      </main>
    </div>
  );
}
