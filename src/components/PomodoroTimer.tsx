import React, { useEffect, useRef } from 'react';
import { TimerState, TimerMode } from '../types';
import { Play, Pause, RotateCcw, Coffee, Brain, CheckCircle2, Award } from 'lucide-react';
import confetti from 'canvas-confetti';

interface Props {
  timer: TimerState;
  onUpdateTimer: (updater: (prev: TimerState) => TimerState) => void;
  onTimerComplete: (completedMode: TimerMode) => void;
}

export const PomodoroTimer: React.FC<Props> = ({
  timer,
  onUpdateTimer,
  onTimerComplete,
}) => {
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const completedModeRef = useRef<TimerMode | null>(null);

  useEffect(() => {
    if (timer.isRunning) {
      timerRef.current = setInterval(() => {
        onUpdateTimer((prev) => {
          if (prev.timeLeft <= 1) {
            if (timerRef.current) clearInterval(timerRef.current);
            completedModeRef.current = prev.mode;

            // Switch to break or focus
            const nextMode: TimerMode =
              prev.mode === 'focus'
                ? (prev.sessionsCompleted + 1) % 4 === 0
                  ? 'longBreak'
                  : 'shortBreak'
                : 'focus';

            const nextDuration =
              nextMode === 'focus'
                ? prev.focusTimeMinutes * 60
                : nextMode === 'shortBreak'
                ? prev.shortBreakMinutes * 60
                : prev.longBreakMinutes * 60;

            return {
              ...prev,
              mode: nextMode,
              timeLeft: nextDuration,
              duration: nextDuration,
              isRunning: false,
              sessionsCompleted: prev.mode === 'focus' ? prev.sessionsCompleted + 1 : prev.sessionsCompleted,
            };
          }

          return {
            ...prev,
            timeLeft: prev.timeLeft - 1,
          };
        });
      }, 1000);
    } else {
      if (timerRef.current) clearInterval(timerRef.current);
    }

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [timer.isRunning, onUpdateTimer]);

  useEffect(() => {
    const completedMode = completedModeRef.current;
    if (!timer.isRunning && completedMode) {
      completedModeRef.current = null;
      if (completedMode === 'focus') {
        try {
          confetti({
            particleCount: 80,
            spread: 60,
            origin: { y: 0.7 },
          });
        } catch {
          // Ignore if canvas blocked
        }
      }
      onTimerComplete(completedMode);
    }
  }, [timer.isRunning, onTimerComplete]);

  const switchMode = (mode: TimerMode) => {
    let duration = timer.focusTimeMinutes * 60;
    if (mode === 'shortBreak') duration = timer.shortBreakMinutes * 60;
    if (mode === 'longBreak') duration = timer.longBreakMinutes * 60;

    onUpdateTimer((prev) => ({
      ...prev,
      mode,
      timeLeft: duration,
      duration,
      isRunning: false,
    }));
  };

  const toggleTimer = () => {
    onUpdateTimer((prev) => ({
      ...prev,
      isRunning: !prev.isRunning,
    }));
  };

  const resetTimer = () => {
    onUpdateTimer((prev) => ({
      ...prev,
      timeLeft: prev.duration,
      isRunning: false,
    }));
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const progressPercent = Math.min(
    100,
    Math.max(0, ((timer.duration - timer.timeLeft) / timer.duration) * 100)
  );

  return (
    <div className="bg-slate-900/80 rounded-2xl p-5 border border-slate-800 backdrop-blur-md space-y-4">
      {/* Mode Switcher Tabs */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-1.5 p-1 bg-slate-950 rounded-xl border border-slate-800">
          <button
            onClick={() => switchMode('focus')}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all cursor-pointer flex items-center gap-1.5 ${
              timer.mode === 'focus'
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Brain className="w-3.5 h-3.5" />
            Focus Session
          </button>
          <button
            onClick={() => switchMode('shortBreak')}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all cursor-pointer flex items-center gap-1.5 ${
              timer.mode === 'shortBreak'
                ? 'bg-emerald-600 text-white shadow-sm'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Coffee className="w-3.5 h-3.5" />
            Short Break
          </button>
          <button
            onClick={() => switchMode('longBreak')}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all cursor-pointer flex items-center gap-1.5 ${
              timer.mode === 'longBreak'
                ? 'bg-purple-600 text-white shadow-sm'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Award className="w-3.5 h-3.5" />
            Long Break
          </button>
        </div>

        {/* Sessions Counter Badge */}
        <div className="flex items-center gap-1.5 text-xs text-indigo-300 bg-indigo-950/60 px-2.5 py-1 rounded-lg border border-indigo-800/40">
          <CheckCircle2 className="w-3.5 h-3.5" />
          <span>{timer.sessionsCompleted} Sessions Done</span>
        </div>
      </div>

      {/* Main Countdown Display */}
      <div className="relative py-4 flex flex-col items-center justify-center">
        {/* Progress ring or bar */}
        <div className="text-5xl md:text-6xl font-extrabold font-mono text-slate-100 tracking-tight my-2">
          {formatTime(timer.timeLeft)}
        </div>
        <p className="text-xs text-slate-400 font-medium capitalize">
          {timer.mode === 'focus' ? '🎯 Stay in deep study flow' : '☕ Relax, stretch & rehydrate'}
        </p>

        {/* Horizontal Progress Bar */}
        <div className="w-full max-w-md h-2 bg-slate-950 rounded-full mt-4 overflow-hidden border border-slate-800">
          <div
            className={`h-full transition-all duration-1000 ${
              timer.mode === 'focus'
                ? 'bg-gradient-to-r from-indigo-500 to-emerald-400'
                : 'bg-gradient-to-r from-emerald-500 to-teal-400'
            }`}
            style={{ width: `${progressPercent}%` }}
          />
        </div>
      </div>

      {/* Play/Pause & Reset Controls */}
      <div className="flex items-center justify-center gap-3 pt-2">
        <button
          onClick={toggleTimer}
          className={`px-6 py-2.5 rounded-xl text-sm font-semibold transition-all cursor-pointer flex items-center gap-2 shadow-lg ${
            timer.isRunning
              ? 'bg-amber-600 hover:bg-amber-500 text-white shadow-amber-950/50'
              : 'bg-indigo-600 hover:bg-indigo-500 text-white shadow-indigo-950/50'
          }`}
        >
          {timer.isRunning ? (
            <>
              <Pause className="w-4 h-4 fill-current" /> Pause Session
            </>
          ) : (
            <>
              <Play className="w-4 h-4 fill-current translate-x-0.5" /> Start Timer
            </>
          )}
        </button>

        <button
          onClick={resetTimer}
          className="p-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition-colors cursor-pointer border border-slate-700/80"
          title="Reset Timer"
        >
          <RotateCcw className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
