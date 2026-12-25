import React, { useState } from 'react';
import { STUDY_QUOTES } from '../data/quotes';
import { Sparkles, RefreshCw, Quote, Copy, Check, Bot } from 'lucide-react';

interface Props {
  subject?: string;
  goal?: string;
}

export const MotivationQuote: React.FC<Props> = ({ subject = '', goal = '' }) => {
  const [quoteIndex, setQuoteIndex] = useState(0);
  const [customMotivation, setCustomMotivation] = useState<string | null>(null);
  const [isLoadingAi, setIsLoadingAi] = useState(false);
  const [copied, setCopied] = useState(false);

  const currentQuote = STUDY_QUOTES[quoteIndex % STUDY_QUOTES.length];

  const nextQuote = () => {
    setCustomMotivation(null);
    setQuoteIndex((prev) => (prev + 1) % STUDY_QUOTES.length);
  };

  const getAiMotivation = async () => {
    setIsLoadingAi(true);
    try {
      const res = await fetch('/api/study-motivation', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          subject: subject || 'General Learning',
          goal: goal || 'Deep Focus',
          mood: 'Relaxed & Focused',
        }),
      });
      const data = await res.json();
      if (data && data.motivation) {
        setCustomMotivation(data.motivation);
      }
    } catch {
      setCustomMotivation("Quiet focus is your secret weapon. Keep listening to your rhythm and learning step by step.");
    } finally {
      setIsLoadingAi(false);
    }
  };

  const handleCopy = () => {
    const textToCopy = customMotivation || `"${currentQuote.quote}" — ${currentQuote.author}`;
    navigator.clipboard.writeText(textToCopy);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="relative overflow-hidden bg-gradient-to-r from-indigo-950/80 via-slate-900 to-slate-900 rounded-2xl p-5 border border-indigo-500/20 shadow-md">
      {/* Background Subtle Accent */}
      <div className="absolute top-0 right-0 p-6 opacity-5 pointer-events-none">
        <Quote className="w-24 h-24 text-indigo-400" />
      </div>

      <div className="relative z-10 space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-amber-400" />
            <span className="text-xs uppercase font-bold tracking-wider text-amber-300">
              {customMotivation ? 'AI Study Coach Booster' : 'Study Inspiration'}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleCopy}
              className="p-1.5 rounded-lg bg-slate-800/80 hover:bg-slate-800 text-slate-300 text-xs flex items-center gap-1 transition-colors cursor-pointer"
              title="Copy quote"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
            </button>
            <button
              onClick={nextQuote}
              className="p-1.5 rounded-lg bg-slate-800/80 hover:bg-slate-800 text-slate-300 text-xs flex items-center gap-1 transition-colors cursor-pointer"
              title="Next quote"
            >
              <RefreshCw className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Quote Content */}
        <div className="min-h-[60px] flex flex-col justify-center">
          {customMotivation ? (
            <p className="text-sm font-medium text-slate-100 italic leading-relaxed">
              "{customMotivation}"
            </p>
          ) : (
            <div>
              <p className="text-sm font-medium text-slate-100 italic leading-relaxed">
                "{currentQuote.quote}"
              </p>
              <p className="text-xs text-indigo-300/80 mt-1 font-medium">
                — {currentQuote.author}
              </p>
            </div>
          )}
        </div>

        {/* AI Booster Button */}
        <div className="pt-2 border-t border-slate-800/60 flex items-center justify-between">
          <span className="text-[11px] text-slate-400">
            {subject ? `Personalized for: ${subject}` : 'Build deep focus muscle daily'}
          </span>
          <button
            onClick={getAiMotivation}
            disabled={isLoadingAi}
            className="px-3 py-1.5 rounded-xl text-xs font-semibold bg-gradient-to-r from-amber-500 to-indigo-600 hover:from-amber-400 hover:to-indigo-500 text-slate-950 transition-all shadow-sm flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
          >
            <Bot className="w-3.5 h-3.5" />
            {isLoadingAi ? 'Consulting Coach...' : 'Get AI Motivation Boost'}
          </button>
        </div>
      </div>
    </div>
  );
};
