import React, { useEffect, useMemo, useState } from 'react';
import { Clock, CheckCircle2, AlertCircle, Play, Trophy, RotateCcw } from 'lucide-react';
import { Database as SqlJsDatabase } from 'sql.js';
import {
  DifficultyLevel,
  InterviewQuestion,
  InterviewQuestionType,
  MockAssessmentResult,
} from '../data/types';
import { INTERVIEW_QUESTIONS } from '../data/interviewQuestions';
import { CURRICULUM_MODULES } from '../data/curriculum';
import { MODULE_SEO_MAP, PAGE_SEO_MAP } from '../data/seoMetadata';
import {
  ExecutionOutput,
  ValidationResult,
  executeSql,
  validateExerciseQuery,
} from '../db/sqliteEngine';
import { SqlEditorPane } from './SqlEditorPane';

interface InterviewPrepViewProps {
  db: SqlJsDatabase | null;
  schemaCompletions: Record<string, string[]>;
  mockHistory: MockAssessmentResult[];
  onSaveMockResult: (res: Omit<MockAssessmentResult, 'id' | 'completedAt'>) => void;
  onNavigatePath?: (path: string) => void;
  darkMode: boolean;
}

const QUESTION_TYPES: ('All' | InterviewQuestionType)[] = [
  'All',
  'Conceptual',
  'Query-Writing',
  'Output-Prediction',
  'Debugging',
  'Scenario-Based',
];

const LEVELS: ('All' | DifficultyLevel)[] = ['All', 'Beginner', 'Intermediate', 'Advanced'];

export const InterviewPrepView: React.FC<InterviewPrepViewProps> = ({
  db,
  schemaCompletions,
  mockHistory,
  onSaveMockResult,
  onNavigatePath,
  darkMode,
}) => {
  const [mode, setMode] = useState<'bank' | 'mock'>('bank');
  const [filterType, setFilterType] = useState<'All' | InterviewQuestionType>('All');
  const [filterLevel, setFilterLevel] = useState<'All' | DifficultyLevel>('All');
  const [filterCategory, setFilterCategory] = useState<string>('All');
  const [selectedId, setSelectedId] = useState<string>(INTERVIEW_QUESTIONS[0].id);

  // Practice bank interactive state
  const [mcqChoiceMap, setMcqChoiceMap] = useState<Record<string, number>>({});
  const [mcqCheckedMap, setMcqCheckedMap] = useState<Record<string, boolean>>({});
  const [sqlInputMap, setSqlInputMap] = useState<Record<string, string>>({});
  const [sqlOutputMap, setSqlOutputMap] = useState<Record<string, ExecutionOutput | null>>({});
  const [sqlValidationMap, setSqlValidationMap] = useState<Record<string, ValidationResult | null>>({});
  const [showSolutionMap, setShowSolutionMap] = useState<Record<string, boolean>>({});

  // Timed Mock Assessment State
  const [mockActive, setMockActive] = useState(false);
  const [mockQuestions, setMockQuestions] = useState<InterviewQuestion[]>([]);
  const [mockIdx, setMockIdx] = useState(0);
  const [secondsLeft, setSecondsLeft] = useState(900);
  const [mockStartSeconds, setMockStartSeconds] = useState(900);
  const [mockMcqAnswers, setMockMcqAnswers] = useState<Record<string, number>>({});
  const [mockSqlAnswers, setMockSqlAnswers] = useState<Record<string, string>>({});
  const [mockSqlOutputs, setMockSqlOutputs] = useState<Record<string, ExecutionOutput | null>>({});
  const [mockFinished, setMockFinished] = useState(false);
  const [mockReport, setMockReport] = useState<{
    score: number;
    total: number;
    durationSeconds: number;
    breakdown: Record<string, { correct: number; total: number }>;
    details: { q: InterviewQuestion; passed: boolean }[];
  } | null>(null);
  const [gradingMock, setGradingMock] = useState(false);

  const categories = useMemo(
    () => ['All', ...Array.from(new Set(INTERVIEW_QUESTIONS.map((q) => q.category)))],
    []
  );

  const filteredQuestions = useMemo(() => {
    return INTERVIEW_QUESTIONS.filter((q) => {
      if (filterType !== 'All' && q.type !== filterType) return false;
      if (filterLevel !== 'All' && q.level !== filterLevel) return false;
      if (filterCategory !== 'All' && q.category !== filterCategory) return false;
      return true;
    });
  }, [filterType, filterLevel, filterCategory]);

  const activeQuestion =
    filteredQuestions.find((q) => q.id === selectedId) ||
    filteredQuestions[0] ||
    INTERVIEW_QUESTIONS[0];

  useEffect(() => {
    if (!mockActive || mockFinished) return;
    if (secondsLeft <= 0) {
      void finishMockAssessment();
      return;
    }
    const timer = window.setInterval(() => {
      setSecondsLeft((s) => s - 1);
    }, 1000);
    return () => window.clearInterval(timer);
  }, [mockActive, mockFinished, secondsLeft]);

  const startMockAssessment = (questionCount: number, minutes: number) => {
    const shuffled = [...INTERVIEW_QUESTIONS].sort(() => Math.random() - 0.5).slice(0, questionCount);
    setMockQuestions(shuffled);
    setMockIdx(0);
    const totalSecs = minutes * 60;
    setSecondsLeft(totalSecs);
    setMockStartSeconds(totalSecs);
    setMockMcqAnswers({});
    const initialSql: Record<string, string> = {};
    shuffled.forEach((q) => {
      if (q.starterSql) initialSql[q.id] = q.starterSql;
    });
    setMockSqlAnswers(initialSql);
    setMockSqlOutputs({});
    setMockFinished(false);
    setMockReport(null);
    setMockActive(true);
  };

  const finishMockAssessment = async () => {
    if (gradingMock || mockFinished) return;
    setGradingMock(true);
    try {
      const breakdown: Record<string, { correct: number; total: number }> = {};
      const details: { q: InterviewQuestion; passed: boolean }[] = [];
      let score = 0;

      for (const q of mockQuestions) {
        if (!breakdown[q.category]) breakdown[q.category] = { correct: 0, total: 0 };
        breakdown[q.category].total += 1;

        let passed = false;
        if (q.options && typeof q.correctOptionIndex === 'number') {
          passed = mockMcqAnswers[q.id] === q.correctOptionIndex;
        } else if (q.solutionSql) {
          const userSql = mockSqlAnswers[q.id] || '';
          const val = await validateExerciseQuery(userSql, q.solutionSql, {
            orderMatters: q.orderMatters,
          });
          passed = val.passed;
        }

        if (passed) {
          score += 1;
          breakdown[q.category].correct += 1;
        }
        details.push({ q, passed });
      }

      const elapsed = Math.max(1, mockStartSeconds - secondsLeft);
      setMockReport({
        score,
        total: mockQuestions.length,
        durationSeconds: elapsed,
        breakdown,
        details,
      });
      setMockFinished(true);
      onSaveMockResult({
        durationSeconds: elapsed,
        score,
        total: mockQuestions.length,
        categoryBreakdown: breakdown,
      });
    } finally {
      setGradingMock(false);
    }
  };

  const formatTimer = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  return (
    <main className="max-w-[1400px] mx-auto w-full px-5 sm:px-8 py-6">
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            {PAGE_SEO_MAP.interview.h1}
          </h1>
          <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
            Practice Conceptual, Query-Writing, Output-Prediction, Debugging, and Business Scenario SQL interview questions across 13 categories.
          </p>
        </div>

        <div className="flex items-center gap-1 p-1 bg-slate-200/70 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg">
          <button
            type="button"
            onClick={() => setMode('bank')}
            className={`px-3.5 py-1.5 text-xs font-medium rounded-md cursor-pointer whitespace-nowrap ${
              mode === 'bank'
                ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-xs'
                : 'text-slate-600 dark:text-slate-400'
            }`}
          >
            Question Bank ({INTERVIEW_QUESTIONS.length})
          </button>
          <button
            type="button"
            onClick={() => setMode('mock')}
            className={`px-3.5 py-1.5 text-xs font-medium rounded-md cursor-pointer whitespace-nowrap ${
              mode === 'mock'
                ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-xs'
                : 'text-slate-600 dark:text-slate-400'
            }`}
          >
            Timed Mock Assessment
          </button>
        </div>
      </div>

      {mode === 'bank' ? (
        <div className="space-y-5">
          {/* Filter Controls */}
          <div className="flex flex-wrap items-center gap-3 p-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg">
            <select
              value={filterCategory}
              onChange={(e) => setFilterCategory(e.target.value)}
              className="px-3 py-1.5 text-xs bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-md"
            >
              {categories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat === 'All' ? 'All Categories (13)' : cat}
                </option>
              ))}
            </select>

            <div className="flex items-center gap-1 p-0.5 bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-md overflow-x-auto">
              {QUESTION_TYPES.map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setFilterType(t)}
                  className={`px-2.5 py-1 text-xs rounded cursor-pointer whitespace-nowrap ${
                    filterType === t
                      ? 'bg-white dark:bg-slate-800 font-semibold text-slate-900 dark:text-white shadow-2xs'
                      : 'text-slate-600 dark:text-slate-400'
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-1 p-0.5 bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-md">
              {LEVELS.map((lvl) => (
                <button
                  key={lvl}
                  type="button"
                  onClick={() => setFilterLevel(lvl)}
                  className={`px-2.5 py-1 text-xs rounded cursor-pointer whitespace-nowrap ${
                    filterLevel === lvl
                      ? 'bg-white dark:bg-slate-800 font-semibold text-slate-900 dark:text-white shadow-2xs'
                      : 'text-slate-600 dark:text-slate-400'
                  }`}
                >
                  {lvl}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Left Question List */}
            <div className="lg:col-span-4 border border-slate-200 dark:border-slate-800 rounded-lg bg-white dark:bg-slate-900 divide-y divide-slate-100 dark:divide-slate-800 max-h-[640px] overflow-y-auto">
              {filteredQuestions.length === 0 ? (
                <div className="p-6 text-xs text-slate-500 text-center">
                  No interview questions match your current filters.
                </div>
              ) : (
                filteredQuestions.map((q) => {
                  const isSel = q.id === activeQuestion.id;
                  const solvedSql = sqlValidationMap[q.id]?.passed;
                  const solvedMcq =
                    mcqCheckedMap[q.id] && mcqChoiceMap[q.id] === q.correctOptionIndex;

                  return (
                    <button
                      key={q.id}
                      type="button"
                      onClick={() => setSelectedId(q.id)}
                      className={`w-full text-left px-4 py-3 transition-colors cursor-pointer ${
                        isSel
                          ? 'bg-blue-50/70 dark:bg-blue-950/30'
                          : 'hover:bg-slate-50 dark:hover:bg-slate-800/50'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2 text-[11px] text-slate-500 dark:text-slate-400">
                        <span>
                          {q.level} · {q.type}
                        </span>
                        {(solvedSql || solvedMcq) && (
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                        )}
                      </div>
                      <div className="text-xs font-semibold text-slate-900 dark:text-white mt-0.5">
                        {q.title}
                      </div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                        {q.category}
                      </div>
                    </button>
                  );
                })
              )}
            </div>

            {/* Right Active Question Solver */}
            <div className="lg:col-span-8 space-y-4">
              <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-6 space-y-4">
                <div className="text-xs text-slate-500 dark:text-slate-400">
                  {activeQuestion.category} · {activeQuestion.type} · {activeQuestion.level}
                  {activeQuestion.relevantTables && (
                    <>
                      {' · '}Tables:{' '}
                      <span className="font-mono">{activeQuestion.relevantTables.join(', ')}</span>
                    </>
                  )}
                </div>
                <h2 className="text-lg font-semibold text-slate-900 dark:text-white">
                  {activeQuestion.title}
                </h2>
                <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                  {activeQuestion.prompt}
                </p>

                {activeQuestion.codeSnippet && !activeQuestion.starterSql && (
                  <pre className="p-4 rounded-md bg-slate-900 text-slate-100 text-xs font-mono overflow-x-auto">
                    {activeQuestion.codeSnippet}
                  </pre>
                )}

                {activeQuestion.options && (
                  <div className="space-y-2 pt-2">
                    {activeQuestion.options.map((opt, idx) => {
                      const chosen = mcqChoiceMap[activeQuestion.id];
                      const checked = mcqCheckedMap[activeQuestion.id];
                      let style =
                        'border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/60';
                      if (checked) {
                        if (idx === activeQuestion.correctOptionIndex) {
                          style =
                            'border-emerald-400 bg-emerald-50/70 dark:bg-emerald-950/40 text-emerald-950 dark:text-emerald-200';
                        } else if (chosen === idx) {
                          style =
                            'border-rose-400 bg-rose-50/70 dark:bg-rose-950/40 text-rose-950 dark:text-rose-200';
                        }
                      } else if (chosen === idx) {
                        style = 'border-blue-600 bg-blue-50/60 dark:bg-blue-950/30';
                      }

                      return (
                        <button
                          key={idx}
                          type="button"
                          onClick={() =>
                            setMcqChoiceMap((prev) => ({ ...prev, [activeQuestion.id]: idx }))
                          }
                          className={`w-full text-left px-4 py-2.5 text-xs border rounded-md transition-colors cursor-pointer ${style}`}
                        >
                          <span className="font-mono font-semibold mr-2">
                            {String.fromCharCode(65 + idx)}.
                          </span>
                          {opt}
                        </button>
                      );
                    })}
                    <div className="pt-2">
                      <button
                        type="button"
                        disabled={mcqChoiceMap[activeQuestion.id] === undefined}
                        onClick={() =>
                          setMcqCheckedMap((prev) => ({ ...prev, [activeQuestion.id]: true }))
                        }
                        className="px-4 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-md disabled:opacity-50 cursor-pointer"
                      >
                        Check Answer
                      </button>
                    </div>
                  </div>
                )}

                {(mcqCheckedMap[activeQuestion.id] || showSolutionMap[activeQuestion.id]) && (
                  <div className="p-4 rounded-md bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-xs space-y-2">
                    <div className="font-semibold text-slate-900 dark:text-white">
                      Answer Explanation
                    </div>
                    <p className="text-slate-700 dark:text-slate-300 leading-relaxed">
                      {activeQuestion.answerExplanation}
                    </p>
                    {activeQuestion.solutionSql && showSolutionMap[activeQuestion.id] && (
                      <pre className="p-3 rounded bg-slate-900 text-slate-100 font-mono overflow-x-auto mt-2">
                        {activeQuestion.solutionSql}
                      </pre>
                    )}
                    <div className="text-blue-700 dark:text-blue-300">
                      <span className="font-semibold">Interviewer Follow-Up Tip:</span>{' '}
                      {activeQuestion.followUpTip}
                    </div>
                  </div>
                )}
              </div>

              {activeQuestion.starterSql !== undefined && activeQuestion.solutionSql && (
                <div className="space-y-3">
                  <div className="flex justify-end">
                    <button
                      type="button"
                      onClick={() =>
                        setShowSolutionMap((prev) => ({
                          ...prev,
                          [activeQuestion.id]: !prev[activeQuestion.id],
                        }))
                      }
                      className="px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-300 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-md cursor-pointer"
                    >
                      {showSolutionMap[activeQuestion.id] ? 'Hide Solution' : 'Reveal Solution'}
                    </button>
                  </div>

                  <SqlEditorPane
                    value={sqlInputMap[activeQuestion.id] ?? activeQuestion.starterSql}
                    onChange={(val) =>
                      setSqlInputMap((prev) => ({ ...prev, [activeQuestion.id]: val }))
                    }
                    onRun={(sqlText) => {
                      if (!db) return;
                      const out = executeSql(db, sqlText);
                      setSqlOutputMap((prev) => ({ ...prev, [activeQuestion.id]: out }));
                    }}
                    onValidate={async (sqlText) => {
                      if (!db || !activeQuestion.solutionSql) return;
                      const out = executeSql(db, sqlText);
                      setSqlOutputMap((prev) => ({ ...prev, [activeQuestion.id]: out }));
                      const val = await validateExerciseQuery(sqlText, activeQuestion.solutionSql, {
                        orderMatters: activeQuestion.orderMatters,
                      });
                      setSqlValidationMap((prev) => ({ ...prev, [activeQuestion.id]: val }));
                    }}
                    onReset={() => {
                      setSqlInputMap((prev) => ({
                        ...prev,
                        [activeQuestion.id]: activeQuestion.starterSql || '',
                      }));
                      setSqlOutputMap((prev) => ({ ...prev, [activeQuestion.id]: null }));
                      setSqlValidationMap((prev) => ({ ...prev, [activeQuestion.id]: null }));
                    }}
                    executionOutput={sqlOutputMap[activeQuestion.id] ?? null}
                    validationResult={sqlValidationMap[activeQuestion.id] ?? null}
                    darkMode={darkMode}
                    height="200px"
                    schemaCompletions={schemaCompletions}
                  />
                </div>
              )}
            </div>
          </div>
        </div>
      ) : (
        /* TIMED MOCK ASSESSMENT MODE */
        <div className="space-y-6">
          {!mockActive ? (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <div className="lg:col-span-7 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-6 space-y-5">
                <h2 className="text-lg font-semibold text-slate-900 dark:text-white">
                  Start a Timed SQL Mock Interview
                </h2>
                <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  Simulate a real Data Analyst technical screen mixing conceptual traps, output prediction, debugging, and live SQLite query writing under a strict countdown timer.
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                  <button
                    type="button"
                    onClick={() => startMockAssessment(8, 12)}
                    className="p-4 text-left border border-slate-200 dark:border-slate-800 hover:border-blue-500 rounded-lg transition-colors cursor-pointer"
                  >
                    <div className="text-sm font-semibold text-slate-900 dark:text-white flex items-center justify-between">
                      <span>Quick Screen (8 Questions)</span>
                      <Play className="w-4 h-4 text-blue-600" />
                    </div>
                    <div className="text-xs text-slate-500 dark:text-slate-400 mt-1 tabular-nums">
                      12 minutes · Mixed difficulty
                    </div>
                  </button>
                  <button
                    type="button"
                    onClick={() => startMockAssessment(12, 20)}
                    className="p-4 text-left border border-slate-200 dark:border-slate-800 hover:border-blue-500 rounded-lg transition-colors cursor-pointer"
                  >
                    <div className="text-sm font-semibold text-slate-900 dark:text-white flex items-center justify-between">
                      <span>Full Technical Round (12 Questions)</span>
                      <Play className="w-4 h-4 text-blue-600" />
                    </div>
                    <div className="text-xs text-slate-500 dark:text-slate-400 mt-1 tabular-nums">
                      20 minutes · Comprehensive coverage
                    </div>
                  </button>
                </div>
              </div>

              <div className="lg:col-span-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-6 space-y-4">
                <div className="flex items-center gap-2 text-sm font-semibold text-slate-900 dark:text-white">
                  <Trophy className="w-4 h-4 text-amber-500" />
                  Recent Mock Assessment History
                </div>
                {mockHistory.length === 0 ? (
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    No timed assessments completed yet. Complete your first mock screen to see topic-wise accuracy reports.
                  </p>
                ) : (
                  <div className="divide-y divide-slate-100 dark:divide-slate-800">
                    {mockHistory.slice(0, 6).map((item) => (
                      <div key={item.id} className="py-2.5 flex items-center justify-between text-xs">
                        <div>
                          <div className="font-semibold tabular-nums text-slate-900 dark:text-white">
                            {item.score} / {item.total} (
                            {Math.round((item.score / item.total) * 100)}%)
                          </div>
                          <div className="text-[11px] text-slate-500">
                            {new Date(item.completedAt).toLocaleString()}
                          </div>
                        </div>
                        <span className="font-mono text-slate-500 tabular-nums">
                          {Math.round(item.durationSeconds / 60)}m {item.durationSeconds % 60}s
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          ) : mockFinished && mockReport ? (
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-6 space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 dark:border-slate-800 pb-4">
                <div>
                  <div className="text-xs text-slate-500 dark:text-slate-400">
                    Assessment Complete · Duration {formatTimer(mockReport.durationSeconds)}
                  </div>
                  <h2 className="text-2xl font-bold text-slate-900 dark:text-white tabular-nums mt-0.5">
                    Final Score: {mockReport.score} / {mockReport.total} (
                    {Math.round((mockReport.score / mockReport.total) * 100)}%)
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => setMockActive(false)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-md cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  Back to Assessment Lobby
                </button>
              </div>

              <div>
                <h3 className="text-xs font-semibold text-slate-500 dark:text-slate-400 mb-3">
                  Topic-Wise Performance Breakdown
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                  {Object.entries(mockReport.breakdown).map(([cat, stats]) => (
                    <div
                      key={cat}
                      className="p-3 border border-slate-200 dark:border-slate-800 rounded-md text-xs flex items-center justify-between"
                    >
                      <span className="font-medium text-slate-800 dark:text-slate-200 truncate pr-2">
                        {cat}
                      </span>
                      <span className="font-mono tabular-nums font-semibold">
                        {stats.correct}/{stats.total}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="space-y-3">
                <h3 className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                  Question Review
                </h3>
                {mockReport.details.map(({ q, passed }, idx) => (
                  <div
                    key={q.id}
                    className="p-4 border border-slate-200 dark:border-slate-800 rounded-md text-xs space-y-1.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-semibold text-slate-900 dark:text-white">
                        {idx + 1}. {q.title} ({q.category})
                      </span>
                      <span
                        className={`inline-flex items-center gap-1 font-semibold ${
                          passed
                            ? 'text-emerald-700 dark:text-emerald-400'
                            : 'text-rose-700 dark:text-rose-400'
                        }`}
                      >
                        {passed ? (
                          <CheckCircle2 className="w-3.5 h-3.5" />
                        ) : (
                          <AlertCircle className="w-3.5 h-3.5" />
                        )}
                        {passed ? 'Passed' : 'Missed'}
                      </span>
                    </div>
                    <p className="text-slate-600 dark:text-slate-300">{q.answerExplanation}</p>
                    {!passed && q.solutionSql && (
                      <pre className="p-3 rounded bg-slate-900 text-slate-100 font-mono overflow-x-auto mt-1">
                        {q.solutionSql}
                      </pre>
                    )}
                  </div>
                ))}
              </div>
            </div>
          ) : (
            /* ACTIVE TIMED MOCK QUESTION RUNNER */
            <div className="space-y-5">
              <h2 className="sr-only">Active Timed Mock Assessment Question</h2>
              <div className="flex flex-wrap items-center justify-between gap-4 p-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg">
                <div className="flex items-center gap-2 overflow-x-auto">
                  {mockQuestions.map((q, idx) => {
                    const answered =
                      mockMcqAnswers[q.id] !== undefined ||
                      (mockSqlAnswers[q.id] &&
                        mockSqlAnswers[q.id].trim() !== (q.starterSql || '').trim());
                    return (
                      <button
                        key={q.id}
                        type="button"
                        onClick={() => setMockIdx(idx)}
                        className={`w-8 h-8 text-xs font-mono font-semibold rounded-md cursor-pointer shrink-0 ${
                          idx === mockIdx
                            ? 'bg-blue-600 text-white'
                            : answered
                              ? 'bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800'
                              : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                        }`}
                      >
                        {idx + 1}
                      </button>
                    );
                  })}
                </div>

                <div className="flex items-center gap-4 shrink-0">
                  <div
                    className={`inline-flex items-center gap-1.5 text-sm font-mono font-semibold tabular-nums ${
                      secondsLeft < 120
                        ? 'text-rose-600 dark:text-rose-400'
                        : 'text-slate-800 dark:text-slate-100'
                    }`}
                  >
                    <Clock className="w-4 h-4" />
                    {formatTimer(secondsLeft)}
                  </div>
                  <button
                    type="button"
                    disabled={gradingMock}
                    onClick={() => void finishMockAssessment()}
                    className="px-4 py-1.5 text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-700 rounded-md cursor-pointer"
                  >
                    {gradingMock ? 'Grading...' : 'Submit Assessment'}
                  </button>
                </div>
              </div>

              {mockQuestions[mockIdx] && (
                <div className="space-y-4">
                  <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-6 space-y-4">
                    <div className="text-xs text-slate-500 dark:text-slate-400">
                      Question {mockIdx + 1} of {mockQuestions.length} ·{' '}
                      {mockQuestions[mockIdx].category} · {mockQuestions[mockIdx].level}
                    </div>
                    <h3 className="text-base font-semibold text-slate-900 dark:text-white">
                      {mockQuestions[mockIdx].title}
                    </h3>
                    <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                      {mockQuestions[mockIdx].prompt}
                    </p>

                    {mockQuestions[mockIdx].options && (
                      <div className="space-y-2 pt-2">
                        {mockQuestions[mockIdx].options!.map((opt, oIdx) => {
                          const selected = mockMcqAnswers[mockQuestions[mockIdx].id] === oIdx;
                          return (
                            <button
                              key={oIdx}
                              type="button"
                              onClick={() =>
                                setMockMcqAnswers((prev) => ({
                                  ...prev,
                                  [mockQuestions[mockIdx].id]: oIdx,
                                }))
                              }
                              className={`w-full text-left px-4 py-2.5 text-xs border rounded-md cursor-pointer ${
                                selected
                                  ? 'border-blue-600 bg-blue-50/70 dark:bg-blue-950/40'
                                  : 'border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/50'
                              }`}
                            >
                              <span className="font-mono font-semibold mr-2">
                                {String.fromCharCode(65 + oIdx)}.
                              </span>
                              {opt}
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>

                  {mockQuestions[mockIdx].solutionSql && (
                    <SqlEditorPane
                      value={mockSqlAnswers[mockQuestions[mockIdx].id] ?? ''}
                      onChange={(val) =>
                        setMockSqlAnswers((prev) => ({
                          ...prev,
                          [mockQuestions[mockIdx].id]: val,
                        }))
                      }
                      onRun={(sqlText) => {
                        if (!db) return;
                        const out = executeSql(db, sqlText);
                        setMockSqlOutputs((prev) => ({
                          ...prev,
                          [mockQuestions[mockIdx].id]: out,
                        }));
                      }}
                      executionOutput={mockSqlOutputs[mockQuestions[mockIdx].id] ?? null}
                      darkMode={darkMode}
                      height="200px"
                      schemaCompletions={schemaCompletions}
                    />
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* SEO Guide, Interview Example & FAQs */}
      <section className="mt-12 pt-8 border-t border-slate-200 dark:border-slate-800 grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-6 space-y-4">
          <h2 className="text-lg font-semibold text-slate-900 dark:text-white">
            How to Master Data Analyst SQL Interview Questions
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
            {PAGE_SEO_MAP.interview.intro}
          </p>
          {PAGE_SEO_MAP.interview.sqlExampleCode && (
            <div className="space-y-2 pt-2">
              <h3 className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                {PAGE_SEO_MAP.interview.sqlExampleTitle}
              </h3>
              <pre className="p-3.5 rounded-md bg-slate-900 text-slate-100 text-xs font-mono overflow-x-auto leading-relaxed">
                {PAGE_SEO_MAP.interview.sqlExampleCode}
              </pre>
              {PAGE_SEO_MAP.interview.sqlExampleNote && (
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {PAGE_SEO_MAP.interview.sqlExampleNote}
                </p>
              )}
            </div>
          )}
          <div className="flex flex-wrap items-center gap-4 pt-2 text-xs">
            {(PAGE_SEO_MAP.interview.relatedModules || []).map((modId) => {
              const mod = CURRICULUM_MODULES.find((m) => m.id === modId);
              const seo = MODULE_SEO_MAP[modId];
              if (!mod) return null;
              return (
                <a
                  key={modId}
                  href={`/curriculum/${modId}`}
                  onClick={(e) => {
                    if (!onNavigatePath || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
                    e.preventDefault();
                    onNavigatePath(`/curriculum/${modId}`);
                  }}
                  className="font-medium text-blue-600 dark:text-blue-400 hover:underline"
                >
                  {seo?.primaryKeyword ?? mod.title}
                </a>
              );
            })}
            <a
              href="/learn/sql-interview-questions-for-freshers"
              onClick={(e) => {
                if (!onNavigatePath || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
                e.preventDefault();
                onNavigatePath('/learn/sql-interview-questions-for-freshers');
              }}
              className="font-medium text-blue-600 dark:text-blue-400 hover:underline"
            >
              Read Fresher Interview Guide
            </a>
          </div>
        </div>

        <div className="lg:col-span-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-6 space-y-4">
          <h2 className="text-lg font-semibold text-slate-900 dark:text-white">
            SQL Interview FAQs
          </h2>
          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {(PAGE_SEO_MAP.interview.faqs || []).map((faq) => (
              <div key={faq.question} className="py-3 first:pt-0 last:pb-0 space-y-1">
                <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                  {faq.question}
                </h3>
                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                  {faq.answer}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
};
