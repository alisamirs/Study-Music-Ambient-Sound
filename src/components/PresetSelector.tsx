import React, { useState } from 'react';
import { AudioPreset, PresetCategory } from '../types';
import { STUDY_PRESETS } from '../data/presets';
import { Brain, CloudRain, Sparkles, Trees, Flame, Zap, Play, Pause, Music, Volume2 } from 'lucide-react';

interface Props {
  activePreset: AudioPreset;
  isPlaying: boolean;
  onSelectPreset: (preset: AudioPreset) => void;
  onTogglePlay: () => void;
}

const CATEGORIES: { id: PresetCategory | 'all'; label: string }[] = [
  { id: 'all', label: 'All Presets' },
  { id: 'focus', label: '🧠 Deep Focus' },
  { id: 'lofi', label: '☕ Lofi & Chill' },
  { id: 'ambient', label: '🌌 Ethereal Ambient' },
  { id: 'binaural', label: '⚡ Binaural Beats' },
  { id: 'nature', label: '🌿 Nature Sounds' },
];

export const PresetSelector: React.FC<Props> = ({
  activePreset,
  isPlaying,
  onSelectPreset,
  onTogglePlay,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<PresetCategory | 'all'>('all');

  const filteredPresets = selectedCategory === 'all'
    ? STUDY_PRESETS
    : STUDY_PRESETS.filter((p) => p.category === selectedCategory);

  const getIcon = (iconName: string) => {
    switch (iconName) {
      case 'Brain': return <Brain className="w-5 h-5 text-indigo-400" />;
      case 'CloudRain': return <CloudRain className="w-5 h-5 text-sky-400" />;
      case 'Sparkles': return <Sparkles className="w-5 h-5 text-purple-400" />;
      case 'Trees': return <Trees className="w-5 h-5 text-emerald-400" />;
      case 'Flame': return <Flame className="w-5 h-5 text-amber-400" />;
      case 'Zap': return <Zap className="w-5 h-5 text-yellow-400" />;
      default: return <Music className="w-5 h-5 text-indigo-400" />;
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-semibold text-slate-100 flex items-center gap-2">
            <Volume2 className="w-5 h-5 text-indigo-400" />
            Study Music Presets
          </h2>
          <p className="text-xs text-slate-400">Specially crafted acoustic frequencies & lofi chord harmonies</p>
        </div>
      </div>

      {/* Category Pills */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
        {CATEGORIES.map((cat) => (
          <button
            key={cat.id}
            onClick={() => setSelectedCategory(cat.id)}
            className={`px-3 py-1.5 rounded-xl text-xs font-medium transition-all whitespace-nowrap cursor-pointer ${
              selectedCategory === cat.id
                ? 'bg-indigo-600/90 text-white shadow-sm shadow-indigo-500/20 ring-1 ring-indigo-400/50'
                : 'bg-slate-800/60 text-slate-300 hover:bg-slate-800 hover:text-white border border-slate-700/50'
            }`}
          >
            {cat.label}
          </button>
        ))}
      </div>

      {/* Grid of Presets */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
        {filteredPresets.map((preset) => {
          const isActive = activePreset.id === preset.id;
          return (
            <div
              key={preset.id}
              onClick={() => {
                if (isActive) {
                  onTogglePlay();
                } else {
                  onSelectPreset(preset);
                }
              }}
              className={`group relative p-4 rounded-2xl border transition-all cursor-pointer flex flex-col justify-between ${
                isActive
                  ? 'bg-gradient-to-br from-indigo-950/80 to-slate-900 border-indigo-500/60 shadow-lg shadow-indigo-950/50 ring-1 ring-indigo-500/30'
                  : 'bg-slate-900/60 hover:bg-slate-800/80 border-slate-800 hover:border-slate-700'
              }`}
            >
              <div>
                <div className="flex items-start justify-between mb-2">
                  <div className="flex items-center gap-2.5">
                    <div className={`p-2 rounded-xl ${isActive ? 'bg-indigo-500/20' : 'bg-slate-800'}`}>
                      {getIcon(preset.icon)}
                    </div>
                    <div>
                      <h3 className="font-semibold text-sm text-slate-100 group-hover:text-indigo-300 transition-colors">
                        {preset.name}
                      </h3>
                      <span className="text-[11px] text-indigo-400/80 font-medium">
                        {preset.bpm} BPM • {preset.binauralFreq}Hz Wave
                      </span>
                    </div>
                  </div>

                  {/* Play Button */}
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      if (isActive) {
                        onTogglePlay();
                      } else {
                        onSelectPreset(preset);
                      }
                    }}
                    className={`p-2.5 rounded-full transition-all cursor-pointer ${
                      isActive && isPlaying
                        ? 'bg-indigo-500 text-white shadow-md shadow-indigo-500/40'
                        : 'bg-slate-800 hover:bg-indigo-600 text-slate-300 hover:text-white'
                    }`}
                  >
                    {isActive && isPlaying ? (
                      <Pause className="w-4 h-4 fill-current" />
                    ) : (
                      <Play className="w-4 h-4 fill-current translate-x-0.5" />
                    )}
                  </button>
                </div>

                <p className="text-xs text-slate-400 line-clamp-2 mt-1 leading-relaxed">
                  {preset.description}
                </p>
              </div>

              {/* Tags */}
              <div className="flex flex-wrap gap-1.5 mt-3 pt-2 border-t border-slate-800/60">
                {preset.tags.map((tag) => (
                  <span
                    key={tag}
                    className="px-2 py-0.5 rounded-md text-[10px] bg-slate-800/80 text-slate-300 font-medium"
                  >
                    #{tag}
                  </span>
                ))}
              </div>

              {/* Active Glow border indicator */}
              {isActive && isPlaying && (
                <div className="absolute top-2 right-2 w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
