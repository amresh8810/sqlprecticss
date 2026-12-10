import React, { useMemo, useState } from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from 'recharts';
import {
  CheckCircle2,
  AlertTriangle,
  Plus,
  Trash2,
  ArrowRight,
  Check,
} from 'lucide-react';
import { MistakeEntry, UserProgressState } from '../data/types';
import { CURRICULUM_MODULES } from '../data/curriculum';

interface ProgressDashboardViewProps {
  progress: UserProgressState;
  onJumpToModule: (moduleId: string) => void;
  onAddMistake: (entry: Omit<MistakeEntry, 'id' | 'timestamp' | 'resolved'>) => void;
  onToggleMistakeResolved: (id: string) => void;
  onDeleteMistake: (id: string) => void;
  darkMode: boolean;
}

export const ProgressDashboardView: React.FC<ProgressDashboardViewProps> = ({
  progress,
  onJumpToModule,
  onAddMistake,
  onToggleMistakeResolved,
  onDeleteMistake,
  darkMode,
}) => {
  const [showAddMistake, setShowAddMistake] = useState(false);
  const [mModId, setMModId] = useState(CURRICULUM_MODULES[0].id);
  const [mQuestion, setMQuestion] = useState('');
  const [mWrong, setMWrong] = useState('');
  const [mCorrect, setMCorrect] = useState('');
  const [mWhy, setMWhy] = useState('');
  const [mLearned, setMLearned] = useState('');

  const stats = useMemo(() => {
    const totalTopics = CURRICULUM_MODULES.length;
    let completed = 0;
    let inProgress = 0;
    let notStarted = 0;
    let totalExercises = 0;
    let attemptedExercises = 0;
    let solvedExercises = 0;
    let quizTotalQs = 0;
    let quizCorrectQs = 0;

    const moduleMetrics = CURRICULUM_MODULES.map((m) => {
      const status = progress.topicStatuses[m.id] ?? 'not_started';
      if (status === 'completed') completed++;
      else if (status === 'in_progress') inProgress++;
      else notStarted++;

      const exCount = m.exercises.length;
      totalExercises += exCount;
      let modSolved = 0;
      let modAttempted = 0;
      for (const ex of m.exercises) {
        const rec = progress.exerciseAttempts[ex.id];
        if (rec?.attempted) modAttempted++;
        if (rec?.solved) modSolved++;
      }
      attemptedExercises += modAttempted;
      solvedExercises += modSolved;

      const quizRec = progress.quizAttempts[m.id];
      if (quizRec) {
        quizTotalQs += quizRec.total;
        quizCorrectQs += quizRec.score;
      }

      const quizPct = quizRec ? Math.round((quizRec.score / quizRec.total) * 100) : null;
      const exercisePct = Math.round((modSolved / exCount) * 100);
      const combinedAccuracy =
        quizPct !== null ? Math.round((exercisePct + quizPct) / 2) : exercisePct;

      const unresolvedMistakes = progress.mistakesLog.filter(
        (mk) => mk.moduleId === m.id && !mk.resolved
      ).length;

      const isWeak =
        unresolvedMistakes > 0 ||
        (quizPct !== null && quizPct < 75) ||
        (modAttempted > 0 && modSolved < modAttempted);

      return {
        id: m.id,
        shortName: `M${String(m.number).padStart(2, '0')}`,
        title: m.title,
        status,
        modSolved,
        exCount,
        quizPct,
        exercisePct,
        combinedAccuracy,
        lastRevised: progress.lastRevisedAt[m.id] || null,
        unresolvedMistakes,
        isWeak,
      };
    });

    const completionPct = Math.round((completed / totalTopics) * 100);
    const quizAccuracyPct =
      quizTotalQs > 0 ? Math.round((quizCorrectQs / quizTotalQs) * 100) : 0;

    return {
      totalTopics,
      completed,
      inProgress,
      notStarted,
      totalExercises,
      attemptedExercises,
      solvedExercises,
      quizAccuracyPct,
      quizTotalQs,
      completionPct,
      moduleMetrics,
      weakModules: moduleMetrics.filter((m) => m.isWeak),
    };
  }, [progress]);

  const handleSubmitMistake = (e: React.FormEvent) => {
    e.preventDefault();
    const mod = CURRICULUM_MODULES.find((m) => m.id === mModId);
    if (!mQuestion.trim() || !mWhy.trim() || !mLearned.trim()) return;
    onAddMistake({
      moduleId: mModId,
      topicTitle: mod ? mod.title : 'SQL Topic',
      question: mQuestion.trim(),
      incorrectApproach: mWrong.trim() || '-- Not recorded',
      correctApproach: mCorrect.trim() || '-- Not recorded',
      whyMade: mWhy.trim(),
      whatLearned: mLearned.trim(),
    });
    setMQuestion('');
    setMWrong('');
    setMCorrect('');
    setMWhy('');
    setMLearned('');
    setShowAddMistake(false);
  };

  return (
    <main className="max-w-[1400px] mx-auto w-full px-5 sm:px-8 py-6 space-y-8">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
          Progress Analytics &amp; Mistakes Log
        </h1>
        <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
          Track module mastery, exercise accuracy, weak-topic revision priorities, and personal SQL mistakes.
        </p>
      </div>

      {/* 4-Column KPI Summary Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-4">
          <div className="text-xs text-slate-500 dark:text-slate-400">Overall Completion</div>
          <div className="text-2xl font-bold text-slate-900 dark:text-white tabular-nums mt-1">
            {stats.completionPct}%
          </div>
          <div className="text-xs text-slate-500 dark:text-slate-400 mt-1 tabular-nums">
            {stats.completed} done · {stats.inProgress} active · {stats.notStarted} left
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-4">
          <div className="text-xs text-slate-500 dark:text-slate-400">Exercises Solved</div>
          <div className="text-2xl font-bold text-slate-900 dark:text-white tabular-nums mt-1">
            {stats.solvedExercises} / {stats.totalExercises}
          </div>
          <div className="text-xs text-slate-500 dark:text-slate-400 mt-1 tabular-nums">
            {stats.attemptedExercises} attempted
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-4">
          <div className="text-xs text-slate-500 dark:text-slate-400">Topic Quiz Accuracy</div>
          <div className="text-2xl font-bold text-slate-900 dark:text-white tabular-nums mt-1">
            {stats.quizTotalQs > 0 ? `${stats.quizAccuracyPct}%` : '—'}
          </div>
          <div className="text-xs text-slate-500 dark:text-slate-400 mt-1 tabular-nums">
            {Object.keys(progress.quizAttempts).length} / {stats.totalTopics} quizzes taken
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-4">
          <div className="text-xs text-slate-500 dark:text-slate-400">Weak Topics & Mistakes</div>
          <div className="text-2xl font-bold text-slate-900 dark:text-white tabular-nums mt-1">
            {stats.weakModules.length}
          </div>
          <div className="text-xs text-slate-500 dark:text-slate-400 mt-1 tabular-nums">
            {progress.mistakesLog.filter((m) => !m.resolved).length} open mistake entries
          </div>
        </div>
      </div>

      {/* Chart + Weak Topics Revision Queue */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-7 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-5">
          <h2 className="text-sm font-semibold text-slate-900 dark:text-white mb-4">
            Module Mastery & Accuracy (%)
          </h2>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={stats.moduleMetrics}
                margin={{ top: 8, right: 12, left: -16, bottom: 0 }}
              >
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke={darkMode ? '#1e293b' : '#e2e8f0'}
                />
                <XAxis
                  dataKey="shortName"
                  tick={{ fontSize: 11, fill: darkMode ? '#94a3b8' : '#64748b' }}
                />
                <YAxis
                  domain={[0, 100]}
                  tick={{ fontSize: 11, fill: darkMode ? '#94a3b8' : '#64748b' }}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: darkMode ? '#0f172a' : '#ffffff',
                    borderColor: darkMode ? '#334155' : '#e2e8f0',
                    fontSize: '12px',
                  }}
                />
                <Bar dataKey="exercisePct" name="Exercises %" fill="#2563eb" radius={[3, 3, 0, 0]} />
                <Bar dataKey="combinedAccuracy" name="Combined Accuracy %" fill="#059669" radius={[3, 3, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="lg:col-span-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
              Weak Topics Revision Queue
            </h2>
            <span className="text-xs text-slate-500 tabular-nums">
              {stats.weakModules.length} flagged
            </span>
          </div>
          {stats.weakModules.length === 0 ? (
            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
              No weak topics flagged right now. Topics appear here automatically if a quiz score drops below 75%, an attempted exercise remains unsolved, or an open mistake is logged.
            </p>
          ) : (
            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {stats.weakModules.map((wm) => (
                <div key={wm.id} className="py-3 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-900 dark:text-white truncate">
                      <AlertTriangle className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                      <span className="truncate">{wm.title}</span>
                    </div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 tabular-nums">
                      Solved {wm.modSolved}/{wm.exCount}
                      {wm.quizPct !== null ? ` · Quiz ${wm.quizPct}%` : ''}
                      {wm.unresolvedMistakes > 0 ? ` · ${wm.unresolvedMistakes} mistake(s)` : ''}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => onJumpToModule(wm.id)}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-blue-700 dark:text-blue-300 bg-blue-50 dark:bg-blue-950/40 rounded-md shrink-0 cursor-pointer"
                  >
                    Revise
                    <ArrowRight className="w-3 h-3" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Topic-Wise Matrix Table */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg overflow-hidden">
        <div className="px-5 py-3.5 border-b border-slate-200 dark:border-slate-800">
          <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
            Module-by-Module Status Table
          </h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead className="bg-slate-50 dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400">
              <tr>
                <th className="px-4 py-2.5 font-semibold">Module</th>
                <th className="px-4 py-2.5 font-semibold">Status</th>
                <th className="px-4 py-2.5 font-semibold text-right">Exercises</th>
                <th className="px-4 py-2.5 font-semibold text-right">Quiz</th>
                <th className="px-4 py-2.5 font-semibold">Last Revised</th>
                <th className="px-4 py-2.5 font-semibold text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {stats.moduleMetrics.map((m) => (
                <tr key={m.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                  <td className="px-4 py-2.5 font-medium text-slate-900 dark:text-white">
                    <span className="font-mono text-slate-500 mr-2">{m.shortName}</span>
                    {m.title}
                  </td>
                  <td className="px-4 py-2.5">
                    {m.status === 'completed' ? (
                      <span className="inline-flex items-center gap-1 text-emerald-700 dark:text-emerald-400 font-medium">
                        <CheckCircle2 className="w-3.5 h-3.5" /> Completed
                      </span>
                    ) : m.status === 'in_progress' ? (
                      <span className="text-blue-700 dark:text-blue-400 font-medium">
                        In Progress
                      </span>
                    ) : (
                      <span className="text-slate-500">Not Started</span>
                    )}
                  </td>
                  <td className="px-4 py-2.5 text-right font-mono tabular-nums">
                    {m.modSolved}/{m.exCount}
                  </td>
                  <td className="px-4 py-2.5 text-right font-mono tabular-nums">
                    {m.quizPct !== null ? `${m.quizPct}%` : '—'}
                  </td>
                  <td className="px-4 py-2.5 font-mono tabular-nums text-slate-500">
                    {m.lastRevised ? new Date(m.lastRevised).toLocaleDateString() : '—'}
                  </td>
                  <td className="px-4 py-2.5 text-right">
                    <button
                      type="button"
                      onClick={() => onJumpToModule(m.id)}
                      className="text-blue-600 dark:text-blue-400 hover:underline font-medium cursor-pointer"
                    >
                      Open
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Mistakes Log Section */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-semibold text-slate-900 dark:text-white">
              Personal SQL Mistakes Log
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Document tricky edge cases, wrong assumptions, and their fixes to eliminate repeat errors in interviews.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShowAddMistake((v) => !v)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-md cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            Add Mistake Entry
          </button>
        </div>

        {showAddMistake && (
          <form
            onSubmit={handleSubmitMistake}
            className="p-4 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg space-y-3"
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <select
                value={mModId}
                onChange={(e) => setMModId(e.target.value)}
                className="px-3 py-2 text-xs bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-md"
              >
                {CURRICULUM_MODULES.map((m) => (
                  <option key={m.id} value={m.id}>
                    Module {String(m.number).padStart(2, '0')}: {m.title}
                  </option>
                ))}
              </select>
              <input
                type="text"
                required
                value={mQuestion}
                onChange={(e) => setMQuestion(e.target.value)}
                placeholder="Question / Scenario"
                className="px-3 py-2 text-xs bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-md"
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <textarea
                rows={3}
                value={mWrong}
                onChange={(e) => setMWrong(e.target.value)}
                placeholder="My Incorrect SQL / Approach"
                className="px-3 py-2 text-xs font-mono bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-md"
              />
              <textarea
                rows={3}
                value={mCorrect}
                onChange={(e) => setMCorrect(e.target.value)}
                placeholder="Correct SQL / Approach"
                className="px-3 py-2 text-xs font-mono bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-md"
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input
                type="text"
                required
                value={mWhy}
                onChange={(e) => setMWhy(e.target.value)}
                placeholder="Why I made the mistake"
                className="px-3 py-2 text-xs bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-md"
              />
              <input
                type="text"
                required
                value={mLearned}
                onChange={(e) => setMLearned(e.target.value)}
                placeholder="What I learned"
                className="px-3 py-2 text-xs bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-md"
              />
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowAddMistake(false)}
                className="px-3 py-1.5 text-xs text-slate-600 dark:text-slate-300 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-1.5 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-md cursor-pointer"
              >
                Save Mistake
              </button>
            </div>
          </form>
        )}

        {progress.mistakesLog.length === 0 ? (
          <div className="py-6 text-center text-xs text-slate-500 dark:text-slate-400">
            No mistakes recorded yet. Log mistakes from any exercise or add one above to build your personal revision log.
          </div>
        ) : (
          <div className="space-y-4">
            {progress.mistakesLog.map((entry) => (
              <div
                key={entry.id}
                className="p-4 border border-slate-200 dark:border-slate-800 rounded-lg space-y-3 text-xs"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <span className="font-semibold text-slate-900 dark:text-white">
                      {entry.topicTitle}
                    </span>
                    <span className="text-slate-500 ml-2 tabular-nums">
                      · {new Date(entry.timestamp).toLocaleDateString()}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => onToggleMistakeResolved(entry.id)}
                      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded text-xs font-medium cursor-pointer ${
                        entry.resolved
                          ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300'
                          : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                      }`}
                    >
                      <Check className="w-3 h-3" />
                      {entry.resolved ? 'Resolved' : 'Mark Resolved'}
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteMistake(entry.id)}
                      className="p-1 text-slate-400 hover:text-rose-600 cursor-pointer"
                      aria-label="Delete mistake"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                <p className="text-slate-700 dark:text-slate-300">
                  <span className="font-semibold">Question:</span> {entry.question}
                </p>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div>
                    <div className="text-[11px] font-semibold text-rose-700 dark:text-rose-400 mb-1">
                      My Incorrect Approach
                    </div>
                    <pre className="p-2.5 rounded bg-rose-50/60 dark:bg-rose-950/30 font-mono text-[11px] overflow-x-auto">
                      {entry.incorrectApproach}
                    </pre>
                  </div>
                  <div>
                    <div className="text-[11px] font-semibold text-emerald-700 dark:text-emerald-400 mb-1">
                      Correct Approach
                    </div>
                    <pre className="p-2.5 rounded bg-emerald-50/60 dark:bg-emerald-950/30 font-mono text-[11px] overflow-x-auto">
                      {entry.correctApproach}
                    </pre>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-slate-600 dark:text-slate-300">
                  <div>
                    <span className="font-semibold">Why It Happened:</span> {entry.whyMade}
                  </div>
                  <div>
                    <span className="font-semibold">What I Learned:</span> {entry.whatLearned}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </main>
  );
};
