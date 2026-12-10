import React, { useEffect, useMemo, useState } from 'react';
import {
  CheckCircle2,
  Circle,
  Clock,
  BookOpen,
  Lightbulb,
  Eye,
  EyeOff,
  ChevronRight,
  Search,
  Sun,
  Moon,
  AlertTriangle,
  Database,
  Play,
  Flag,
  PanelLeftClose,
  PanelLeftOpen,
} from 'lucide-react';
import { Database as SqlJsDatabase } from 'sql.js';
import {
  CurriculumModule,
  MistakeEntry,
  PracticeExercise,
  TopicStatus,
  UserProgressState,
  WorkflowStep,
} from '../data/types';
import { CURRICULUM_MODULES } from '../data/curriculum';
import { MODULE_SEO_MAP } from '../data/seoMetadata';
import {
  ExecutionOutput,
  TableSchemaMeta,
  ValidationResult,
  executeSql,
  validateExerciseQuery,
} from '../db/sqliteEngine';
import { SqlEditorPane } from './SqlEditorPane';
import { SchemaExplorer } from './SchemaExplorer';

interface ModuleWorkspaceProps {
  db: SqlJsDatabase | null;
  schemaTables: TableSchemaMeta[];
  schemaCompletions: Record<string, string[]>;
  progress: UserProgressState;
  activeModuleId: string;
  onSelectModule: (moduleId: string) => void;
  onNavigatePath?: (path: string) => void;
  onVisitStep: (moduleId: string, step: WorkflowStep) => void;
  onUpdateModuleStatus: (moduleId: string, status: TopicStatus) => void;
  onRecordRevised: (moduleId: string) => void;
  onRecordExerciseAttempt: (exerciseId: string, solved: boolean, sql: string) => void;
  onRecordQuizAttempt: (moduleId: string, score: number, total: number, answers: Record<string, number>) => void;
  onAddMistake: (entry: Omit<MistakeEntry, 'id' | 'timestamp' | 'resolved'>) => void;
  darkMode: boolean;
  onToggleDarkMode: () => void;
}

const WORKFLOW_TABS: { id: WorkflowStep; label: string }[] = [
  { id: 'learn', label: '1. Learn' },
  { id: 'understand', label: '2. Understand' },
  { id: 'practice', label: '3. Practice' },
  { id: 'test', label: '4. Test Yourself' },
  { id: 'revise', label: '5. Revise' },
  { id: 'complete', label: '6. Complete' },
];

export const ModuleWorkspace: React.FC<ModuleWorkspaceProps> = ({
  db,
  schemaTables,
  schemaCompletions,
  progress,
  activeModuleId,
  onSelectModule,
  onNavigatePath,
  onVisitStep,
  onUpdateModuleStatus,
  onRecordRevised,
  onRecordExerciseAttempt,
  onRecordQuizAttempt,
  onAddMistake,
  darkMode,
  onToggleDarkMode,
}) => {
  const [sidebarSearch, setSidebarSearch] = useState('');
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [activeStep, setActiveStep] = useState<WorkflowStep>('learn');

  // Step 2 Understand live example runner state
  const [exampleQuerySql, setExampleQuerySql] = useState<Record<string, string>>({});
  const [exampleOutputs, setExampleOutputs] = useState<Record<string, ExecutionOutput | null>>({});
  const [openExampleId, setOpenExampleId] = useState<string | null>(null);

  // Step 3 Practice state
  const [selectedExerciseIdx, setSelectedExerciseIdx] = useState(0);
  const [exerciseSqlMap, setExerciseSqlMap] = useState<Record<string, string>>({});
  const [exerciseOutputs, setExerciseOutputs] = useState<Record<string, ExecutionOutput | null>>({});
  const [exerciseValidations, setExerciseValidations] = useState<Record<string, ValidationResult | null>>({});
  const [validatingEx, setValidatingEx] = useState(false);
  const [revealedHintsMap, setRevealedHintsMap] = useState<Record<string, number>>({});
  const [revealedSolutionMap, setRevealedSolutionMap] = useState<Record<string, boolean>>({});
  const [solutionConfirmPrompt, setSolutionConfirmPrompt] = useState<string | null>(null);
  const [showPracticeSchema, setShowPracticeSchema] = useState(true);
  const [mistakeDraftOpen, setMistakeDraftOpen] = useState(false);
  const [mistakeWhy, setMistakeWhy] = useState('');
  const [mistakeLearned, setMistakeLearned] = useState('');

  // Step 4 Quiz state
  const [quizAnswers, setQuizAnswers] = useState<Record<string, number>>({});
  const [quizSubmitted, setQuizSubmitted] = useState(false);

  const activeModule: CurriculumModule = useMemo(
    () => CURRICULUM_MODULES.find((m) => m.id === activeModuleId) || CURRICULUM_MODULES[0],
    [activeModuleId]
  );

  // Reset transient exercise/quiz UI selections when switching module
  useEffect(() => {
    setSelectedExerciseIdx(0);
    setOpenExampleId(null);
    setSolutionConfirmPrompt(null);
    setMistakeDraftOpen(false);
    const savedQuiz = progress.quizAttempts[activeModule.id];
    if (savedQuiz) {
      setQuizAnswers(savedQuiz.answers);
      setQuizSubmitted(true);
    } else {
      setQuizAnswers({});
      setQuizSubmitted(false);
    }
  }, [activeModule.id]);

  // Track visited workflow step without auto-completing
  useEffect(() => {
    onVisitStep(activeModule.id, activeStep);
  }, [activeModule.id, activeStep]);

  const filteredModules = useMemo(() => {
    const q = sidebarSearch.trim().toLowerCase();
    if (!q) return CURRICULUM_MODULES;
    return CURRICULUM_MODULES.filter(
      (m) =>
        m.title.toLowerCase().includes(q) ||
        m.subtitle.toLowerCase().includes(q) ||
        m.subtopics.some((s) => s.toLowerCase().includes(q))
    );
  }, [sidebarSearch]);

  const activeExercise: PracticeExercise =
    activeModule.exercises[selectedExerciseIdx] || activeModule.exercises[0];

  const currentExerciseSql =
    exerciseSqlMap[activeExercise.id] ??
    progress.exerciseAttempts[activeExercise.id]?.lastSql ??
    activeExercise.starterSql;

  const handleRunExample = (exampleId: string, sqlText: string) => {
    if (!db) return;
    const output = executeSql(db, sqlText);
    setExampleOutputs((prev) => ({ ...prev, [exampleId]: output }));
  };

  const handleRunExercise = (sqlText: string) => {
    if (!db) return;
    const output = executeSql(db, sqlText);
    setExerciseOutputs((prev) => ({ ...prev, [activeExercise.id]: output }));
    setExerciseValidations((prev) => ({ ...prev, [activeExercise.id]: null }));
    if (output.error) {
      onRecordExerciseAttempt(activeExercise.id, false, sqlText);
    }
  };

  const handleValidateExercise = async (sqlText: string) => {
    if (!db) return;
    setValidatingEx(true);
    try {
      const execOut = executeSql(db, sqlText);
      setExerciseOutputs((prev) => ({ ...prev, [activeExercise.id]: execOut }));
      const result = await validateExerciseQuery(sqlText, activeExercise.solutionSql, {
        orderMatters: activeExercise.orderMatters,
        ignoreColumnNames: activeExercise.ignoreColumnNames,
      });
      setExerciseValidations((prev) => ({ ...prev, [activeExercise.id]: result }));
      onRecordExerciseAttempt(activeExercise.id, result.passed, sqlText);
    } finally {
      setValidatingEx(false);
    }
  };

  const handleInspectSchemaTable = (tableName: string) => {
    if (!db) return;
    const previewQuery = `SELECT * FROM "${tableName.replace(/"/g, '""')}" LIMIT 15;`;
    const output = executeSql(db, previewQuery);
    setExerciseOutputs((prev) => ({ ...prev, [activeExercise.id]: output }));
  };

  const handleRevealSolution = (exId: string) => {
    const attempt = progress.exerciseAttempts[exId];
    const hasRun = Boolean(exerciseOutputs[exId]) || Boolean(attempt?.attempted);
    if (!hasRun && solutionConfirmPrompt !== exId) {
      setSolutionConfirmPrompt(exId);
      return;
    }
    setSolutionConfirmPrompt(null);
    setRevealedSolutionMap((prev) => ({ ...prev, [exId]: true }));
  };

  const handleSubmitQuiz = () => {
    let score = 0;
    for (const q of activeModule.quiz) {
      if (quizAnswers[q.id] === q.correctIndex) score++;
    }
    setQuizSubmitted(true);
    onRecordQuizAttempt(activeModule.id, score, activeModule.quiz.length, quizAnswers);
  };

  const handleRetakeQuiz = () => {
    setQuizAnswers({});
    setQuizSubmitted(false);
  };

  const handleSaveMistake = (e: React.FormEvent) => {
    e.preventDefault();
    if (!mistakeWhy.trim() || !mistakeLearned.trim()) return;
    onAddMistake({
      moduleId: activeModule.id,
      topicTitle: `${activeModule.title} — ${activeExercise.title}`,
      question: activeExercise.problemStatement,
      incorrectApproach: currentExerciseSql,
      correctApproach: activeExercise.solutionSql,
      whyMade: mistakeWhy.trim(),
      whatLearned: mistakeLearned.trim(),
    });
    setMistakeWhy('');
    setMistakeLearned('');
    setMistakeDraftOpen(false);
  };

  const moduleStatus = progress.topicStatuses[activeModule.id] ?? 'not_started';
  const visitedSteps = progress.topicStepVisited[activeModule.id] || [];
  const solvedCount = activeModule.exercises.filter(
    (ex) => progress.exerciseAttempts[ex.id]?.solved
  ).length;
  const quizRecord = progress.quizAttempts[activeModule.id];
  const currentModIdx = CURRICULUM_MODULES.findIndex((m) => m.id === activeModule.id);
  const nextModule =
    currentModIdx >= 0 && currentModIdx < CURRICULUM_MODULES.length - 1
      ? CURRICULUM_MODULES[currentModIdx + 1]
      : null;
  const seoMeta = MODULE_SEO_MAP[activeModule.id];

  return (
    <div className="flex flex-1 min-h-[calc(100vh-57px)]">
      {/* Module Sidebar */}
      {sidebarOpen && (
        <aside className="w-72 shrink-0 border-r border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex flex-col">
          <div className="p-4 border-b border-slate-200 dark:border-slate-800">
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                Curriculum Roadmap
              </span>
              <button
                type="button"
                onClick={() => setSidebarOpen(false)}
                className="p-1 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 rounded cursor-pointer lg:hidden"
                aria-label="Close sidebar"
              >
                <PanelLeftClose className="w-4 h-4" />
              </button>
            </div>
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={sidebarSearch}
                onChange={(e) => setSidebarSearch(e.target.value)}
                placeholder="Search topics or functions..."
                className="w-full pl-8 pr-3 py-1.5 text-xs bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-md text-slate-800 dark:text-slate-200 placeholder:text-slate-400 focus:outline-none focus:border-blue-500"
              />
            </div>
          </div>

          <nav className="flex-1 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800/70">
            {filteredModules.map((mod) => {
              const st = progress.topicStatuses[mod.id] ?? 'not_started';
              const isActive = mod.id === activeModule.id;
              const modSolved = mod.exercises.filter(
                (ex) => progress.exerciseAttempts[ex.id]?.solved
              ).length;

              return (
                <a
                  key={mod.id}
                  href={`/curriculum/${mod.id}`}
                  aria-current={isActive ? 'page' : undefined}
                  onClick={(e) => {
                    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
                    e.preventDefault();
                    onSelectModule(mod.id);
                    setActiveStep('learn');
                  }}
                  className={`w-full text-left px-4 py-3 transition-colors cursor-pointer flex items-start gap-3 ${
                    isActive
                      ? 'bg-blue-50/70 dark:bg-blue-950/30 text-slate-900 dark:text-white'
                      : 'hover:bg-slate-50 dark:hover:bg-slate-800/50 text-slate-700 dark:text-slate-300'
                  }`}
                >
                  <div className="mt-0.5 shrink-0">
                    {st === 'completed' ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                    ) : st === 'in_progress' ? (
                      <Clock className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                    ) : (
                      <Circle className="w-4 h-4 text-slate-300 dark:text-slate-600" />
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5 text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
                      <span className="font-mono font-semibold">
                        {String(mod.number).padStart(2, '0')}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="truncate">{mod.track}</span>
                    </div>
                    <div
                      className={`text-xs font-semibold mt-0.5 leading-snug ${
                        isActive ? 'text-blue-700 dark:text-blue-300' : ''
                      }`}
                    >
                      {mod.title}
                    </div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 tabular-nums">
                      {modSolved}/{mod.exercises.length} exercises
                      {progress.quizAttempts[mod.id] && (
                        <>
                          {' · '}Quiz {progress.quizAttempts[mod.id].score}/
                          {progress.quizAttempts[mod.id].total}
                        </>
                      )}
                    </div>
                  </div>
                </a>
              );
            })}
            {filteredModules.length === 0 && (
              <div className="p-6 text-xs text-slate-500 text-center">
                No modules match "{sidebarSearch}".
              </div>
            )}
          </nav>

          <div className="p-3.5 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between gap-2 bg-slate-50/70 dark:bg-slate-900">
            <a
              href="/lab-files"
              onClick={(e) => {
                if (!onNavigatePath || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
                e.preventDefault();
                onNavigatePath('/lab-files');
              }}
              className="text-xs font-medium text-slate-600 dark:text-slate-300 hover:text-blue-600 dark:hover:text-blue-400"
            >
              Lab Files &amp; Schemas
            </a>
            <button
              type="button"
              onClick={onToggleDarkMode}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-md hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors cursor-pointer whitespace-nowrap"
            >
              {darkMode ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
              {darkMode ? 'Light' : 'Dark'}
            </button>
          </div>
        </aside>
      )}

      {/* Main Content Area */}
      <main className="flex-1 min-w-0 bg-slate-50 dark:bg-slate-950 overflow-y-auto">
        <div className="max-w-5xl mx-auto px-5 sm:px-8 py-6">
          {/* Top contextual bar */}
          <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
            <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
              {!sidebarOpen && (
                <button
                  type="button"
                  onClick={() => setSidebarOpen(true)}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-md mr-2 cursor-pointer"
                >
                  <PanelLeftOpen className="w-3.5 h-3.5" />
                  Modules
                </button>
              )}
              <span className="font-mono">Module {String(activeModule.number).padStart(2, '0')}</span>
              <span aria-hidden="true">·</span>
              <span>{activeModule.track}</span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">{activeModule.estimatedMinutes} min</span>
              <span aria-hidden="true">·</span>
              <span
                className={`font-medium ${
                  moduleStatus === 'completed'
                    ? 'text-emerald-700 dark:text-emerald-400'
                    : moduleStatus === 'in_progress'
                      ? 'text-blue-700 dark:text-blue-400'
                      : 'text-slate-500 dark:text-slate-400'
                }`}
              >
                {moduleStatus === 'completed'
                  ? 'Completed'
                  : moduleStatus === 'in_progress'
                    ? 'In Progress'
                    : 'Not Started'}
              </span>
            </div>

            <button
              type="button"
              onClick={onToggleDarkMode}
              className="lg:hidden inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-md cursor-pointer"
            >
              {darkMode ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
              {darkMode ? 'Light' : 'Dark'}
            </button>
          </div>

          {/* Module Heading */}
          <div className="mb-6">
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white text-balance">
              {seoMeta?.h1 ?? activeModule.title}
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-300 mt-1.5 leading-relaxed">
              {seoMeta?.intro ?? activeModule.subtitle}
            </p>
            <div className="text-xs text-slate-500 dark:text-slate-400 mt-2.5 leading-relaxed">
              Topics: {activeModule.subtopics.join(' · ')}
            </div>
          </div>

          {/* 6-Step Interactive Workflow Tabs */}
          <div className="flex items-center gap-1 p-1 bg-slate-200/70 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg overflow-x-auto mb-7">
            {WORKFLOW_TABS.map((tab) => {
              const isCurrent = activeStep === tab.id;
              const visited = visitedSteps.includes(tab.id);
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveStep(tab.id)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer flex items-center gap-1.5 ${
                    isCurrent
                      ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-xs'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                  }`}
                >
                  <span>{tab.label}</span>
                  {visited && !isCurrent && (
                    <CheckCircle2 className="w-3 h-3 text-emerald-600 dark:text-emerald-400" />
                  )}
                </button>
              );
            })}
          </div>

          {/* STEP 1: LEARN */}
          {activeStep === 'learn' && (
            <div className="space-y-8">
              <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-6 space-y-5">
                <h2 className="text-lg font-semibold text-slate-900 dark:text-white">
                  A. Concept Explanation
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-sm leading-relaxed">
                  <div>
                    <h3 className="text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1.5">
                      What It Is
                    </h3>
                    <p className="text-slate-700 dark:text-slate-300">
                      {activeModule.conceptExplanation.overview}
                    </p>
                  </div>
                  <div>
                    <h3 className="text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1.5">
                      Why It Exists
                    </h3>
                    <p className="text-slate-700 dark:text-slate-300">
                      {activeModule.conceptExplanation.whyItExists}
                    </p>
                  </div>
                  <div>
                    <h3 className="text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1.5">
                      Real-World Data Analytics Use
                    </h3>
                    <p className="text-slate-700 dark:text-slate-300">
                      {activeModule.conceptExplanation.realWorldAnalyticsUse}
                    </p>
                  </div>
                  <div>
                    <h3 className="text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1.5">
                      Interview Importance
                    </h3>
                    <p className="text-slate-700 dark:text-slate-300">
                      {activeModule.conceptExplanation.interviewImportance}
                    </p>
                  </div>
                </div>
              </section>

              <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-6 space-y-5">
                <h2 className="text-lg font-semibold text-slate-900 dark:text-white">
                  B. Standard Syntax & Rules
                </h2>
                <pre className="p-4 rounded-md bg-slate-900 text-slate-100 text-xs font-mono overflow-x-auto leading-relaxed">
                  {activeModule.syntax.standardSyntax}
                </pre>

                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-sm">
                    <thead>
                      <tr className="border-b border-slate-200 dark:border-slate-800 text-xs text-slate-500 dark:text-slate-400">
                        <th className="py-2 pr-4 font-semibold">Clause / Element</th>
                        <th className="py-2 font-semibold">Purpose</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                      {activeModule.syntax.components.map((comp) => (
                        <tr key={comp.part}>
                          <td className="py-2.5 pr-4 font-mono text-xs text-blue-700 dark:text-blue-300 whitespace-nowrap align-top">
                            {comp.part}
                          </td>
                          <td className="py-2.5 text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                            {comp.meaning}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <div className="pt-2 border-t border-slate-100 dark:border-slate-800">
                  <h3 className="text-xs font-semibold text-slate-700 dark:text-slate-200 mb-2">
                    Important Rules & Restrictions
                  </h3>
                  <ul className="space-y-1.5 text-xs text-slate-700 dark:text-slate-300 list-disc pl-5">
                    {activeModule.syntax.rulesAndRestrictions.map((rule, i) => (
                      <li key={i} className="leading-relaxed">
                        {rule}
                      </li>
                    ))}
                  </ul>
                </div>
              </section>

              <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-6 space-y-5">
                <h2 className="text-lg font-semibold text-slate-900 dark:text-white">
                  D. Common Mistakes to Avoid
                </h2>
                <div className="space-y-6">
                  {activeModule.commonMistakes.map((mistake, idx) => (
                    <div
                      key={idx}
                      className="pt-4 first:pt-0 border-t first:border-t-0 border-slate-100 dark:border-slate-800 space-y-3"
                    >
                      <div className="flex items-center gap-2 text-sm font-semibold text-slate-900 dark:text-white">
                        <AlertTriangle className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />
                        <span>{mistake.title}</span>
                        <span className="text-xs font-normal text-slate-500 dark:text-slate-400">
                          · {mistake.category}
                        </span>
                      </div>
                      <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                        {mistake.whyWrong}
                      </p>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <div className="text-[11px] font-semibold text-rose-700 dark:text-rose-400 mb-1">
                            Incorrect Approach
                          </div>
                          <pre className="p-3 rounded-md bg-rose-50/70 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-900/60 text-xs font-mono text-rose-950 dark:text-rose-200 overflow-x-auto">
                            {mistake.wrongSql}
                          </pre>
                        </div>
                        <div>
                          <div className="text-[11px] font-semibold text-emerald-700 dark:text-emerald-400 mb-1">
                            Corrected SQL
                          </div>
                          <pre className="p-3 rounded-md bg-emerald-50/70 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-900/60 text-xs font-mono text-emerald-950 dark:text-emerald-200 overflow-x-auto">
                            {mistake.fixedSql}
                          </pre>
                        </div>
                      </div>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        How to spot it: {mistake.howToIdentify}
                      </p>
                    </div>
                  ))}
                </div>
              </section>

              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={() => setActiveStep('understand')}
                  className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-md transition-colors cursor-pointer"
                >
                  Next: Step 2 — Understand Examples
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

          {/* STEP 2: UNDERSTAND */}
          {activeStep === 'understand' && (
            <div className="space-y-6">
              <h2 className="text-lg font-semibold text-slate-900 dark:text-white">
                Step 2: Annotated SQL Examples
              </h2>
              {activeModule.examples.map((ex, idx) => {
                const isOpen = openExampleId === ex.id;
                const currentSql = exampleQuerySql[ex.id] ?? ex.query;
                const output = exampleOutputs[ex.id] ?? null;

                return (
                  <section
                    key={ex.id}
                    className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-6 space-y-4"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <div className="text-xs text-slate-500 dark:text-slate-400">
                          Example {idx + 1} · {ex.level}
                        </div>
                        <h3 className="text-base font-semibold text-slate-900 dark:text-white mt-0.5">
                          {ex.title}
                        </h3>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setOpenExampleId(isOpen ? null : ex.id);
                          if (!isOpen && !output) {
                            handleRunExample(ex.id, currentSql);
                          }
                        }}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0"
                      >
                        <Play className="w-3.5 h-3.5" />
                        {isOpen ? 'Hide Live Runner' : 'Run in Live SQLite'}
                      </button>
                    </div>

                    <p className="text-sm text-slate-700 dark:text-slate-300">
                      <span className="font-semibold">Business Question:</span> {ex.businessQuestion}
                    </p>

                    <pre className="p-4 rounded-md bg-slate-900 text-slate-100 text-xs font-mono overflow-x-auto leading-relaxed">
                      {ex.query}
                    </pre>

                    <div className="space-y-1.5">
                      <div className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                        Line-by-Line Walkthrough
                      </div>
                      <div className="divide-y divide-slate-100 dark:divide-slate-800 border border-slate-100 dark:border-slate-800 rounded-md">
                        {ex.lineByLine.map((item, i) => (
                          <div
                            key={i}
                            className="px-3 py-2 flex flex-col sm:flex-row sm:items-baseline gap-1 sm:gap-4 text-xs"
                          >
                            <code className="font-mono text-blue-700 dark:text-blue-300 shrink-0">
                              {item.line}
                            </code>
                            <span className="text-slate-600 dark:text-slate-300">
                              {item.explanation}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs pt-1">
                      <div>
                        <span className="font-semibold text-slate-700 dark:text-slate-200">
                          Expected Output:{' '}
                        </span>
                        <span className="text-slate-600 dark:text-slate-300">
                          {ex.expectedOutputSummary}
                        </span>
                      </div>
                      <div>
                        <span className="font-semibold text-slate-700 dark:text-slate-200">
                          Why It Produces This:{' '}
                        </span>
                        <span className="text-slate-600 dark:text-slate-300">{ex.whyItWorks}</span>
                      </div>
                    </div>

                    {isOpen && (
                      <div className="pt-3 border-t border-slate-200 dark:border-slate-800">
                        <SqlEditorPane
                          value={currentSql}
                          onChange={(val) =>
                            setExampleQuerySql((prev) => ({ ...prev, [ex.id]: val }))
                          }
                          onRun={(sqlText) => handleRunExample(ex.id, sqlText)}
                          onReset={() => {
                            setExampleQuerySql((prev) => ({ ...prev, [ex.id]: ex.query }));
                            handleRunExample(ex.id, ex.query);
                          }}
                          executionOutput={output}
                          darkMode={darkMode}
                          height="160px"
                          schemaCompletions={schemaCompletions}
                        />
                      </div>
                    )}
                  </section>
                );
              })}

              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={() => setActiveStep('practice')}
                  className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-md transition-colors cursor-pointer"
                >
                  Next: Step 3 — Hands-On Practice
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

          {/* STEP 3: PRACTICE */}
          {activeStep === 'practice' && (
            <div className="space-y-5">
              <h2 className="sr-only">Step 3: Hands-On Practice Challenges</h2>
              {/* Level Selector Tabs */}
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-1 p-1 bg-slate-200/70 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg">
                  {activeModule.exercises.map((ex, idx) => {
                    const isSolved = progress.exerciseAttempts[ex.id]?.solved;
                    const isSelected = idx === selectedExerciseIdx;
                    return (
                      <button
                        key={ex.id}
                        type="button"
                        onClick={() => {
                          setSelectedExerciseIdx(idx);
                          setSolutionConfirmPrompt(null);
                          setMistakeDraftOpen(false);
                        }}
                        className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0 ${
                          isSelected
                            ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-xs'
                            : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                        }`}
                      >
                        {isSolved && (
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                        )}
                        <span>
                          Level {idx + 1} · {ex.level}
                        </span>
                      </button>
                    );
                  })}
                </div>

                <button
                  type="button"
                  onClick={() => setShowPracticeSchema((v) => !v)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-md cursor-pointer"
                >
                  <Database className="w-3.5 h-3.5" />
                  {showPracticeSchema ? 'Hide Schema' : 'Show Schema'}
                </button>
              </div>

              <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
                <div className={showPracticeSchema ? 'xl:col-span-8 space-y-4' : 'xl:col-span-12 space-y-4'}>
                  {/* Problem Brief */}
                  <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-5 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <div className="text-xs text-slate-500 dark:text-slate-400">
                          {activeExercise.level} Challenge · Tables:{' '}
                          <span className="font-mono">
                            {activeExercise.relevantTables.join(', ')}
                          </span>
                        </div>
                        <h3 className="text-base font-semibold text-slate-900 dark:text-white mt-0.5">
                          {activeExercise.title}
                        </h3>
                      </div>
                      {progress.exerciseAttempts[activeExercise.id]?.solved && (
                        <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                          <CheckCircle2 className="w-4 h-4" />
                          Solved
                        </span>
                      )}
                    </div>

                    <p className="text-sm text-slate-800 dark:text-slate-200 leading-relaxed">
                      {activeExercise.problemStatement}
                    </p>
                    <div className="text-xs text-slate-600 dark:text-slate-400 space-y-1 pt-1 border-t border-slate-100 dark:border-slate-800">
                      <div>
                        <span className="font-semibold">Business Context:</span>{' '}
                        {activeExercise.businessContext}
                      </div>
                      <div>
                        <span className="font-semibold">Expected Output:</span>{' '}
                        {activeExercise.expectedOutputDescription}
                      </div>
                    </div>

                    {/* Progressive Hints & Solution Gate */}
                    <div className="flex flex-wrap items-center gap-2 pt-2">
                      {activeExercise.hints.map((hint, hIdx) => {
                        const revealedCount = revealedHintsMap[activeExercise.id] ?? 0;
                        if (hIdx > revealedCount) return null;
                        const alreadyShown = hIdx < revealedCount;
                        return !alreadyShown ? (
                          <button
                            key={hIdx}
                            type="button"
                            onClick={() =>
                              setRevealedHintsMap((prev) => ({
                                ...prev,
                                [activeExercise.id]: hIdx + 1,
                              }))
                            }
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-amber-800 dark:text-amber-300 bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 rounded-md cursor-pointer"
                          >
                            <Lightbulb className="w-3.5 h-3.5" />
                            Reveal Hint {hIdx + 1}
                          </button>
                        ) : null;
                      })}

                      <button
                        type="button"
                        onClick={() =>
                          revealedSolutionMap[activeExercise.id]
                            ? setRevealedSolutionMap((prev) => ({
                                ...prev,
                                [activeExercise.id]: false,
                              }))
                            : handleRevealSolution(activeExercise.id)
                        }
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-md cursor-pointer"
                      >
                        {revealedSolutionMap[activeExercise.id] ? (
                          <EyeOff className="w-3.5 h-3.5" />
                        ) : (
                          <Eye className="w-3.5 h-3.5" />
                        )}
                        {revealedSolutionMap[activeExercise.id]
                          ? 'Hide Solution'
                          : solutionConfirmPrompt === activeExercise.id
                            ? 'Confirm: Reveal Solution Anyway'
                            : 'Reveal Solution'}
                      </button>

                      <button
                        type="button"
                        onClick={() => setMistakeDraftOpen((v) => !v)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-md cursor-pointer ml-auto"
                      >
                        <Flag className="w-3.5 h-3.5" />
                        Log Mistake
                      </button>
                    </div>

                    {solutionConfirmPrompt === activeExercise.id && (
                      <p className="text-xs text-amber-700 dark:text-amber-300">
                        Try running or validating your own SQL attempt first—or click "Confirm: Reveal Solution Anyway" to view it now.
                      </p>
                    )}

                    {(revealedHintsMap[activeExercise.id] ?? 0) > 0 && (
                      <div className="space-y-1.5 pt-2">
                        {activeExercise.hints
                          .slice(0, revealedHintsMap[activeExercise.id] ?? 0)
                          .map((hint, hIdx) => (
                            <div
                              key={hIdx}
                              className="px-3 py-2 text-xs bg-amber-50/60 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900 rounded-md text-amber-950 dark:text-amber-200"
                            >
                              <span className="font-semibold">Hint {hIdx + 1}:</span> {hint}
                            </div>
                          ))}
                      </div>
                    )}

                    {revealedSolutionMap[activeExercise.id] && (
                      <div className="pt-2 space-y-2 border-t border-slate-100 dark:border-slate-800">
                        <div className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                          Reference Solution
                        </div>
                        <pre className="p-3.5 rounded-md bg-slate-900 text-slate-100 text-xs font-mono overflow-x-auto">
                          {activeExercise.solutionSql}
                        </pre>
                        <p className="text-xs text-slate-600 dark:text-slate-300">
                          {activeExercise.solutionExplanation}
                        </p>
                      </div>
                    )}

                    {mistakeDraftOpen && (
                      <form
                        onSubmit={handleSaveMistake}
                        className="p-4 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-md space-y-3"
                      >
                        <div className="text-xs font-semibold text-slate-800 dark:text-slate-100">
                          Record in Mistakes Log
                        </div>
                        <input
                          type="text"
                          required
                          value={mistakeWhy}
                          onChange={(e) => setMistakeWhy(e.target.value)}
                          placeholder="Why did you make the mistake? (e.g. Put filter in WHERE instead of LEFT JOIN ON)"
                          className="w-full px-3 py-1.5 text-xs bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-md"
                        />
                        <input
                          type="text"
                          required
                          value={mistakeLearned}
                          onChange={(e) => setMistakeLearned(e.target.value)}
                          placeholder="What did you learn for next time?"
                          className="w-full px-3 py-1.5 text-xs bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-md"
                        />
                        <div className="flex justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => setMistakeDraftOpen(false)}
                            className="px-3 py-1.5 text-xs text-slate-600 dark:text-slate-300 cursor-pointer"
                          >
                            Cancel
                          </button>
                          <button
                            type="submit"
                            className="px-3 py-1.5 text-xs font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-md cursor-pointer"
                          >
                            Save Mistake
                          </button>
                        </div>
                      </form>
                    )}
                  </div>

                  {/* Live SQL Editor */}
                  <SqlEditorPane
                    value={currentExerciseSql}
                    onChange={(val) =>
                      setExerciseSqlMap((prev) => ({ ...prev, [activeExercise.id]: val }))
                    }
                    onRun={handleRunExercise}
                    onValidate={handleValidateExercise}
                    onReset={() => {
                      setExerciseSqlMap((prev) => ({
                        ...prev,
                        [activeExercise.id]: activeExercise.starterSql,
                      }));
                      setExerciseOutputs((prev) => ({ ...prev, [activeExercise.id]: null }));
                      setExerciseValidations((prev) => ({ ...prev, [activeExercise.id]: null }));
                    }}
                    executionOutput={exerciseOutputs[activeExercise.id] ?? null}
                    validationResult={exerciseValidations[activeExercise.id] ?? null}
                    validating={validatingEx}
                    darkMode={darkMode}
                    height="210px"
                    schemaCompletions={schemaCompletions}
                  />
                </div>

                {showPracticeSchema && (
                  <div className="xl:col-span-4">
                    <SchemaExplorer
                      tables={schemaTables}
                      highlightTables={activeExercise.relevantTables}
                      onInspectTable={handleInspectSchemaTable}
                      onInsertIdentifier={(ident) =>
                        setExerciseSqlMap((prev) => ({
                          ...prev,
                          [activeExercise.id]:
                            (prev[activeExercise.id] ?? currentExerciseSql) +
                            (currentExerciseSql.endsWith(' ') || currentExerciseSql.endsWith('\n')
                              ? ''
                              : ' ') +
                            ident,
                        }))
                      }
                    />
                  </div>
                )}
              </div>

              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={() => setActiveStep('test')}
                  className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-md transition-colors cursor-pointer"
                >
                  Next: Step 4 — Test Yourself Quiz
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

          {/* STEP 4: TEST YOURSELF */}
          {activeStep === 'test' && (
            <div className="space-y-6">
              <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-6 space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 dark:border-slate-800 pb-4">
                  <div>
                    <h2 className="text-lg font-semibold text-slate-900 dark:text-white">
                      Topic Checkpoint Quiz
                    </h2>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                      Answer all {activeModule.quiz.length} conceptual checks without referencing your notes.
                    </p>
                  </div>
                  {quizSubmitted && quizRecord && (
                    <div className="text-sm font-semibold tabular-nums text-blue-700 dark:text-blue-300">
                      Score: {quizRecord.score} / {quizRecord.total} (
                      {Math.round((quizRecord.score / quizRecord.total) * 100)}%)
                    </div>
                  )}
                </div>

                <div className="space-y-6">
                  {activeModule.quiz.map((q, qIdx) => {
                    const chosen = quizAnswers[q.id];
                    const isCorrect = chosen === q.correctIndex;
                    return (
                      <div key={q.id} className="space-y-3">
                        <div className="text-sm font-medium text-slate-900 dark:text-white">
                          {qIdx + 1}. {q.question}
                        </div>
                        <div className="space-y-2">
                          {q.options.map((opt, optIdx) => {
                            const selected = chosen === optIdx;
                            let optionStyle =
                              'border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/60';
                            if (quizSubmitted) {
                              if (optIdx === q.correctIndex) {
                                optionStyle =
                                  'border-emerald-400 dark:border-emerald-700 bg-emerald-50/70 dark:bg-emerald-950/40 text-emerald-950 dark:text-emerald-200';
                              } else if (selected && optIdx !== q.correctIndex) {
                                optionStyle =
                                  'border-rose-400 dark:border-rose-700 bg-rose-50/70 dark:bg-rose-950/40 text-rose-950 dark:text-rose-200';
                              }
                            } else if (selected) {
                              optionStyle =
                                'border-blue-600 dark:border-blue-500 bg-blue-50/60 dark:bg-blue-950/30';
                            }

                            return (
                              <button
                                key={optIdx}
                                type="button"
                                disabled={quizSubmitted}
                                onClick={() =>
                                  setQuizAnswers((prev) => ({ ...prev, [q.id]: optIdx }))
                                }
                                className={`w-full text-left px-4 py-2.5 text-xs border rounded-md transition-colors cursor-pointer disabled:cursor-default ${optionStyle}`}
                              >
                                <span className="font-mono font-semibold mr-2">
                                  {String.fromCharCode(65 + optIdx)}.
                                </span>
                                {opt}
                              </button>
                            );
                          })}
                        </div>
                        {quizSubmitted && (
                          <div
                            className={`text-xs px-3 py-2 rounded-md ${
                              isCorrect
                                ? 'bg-emerald-50 dark:bg-emerald-950/30 text-emerald-800 dark:text-emerald-200'
                                : 'bg-rose-50 dark:bg-rose-950/30 text-rose-800 dark:text-rose-200'
                            }`}
                          >
                            <span className="font-semibold">
                              {isCorrect ? 'Correct: ' : 'Explanation: '}
                            </span>
                            {q.explanation}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-slate-100 dark:border-slate-800">
                  {!quizSubmitted ? (
                    <button
                      type="button"
                      disabled={Object.keys(quizAnswers).length < activeModule.quiz.length}
                      onClick={handleSubmitQuiz}
                      className="px-4 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-md disabled:opacity-50 cursor-pointer"
                    >
                      Submit Quiz Answers
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={handleRetakeQuiz}
                      className="px-4 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-md cursor-pointer"
                    >
                      Retake Quiz
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => setActiveStep('revise')}
                    className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-md cursor-pointer"
                  >
                    Next: Step 5 — Quick Revise
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* STEP 5: REVISE */}
          {activeStep === 'revise' && (
            <div className="space-y-6">
              <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-6 space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <h2 className="text-lg font-semibold text-slate-900 dark:text-white">
                    E. Quick Revision Summary
                  </h2>
                  <button
                    type="button"
                    onClick={() => onRecordRevised(activeModule.id)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-blue-700 dark:text-blue-300 bg-blue-50 dark:bg-blue-950/50 border border-blue-200 dark:border-blue-800 rounded-md cursor-pointer"
                  >
                    <BookOpen className="w-3.5 h-3.5" />
                    Log Revision Today
                  </button>
                </div>

                <div>
                  <h3 className="text-xs font-semibold text-slate-500 dark:text-slate-400 mb-2">
                    Important Points
                  </h3>
                  <ul className="space-y-1.5 text-sm text-slate-700 dark:text-slate-300 list-disc pl-5">
                    {activeModule.quickRevision.keyPoints.map((pt, i) => (
                      <li key={i}>{pt}</li>
                    ))}
                  </ul>
                </div>

                <div>
                  <h3 className="text-xs font-semibold text-slate-500 dark:text-slate-400 mb-2">
                    Syntax to Remember
                  </h3>
                  <pre className="p-4 rounded-md bg-slate-900 text-slate-100 text-xs font-mono overflow-x-auto">
                    {activeModule.quickRevision.syntaxToRemember}
                  </pre>
                </div>

                <div>
                  <h3 className="text-xs font-semibold text-slate-500 dark:text-slate-400 mb-2">
                    Common Interview Questions
                  </h3>
                  <div className="space-y-3">
                    {activeModule.quickRevision.interviewQuestions.map((iq, i) => (
                      <div
                        key={i}
                        className="p-3.5 rounded-md bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-xs space-y-1"
                      >
                        <div className="font-semibold text-slate-900 dark:text-white">
                          Q: {iq.question}
                        </div>
                        <div className="text-slate-600 dark:text-slate-300 leading-relaxed">
                          A: {iq.conciseAnswer}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="p-4 rounded-md bg-blue-50/70 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-900 text-xs text-blue-950 dark:text-blue-200">
                  <span className="font-semibold">Memory Trick:</span>{' '}
                  {activeModule.quickRevision.memoryTrick}
                </div>

                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={() => setActiveStep('complete')}
                    className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-md cursor-pointer"
                  >
                    Next: Step 6 — Mark Complete
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* STEP 6: MARK COMPLETE */}
          {activeStep === 'complete' && (
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-6 space-y-6">
              <div>
                <h2 className="text-lg font-semibold text-slate-900 dark:text-white">
                  Module Mastery Sign-Off
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                  Modules are never marked complete automatically when opened. Confirm your understanding and practical readiness below.
                </p>
              </div>

              <div className="divide-y divide-slate-100 dark:divide-slate-800 border border-slate-200 dark:border-slate-800 rounded-md text-xs">
                <div className="px-4 py-3 flex items-center justify-between">
                  <span>Step 1 & 2: Concept Notes & Examples Reviewed</span>
                  <span className="font-medium text-slate-700 dark:text-slate-200">
                    {visitedSteps.includes('learn') && visitedSteps.includes('understand')
                      ? 'Reviewed'
                      : 'Pending review'}
                  </span>
                </div>
                <div className="px-4 py-3 flex items-center justify-between">
                  <span>Step 3: Hands-On Practice Exercises Solved</span>
                  <span className="font-mono tabular-nums font-semibold">
                    {solvedCount} / {activeModule.exercises.length}
                  </span>
                </div>
                <div className="px-4 py-3 flex items-center justify-between">
                  <span>Step 4: Topic Quiz Score</span>
                  <span className="font-mono tabular-nums font-semibold">
                    {quizRecord ? `${quizRecord.score} / ${quizRecord.total}` : 'Not taken'}
                  </span>
                </div>
                <div className="px-4 py-3 flex items-center justify-between">
                  <span>Last Revised</span>
                  <span className="font-mono tabular-nums text-slate-600 dark:text-slate-400">
                    {progress.lastRevisedAt[activeModule.id]
                      ? new Date(progress.lastRevisedAt[activeModule.id]).toLocaleDateString()
                      : 'Not logged yet'}
                  </span>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3">
                {moduleStatus !== 'completed' ? (
                  <button
                    type="button"
                    onClick={() => onUpdateModuleStatus(activeModule.id, 'completed')}
                    className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-700 rounded-md transition-colors cursor-pointer"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    Mark Module as Completed
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => onUpdateModuleStatus(activeModule.id, 'in_progress')}
                    className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-md transition-colors cursor-pointer"
                  >
                    Reopen as In Progress
                  </button>
                )}

                {nextModule && (
                  <button
                    type="button"
                    onClick={() => {
                      onSelectModule(nextModule.id);
                      setActiveStep('learn');
                    }}
                    className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-md transition-colors cursor-pointer"
                  >
                    Continue to Module {String(nextModule.number).padStart(2, '0')}:{' '}
                    {nextModule.title}
                    <ChevronRight className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>
          )}

          {/* Persistent Module FAQs & Related Modules */}
          {seoMeta && (
            <section className="mt-10 pt-8 border-t border-slate-200 dark:border-slate-800 space-y-6">
              {seoMeta.relatedModules && seoMeta.relatedModules.length > 0 && (
                <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-6 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h2 className="text-base font-semibold text-slate-900 dark:text-white">
                      Related SQL Modules &amp; Practice
                    </h2>
                    <a
                      href="/practice-arena"
                      onClick={(e) => {
                        if (!onNavigatePath || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
                        e.preventDefault();
                        onNavigatePath('/practice-arena');
                      }}
                      className="text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline"
                    >
                      Open Practice Arena
                    </a>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {seoMeta.relatedModules.map((relId) => {
                      const relMod = CURRICULUM_MODULES.find((m) => m.id === relId);
                      const relSeo = MODULE_SEO_MAP[relId];
                      if (!relMod) return null;
                      return (
                        <a
                          key={relId}
                          href={`/curriculum/${relId}`}
                          onClick={(e) => {
                            if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
                            e.preventDefault();
                            onSelectModule(relId);
                            setActiveStep('learn');
                          }}
                          className="p-3.5 border border-slate-200 dark:border-slate-800 hover:border-blue-500 rounded-md transition-colors"
                        >
                          <div className="text-xs font-mono text-blue-600 dark:text-blue-400">
                            Module {String(relMod.number).padStart(2, '0')}
                          </div>
                          <div className="text-sm font-semibold text-slate-900 dark:text-white mt-0.5">
                            {relMod.title}
                          </div>
                          {relSeo && (
                            <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                              {relSeo.primaryKeyword}
                            </div>
                          )}
                        </a>
                      );
                    })}
                  </div>
                </div>
              )}

              {seoMeta.faqs && seoMeta.faqs.length > 0 && (
                <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-6 space-y-4">
                  <h2 className="text-base font-semibold text-slate-900 dark:text-white">
                    Frequently Asked Questions — {activeModule.title}
                  </h2>
                  <div className="divide-y divide-slate-100 dark:divide-slate-800">
                    {seoMeta.faqs.map((faq) => (
                      <div key={faq.question} className="py-3 first:pt-0 last:pb-0 space-y-1">
                        <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                          {faq.question}
                        </h3>
                        <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                          {faq.answer}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </section>
          )}
        </div>
      </main>
    </div>
  );
};
