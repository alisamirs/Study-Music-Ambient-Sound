import React from 'react';
import { MixerState } from '../types';
import {
  Volume2,
  VolumeX,
  Sliders,
  SlidersHorizontal,
  CloudRain,
  Wind,
  Flame,
  Radio,
  Brain,
  Piano,
  Music,
  Activity,
} from 'lucide-react';

interface Props {
  mixer: MixerState;
  onChangeMixer: (newMixer: MixerState) => void;
  onReset: () => void;
}

export const SoundMixer: React.FC<Props> = ({ mixer, onChangeMixer, onReset }) => {
  const updateChannel = <K extends keyof MixerState>(key: K, val: MixerState[K]) => {
    onChangeMixer({
      ...mixer,
      [key]: val,
    });
  };

  return (
    <div className="bg-slate-900/80 rounded-2xl p-5 border border-slate-800 backdrop-blur-md space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between pb-3 border-b border-slate-800">
        <div className="flex items-center gap-2">
          <SlidersHorizontal className="w-5 h-5 text-indigo-400" />
          <h2 className="font-semibold text-slate-100 text-base">Soundscape Mixer</h2>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={onReset}
            className="text-xs text-slate-400 hover:text-indigo-300 transition-colors cursor-pointer"
          >
            Reset Mix
          </button>
          <button
            onClick={() => updateChannel('isMuted', !mixer.isMuted)}
            className={`p-1.5 rounded-lg border transition-all cursor-pointer ${
              mixer.isMuted
                ? 'bg-rose-500/20 text-rose-400 border-rose-500/40'
                : 'bg-slate-800 text-slate-300 border-slate-700 hover:text-white'
            }`}
          >
            {mixer.isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Global Master Volume & Tempo Controls */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-slate-950/60 p-3.5 rounded-xl border border-slate-800/80">
        {/* Master Volume */}
        <div className="space-y-1.5">
          <div className="flex justify-between text-xs font-medium">
            <span className="text-slate-300 flex items-center gap-1.5">
              <Volume2 className="w-3.5 h-3.5 text-indigo-400" />
              Master Volume
            </span>
            <span className="text-indigo-300 font-mono">
              {mixer.isMuted ? 'Muted' : `${Math.round(mixer.masterVolume * 100)}%`}
            </span>
          </div>
          <input
            type="range"
            min="0"
            max="1"
            step="0.01"
            value={mixer.masterVolume}
            onChange={(e) => updateChannel('masterVolume', parseFloat(e.target.value))}
            className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-indigo-500"
          />
        </div>

        {/* Tempo BPM */}
        <div className="space-y-1.5">
          <div className="flex justify-between text-xs font-medium">
            <span className="text-slate-300 flex items-center gap-1.5">
              <Activity className="w-3.5 h-3.5 text-emerald-400" />
              Tempo Speed
            </span>
            <span className="text-emerald-300 font-mono">{mixer.tempo} BPM</span>
          </div>
          <input
            type="range"
            min="50"
            max="100"
            step="1"
            value={mixer.tempo}
            onChange={(e) => updateChannel('tempo', parseInt(e.target.value))}
            className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-emerald-500"
          />
        </div>
      </div>

      {/* Musical Channels */}
      <div>
        <h3 className="text-xs uppercase font-bold tracking-wider text-slate-400 mb-3 flex items-center gap-1.5">
          <Piano className="w-3.5 h-3.5 text-indigo-400" />
          Music Instruments
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <MixerSlider
            icon={<Piano className="w-4 h-4 text-indigo-400" />}
            label="Electric Keys"
            value={mixer.keysVol}
            onChange={(v) => updateChannel('keysVol', v)}
          />
          <MixerSlider
            icon={<Music className="w-4 h-4 text-purple-400" />}
            label="Ambient Pad"
            value={mixer.padVol}
            onChange={(v) => updateChannel('padVol', v)}
          />
          <MixerSlider
            icon={<Sliders className="w-4 h-4 text-sky-400" />}
            label="Chime Arpeggios"
            value={mixer.arpVol}
            onChange={(v) => updateChannel('arpVol', v)}
          />
          <MixerSlider
            icon={<Brain className="w-4 h-4 text-yellow-400" />}
            label="Binaural Beats"
            value={mixer.binauralVol}
            onChange={(v) => updateChannel('binauralVol', v)}
          />
        </div>
      </div>

      {/* Nature & Texture Channels */}
      <div>
        <h3 className="text-xs uppercase font-bold tracking-wider text-slate-400 mb-3 flex items-center gap-1.5">
          <CloudRain className="w-3.5 h-3.5 text-sky-400" />
          Ambient Nature & Textures
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <MixerSlider
            icon={<CloudRain className="w-4 h-4 text-sky-400" />}
            label="Gentle Rain"
            value={mixer.rainVol}
            onChange={(v) => updateChannel('rainVol', v)}
          />
          <MixerSlider
            icon={<Wind className="w-4 h-4 text-teal-400" />}
            label="Forest Wind"
            value={mixer.windVol}
            onChange={(v) => updateChannel('windVol', v)}
          />
          <MixerSlider
            icon={<Flame className="w-4 h-4 text-amber-400" />}
            label="Fireplace Crackle"
            value={mixer.fireVol}
            onChange={(v) => updateChannel('fireVol', v)}
          />
          <MixerSlider
            icon={<Radio className="w-4 h-4 text-rose-400" />}
            label="Vinyl Static"
            value={mixer.vinylVol}
            onChange={(v) => updateChannel('vinylVol', v)}
          />
        </div>
      </div>
    </div>
  );
};

const MixerSlider: React.FC<{
  icon: React.ReactNode;
  label: string;
  value: number;
  onChange: (val: number) => void;
}> = ({ icon, label, value, onChange }) => {
  return (
    <div className="bg-slate-950/40 p-3 rounded-xl border border-slate-800/80 space-y-2">
      <div className="flex items-center justify-between text-xs">
        <div className="flex items-center gap-1.5 font-medium text-slate-200">
          {icon}
          <span>{label}</span>
        </div>
        <span className="font-mono text-slate-400 text-[11px]">{Math.round(value * 100)}%</span>
      </div>
      <input
        type="range"
        min="0"
        max="1"
        step="0.01"
        value={value}
        onChange={(e) => onChange(parseFloat(e.target.value))}
        className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-indigo-500"
      />
    </div>
  );
};
