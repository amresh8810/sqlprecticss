import React, { useMemo, useState } from 'react';
import CodeMirror from '@uiw/react-codemirror';
import { sql as sqlLang, SQLite } from '@codemirror/lang-sql';
import { keymap } from '@codemirror/view';
import { Play, RotateCcw, CheckCircle2, AlertCircle, BookmarkPlus, Download } from 'lucide-react';
import { ExecutionOutput, QueryResultTable, ValidationResult } from '../db/sqliteEngine';

interface SqlEditorPaneProps {
  value: string;
  onChange: (val: string) => void;
  onRun: (sqlText: string) => void;
  onReset?: () => void;
  onValidate?: (sqlText: string) => void;
  onSaveSnippet?: (sqlText: string) => void;
  executionOutput: ExecutionOutput | null;
  validationResult?: ValidationResult | null;
  validating?: boolean;
  darkMode: boolean;
  height?: string;
  schemaCompletions?: Record<string, string[]>;
  showKeywordBar?: boolean;
  fontSizePx?: number;
  runLabel?: string;
}

const SQL_KEYWORDS = [
  'SELECT',
  'DISTINCT',
  'FROM',
  'WHERE',
  'AND',
  'OR',
  'IN',
  'LIKE',
  'BETWEEN',
  'INNER JOIN',
  'LEFT JOIN',
  'GROUP BY',
  'HAVING',
  'ORDER BY',
  'LIMIT',
  'CASE WHEN',
  'COALESCE',
  'WITH',
  'OVER ()',
];

function downloadCsv(table: QueryResultTable) {
  const escapeCell = (val: unknown) => {
    if (val === null || val === undefined) return '';
    const s = String(val);
    if (s.includes(',') || s.includes('"') || s.includes('\n')) {
      return `"${s.replace(/"/g, '""')}"`;
    }
    return s;
  };
  const header = table.columns.map(escapeCell).join(',');
  const rows = table.values.map((r) => r.map(escapeCell).join(','));
  const csv = [header, ...rows].join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'query_result.csv';
  a.click();
  URL.revokeObjectURL(url);
}

export const SqlEditorPane: React.FC<SqlEditorPaneProps> = ({
  value,
  onChange,
  onRun,
  onReset,
  onValidate,
  onSaveSnippet,
  executionOutput,
  validationResult,
  validating = false,
  darkMode,
  height = '220px',
  schemaCompletions,
  showKeywordBar = false,
  fontSizePx = 13,
  runLabel = 'Run Query',
}) => {
  const [activeResultIdx, setActiveResultIdx] = useState(0);

  const insertKeyword = (kw: string) => {
    const separator = value.length === 0 || value.endsWith(' ') || value.endsWith('\n') ? '' : ' ';
    onChange(`${value}${separator}${kw} `);
  };

  const extensions = useMemo(() => {
    const runShortcut = keymap.of([
      {
        key: 'Mod-Enter',
        run: (view) => {
          onRun(view.state.doc.toString());
          return true;
        },
      },
    ]);
    return [
      sqlLang({
        dialect: SQLite,
        schema: schemaCompletions,
      }),
      runShortcut,
    ];
  }, [onRun, schemaCompletions]);

  const results = executionOutput?.results ?? [];
  const safeIdx = activeResultIdx < results.length ? activeResultIdx : 0;
  const activeTable = results[safeIdx];

  return (
    <div className="border border-slate-200 dark:border-slate-800 rounded-lg overflow-hidden bg-white dark:bg-slate-900">
      {/* Editor Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-2.5 bg-slate-50 dark:bg-slate-900/90 border-b border-slate-200 dark:border-slate-800">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => onRun(value)}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Play className="w-3.5 h-3.5" />
            {runLabel}
          </button>
          {onValidate && (
            <button
              type="button"
              onClick={() => onValidate(value)}
              disabled={validating}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-medium text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 hover:bg-emerald-100 dark:hover:bg-emerald-900/60 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-60"
            >
              <CheckCircle2 className="w-3.5 h-3.5" />
              {validating ? 'Checking...' : 'Validate Answer'}
            </button>
          )}
          {onReset && (
            <button
              type="button"
              onClick={onReset}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-200/70 dark:hover:bg-slate-800 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset
            </button>
          )}
          {onSaveSnippet && (
            <button
              type="button"
              onClick={() => onSaveSnippet(value)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-200/70 dark:hover:bg-slate-800 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <BookmarkPlus className="w-3.5 h-3.5" />
              Save
            </button>
          )}
        </div>
        <span className="text-xs text-slate-500 dark:text-slate-400 font-mono tabular-nums">
          Ctrl/Cmd + Enter to run
        </span>
      </div>

      {showKeywordBar && (
        <div className="flex items-center gap-1 px-3 py-1.5 bg-slate-50/70 dark:bg-slate-950/60 border-b border-slate-200 dark:border-slate-800 overflow-x-auto">
          {SQL_KEYWORDS.map((kw) => (
            <button
              key={kw}
              type="button"
              onClick={() => insertKeyword(kw)}
              className="px-2 py-0.5 text-[11px] font-mono font-medium text-slate-700 dark:text-slate-300 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-blue-500 hover:text-blue-600 dark:hover:text-blue-400 rounded transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              {kw}
            </button>
          ))}
        </div>
      )}

      {/* CodeMirror SQL Editor */}
      <div
        className="font-mono border-b border-slate-200 dark:border-slate-800"
        style={{ fontSize: `${fontSizePx}px` }}
      >
        <CodeMirror
          value={value}
          height={height}
          theme={darkMode ? 'dark' : 'light'}
          extensions={extensions}
          onChange={(val) => onChange(val)}
          basicSetup={{
            lineNumbers: true,
            highlightActiveLineGutter: true,
            foldGutter: false,
            autocompletion: true,
            bracketMatching: true,
          }}
        />
      </div>

      {/* Validation Banner */}
      {validationResult && (
        <div
          className={`px-4 py-3 border-b text-sm flex items-start gap-2.5 ${
            validationResult.passed
              ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-900 text-emerald-900 dark:text-emerald-200'
              : 'bg-rose-50 dark:bg-rose-950/40 border-rose-200 dark:border-rose-900 text-rose-900 dark:text-rose-200'
          }`}
        >
          {validationResult.passed ? (
            <CheckCircle2 className="w-4 h-4 mt-0.5 shrink-0 text-emerald-600 dark:text-emerald-400" />
          ) : (
            <AlertCircle className="w-4 h-4 mt-0.5 shrink-0 text-rose-600 dark:text-rose-400" />
          )}
          <div>
            <div className="font-semibold">
              {validationResult.passed ? 'Validation Passed' : 'Not Quite Right Yet'}
            </div>
            <p className="text-xs mt-0.5 leading-relaxed">{validationResult.feedback}</p>
          </div>
        </div>
      )}

      {/* Execution Feedback / Results Table */}
      <div className="bg-white dark:bg-slate-900">
        {executionOutput === null ? (
          <div className="px-4 py-6 text-xs text-slate-500 dark:text-slate-400 text-center">
            Run a SQL query against the live SQLite database to inspect output rows.
          </div>
        ) : executionOutput.error ? (
          <div className="px-4 py-4 bg-rose-50/70 dark:bg-rose-950/30 text-rose-800 dark:text-rose-200 flex items-start gap-2.5">
            <AlertCircle className="w-4 h-4 mt-0.5 shrink-0 text-rose-600 dark:text-rose-400" />
            <div className="min-w-0">
              <div className="text-xs font-semibold">SQL Execution Error</div>
              <pre className="text-xs font-mono mt-1 whitespace-pre-wrap break-words">
                {executionOutput.error}
              </pre>
            </div>
          </div>
        ) : (
          <div>
            <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-2 bg-slate-50/80 dark:bg-slate-900/60 border-b border-slate-200 dark:border-slate-800 text-xs text-slate-600 dark:text-slate-400">
              <div className="flex items-center gap-3 tabular-nums">
                <span>
                  {activeTable
                    ? `${activeTable.values.length} row${activeTable.values.length === 1 ? '' : 's'} returned`
                    : `Statement executed (${executionOutput.rowsModified} row(s) modified)`}
                </span>
                <span aria-hidden="true">·</span>
                <span className="font-mono">{executionOutput.executionTimeMs} ms</span>
                {results.length > 1 && (
                  <>
                    <span aria-hidden="true">·</span>
                    <div className="flex items-center gap-1">
                      {results.map((_, idx) => (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => setActiveResultIdx(idx)}
                          className={`px-2 py-0.5 rounded text-xs cursor-pointer ${
                            safeIdx === idx
                              ? 'bg-blue-600 text-white'
                              : 'bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                          }`}
                        >
                          Result {idx + 1}
                        </button>
                      ))}
                    </div>
                  </>
                )}
              </div>
              {activeTable && activeTable.values.length > 0 && (
                <button
                  type="button"
                  onClick={() => downloadCsv(activeTable)}
                  className="inline-flex items-center gap-1 text-xs font-medium text-slate-600 dark:text-slate-300 hover:text-blue-600 dark:hover:text-blue-400 cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  Export CSV
                </button>
              )}
            </div>

            {activeTable ? (
              activeTable.values.length === 0 ? (
                <div className="px-4 py-5 text-xs text-slate-500 dark:text-slate-400">
                  Query executed cleanly and returned 0 rows. Columns:{' '}
                  <span className="font-mono">{activeTable.columns.join(', ')}</span>
                </div>
              ) : (
                <div className="overflow-x-auto max-h-72 overflow-y-auto">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead className="sticky top-0 bg-slate-100 dark:bg-slate-800 border-b border-slate-200 dark:border-slate-700">
                      <tr>
                        {activeTable.columns.map((col, idx) => (
                          <th
                            key={idx}
                            className="px-3 py-2 font-mono font-semibold text-slate-700 dark:text-slate-200 whitespace-nowrap"
                          >
                            {col}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
                      {activeTable.values.map((row, rIdx) => (
                        <tr
                          key={rIdx}
                          className="hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors"
                        >
                          {row.map((cell, cIdx) => {
                            const isNull = cell === null || cell === undefined;
                            const isNum = typeof cell === 'number';
                            return (
                              <td
                                key={cIdx}
                                className={`px-3 py-2 whitespace-nowrap font-mono tabular-nums ${
                                  isNull
                                    ? 'text-slate-400 dark:text-slate-500 italic'
                                    : isNum
                                      ? 'text-blue-700 dark:text-blue-300'
                                      : 'text-slate-800 dark:text-slate-200'
                                }`}
                              >
                                {isNull ? 'NULL' : String(cell)}
                              </td>
                            );
                          })}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )
            ) : (
              <div className="px-4 py-4 text-xs text-emerald-700 dark:text-emerald-300">
                Statement completed successfully ({executionOutput.rowsModified} row(s) affected).
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
