import React, { useState } from 'react';
import {
  ArrowRight,
  ChevronDown,
  Play,
  Database,
  Clock,
  CheckCircle2,
  BookOpen,
} from 'lucide-react';
import { Database as SqlJsDatabase } from 'sql.js';
import { CURRICULUM_MODULES } from '../data/curriculum';
import { HOMEPAGE_FAQS, MODULE_SEO_MAP } from '../data/seoMetadata';
import { LEARN_ARTICLES } from '../data/articles';
import { ExecutionOutput, executeSql } from '../db/sqliteEngine';
import { SiteFooter } from './SiteFooter';

interface HomePageProps {
  db: SqlJsDatabase | null;
  onNavigatePath: (path: string) => void;
  darkMode: boolean;
  onToggleDarkMode: () => void;
}

interface HeroQueryDemo {
  id: string;
  label: string;
  description: string;
  sql: string;
  fallbackColumns: string[];
  fallbackRows: (string | number)[][];
}

const HERO_DEMOS: HeroQueryDemo[] = [
  {
    id: 'joins',
    label: 'JOIN + LTV',
    description: 'Preserve zero-order customers while summing paid completed orders.',
    sql: `SELECT
  c.full_name,
  c.segment,
  COUNT(DISTINCT o.order_id) AS completed_orders,
  ROUND(COALESCE(SUM(p.amount), 0), 2) AS total_paid
FROM customers AS c
LEFT JOIN orders AS o
  ON c.customer_id = o.customer_id AND o.status = 'completed'
LEFT JOIN payments AS p
  ON o.order_id = p.order_id AND p.payment_status = 'paid'
GROUP BY c.customer_id, c.full_name, c.segment
ORDER BY total_paid DESC
LIMIT 5;`,
    fallbackColumns: ['full_name', 'segment', 'completed_orders', 'total_paid'],
    fallbackRows: [
      ['Sophia Chen', 'Enterprise', 3, 2131.65],
      ['Ananya Sharma', 'Enterprise', 3, 2005.12],
      ['Zoya Merchant', 'Enterprise', 2, 1697.80],
      ['Maya Lin', 'SMB', 2, 1524.00],
      ['Riya Chatterjee', 'SMB', 2, 811.75],
    ],
  },
  {
    id: 'groupby',
    label: 'GROUP BY + HAVING',
    description: 'Identify repeat buyers who completed at least 2 orders.',
    sql: `SELECT
  customer_id,
  COUNT(*) AS completed_orders,
  MIN(order_date) AS first_order,
  MAX(order_date) AS latest_order
FROM orders
WHERE status = 'completed'
GROUP BY customer_id
HAVING COUNT(*) >= 2
ORDER BY completed_orders DESC, customer_id ASC;`,
    fallbackColumns: ['customer_id', 'completed_orders', 'first_order', 'latest_order'],
    fallbackRows: [
      [1, 3, '2024-01-15', '2024-08-20'],
      [3, 3, '2024-02-22', '2024-09-18'],
      [2, 2, '2024-02-02', '2024-09-04'],
      [7, 2, '2024-05-12', '2024-11-18'],
      [11, 2, '2024-06-19', '2024-12-01'],
    ],
  },
  {
    id: 'window',
    label: 'Window RANK',
    description: 'Rank top earners inside each department using ROW_NUMBER().',
    sql: `WITH ranked AS (
  SELECT
    dept_id,
    full_name,
    salary,
    ROW_NUMBER() OVER (PARTITION BY dept_id ORDER BY salary DESC) AS dept_rank
  FROM employees
)
SELECT dept_id, full_name, salary, dept_rank
FROM ranked
WHERE dept_rank = 1
ORDER BY salary DESC;`,
    fallbackColumns: ['dept_id', 'full_name', 'salary', 'dept_rank'],
    fallbackRows: [
      [1, 'Aarav Mehta', 240000, 1],
      [2, 'Priya Nair', 165000, 1],
      [3, 'Rohan Kulkarni', 155000, 1],
      [4, 'Nisha Rao', 105000, 1],
      [5, 'Vikram Joshi', 89000, 1],
    ],
  },
];

const ROADMAP_STAGES = [
  {
    step: '01',
    stage: 'Stage 1 · Foundations & Filtering',
    title: 'Write Clean Single-Table Queries',
    summary:
      'Build rock-solid confidence with SELECT projections, logical execution order, WHERE precedence, pattern matching, NULL fallbacks, and CASE expressions.',
    modules: [
      { label: '01. SQL Basics for Beginners', href: '/curriculum/mod-01-foundations' },
      { label: '02. WHERE & ORDER BY Exercises', href: '/curriculum/mod-02-filtering-sorting' },
      { label: '03. NULL & CASE Practice', href: '/curriculum/mod-03-null-case' },
    ],
  },
  {
    step: '02',
    stage: 'Stage 2 · Aggregations & Multi-Table Joins',
    title: 'Summarize Cohorts Across Normalized Tables',
    summary:
      'Master COUNT, SUM, AVG, GROUP BY, and HAVING alongside INNER, LEFT, anti-join, and SELF JOIN patterns without double counting.',
    modules: [
      { label: '04. SQL GROUP BY Exercises', href: '/curriculum/mod-04-aggregations' },
      { label: '05. SQL JOIN Practice', href: '/curriculum/mod-05-joins' },
    ],
  },
  {
    step: '03',
    stage: 'Stage 3 · Subqueries, CTEs & Window Functions',
    title: 'Solve Analytical & Interview-Grade Problems',
    summary:
      'Structure multi-grain pipelines using WITH CTEs, traverse hierarchies recursively, and rank or track running metrics with OVER and PARTITION BY.',
    modules: [
      { label: '06. SQL Subquery Exercises', href: '/curriculum/mod-06-subqueries-sets' },
      { label: '07. SQL CTE Practice', href: '/curriculum/mod-07-ctes-views' },
      { label: '08. Window Functions Exercises', href: '/curriculum/mod-08-window-functions' },
    ],
  },
  {
    step: '04',
    stage: 'Stage 4 · Cleaning, Schemas & Optimization',
    title: 'Clean Messy Data & Speed Up Queries',
    summary:
      'Parse text and dates reliably, deduplicate records, enforce constraints, inspect EXPLAIN QUERY PLAN, and write index-friendly SARGable filters.',
    modules: [
      { label: '09. String & Date Functions', href: '/curriculum/mod-09-strings-dates-cleaning' },
      { label: '10. DDL, DML & Optimization', href: '/curriculum/mod-10-ddl-dml-optimization' },
    ],
  },
];

const WORKFLOW_HOW_IT_WORKS = [
  {
    num: '01',
    title: 'Learn Syntax & Pitfalls',
    body: 'Each module starts with clear business context, annotated line-by-line query examples, and side-by-side wrong vs fixed SQL comparisons.',
  },
  {
    num: '02',
    title: 'Execute & Auto-Validate',
    body: 'Write queries in our browser-native SQLite studio and check your exact result set against the reference solution with progressive hints.',
  },
  {
    num: '03',
    title: 'Revise & Drill Interviews',
    body: 'Log tricky edge cases in your personal Mistakes Log, test conceptual understanding with quizzes, and take timed Data Analyst mock rounds.',
  },
];

export const HomePage: React.FC<HomePageProps> = ({
  db,
  onNavigatePath,
  darkMode,
  onToggleDarkMode,
}) => {
  const [activeDemoId, setActiveDemoId] = useState<string>(HERO_DEMOS[0].id);
  const [demoOutputs, setDemoOutputs] = useState<Record<string, ExecutionOutput | null>>({});
  const [openFaqIdx, setOpenFaqIdx] = useState<number | null>(0);

  const activeDemo = HERO_DEMOS.find((d) => d.id === activeDemoId) || HERO_DEMOS[0];
  const liveOutput = demoOutputs[activeDemo.id] ?? null;

  const handleNav = (e: React.MouseEvent<HTMLAnchorElement>, path: string) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    onNavigatePath(path);
  };

  const handleRunHeroDemo = () => {
    if (!db) return;
    const out = executeSql(db, activeDemo.sql);
    setDemoOutputs((prev) => ({ ...prev, [activeDemo.id]: out }));
  };

  const displayColumns =
    liveOutput?.results[0]?.columns ?? activeDemo.fallbackColumns;
  const displayRows =
    liveOutput?.results[0]?.values ?? activeDemo.fallbackRows;

  return (
    <div className="flex-1 flex flex-col">
      <main className="flex-1">
        {/* HERO SECTION */}
        <section className="bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800">
          <div className="max-w-7xl mx-auto px-5 sm:px-8 py-14 lg:py-20">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
              <div className="lg:col-span-6 flex flex-col justify-center">
                <p className="text-xs font-semibold tracking-wide text-blue-600 dark:text-blue-400 mb-3">
                  Browser-Native SQLite Studio · Zero Setup Required
                </p>
                <h1
                  className="font-display font-bold tracking-tight text-slate-900 dark:text-white text-balance leading-[1.12]"
                  style={{ fontSize: 'clamp(2.25rem, 4vw, 3.5rem)' }}
                >
                  Master SQL Through Hands-on Practice
                </h1>
                <p className="mt-5 text-base sm:text-lg text-slate-600 dark:text-slate-300 leading-relaxed max-w-xl">
                  Learn SQL from fundamentals to advanced queries through interactive exercises, practical examples, and interview preparation.
                </p>

                <div className="mt-8 flex flex-wrap items-center gap-4">
                  <a
                    href="/practice-arena"
                    onClick={(e) => handleNav(e, '/practice-arena')}
                    className="inline-flex items-center justify-center gap-2 px-6 py-3 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-md transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
                  >
                    Start Practicing Free
                    <ArrowRight className="w-4 h-4" />
                  </a>
                  <a
                    href="/curriculum"
                    onClick={(e) => handleNav(e, '/curriculum')}
                    className="inline-flex items-center justify-center gap-2 px-6 py-3 text-sm font-semibold text-slate-800 dark:text-slate-100 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-md transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-500"
                  >
                    Explore Curriculum
                  </a>
                </div>

                <p className="mt-5 text-xs text-slate-500 dark:text-slate-400">
                  Instant SQL practice online · 10 structured modules · 48 auto-checked SQLite challenges
                </p>
              </div>

              {/* Right Column: Live Interactive SQL Preview */}
              <div className="lg:col-span-6 flex flex-col">
                <div className="flex-1 flex flex-col border border-slate-200 dark:border-slate-800 rounded-lg bg-slate-50 dark:bg-slate-950 overflow-hidden">
                  <div className="px-4 py-2.5 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-1 p-0.5 bg-slate-100 dark:bg-slate-800 rounded-md">
                      {HERO_DEMOS.map((demo) => (
                        <button
                          key={demo.id}
                          type="button"
                          onClick={() => setActiveDemoId(demo.id)}
                          className={`px-2.5 py-1 text-xs font-medium rounded transition-colors cursor-pointer whitespace-nowrap ${
                            activeDemoId === demo.id
                              ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-2xs'
                              : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                          }`}
                        >
                          {demo.label}
                        </button>
                      ))}
                    </div>
                    <button
                      type="button"
                      onClick={handleRunHeroDemo}
                      disabled={!db}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 disabled:opacity-60 rounded-md transition-colors cursor-pointer whitespace-nowrap"
                    >
                      <Play className="w-3 h-3" />
                      {db ? 'Run Query' : 'Loading Engine...'}
                    </button>
                  </div>

                  <div className="px-4 py-2 text-xs text-slate-600 dark:text-slate-400 border-b border-slate-200 dark:border-slate-800 bg-white/70 dark:bg-slate-900/50">
                    {activeDemo.description}
                  </div>

                  <pre className="p-4 bg-slate-900 text-slate-100 text-xs font-mono overflow-x-auto leading-relaxed">
                    {activeDemo.sql}
                  </pre>

                  <div className="flex-1 bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800 p-3">
                    <div className="flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400 mb-2">
                      <span className="font-medium">
                        {liveOutput
                          ? `Live SQLite Result · ${displayRows.length} rows (${liveOutput.executionTimeMs} ms)`
                          : 'NovaCommerce Sample Output · Click Run Query to execute live'}
                      </span>
                      <a
                        href="/practice-arena"
                        onClick={(e) => handleNav(e, '/practice-arena')}
                        className="text-blue-600 dark:text-blue-400 hover:underline font-medium"
                      >
                        Open full editor
                      </a>
                    </div>
                    <div className="overflow-x-auto">
                      <table className="w-full text-left border-collapse text-xs font-mono tabular-nums">
                        <thead>
                          <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300">
                            {displayColumns.map((col) => (
                              <th key={col} className="py-1.5 pr-4 font-semibold whitespace-nowrap">
                                {col}
                              </th>
                            ))}
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                          {displayRows.slice(0, 5).map((row, rIdx) => (
                            <tr key={rIdx}>
                              {row.map((cell, cIdx) => (
                                <td
                                  key={cIdx}
                                  className="py-1.5 pr-4 text-slate-800 dark:text-slate-200 whitespace-nowrap"
                                >
                                  {cell === null ? 'NULL' : String(cell)}
                                </td>
                              ))}
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* 4-Column Quantitative Strip */}
            <div className="mt-12 pt-8 border-t border-slate-200 dark:border-slate-800 grid grid-cols-2 lg:grid-cols-4 gap-6">
              <div>
                <div className="text-2xl sm:text-3xl font-display font-bold text-slate-900 dark:text-white tabular-nums">
                  10 Modules
                </div>
                <div className="text-xs text-slate-600 dark:text-slate-400 mt-1">
                  SELECT fundamentals to Window Functions &amp; indexing
                </div>
              </div>
              <div>
                <div className="text-2xl sm:text-3xl font-display font-bold text-slate-900 dark:text-white tabular-nums">
                  48 Exercises
                </div>
                <div className="text-xs text-slate-600 dark:text-slate-400 mt-1">
                  Auto-validated SQL drills across Easy, Medium &amp; Hard
                </div>
              </div>
              <div>
                <div className="text-2xl sm:text-3xl font-display font-bold text-slate-900 dark:text-white tabular-nums">
                  18 Questions
                </div>
                <div className="text-xs text-slate-600 dark:text-slate-400 mt-1">
                  Interview scenarios plus 12m &amp; 20m timed mock rounds
                </div>
              </div>
              <div>
                <div className="text-2xl sm:text-3xl font-display font-bold text-slate-900 dark:text-white tabular-nums">
                  2 Databases
                </div>
                <div className="text-xs text-slate-600 dark:text-slate-400 mt-1">
                  Pre-seeded NovaCommerce &amp; Hospital SQLite schemas
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* SECTION 1: PLATFORM INTRODUCTION */}
        <section className="py-16 lg:py-20 bg-slate-50 dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800">
          <div className="max-w-7xl mx-auto px-5 sm:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
              <div className="lg:col-span-5">
                <p className="text-xs font-semibold text-blue-600 dark:text-blue-400 mb-2">
                  Platform Introduction
                </p>
                <h2 className="text-2xl sm:text-3xl font-display font-bold tracking-tight text-slate-900 dark:text-white text-balance">
                  Built for real SQL practice online—not passive memorization
                </h2>
              </div>
              <div className="lg:col-span-7 space-y-4 text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
                <p>
                  Most SQL tutorials show static snippets without letting you test edge cases like NULL traps, join fan-outs, or window frame boundaries. SQL Revision Lab embeds a real SQLite WebAssembly engine directly in your browser so every concept can be edited, executed, and validated immediately.
                </p>
                <p>
                  Whether you are starting with SQL basics for beginners or preparing for senior Data Analyst technical screens, you practice against realistic multi-table schemas—an e-commerce platform (customers, orders, order items, payments, employees) and a clinical hospital registry (patients, admissions, doctors, provinces).
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* SECTION 2: INTERACTIVE SQL PRACTICE ARENA */}
        <section className="py-16 lg:py-20 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800">
          <div className="max-w-7xl mx-auto px-5 sm:px-8">
            <div className="flex flex-wrap items-end justify-between gap-4 mb-10">
              <div className="max-w-2xl">
                <p className="text-xs font-semibold text-blue-600 dark:text-blue-400 mb-2">
                  Interactive SQL Practice Arena
                </p>
                <h2 className="text-2xl sm:text-3xl font-display font-bold tracking-tight text-slate-900 dark:text-white text-balance">
                  Two live relational databases with instant query validation
                </h2>
              </div>
              <a
                href="/practice-arena"
                onClick={(e) => handleNav(e, '/practice-arena')}
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-blue-600 dark:text-blue-400 hover:underline whitespace-nowrap"
              >
                Open Practice Arena
                <ArrowRight className="w-4 h-4" />
              </a>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <div className="lg:col-span-7 border border-slate-200 dark:border-slate-800 rounded-lg p-6 bg-slate-50 dark:bg-slate-950 flex flex-col justify-between space-y-5">
                <div className="space-y-3">
                  <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                    <Database className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                    <span>Dual-Schema Environment · Auto-Checked Results</span>
                  </div>
                  <h3 className="text-xl font-display font-semibold text-slate-900 dark:text-white">
                    48 Graded SQL Drills + Free SQL Playground
                  </h3>
                  <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                    Filter challenges by Easy, Medium, or Hard difficulty, inspect live table schemas and sample rows with one click, reveal progressive hints only when needed, and switch to the Free Playground to test custom CTEs, views, indexes, and EXPLAIN QUERY PLAN.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                  <div className="p-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-md">
                    <div className="text-xs font-semibold text-slate-900 dark:text-white">
                      Hospital Clinical DB
                    </div>
                    <div className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                      18 drills · patients, admissions, doctors, province_names
                    </div>
                  </div>
                  <div className="p-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-md">
                    <div className="text-xs font-semibold text-slate-900 dark:text-white">
                      NovaCommerce E-Commerce DB
                    </div>
                    <div className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                      30 drills · customers, orders, order_items, payments, employees
                    </div>
                  </div>
                </div>
              </div>

              <div className="lg:col-span-5 border border-slate-200 dark:border-slate-800 rounded-lg p-6 bg-white dark:bg-slate-900 flex flex-col justify-between space-y-5">
                <div className="space-y-3">
                  <h3 className="text-lg font-display font-semibold text-slate-900 dark:text-white">
                    Built-In Developer Ergonomics
                  </h3>
                  <ul className="space-y-2.5 text-sm text-slate-600 dark:text-slate-300">
                    <li className="flex items-start gap-2">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                      <span>SQLite syntax highlighting &amp; schema column autocomplete</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                      <span>Expected output preview showing target columns &amp; sample rows</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                      <span>One-click CSV export, query history &amp; saved snippets</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                      <span>Ctrl/Cmd + Enter shortcut &amp; quick SQL keyword toolbar</span>
                    </li>
                  </ul>
                </div>

                <a
                  href="/practice-arena"
                  onClick={(e) => handleNav(e, '/practice-arena')}
                  className="inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-slate-900 dark:bg-blue-600 hover:bg-slate-800 dark:hover:bg-blue-700 rounded-md transition-colors whitespace-nowrap"
                >
                  Launch Practice Arena
                  <ArrowRight className="w-4 h-4" />
                </a>
              </div>
            </div>
          </div>
        </section>

        {/* SECTION 3: 10 SQL LEARNING MODULES */}
        <section className="py-16 lg:py-20 bg-slate-50 dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800">
          <div className="max-w-7xl mx-auto px-5 sm:px-8">
            <div className="flex flex-wrap items-end justify-between gap-4 mb-10">
              <div className="max-w-2xl">
                <p className="text-xs font-semibold text-blue-600 dark:text-blue-400 mb-2">
                  Complete 10-Module Curriculum
                </p>
                <h2 className="text-2xl sm:text-3xl font-display font-bold tracking-tight text-slate-900 dark:text-white text-balance">
                  Every SQL topic from SELECT basics to query optimization
                </h2>
              </div>
              <a
                href="/curriculum"
                onClick={(e) => handleNav(e, '/curriculum')}
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-blue-600 dark:text-blue-400 hover:underline whitespace-nowrap"
              >
                Explore full curriculum
                <ArrowRight className="w-4 h-4" />
              </a>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {CURRICULUM_MODULES.map((mod) => {
                const seo = MODULE_SEO_MAP[mod.id];
                return (
                  <a
                    key={mod.id}
                    href={`/curriculum/${mod.id}`}
                    onClick={(e) => handleNav(e, `/curriculum/${mod.id}`)}
                    className="group bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-blue-500 dark:hover:border-blue-500 rounded-lg p-5 transition-colors flex flex-col justify-between gap-3"
                  >
                    <div>
                      <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                        <span className="font-mono font-semibold text-blue-600 dark:text-blue-400">
                          Module {String(mod.number).padStart(2, '0')}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>{mod.track}</span>
                        <span aria-hidden="true">·</span>
                        <span>{mod.estimatedMinutes} min</span>
                      </div>
                      <h3 className="text-base font-display font-semibold text-slate-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors mt-1.5">
                        {mod.title}
                      </h3>
                      <p className="text-xs text-slate-600 dark:text-slate-300 mt-1.5 leading-relaxed">
                        {seo ? `${seo.primaryKeyword}: ${mod.subtitle}` : mod.subtitle}
                      </p>
                    </div>
                    <div className="text-xs text-slate-500 dark:text-slate-400 flex items-center justify-between pt-2 border-t border-slate-100 dark:border-slate-800">
                      <span className="tabular-nums">
                        {mod.examples.length} walkthroughs · {mod.exercises.length} exercises · {mod.quiz.length} quiz checks
                      </span>
                      <ArrowRight className="w-3.5 h-3.5 text-slate-400 group-hover:text-blue-600 dark:group-hover:text-blue-400 shrink-0" />
                    </div>
                  </a>
                );
              })}
            </div>
          </div>
        </section>

        {/* SECTION 4: SQL INTERVIEW PREPARATION */}
        <section className="py-16 lg:py-20 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800">
          <div className="max-w-7xl mx-auto px-5 sm:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
              <div className="lg:col-span-6 space-y-4">
                <p className="text-xs font-semibold text-blue-600 dark:text-blue-400">
                  SQL Interview Preparation
                </p>
                <h2 className="text-2xl sm:text-3xl font-display font-bold tracking-tight text-slate-900 dark:text-white text-balance">
                  Practice real Data Analyst interview screens under a countdown timer
                </h2>
                <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
                  Technical SQL rounds test far more than basic SELECT syntax. Drill conceptual pitfalls, debug broken LEFT JOIN filters, predict output on NULL-heavy data, and write multi-CTE window solutions under timed conditions.
                </p>
                <div className="pt-2 flex flex-wrap gap-3">
                  <a
                    href="/interview-prep"
                    onClick={(e) => handleNav(e, '/interview-prep')}
                    className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-md transition-colors whitespace-nowrap"
                  >
                    Start Interview Prep
                    <ArrowRight className="w-4 h-4" />
                  </a>
                  <a
                    href="/learn/sql-interview-questions-for-freshers"
                    onClick={(e) => handleNav(e, '/learn/sql-interview-questions-for-freshers')}
                    className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-md transition-colors whitespace-nowrap"
                  >
                    Read Fresher Interview Guide
                  </a>
                </div>
              </div>

              <div className="lg:col-span-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="p-5 border border-slate-200 dark:border-slate-800 rounded-lg bg-slate-50 dark:bg-slate-950 space-y-2">
                  <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
                    Question Bank · 13 Categories
                  </div>
                  <h3 className="text-base font-display font-semibold text-slate-900 dark:text-white">
                    18 Curated Interview Challenges
                  </h3>
                  <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                    Filter by Conceptual, Query-Writing, Output-Prediction, Debugging, or Business Analysis scenarios with interviewer follow-up tips.
                  </p>
                </div>

                <div className="p-5 border border-slate-200 dark:border-slate-800 rounded-lg bg-slate-50 dark:bg-slate-950 space-y-2">
                  <div className="flex items-center gap-1.5 text-xs font-medium text-slate-500 dark:text-slate-400">
                    <Clock className="w-3.5 h-3.5" />
                    Timed Mock Lab
                  </div>
                  <h3 className="text-base font-display font-semibold text-slate-900 dark:text-white">
                    12-Min &amp; 20-Min Assessments
                  </h3>
                  <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                    Simulate Quick Screen (8 questions) or Full Technical Rounds (12 questions) with automated live-SQL grading and topic-wise score reports.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* SECTION 5: LEARNING ROADMAP */}
        <section className="py-16 lg:py-20 bg-slate-50 dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800">
          <div className="max-w-7xl mx-auto px-5 sm:px-8">
            <div className="max-w-2xl mb-10">
              <p className="text-xs font-semibold text-blue-600 dark:text-blue-400 mb-2">
                Structured Learning Roadmap
              </p>
              <h2 className="text-2xl sm:text-3xl font-display font-bold tracking-tight text-slate-900 dark:text-white text-balance">
                A clear 4-stage path from beginner queries to senior analytics
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {ROADMAP_STAGES.map((stage) => (
                <div
                  key={stage.step}
                  className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-6 space-y-4"
                >
                  <div>
                    <div className="text-xs font-mono font-semibold text-blue-600 dark:text-blue-400">
                      {stage.stage}
                    </div>
                    <h3 className="text-lg font-display font-semibold text-slate-900 dark:text-white mt-1">
                      {stage.title}
                    </h3>
                    <p className="text-sm text-slate-600 dark:text-slate-300 mt-2 leading-relaxed">
                      {stage.summary}
                    </p>
                  </div>
                  <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex flex-col gap-1.5">
                    {stage.modules.map((m) => (
                      <a
                        key={m.href}
                        href={m.href}
                        onClick={(e) => handleNav(e, m.href)}
                        className="inline-flex items-center justify-between text-xs font-medium text-slate-700 dark:text-slate-200 hover:text-blue-600 dark:hover:text-blue-400 py-1"
                      >
                        <span>{m.label}</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </a>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* SECTION 6: HOW THE PLATFORM WORKS */}
        <section className="py-16 lg:py-20 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800">
          <div className="max-w-7xl mx-auto px-5 sm:px-8">
            <div className="max-w-2xl mb-10">
              <p className="text-xs font-semibold text-blue-600 dark:text-blue-400 mb-2">
                How the Platform Works
              </p>
              <h2 className="text-2xl sm:text-3xl font-display font-bold tracking-tight text-slate-900 dark:text-white text-balance">
                Three deliberate steps to turn SQL syntax into fluent recall
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {WORKFLOW_HOW_IT_WORKS.map((item) => (
                <div
                  key={item.num}
                  className="border border-slate-200 dark:border-slate-800 rounded-lg p-6 bg-slate-50 dark:bg-slate-950 space-y-2.5"
                >
                  <div className="text-xs font-mono font-semibold text-blue-600 dark:text-blue-400 tabular-nums">
                    {item.num}
                  </div>
                  <h3 className="text-base font-display font-semibold text-slate-900 dark:text-white">
                    {item.title}
                  </h3>
                  <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                    {item.body}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* LEARN SQL CONTENT HUB PREVIEW + SECTION 7: FREQUENTLY ASKED QUESTIONS */}
        <section className="py-16 lg:py-20 bg-slate-50 dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800">
          <div className="max-w-7xl mx-auto px-5 sm:px-8 space-y-16">
            {/* Popular Learn SQL Guides */}
            <div>
              <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
                <div>
                  <p className="text-xs font-semibold text-blue-600 dark:text-blue-400 mb-1.5">
                    Learn SQL Guides &amp; Exercise Sets
                  </p>
                  <h2 className="text-2xl font-display font-bold tracking-tight text-slate-900 dark:text-white">
                    Deep-dive SQL practice articles
                  </h2>
                </div>
                <a
                  href="/learn"
                  onClick={(e) => handleNav(e, '/learn')}
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-blue-600 dark:text-blue-400 hover:underline whitespace-nowrap"
                >
                  <BookOpen className="w-4 h-4" />
                  View all SQL articles
                </a>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {LEARN_ARTICLES.map((article) => (
                  <a
                    key={article.slug}
                    href={`/learn/${article.slug}`}
                    onClick={(e) => handleNav(e, `/learn/${article.slug}`)}
                    className="group bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-blue-500 rounded-lg p-5 transition-colors flex flex-col justify-between gap-3"
                  >
                    <div>
                      <div className="text-xs text-slate-500 dark:text-slate-400">
                        {article.category} · {article.readTime}
                      </div>
                      <h3 className="text-base font-display font-semibold text-slate-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 mt-1.5">
                        {article.title}
                      </h3>
                      <p className="text-xs text-slate-600 dark:text-slate-300 mt-1.5 leading-relaxed">
                        {article.excerpt}
                      </p>
                    </div>
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 dark:text-blue-400 pt-1">
                      Read guide <ArrowRight className="w-3.5 h-3.5" />
                    </span>
                  </a>
                ))}
              </div>
            </div>

            {/* Section 7: Frequently Asked Questions */}
            <div className="max-w-3xl">
              <p className="text-xs font-semibold text-blue-600 dark:text-blue-400 mb-2">
                Frequently Asked Questions
              </p>
              <h2 className="text-2xl sm:text-3xl font-display font-bold tracking-tight text-slate-900 dark:text-white mb-6">
                Common questions about practicing SQL here
              </h2>

              <div className="divide-y divide-slate-200 dark:divide-slate-800 border border-slate-200 dark:border-slate-800 rounded-lg bg-white dark:bg-slate-900 overflow-hidden">
                {HOMEPAGE_FAQS.map((faq, idx) => {
                  const isOpen = openFaqIdx === idx;
                  return (
                    <div key={faq.question}>
                      <button
                        type="button"
                        aria-expanded={isOpen}
                        onClick={() => setOpenFaqIdx(isOpen ? null : idx)}
                        className="w-full px-5 py-4 text-left flex items-center justify-between gap-4 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors cursor-pointer"
                      >
                        <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                          {faq.question}
                        </h3>
                        <ChevronDown
                          className={`w-4 h-4 text-slate-400 shrink-0 transition-transform ${
                            isOpen ? 'rotate-180' : ''
                          }`}
                        />
                      </button>
                      {isOpen && (
                        <div className="px-5 pb-4 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                          {faq.answer}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </section>

        {/* SECTION 8: FINAL CTA */}
        <section className="py-16 lg:py-20 bg-slate-900 dark:bg-slate-950 text-white">
          <div className="max-w-4xl mx-auto px-5 sm:px-8 text-center space-y-5">
            <h2 className="text-2xl sm:text-4xl font-display font-bold tracking-tight text-balance">
              Ready to write cleaner, faster SQL queries?
            </h2>
            <p className="text-sm sm:text-base text-slate-300 max-w-2xl mx-auto leading-relaxed">
              Jump directly into the browser-based SQLite Practice Arena or start Module 01 to build structured fluency from fundamentals to interview mastery.
            </p>
            <div className="pt-2 flex flex-wrap items-center justify-center gap-4">
              <a
                href="/practice-arena"
                onClick={(e) => handleNav(e, '/practice-arena')}
                className="inline-flex items-center justify-center gap-2 px-6 py-3 text-sm font-semibold text-slate-900 bg-white hover:bg-slate-100 rounded-md transition-colors whitespace-nowrap"
              >
                Start Practicing Free
                <ArrowRight className="w-4 h-4" />
              </a>
              <a
                href="/curriculum"
                onClick={(e) => handleNav(e, '/curriculum')}
                className="inline-flex items-center justify-center gap-2 px-6 py-3 text-sm font-semibold text-white border border-slate-700 hover:bg-slate-800 rounded-md transition-colors whitespace-nowrap"
              >
                Explore Curriculum
              </a>
            </div>
          </div>
        </section>
      </main>

      {/* SECTION 9: PROFESSIONAL FOOTER */}
      <SiteFooter
        onNavigatePath={onNavigatePath}
        darkMode={darkMode}
        onToggleDarkMode={onToggleDarkMode}
      />
    </div>
  );
};
