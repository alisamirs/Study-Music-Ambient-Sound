import React, { useState } from 'react';
import { StudyGoal, StudyLog } from '../types';
import { Target, BookOpen, Clock, Flame, Plus, CheckCircle2, History } from 'lucide-react';

interface Props {
  goal: StudyGoal;
  onUpdateGoal: (newGoal: StudyGoal) => void;
  logs: StudyLog[];
  onAddLog: (log: Omit<StudyLog, 'id' | 'timestamp'>) => void;
}

export const StudyGoals: React.FC<Props> = ({
  goal,
  onUpdateGoal,
  logs,
  onAddLog,
}) => {
  const [isEditingGoal, setIsEditingGoal] = useState(false);
  const [subjectInput, setSubjectInput] = useState(goal.subject);
  const [goalInput, setGoalInput] = useState(goal.goal);
  const [targetMinsInput, setTargetMinsInput] = useState(goal.targetMinutes);

  const [logSubject, setLogSubject] = useState(goal.subject || '');
  const [logMins, setLogMins] = useState(25);
  const [showLogModal, setShowLogModal] = useState(false);

  const handleSaveGoal = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateGoal({
      ...goal,
      subject: subjectInput || 'General Study',
      goal: goalInput || 'Maintain Focus',
      targetMinutes: Number(targetMinsInput) || 120,
    });
    setIsEditingGoal(false);
  };

  const handleQuickLogSession = (e: React.FormEvent) => {
    e.preventDefault();
    if (!logSubject) return;
    onAddLog({
      subject: logSubject,
      durationMinutes: Number(logMins) || 25,
      presetUsed: 'Study Session',
    });
    setShowLogModal(false);
  };

  const goalProgressPercent =
    goal.targetMinutes > 0
      ? Math.min(100, Math.round((goal.completedMinutes / goal.targetMinutes) * 100))
      : 0;

  return (
    <div className="bg-slate-900/80 rounded-2xl p-5 border border-slate-800 backdrop-blur-md space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between pb-3 border-b border-slate-800">
        <div className="flex items-center gap-2">
          <Target className="w-5 h-5 text-emerald-400" />
          <h2 className="font-semibold text-slate-100 text-base">Study Focus & Goals</h2>
        </div>
        <button
          onClick={() => setIsEditingGoal(!isEditingGoal)}
          className="text-xs text-indigo-400 hover:text-indigo-300 transition-colors font-medium cursor-pointer"
        >
          {isEditingGoal ? 'Cancel Edit' : 'Edit Goal'}
        </button>
      </div>

      {/* Goal Edit Form OR Current Goal Display */}
      {isEditingGoal ? (
        <form onSubmit={handleSaveGoal} className="space-y-3 bg-slate-950/60 p-3.5 rounded-xl border border-slate-800">
          <div>
            <label className="text-xs font-medium text-slate-300 block mb-1">Study Subject / Topic</label>
            <input
              type="text"
              value={subjectInput}
              onChange={(e) => setSubjectInput(e.target.value)}
              placeholder="e.g. Organic Chemistry, React Native, Calculus"
              className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-1.5 text-xs text-slate-100 focus:outline-none focus:border-indigo-500"
            />
          </div>
          <div>
            <label className="text-xs font-medium text-slate-300 block mb-1">Target Outcome / Goal</label>
            <input
              type="text"
              value={goalInput}
              onChange={(e) => setGoalInput(e.target.value)}
              placeholder="e.g. Finish Chapter 4 & solve 10 practice problems"
              className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-1.5 text-xs text-slate-100 focus:outline-none focus:border-indigo-500"
            />
          </div>
          <div>
            <label className="text-xs font-medium text-slate-300 block mb-1">Daily Target (Minutes)</label>
            <input
              type="number"
              value={targetMinsInput}
              onChange={(e) => setTargetMinsInput(Number(e.target.value))}
              className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-1.5 text-xs text-slate-100 focus:outline-none focus:border-indigo-500"
            />
          </div>
          <button
            type="submit"
            className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs py-2 rounded-lg transition-colors cursor-pointer"
          >
            Save Target
          </button>
        </form>
      ) : (
        <div className="bg-slate-950/60 p-4 rounded-xl border border-slate-800/80 space-y-3">
          <div className="flex items-start justify-between">
            <div>
              <span className="text-[10px] uppercase font-bold text-indigo-400 tracking-wider">Active Subject</span>
              <h3 className="text-sm font-bold text-slate-100 flex items-center gap-1.5 mt-0.5">
                <BookOpen className="w-4 h-4 text-indigo-400" />
                {goal.subject}
              </h3>
              <p className="text-xs text-slate-400 mt-1">{goal.goal}</p>
            </div>
            <div className="text-right">
              <span className="text-xs font-mono font-bold text-emerald-400">
                {goal.completedMinutes} / {goal.targetMinutes} mins
              </span>
              <p className="text-[10px] text-slate-500 font-medium">Daily Target</p>
            </div>
          </div>

          {/* Goal Progress Bar */}
          <div className="w-full h-2 bg-slate-900 rounded-full overflow-hidden border border-slate-800">
            <div
              className="h-full bg-gradient-to-r from-indigo-500 to-emerald-400 transition-all duration-500"
              style={{ width: `${goalProgressPercent}%` }}
            />
          </div>
        </div>
      )}

      {/* Manual Quick Session Logger */}
      <div className="flex items-center justify-between pt-1">
        <div className="flex items-center gap-2 text-xs text-slate-400">
          <Flame className="w-4 h-4 text-amber-400" />
          <span>Completed Today: <strong className="text-slate-200">{logs.length} sessions</strong></span>
        </div>

        <button
          onClick={() => setShowLogModal(!showLogModal)}
          className="px-2.5 py-1.5 rounded-lg bg-emerald-600/20 text-emerald-300 border border-emerald-500/30 hover:bg-emerald-600/30 text-xs font-medium transition-colors flex items-center gap-1 cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5" />
          Log Extra Session
        </button>
      </div>

      {showLogModal && (
        <form onSubmit={handleQuickLogSession} className="p-3 bg-slate-950 rounded-xl border border-slate-800 space-y-2">
          <div className="flex gap-2">
            <input
              type="text"
              value={logSubject}
              onChange={(e) => setLogSubject(e.target.value)}
              placeholder="Subject"
              className="flex-1 bg-slate-900 border border-slate-700 rounded px-2.5 py-1 text-xs text-slate-100"
            />
            <input
              type="number"
              value={logMins}
              onChange={(e) => setLogMins(Number(e.target.value))}
              placeholder="Mins"
              className="w-16 bg-slate-900 border border-slate-700 rounded px-2.5 py-1 text-xs text-slate-100"
            />
          </div>
          <button
            type="submit"
            className="w-full bg-emerald-600 hover:bg-emerald-500 text-white font-medium text-xs py-1.5 rounded transition-colors cursor-pointer"
          >
            Add to History
          </button>
        </form>
      )}

      {/* Recent Session Logs */}
      {logs.length > 0 && (
        <div className="pt-2 border-t border-slate-800/80">
          <h4 className="text-xs font-semibold text-slate-400 mb-2 flex items-center gap-1.5">
            <History className="w-3.5 h-3.5" />
            Today's Logged Focus
          </h4>
          <div className="space-y-1.5 max-h-32 overflow-y-auto pr-1">
            {logs.slice(-3).reverse().map((log) => (
              <div
                key={log.id}
                className="flex items-center justify-between text-xs px-2.5 py-1.5 rounded-lg bg-slate-950/40 border border-slate-800/60"
              >
                <span className="text-slate-200 font-medium flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                  {log.subject}
                </span>
                <span className="text-slate-400 font-mono text-[11px] flex items-center gap-1">
                  <Clock className="w-3 h-3" />
                  +{log.durationMinutes}m
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
