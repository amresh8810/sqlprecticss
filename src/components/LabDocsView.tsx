import React, { useMemo, useState } from 'react';
import { FileText, Download, Search, CheckCircle2, ArrowRight } from 'lucide-react';
import { UserProgressState } from '../data/types';
import { CURRICULUM_MODULES } from '../data/curriculum';
import { buildLabDocumentationFiles } from '../utils/generateLabDocs';

interface LabDocsViewProps {
  progress: UserProgressState;
  onJumpToModule: (moduleId: string) => void;
}

const KEYWORD_MODULE_MAP: { keywords: string[]; moduleId: string; label: string }[] = [
  { keywords: ['select', 'distinct', 'limit', 'offset', 'alias'], moduleId: 'mod-01-foundations', label: 'SQL Foundations' },
  { keywords: ['where', 'between', 'like', 'in', 'order by', 'nulls'], moduleId: 'mod-02-filtering-sorting', label: 'Filtering & Sorting' },
  { keywords: ['null', 'coalesce', 'nullif', 'case', 'when', 'ifnull'], moduleId: 'mod-03-null-case', label: 'NULL & CASE Logic' },
  { keywords: ['count', 'sum', 'avg', 'min', 'max', 'group by', 'having'], moduleId: 'mod-04-aggregations', label: 'Aggregations & Grouping' },
  { keywords: ['join', 'inner join', 'left join', 'self join', 'cross join', 'outer join'], moduleId: 'mod-05-joins', label: 'Relational Joins' },
  { keywords: ['subquery', 'exists', 'union', 'intersect', 'except', 'correlated'], moduleId: 'mod-06-subqueries-sets', label: 'Subqueries & Sets' },
  { keywords: ['cte', 'with', 'recursive', 'view'], moduleId: 'mod-07-ctes-views', label: 'CTEs & Views' },
  { keywords: ['over', 'partition by', 'row_number', 'rank', 'dense_rank', 'lag', 'lead', 'window'], moduleId: 'mod-08-window-functions', label: 'Window Functions' },
  { keywords: ['substr', 'instr', 'trim', 'strftime', 'julianday', 'date', 'cast', 'replace'], moduleId: 'mod-09-strings-dates-cleaning', label: 'Strings, Dates & Cleaning' },
  { keywords: ['create table', 'index', 'explain', 'constraint', 'primary key', 'foreign key', 'update', 'delete', 'sargable'], moduleId: 'mod-10-ddl-dml-optimization', label: 'DDL, DML & Optimization' },
];

export const LabDocsView: React.FC<LabDocsViewProps> = ({ progress, onJumpToModule }) => {
  const [tab, setTab] = useState<'docs' | 'cheatsheet'>('docs');
  const [search, setSearch] = useState('');
  const [cheatsheetText, setCheatsheetText] = useState('');

  const filesMap = useMemo(() => buildLabDocumentationFiles(progress), [progress]);
  const fileEntries = useMemo(() => {
    const q = search.trim().toLowerCase();
    return Object.entries(filesMap).filter(([path, content]) => {
      if (!q) return true;
      return path.toLowerCase().includes(q) || content.toLowerCase().includes(q);
    });
  }, [filesMap, search]);

  const [selectedPath, setSelectedPath] = useState<string>('SQL-REVISION-LAB/README.md');
  const currentContent = filesMap[selectedPath] ?? fileEntries[0]?.[1] ?? '';
  const currentPath = filesMap[selectedPath] ? selectedPath : fileEntries[0]?.[0] ?? '';

  const handleDownloadFile = (filePath: string, content: string) => {
    const fileName = filePath.split('/').pop() || 'document.md';
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = fileName;
    a.click();
    URL.revokeObjectURL(url);
  };

  const analyzedMapping = useMemo(() => {
    const lower = cheatsheetText.toLowerCase();
    return KEYWORD_MODULE_MAP.map((item) => {
      const matched = item.keywords.filter((kw) => lower.includes(kw));
      const mod = CURRICULUM_MODULES.find((m) => m.id === item.moduleId)!;
      return {
        module: mod,
        matchedKeywords: matched,
        coveredInCheatsheet: matched.length > 0,
      };
    });
  }, [cheatsheetText]);

  return (
    <main className="max-w-[1400px] mx-auto w-full px-5 sm:px-8 py-6 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            SQL Lab Files &amp; Cheatsheet Coverage Mapper
          </h1>
          <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
            Browse and export all 37 structured Markdown notes, SQL practice scripts, dataset files, and live progress snapshots.
          </p>
        </div>

        <div className="flex items-center gap-1 p-1 bg-slate-200/70 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg">
          <button
            type="button"
            onClick={() => setTab('docs')}
            className={`px-3.5 py-1.5 text-xs font-medium rounded-md cursor-pointer ${
              tab === 'docs'
                ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-xs'
                : 'text-slate-600 dark:text-slate-400'
            }`}
          >
            Lab Files ({Object.keys(filesMap).length})
          </button>
          <button
            type="button"
            onClick={() => setTab('cheatsheet')}
            className={`px-3.5 py-1.5 text-xs font-medium rounded-md cursor-pointer ${
              tab === 'cheatsheet'
                ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-xs'
                : 'text-slate-600 dark:text-slate-400'
            }`}
          >
            Cheatsheet Coverage Analyzer
          </button>
        </div>
      </div>

      {tab === 'docs' ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg overflow-hidden">
            <div className="p-3 border-b border-slate-200 dark:border-slate-800">
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search inside documentation..."
                  className="w-full pl-8 pr-3 py-1.5 text-xs bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-md"
                />
              </div>
            </div>
            <div className="divide-y divide-slate-100 dark:divide-slate-800 max-h-[600px] overflow-y-auto">
              {fileEntries.map(([path]) => (
                <button
                  key={path}
                  type="button"
                  onClick={() => setSelectedPath(path)}
                  className={`w-full text-left px-3.5 py-2.5 text-xs font-mono flex items-center gap-2 cursor-pointer ${
                    path === currentPath
                      ? 'bg-blue-50/70 dark:bg-blue-950/30 text-blue-700 dark:text-blue-300 font-semibold'
                      : 'text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800/50'
                  }`}
                >
                  <FileText className="w-3.5 h-3.5 shrink-0 text-slate-400" />
                  <span className="truncate">{path.replace('SQL-REVISION-LAB/', '')}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="lg:col-span-8 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg overflow-hidden">
            <div className="px-4 py-3 bg-slate-50 dark:bg-slate-900/90 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-3">
              <span className="font-mono text-xs font-semibold text-slate-800 dark:text-slate-100 truncate">
                {currentPath}
              </span>
              <button
                type="button"
                onClick={() => handleDownloadFile(currentPath, currentContent)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-md cursor-pointer shrink-0"
              >
                <Download className="w-3.5 h-3.5" />
                Download File
              </button>
            </div>
            <pre className="p-5 text-xs font-mono text-slate-800 dark:text-slate-200 whitespace-pre-wrap leading-relaxed max-h-[600px] overflow-y-auto">
              {currentContent}
            </pre>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-5 space-y-3">
            <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
              Paste Your Personal SQL Cheatsheet
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
              Paste keywords, notes, or text from your own SQL cheatsheet to cross-reference covered topics against the 10-module curriculum and spot recommended additions.
            </p>
            <textarea
              rows={12}
              value={cheatsheetText}
              onChange={(e) => setCheatsheetText(e.target.value)}
              placeholder="Paste SQL cheatsheet text (e.g., SELECT DISTINCT, WHERE LIKE BETWEEN, GROUP BY HAVING, LEFT JOIN, CTE WITH, ROW_NUMBER, LAG, COALESCE)..."
              className="w-full p-3 text-xs font-mono bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-md"
            />
            <button
              type="button"
              onClick={() =>
                setCheatsheetText(
                  'SELECT DISTINCT LIMIT WHERE BETWEEN LIKE ORDER BY GROUP BY HAVING COUNT SUM AVG INNER JOIN LEFT JOIN SELF JOIN UNION SUBQUERY EXISTS WITH CTE ROW_NUMBER RANK DENSE_RANK LAG LEAD CASE COALESCE'
                )
              }
              className="text-xs text-blue-600 dark:text-blue-400 hover:underline cursor-pointer"
            >
              Load sample Data Analyst cheatsheet text
            </button>
          </div>

          <div className="lg:col-span-7 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg divide-y divide-slate-100 dark:divide-slate-800">
            {analyzedMapping.map(({ module, matchedKeywords, coveredInCheatsheet }) => (
              <div key={module.id} className="p-4 flex items-center justify-between gap-4">
                <div className="min-w-0">
                  <div className="flex items-center gap-2 text-xs font-semibold text-slate-900 dark:text-white">
                    {coveredInCheatsheet && (
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                    )}
                    <span>
                      Module {String(module.number).padStart(2, '0')}: {module.title}
                    </span>
                  </div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                    {cheatsheetText.trim()
                      ? coveredInCheatsheet
                        ? `Matched in cheatsheet: ${matchedKeywords.join(', ')}`
                        : `Not detected in pasted text — ${module.track}`
                      : `${module.track} · ${module.subtopics.slice(0, 3).join(', ')}`}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => onJumpToModule(module.id)}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-blue-700 dark:text-blue-300 bg-blue-50 dark:bg-blue-950/40 rounded-md shrink-0 cursor-pointer"
                >
                  Open <ArrowRight className="w-3 h-3" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </main>
  );
};
