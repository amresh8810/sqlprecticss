import React, { useEffect, useMemo, useState } from 'react';
import {
  RotateCcw,
  Bookmark,
  Trash2,
  Terminal,
  CheckCircle2,
  Lightbulb,
  Eye,
  EyeOff,
  ChevronLeft,
  ChevronRight,
  Table2,
  Database,
  History,
} from 'lucide-react';
import { Database as SqlJsDatabase, SqlValue } from 'sql.js';
import {
  DatasetId,
  ExecutionOutput,
  TableSchemaMeta,
  ValidationResult,
  executeSql,
  getExpectedPreview,
  validateExerciseQuery,
} from '../db/sqliteEngine';
import { CURRICULUM_MODULES } from '../data/curriculum';
import { HOSPITAL_DRILLS, PracticeDrill } from '../data/hospitalDrills';
import { MODULE_SEO_MAP, PAGE_SEO_MAP } from '../data/seoMetadata';
import { UserProgressState } from '../data/types';
import { SqlEditorPane } from './SqlEditorPane';
import { SchemaExplorer } from './SchemaExplorer';

interface SandboxViewProps {
  db: SqlJsDatabase | null;
  activeDataset: DatasetId;
  onChangeDataset: (datasetId: DatasetId) => Promise<void>;
  schemaTables: TableSchemaMeta[];
  schemaCompletions: Record<string, string[]>;
  progress: UserProgressState;
  onRecordExerciseAttempt: (exerciseId: string, solved: boolean, sql: string) => void;
  onSaveSnippet: (title: string, sql: string) => void;
  onDeleteSnippet: (id: string) => void;
  onResetDatabase: () => Promise<void>;
  onSchemaChanged: () => void;
  onNavigatePath?: (path: string) => void;
  darkMode: boolean;
}

const ECOMMERCE_PRESETS: { title: string; sql: string }[] = [
  {
    title: 'Customer LTV & Completed Orders',
    sql: `SELECT
  c.customer_id,
  c.full_name,
  c.segment,
  COUNT(DISTINCT o.order_id) AS completed_orders,
  ROUND(COALESCE(SUM(p.amount), 0), 2) AS total_paid
FROM customers AS c
LEFT JOIN orders AS o ON c.customer_id = o.customer_id AND o.status = 'completed'
LEFT JOIN payments AS p ON o.order_id = p.order_id AND p.payment_status = 'paid'
GROUP BY c.customer_id, c.full_name, c.segment
ORDER BY total_paid DESC, c.customer_id ASC;`,
  },
  {
    title: 'Monthly Revenue + Running Total',
    sql: `WITH monthly AS (
  SELECT
    STRFTIME('%Y-%m', payment_date) AS pay_month,
    ROUND(SUM(amount), 2) AS revenue
  FROM payments
  WHERE payment_status = 'paid'
  GROUP BY STRFTIME('%Y-%m', payment_date)
)
SELECT
  pay_month,
  revenue,
  ROUND(SUM(revenue) OVER (ORDER BY pay_month ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW), 2) AS cumulative_revenue
FROM monthly
ORDER BY pay_month ASC;`,
  },
];

const HOSPITAL_PRESETS: { title: string; sql: string }[] = [
  {
    title: 'Admissions & Doctor Specialties Overview',
    sql: `SELECT
  d.specialty,
  d.first_name || ' ' || d.last_name AS doctor_name,
  COUNT(a.admission_id) AS total_admissions
FROM doctors AS d
LEFT JOIN admissions AS a ON d.doctor_id = a.attending_doctor_id
GROUP BY d.doctor_id, d.specialty, doctor_name
ORDER BY total_admissions DESC;`,
  },
  {
    title: 'Patients by Province & Avg Weight',
    sql: `SELECT
  pn.province_name,
  COUNT(p.patient_id) AS patient_count,
  ROUND(AVG(p.weight), 1) AS avg_weight_kg
FROM province_names AS pn
LEFT JOIN patients AS p ON pn.province_id = p.province_id
GROUP BY pn.province_id, pn.province_name
ORDER BY patient_count DESC;`,
  },
];

type EasyMedHard = 'All' | 'Easy' | 'Medium' | 'Hard';

function toArenaLabel(level: string): 'Easy' | 'Medium' | 'Hard' {
  if (level === 'Beginner') return 'Easy';
  if (level === 'Intermediate') return 'Medium';
  return 'Hard';
}

export const SandboxView: React.FC<SandboxViewProps> = ({
  db,
  activeDataset,
  onChangeDataset,
  schemaTables,
  schemaCompletions,
  progress,
  onRecordExerciseAttempt,
  onSaveSnippet,
  onDeleteSnippet,
  onResetDatabase,
  onSchemaChanged,
  onNavigatePath,
  darkMode,
}) => {
  const [arenaMode, setArenaMode] = useState<'drills' | 'playground'>('drills');
  const [difficultyFilter, setDifficultyFilter] = useState<EasyMedHard>('All');
  const [statusFilter, setStatusFilter] = useState<'All' | 'Unsolved' | 'Solved'>('All');
  const [autoCheckOnRun, setAutoCheckOnRun] = useState(true);
  const [fontSizePx, setFontSizePx] = useState<number>(13);

  // Build unified drill catalog across Hospital DB (18) + NovaCommerce DB (30)
  const allDrills: PracticeDrill[] = useMemo(() => {
    const ecomDrills: PracticeDrill[] = CURRICULUM_MODULES.flatMap((m) =>
      m.exercises.map((ex) => ({
        ...ex,
        datasetId: 'ecommerce' as const,
        topicTag: m.title.split('&')[0].trim(),
      }))
    );
    return [...HOSPITAL_DRILLS, ...ecomDrills];
  }, []);

  const datasetDrills = useMemo(
    () => allDrills.filter((d) => d.datasetId === activeDataset),
    [allDrills, activeDataset]
  );

  const filteredDrills = useMemo(() => {
    return datasetDrills.filter((d) => {
      const label = toArenaLabel(d.level);
      if (difficultyFilter !== 'All' && label !== difficultyFilter) return false;
      const isSolved = Boolean(progress.exerciseAttempts[d.id]?.solved);
      if (statusFilter === 'Solved' && !isSolved) return false;
      if (statusFilter === 'Unsolved' && isSolved) return false;
      return true;
    });
  }, [datasetDrills, difficultyFilter, statusFilter, progress.exerciseAttempts]);

  const [selectedDrillId, setSelectedDrillId] = useState<string>(HOSPITAL_DRILLS[0].id);

  // Keep selected drill aligned when dataset or filters change
  useEffect(() => {
    if (!filteredDrills.some((d) => d.id === selectedDrillId)) {
      if (filteredDrills.length > 0) {
        setSelectedDrillId(filteredDrills[0].id);
      } else if (datasetDrills.length > 0) {
        setSelectedDrillId(datasetDrills[0].id);
      }
    }
  }, [filteredDrills, datasetDrills, selectedDrillId]);

  const activeDrill =
    filteredDrills.find((d) => d.id === selectedDrillId) ||
    datasetDrills[0] ||
    HOSPITAL_DRILLS[0];

  const activeDrillIdx = filteredDrills.findIndex((d) => d.id === activeDrill.id);

  // Drill Editor & Feedback State
  const [drillSqlMap, setDrillSqlMap] = useState<Record<string, string>>({});
  const [drillOutputs, setDrillOutputs] = useState<Record<string, ExecutionOutput | null>>({});
  const [drillValidations, setDrillValidations] = useState<Record<string, ValidationResult | null>>({});
  const [validating, setValidating] = useState(false);
  const [hintsShownMap, setHintsShownMap] = useState<Record<string, number>>({});
  const [solutionShownMap, setSolutionShownMap] = useState<Record<string, boolean>>({});
  const [showExpectedPreview, setShowExpectedPreview] = useState(false);
  const [expectedPreview, setExpectedPreview] = useState<{
    columns: string[];
    sampleRows: SqlValue[][];
    totalRows: number;
  } | null>(null);

  // Load expected output columns & top 3 preview rows when toggled
  useEffect(() => {
    let active = true;
    if (!showExpectedPreview) return;
    setExpectedPreview(null);
    void getExpectedPreview(activeDrill.solutionSql, activeDrill.datasetId).then((res) => {
      if (active) setExpectedPreview(res);
    });
    return () => {
      active = false;
    };
  }, [showExpectedPreview, activeDrill.id, activeDrill.solutionSql, activeDrill.datasetId]);

  // Free Playground State
  const [playgroundSql, setPlaygroundSql] = useState(
    activeDataset === 'hospital' ? HOSPITAL_PRESETS[0].sql : ECOMMERCE_PRESETS[0].sql
  );
  const [playgroundOutput, setPlaygroundOutput] = useState<ExecutionOutput | null>(null);
  const [queryHistory, setQueryHistory] = useState<string[]>([]);
  const [snippetTitle, setSnippetTitle] = useState('');
  const [showSaveForm, setShowSaveForm] = useState(false);
  const [resetting, setResetting] = useState(false);
  const [switchingDb, setSwitchingDb] = useState(false);

  const handleDatasetSwitch = async (ds: DatasetId) => {
    if (ds === activeDataset || switchingDb) return;
    setSwitchingDb(true);
    try {
      await onChangeDataset(ds);
      setPlaygroundOutput(null);
      setPlaygroundSql(ds === 'hospital' ? HOSPITAL_PRESETS[0].sql : ECOMMERCE_PRESETS[0].sql);
    } finally {
      setSwitchingDb(false);
    }
  };

  const currentDrillSql =
    drillSqlMap[activeDrill.id] ??
    progress.exerciseAttempts[activeDrill.id]?.lastSql ??
    activeDrill.starterSql;

  const handleRunDrill = async (sqlText: string) => {
    if (!db) return;
    const exec = executeSql(db, sqlText);
    setDrillOutputs((prev) => ({ ...prev, [activeDrill.id]: exec }));
    if (autoCheckOnRun) {
      setValidating(true);
      try {
        const val = await validateExerciseQuery(sqlText, activeDrill.solutionSql, {
          orderMatters: activeDrill.orderMatters,
          ignoreColumnNames: activeDrill.ignoreColumnNames,
          datasetId: activeDrill.datasetId,
        });
        setDrillValidations((prev) => ({ ...prev, [activeDrill.id]: val }));
        onRecordExerciseAttempt(activeDrill.id, val.passed, sqlText);
      } finally {
        setValidating(false);
      }
    } else {
      setDrillValidations((prev) => ({ ...prev, [activeDrill.id]: null }));
    }
  };

  const handleValidateDrill = async (sqlText: string) => {
    if (!db) return;
    setValidating(true);
    try {
      const exec = executeSql(db, sqlText);
      setDrillOutputs((prev) => ({ ...prev, [activeDrill.id]: exec }));
      const val = await validateExerciseQuery(sqlText, activeDrill.solutionSql, {
        orderMatters: activeDrill.orderMatters,
        ignoreColumnNames: activeDrill.ignoreColumnNames,
        datasetId: activeDrill.datasetId,
      });
      setDrillValidations((prev) => ({ ...prev, [activeDrill.id]: val }));
      onRecordExerciseAttempt(activeDrill.id, val.passed, sqlText);
    } finally {
      setValidating(false);
    }
  };

  const handleRunPlayground = (query: string) => {
    if (!db) return;
    const res = executeSql(db, query);
    setPlaygroundOutput(res);
    setQueryHistory((prev) => [query, ...prev.filter((q) => q !== query)].slice(0, 8));
    if (!res.error && /\b(create|drop|alter|insert|update|delete)\b/i.test(query)) {
      onSchemaChanged();
    }
  };

  const handleInspectTable = (tableName: string) => {
    const q = `SELECT * FROM "${tableName.replace(/"/g, '""')}" LIMIT 25;`;
    if (arenaMode === 'playground') {
      setPlaygroundSql(q);
      handleRunPlayground(q);
    } else if (db) {
      const out = executeSql(db, q);
      setDrillOutputs((prev) => ({ ...prev, [activeDrill.id]: out }));
    }
  };

  const handleResetDb = async () => {
    setResetting(true);
    try {
      await onResetDatabase();
      setPlaygroundOutput(null);
      setDrillOutputs({});
    } finally {
      setResetting(false);
    }
  };

  const solvedInActiveDb = datasetDrills.filter(
    (d) => progress.exerciseAttempts[d.id]?.solved
  ).length;

  const presets = activeDataset === 'hospital' ? HOSPITAL_PRESETS : ECOMMERCE_PRESETS;

  return (
    <main className="max-w-[1400px] mx-auto w-full px-5 sm:px-8 py-6 space-y-5">
      {/* Arena Header + Database Switcher + Mode Toggle */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            {PAGE_SEO_MAP.sandbox.h1}
          </h1>
          <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
            Solve Easy, Medium, and Hard interactive SQL exercises with instant result-set checking across two real relational databases.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {/* Dataset Switcher */}
          <div className="flex items-center gap-1 p-1 bg-slate-200/70 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg">
            <button
              type="button"
              disabled={switchingDb}
              onClick={() => void handleDatasetSwitch('hospital')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md cursor-pointer whitespace-nowrap ${
                activeDataset === 'hospital'
                  ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              <Database className="w-3.5 h-3.5" />
              Hospital DB
            </button>
            <button
              type="button"
              disabled={switchingDb}
              onClick={() => void handleDatasetSwitch('ecommerce')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md cursor-pointer whitespace-nowrap ${
                activeDataset === 'ecommerce'
                  ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              <Database className="w-3.5 h-3.5" />
              NovaCommerce DB
            </button>
          </div>

          {/* Drills vs Playground Toggle */}
          <div className="flex items-center gap-1 p-1 bg-slate-200/70 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg">
            <button
              type="button"
              onClick={() => setArenaMode('drills')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md cursor-pointer whitespace-nowrap ${
                arenaMode === 'drills'
                  ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              Practice Drills ({solvedInActiveDb}/{datasetDrills.length})
            </button>
            <button
              type="button"
              onClick={() => setArenaMode('playground')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md cursor-pointer whitespace-nowrap ${
                arenaMode === 'playground'
                  ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              Free Playground
            </button>
          </div>
        </div>
      </div>

      {arenaMode === 'drills' ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* Left Question Bank + Schema */}
          <div className="lg:col-span-4 space-y-4">
            {/* Difficulty & Status Filter Strip */}
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-3 space-y-2.5">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-slate-800 dark:text-slate-100">
                  {activeDataset === 'hospital' ? 'Hospital Challenges' : 'NovaCommerce Challenges'}
                </span>
                <span className="font-mono tabular-nums text-slate-500">
                  {solvedInActiveDb}/{datasetDrills.length} solved
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                {(['All', 'Easy', 'Medium', 'Hard'] as EasyMedHard[]).map((lvl) => (
                  <button
                    key={lvl}
                    type="button"
                    onClick={() => setDifficultyFilter(lvl)}
                    className={`px-2.5 py-1 text-xs rounded-md cursor-pointer ${
                      difficultyFilter === lvl
                        ? 'bg-blue-600 text-white font-medium'
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    {lvl}
                  </button>
                ))}
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value as 'All' | 'Unsolved' | 'Solved')}
                  className="ml-auto px-2 py-1 text-xs bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-md"
                >
                  <option value="All">All</option>
                  <option value="Unsolved">Unsolved</option>
                  <option value="Solved">Solved</option>
                </select>
              </div>

              <div className="divide-y divide-slate-100 dark:divide-slate-800 max-h-64 overflow-y-auto border-t border-slate-100 dark:border-slate-800">
                {filteredDrills.length === 0 ? (
                  <div className="py-5 text-xs text-slate-500 text-center">
                    No drills match this filter.
                  </div>
                ) : (
                  filteredDrills.map((d, idx) => {
                    const solved = Boolean(progress.exerciseAttempts[d.id]?.solved);
                    const isSel = d.id === activeDrill.id;
                    const diffLabel = toArenaLabel(d.level);
                    return (
                      <button
                        key={d.id}
                        type="button"
                        onClick={() => setSelectedDrillId(d.id)}
                        className={`w-full text-left px-2.5 py-2 flex items-center justify-between gap-2 text-xs cursor-pointer ${
                          isSel
                            ? 'bg-blue-50/70 dark:bg-blue-950/30 font-semibold text-blue-700 dark:text-blue-300'
                            : 'hover:bg-slate-50 dark:hover:bg-slate-800/50 text-slate-700 dark:text-slate-300'
                        }`}
                      >
                        <div className="min-w-0 truncate">
                          <span className="font-mono text-[11px] text-slate-400 mr-1.5">
                            {idx + 1}.
                          </span>
                          {d.title}
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          <span
                            className={`text-[11px] font-medium ${
                              diffLabel === 'Easy'
                                ? 'text-emerald-700 dark:text-emerald-400'
                                : diffLabel === 'Medium'
                                  ? 'text-amber-700 dark:text-amber-400'
                                  : 'text-rose-700 dark:text-rose-400'
                            }`}
                          >
                            {diffLabel}
                          </span>
                          {solved && (
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                          )}
                        </div>
                      </button>
                    );
                  })
                )}
              </div>
            </div>

            <SchemaExplorer
              tables={schemaTables}
              highlightTables={activeDrill.relevantTables}
              onInspectTable={handleInspectTable}
              onInsertIdentifier={(ident) =>
                setDrillSqlMap((prev) => ({
                  ...prev,
                  [activeDrill.id]:
                    (prev[activeDrill.id] ?? currentDrillSql) +
                    (currentDrillSql.endsWith(' ') || currentDrillSql.endsWith('\n') ? '' : ' ') +
                    ident,
                }))
              }
            />
          </div>

          {/* Right Split Workspace */}
          <div className="lg:col-span-8 space-y-4">
            {/* Problem Statement Card */}
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-5 space-y-3.5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <div className="text-xs text-slate-500 dark:text-slate-400">
                    {toArenaLabel(activeDrill.level)} · {activeDrill.topicTag} · Tables:{' '}
                    <span className="font-mono">{activeDrill.relevantTables.join(', ')}</span>
                  </div>
                  <h2 className="text-lg font-semibold text-slate-900 dark:text-white mt-0.5">
                    {activeDrill.title}
                  </h2>
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    disabled={activeDrillIdx <= 0}
                    onClick={() =>
                      activeDrillIdx > 0 && setSelectedDrillId(filteredDrills[activeDrillIdx - 1].id)
                    }
                    className="p-1.5 text-xs border border-slate-200 dark:border-slate-800 rounded-md hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-40 cursor-pointer"
                    aria-label="Previous question"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <span className="text-xs font-mono tabular-nums text-slate-500 px-1">
                    {activeDrillIdx >= 0 ? activeDrillIdx + 1 : 1}/{Math.max(1, filteredDrills.length)}
                  </span>
                  <button
                    type="button"
                    disabled={activeDrillIdx < 0 || activeDrillIdx >= filteredDrills.length - 1}
                    onClick={() =>
                      activeDrillIdx >= 0 &&
                      activeDrillIdx < filteredDrills.length - 1 &&
                      setSelectedDrillId(filteredDrills[activeDrillIdx + 1].id)
                    }
                    className="p-1.5 text-xs border border-slate-200 dark:border-slate-800 rounded-md hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-40 cursor-pointer"
                    aria-label="Next question"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <p className="text-sm text-slate-800 dark:text-slate-200 leading-relaxed">
                {activeDrill.problemStatement}
              </p>

              {/* Controls: Expected Output, Hint, Solution, Auto-Check, Font Size */}
              <div className="flex flex-wrap items-center gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setShowExpectedPreview((v) => !v)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-md cursor-pointer"
                >
                  <Table2 className="w-3.5 h-3.5" />
                  {showExpectedPreview ? 'Hide Expected Output' : 'Expected Output'}
                </button>

                {activeDrill.hints.length > 0 && (
                  <button
                    type="button"
                    onClick={() =>
                      setHintsShownMap((prev) => ({
                        ...prev,
                        [activeDrill.id]: Math.min(
                          activeDrill.hints.length,
                          (prev[activeDrill.id] ?? 0) + 1
                        ),
                      }))
                    }
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-amber-800 dark:text-amber-300 bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 rounded-md cursor-pointer"
                  >
                    <Lightbulb className="w-3.5 h-3.5" />
                    Hint ({hintsShownMap[activeDrill.id] ?? 0}/{activeDrill.hints.length})
                  </button>
                )}

                <button
                  type="button"
                  onClick={() =>
                    setSolutionShownMap((prev) => ({
                      ...prev,
                      [activeDrill.id]: !prev[activeDrill.id],
                    }))
                  }
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 rounded-md cursor-pointer"
                >
                  {solutionShownMap[activeDrill.id] ? (
                    <EyeOff className="w-3.5 h-3.5" />
                  ) : (
                    <Eye className="w-3.5 h-3.5" />
                  )}
                  {solutionShownMap[activeDrill.id] ? 'Hide Solution' : 'View Solution'}
                </button>

                <div className="ml-auto flex items-center gap-3 text-xs">
                  <label className="inline-flex items-center gap-1.5 cursor-pointer text-slate-600 dark:text-slate-300">
                    <input
                      type="checkbox"
                      checked={autoCheckOnRun}
                      onChange={(e) => setAutoCheckOnRun(e.target.checked)}
                      className="rounded border-slate-300"
                    />
                    Auto-Check on Run
                  </label>
                  <div className="flex items-center gap-0.5 border border-slate-200 dark:border-slate-800 rounded-md p-0.5">
                    {[12, 13, 15].map((sz) => (
                      <button
                        key={sz}
                        type="button"
                        onClick={() => setFontSizePx(sz)}
                        className={`px-1.5 py-0.5 text-[11px] font-mono rounded cursor-pointer ${
                          fontSizePx === sz
                            ? 'bg-blue-600 text-white'
                            : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
                        }`}
                      >
                        {sz === 12 ? 'S' : sz === 13 ? 'M' : 'L'}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {showExpectedPreview && expectedPreview && (
                <div className="p-3 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-md space-y-2">
                  <div className="text-xs font-semibold text-slate-700 dark:text-slate-200 tabular-nums">
                    Expected Output Preview ({expectedPreview.totalRows} total rows · showing first{' '}
                    {expectedPreview.sampleRows.length})
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse text-xs font-mono">
                      <thead>
                        <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300">
                          {expectedPreview.columns.map((c) => (
                            <th key={c} className="py-1 pr-4">
                              {c}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60">
                        {expectedPreview.sampleRows.map((row, rIdx) => (
                          <tr key={rIdx}>
                            {row.map((cell, cIdx) => (
                              <td key={cIdx} className="py-1 pr-4 text-slate-700 dark:text-slate-300">
                                {cell === null ? 'NULL' : String(cell)}
                              </td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {(hintsShownMap[activeDrill.id] ?? 0) > 0 && (
                <div className="space-y-1.5">
                  {activeDrill.hints
                    .slice(0, hintsShownMap[activeDrill.id] ?? 0)
                    .map((h, i) => (
                      <div
                        key={i}
                        className="px-3 py-2 text-xs bg-amber-50/70 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900 rounded-md text-amber-950 dark:text-amber-200"
                      >
                        <span className="font-semibold">Hint {i + 1}:</span> {h}
                      </div>
                    ))}
                </div>
              )}

              {solutionShownMap[activeDrill.id] && (
                <div className="pt-2 space-y-2 border-t border-slate-100 dark:border-slate-800">
                  <pre className="p-3.5 rounded-md bg-slate-900 text-slate-100 text-xs font-mono overflow-x-auto">
                    {activeDrill.solutionSql}
                  </pre>
                  <p className="text-xs text-slate-600 dark:text-slate-300">
                    {activeDrill.solutionExplanation}
                  </p>
                </div>
              )}
            </div>

            {/* Live SQLite Editor with Keyword Bar */}
            <SqlEditorPane
              value={currentDrillSql}
              onChange={(val) => setDrillSqlMap((prev) => ({ ...prev, [activeDrill.id]: val }))}
              onRun={(sqlText) => void handleRunDrill(sqlText)}
              onValidate={autoCheckOnRun ? undefined : (sqlText) => void handleValidateDrill(sqlText)}
              onReset={() => {
                setDrillSqlMap((prev) => ({ ...prev, [activeDrill.id]: activeDrill.starterSql }));
                setDrillOutputs((prev) => ({ ...prev, [activeDrill.id]: null }));
                setDrillValidations((prev) => ({ ...prev, [activeDrill.id]: null }));
              }}
              executionOutput={drillOutputs[activeDrill.id] ?? null}
              validationResult={drillValidations[activeDrill.id] ?? null}
              validating={validating}
              darkMode={darkMode}
              height="220px"
              schemaCompletions={schemaCompletions}
              showKeywordBar={true}
              fontSizePx={fontSizePx}
              runLabel={autoCheckOnRun ? 'Run & Check' : 'Run Query'}
            />
          </div>
        </div>
      ) : (
        /* FREE PLAYGROUND MODE */
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-4 space-y-5">
            <SchemaExplorer
              tables={schemaTables}
              onInspectTable={handleInspectTable}
              onInsertIdentifier={(ident) =>
                setPlaygroundSql((prev) =>
                  prev + (prev.endsWith(' ') || prev.endsWith('\n') ? '' : ' ') + ident
                )
              }
            />

            <div className="border border-slate-200 dark:border-slate-800 rounded-lg bg-white dark:bg-slate-900 overflow-hidden">
              <div className="px-3.5 py-2.5 bg-slate-50 dark:bg-slate-900/90 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between text-xs font-semibold text-slate-800 dark:text-slate-100">
                <span className="flex items-center gap-2">
                  <Terminal className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
                  Templates
                </span>
                <button
                  type="button"
                  onClick={() => void handleResetDb()}
                  disabled={resetting}
                  className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-600 dark:text-slate-300 hover:text-blue-600 cursor-pointer"
                >
                  <RotateCcw className="w-3 h-3" />
                  {resetting ? 'Resetting...' : 'Reset DB'}
                </button>
              </div>
              <div className="divide-y divide-slate-100 dark:divide-slate-800">
                {presets.map((p) => (
                  <button
                    key={p.title}
                    type="button"
                    onClick={() => {
                      setPlaygroundSql(p.sql);
                      handleRunPlayground(p.sql);
                    }}
                    className="w-full text-left px-3.5 py-2.5 text-xs text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800/60 cursor-pointer"
                  >
                    {p.title}
                  </button>
                ))}
              </div>
            </div>

            {queryHistory.length > 0 && (
              <div className="border border-slate-200 dark:border-slate-800 rounded-lg bg-white dark:bg-slate-900 overflow-hidden">
                <div className="px-3.5 py-2.5 bg-slate-50 dark:bg-slate-900/90 border-b border-slate-200 dark:border-slate-800 flex items-center gap-2 text-xs font-semibold text-slate-800 dark:text-slate-100">
                  <History className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
                  Recent History
                </div>
                <div className="divide-y divide-slate-100 dark:divide-slate-800 max-h-48 overflow-y-auto">
                  {queryHistory.map((hq, i) => (
                    <button
                      key={i}
                      type="button"
                      onClick={() => setPlaygroundSql(hq)}
                      className="w-full text-left px-3.5 py-2 text-[11px] font-mono text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800/50 truncate cursor-pointer"
                    >
                      {hq.replace(/\s+/g, ' ').slice(0, 72)}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div className="border border-slate-200 dark:border-slate-800 rounded-lg bg-white dark:bg-slate-900 overflow-hidden">
              <div className="px-3.5 py-2.5 bg-slate-50 dark:bg-slate-900/90 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between text-xs font-semibold text-slate-800 dark:text-slate-100">
                <span className="flex items-center gap-2">
                  <Bookmark className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
                  Saved Snippets
                </span>
                <span className="text-slate-500 font-normal tabular-nums">
                  {progress.savedQueries.length}
                </span>
              </div>
              {progress.savedQueries.length === 0 ? (
                <div className="p-4 text-xs text-slate-500">
                  Click "Save" in the editor toolbar to bookmark queries.
                </div>
              ) : (
                <div className="divide-y divide-slate-100 dark:divide-slate-800 max-h-48 overflow-y-auto">
                  {progress.savedQueries.map((sq) => (
                    <div
                      key={sq.id}
                      className="px-3.5 py-2 flex items-center justify-between gap-2 hover:bg-slate-50 dark:hover:bg-slate-800/60"
                    >
                      <button
                        type="button"
                        onClick={() => {
                          setPlaygroundSql(sq.sql);
                          handleRunPlayground(sq.sql);
                        }}
                        className="text-xs text-left font-medium text-slate-800 dark:text-slate-200 truncate flex-1 cursor-pointer"
                      >
                        {sq.title}
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteSnippet(sq.id)}
                        className="p-1 text-slate-400 hover:text-rose-600 cursor-pointer"
                        aria-label={`Delete ${sq.title}`}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="lg:col-span-8 space-y-4">
            {showSaveForm && (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!snippetTitle.trim() || !playgroundSql.trim()) return;
                  onSaveSnippet(snippetTitle.trim(), playgroundSql);
                  setSnippetTitle('');
                  setShowSaveForm(false);
                }}
                className="p-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg flex flex-wrap items-center gap-3"
              >
                <input
                  type="text"
                  required
                  value={snippetTitle}
                  onChange={(e) => setSnippetTitle(e.target.value)}
                  placeholder="Snippet title"
                  className="flex-1 min-w-[200px] px-3 py-1.5 text-xs bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-md"
                />
                <button
                  type="submit"
                  className="px-3.5 py-1.5 text-xs font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-md cursor-pointer"
                >
                  Save Query
                </button>
                <button
                  type="button"
                  onClick={() => setShowSaveForm(false)}
                  className="px-3 py-1.5 text-xs text-slate-600 dark:text-slate-300 cursor-pointer"
                >
                  Cancel
                </button>
              </form>
            )}

            <SqlEditorPane
              value={playgroundSql}
              onChange={setPlaygroundSql}
              onRun={handleRunPlayground}
              onReset={() => {
                setPlaygroundSql(presets[0].sql);
                setPlaygroundOutput(null);
              }}
              onSaveSnippet={() => setShowSaveForm(true)}
              executionOutput={playgroundOutput}
              darkMode={darkMode}
              height="300px"
              schemaCompletions={schemaCompletions}
              showKeywordBar={true}
              fontSizePx={fontSizePx}
            />
          </div>
        </div>
      )}

      {/* SEO Guide, Annotated Example & FAQs */}
      <section className="mt-10 pt-8 border-t border-slate-200 dark:border-slate-800 grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-6 space-y-4">
          <h2 className="text-lg font-semibold text-slate-900 dark:text-white">
            About These Interactive SQL Exercises
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
            {PAGE_SEO_MAP.sandbox.intro}
          </p>
          {PAGE_SEO_MAP.sandbox.sqlExampleCode && (
            <div className="space-y-2 pt-2">
              <h3 className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                {PAGE_SEO_MAP.sandbox.sqlExampleTitle}
              </h3>
              <pre className="p-3.5 rounded-md bg-slate-900 text-slate-100 text-xs font-mono overflow-x-auto leading-relaxed">
                {PAGE_SEO_MAP.sandbox.sqlExampleCode}
              </pre>
              {PAGE_SEO_MAP.sandbox.sqlExampleNote && (
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {PAGE_SEO_MAP.sandbox.sqlExampleNote}
                </p>
              )}
            </div>
          )}
          <div className="flex flex-wrap items-center gap-4 pt-2 text-xs">
            {(PAGE_SEO_MAP.sandbox.relatedModules || []).map((modId) => {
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
              href="/learn"
              onClick={(e) => {
                if (!onNavigatePath || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
                e.preventDefault();
                onNavigatePath('/learn');
              }}
              className="font-medium text-blue-600 dark:text-blue-400 hover:underline"
            >
              Read SQL Study Guides
            </a>
          </div>
        </div>

        <div className="lg:col-span-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-6 space-y-4">
          <h2 className="text-lg font-semibold text-slate-900 dark:text-white">
            Practice Arena FAQs
          </h2>
          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {(PAGE_SEO_MAP.sandbox.faqs || []).map((faq) => (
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
