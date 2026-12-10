import React, { useState } from 'react';
import { Database, ChevronDown, ChevronRight, KeyRound, Eye } from 'lucide-react';
import { TableSchemaMeta } from '../db/sqliteEngine';

interface SchemaExplorerProps {
  tables: TableSchemaMeta[];
  onInspectTable: (tableName: string) => void;
  onInsertIdentifier?: (text: string) => void;
  highlightTables?: string[];
}

export const SchemaExplorer: React.FC<SchemaExplorerProps> = ({
  tables,
  onInspectTable,
  onInsertIdentifier,
  highlightTables = [],
}) => {
  const [expanded, setExpanded] = useState<Record<string, boolean>>(() => {
    const initial: Record<string, boolean> = {};
    if (highlightTables.length > 0) {
      highlightTables.forEach((t) => {
        initial[t] = true;
      });
    } else if (tables.length > 0) {
      initial[tables[0].name] = true;
    }
    return initial;
  });

  const toggle = (name: string) => {
    setExpanded((prev) => ({ ...prev, [name]: !prev[name] }));
  };

  return (
    <div className="border border-slate-200 dark:border-slate-800 rounded-lg bg-white dark:bg-slate-900 overflow-hidden">
      <div className="px-3.5 py-2.5 bg-slate-50 dark:bg-slate-900/90 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
        <div className="flex items-center gap-2 text-xs font-semibold text-slate-800 dark:text-slate-100">
          <Database className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
          Database Schema
        </div>
        <span className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
          {tables.length} objects
        </span>
      </div>

      <div className="divide-y divide-slate-100 dark:divide-slate-800/80 max-h-[540px] overflow-y-auto">
        {tables.map((t) => {
          const isOpen = !!expanded[t.name];
          const isHighlighted = highlightTables.includes(t.name);
          return (
            <div key={t.name} className={isHighlighted ? 'bg-blue-50/35 dark:bg-blue-950/20' : ''}>
              <div className="flex items-center justify-between px-3 py-2 hover:bg-slate-50 dark:hover:bg-slate-800/60 transition-colors">
                <button
                  type="button"
                  onClick={() => toggle(t.name)}
                  className="flex items-center gap-1.5 text-left min-w-0 flex-1 cursor-pointer"
                >
                  {isOpen ? (
                    <ChevronDown className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                  ) : (
                    <ChevronRight className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                  )}
                  <span className="font-mono text-xs font-semibold text-slate-800 dark:text-slate-100 truncate">
                    {t.name}
                  </span>
                  <span className="text-[11px] text-slate-500 dark:text-slate-400 tabular-nums shrink-0">
                    ({t.rowCount})
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => onInspectTable(t.name)}
                  title={`Preview ${t.name}`}
                  className="inline-flex items-center gap-1 px-2 py-1 text-[11px] font-medium text-blue-600 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-950/60 rounded cursor-pointer shrink-0"
                >
                  <Eye className="w-3 h-3" />
                  Data
                </button>
              </div>

              {isOpen && (
                <div className="px-3 pb-2.5 pt-0.5 space-y-1">
                  {t.columns.map((col) => (
                    <div
                      key={col.name}
                      className="flex items-center justify-between gap-2 pl-4 pr-1 py-0.5 text-[11px]"
                    >
                      <button
                        type="button"
                        onClick={() => onInsertIdentifier?.(col.name)}
                        className="flex items-center gap-1.5 font-mono text-slate-700 dark:text-slate-300 hover:text-blue-600 dark:hover:text-blue-400 truncate cursor-pointer text-left"
                      >
                        {col.pk && (
                          <KeyRound className="w-3 h-3 text-amber-600 dark:text-amber-400 shrink-0" />
                        )}
                        <span className="truncate">{col.name}</span>
                      </button>
                      <span className="font-mono text-[10px] text-slate-400 dark:text-slate-500 shrink-0">
                        {col.type}
                        {col.notnull ? '' : ' · NULL'}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
