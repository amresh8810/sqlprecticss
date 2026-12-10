import React from 'react';
import { Moon, Sun } from 'lucide-react';
import { LEARN_ARTICLES } from '../data/articles';

interface SiteFooterProps {
  onNavigatePath: (path: string) => void;
  darkMode: boolean;
  onToggleDarkMode: () => void;
}

const FOOTER_MODULES = [
  { label: '01. SQL Basics for Beginners', href: '/curriculum/mod-01-foundations' },
  { label: '02. WHERE & ORDER BY Exercises', href: '/curriculum/mod-02-filtering-sorting' },
  { label: '04. GROUP BY Exercises', href: '/curriculum/mod-04-aggregations' },
  { label: '05. SQL JOIN Practice', href: '/curriculum/mod-05-joins' },
  { label: '07. SQL CTE Practice', href: '/curriculum/mod-07-ctes-views' },
  { label: '08. Window Functions Exercises', href: '/curriculum/mod-08-window-functions' },
];

export const SiteFooter: React.FC<SiteFooterProps> = ({
  onNavigatePath,
  darkMode,
  onToggleDarkMode,
}) => {
  const handleLinkClick = (e: React.MouseEvent<HTMLAnchorElement>, path: string) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    onNavigatePath(path);
  };

  return (
    <footer className="bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800">
      <div className="max-w-7xl mx-auto px-5 sm:px-8 py-12">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-8 lg:gap-10">
          <div className="lg:col-span-4 space-y-4">
            <a
              href="/"
              onClick={(e) => handleLinkClick(e, '/')}
              className="inline-block text-lg font-display font-bold tracking-tight text-slate-900 dark:text-white"
            >
              SQL Revision Lab
            </a>
            <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed max-w-sm">
              Hands-on SQL practice online with a 10-module structured curriculum, real in-browser SQLite execution, and Data Analyst interview preparation.
            </p>
            <button
              type="button"
              onClick={onToggleDarkMode}
              className="inline-flex items-center gap-2 px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-md hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors cursor-pointer"
            >
              {darkMode ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
              {darkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            </button>
          </div>

          <div className="lg:col-span-2 space-y-3">
            <h2 className="text-xs font-semibold text-slate-900 dark:text-white">Platform</h2>
            <ul className="space-y-2 text-sm text-slate-600 dark:text-slate-400">
              <li>
                <a
                  href="/"
                  onClick={(e) => handleLinkClick(e, '/')}
                  className="hover:text-slate-900 dark:hover:text-white transition-colors"
                >
                  Home
                </a>
              </li>
              <li>
                <a
                  href="/curriculum"
                  onClick={(e) => handleLinkClick(e, '/curriculum')}
                  className="hover:text-slate-900 dark:hover:text-white transition-colors"
                >
                  10 SQL Modules
                </a>
              </li>
              <li>
                <a
                  href="/practice-arena"
                  onClick={(e) => handleLinkClick(e, '/practice-arena')}
                  className="hover:text-slate-900 dark:hover:text-white transition-colors"
                >
                  Practice Arena
                </a>
              </li>
              <li>
                <a
                  href="/interview-prep"
                  onClick={(e) => handleLinkClick(e, '/interview-prep')}
                  className="hover:text-slate-900 dark:hover:text-white transition-colors"
                >
                  Interview Prep
                </a>
              </li>
              <li>
                <a
                  href="/learn"
                  onClick={(e) => handleLinkClick(e, '/learn')}
                  className="hover:text-slate-900 dark:hover:text-white transition-colors"
                >
                  Learn SQL Guides
                </a>
              </li>
              <li>
                <a
                  href="/lab-files"
                  onClick={(e) => handleLinkClick(e, '/lab-files')}
                  className="hover:text-slate-900 dark:hover:text-white transition-colors"
                >
                  Lab Files &amp; Schemas
                </a>
              </li>
            </ul>
          </div>

          <div className="lg:col-span-3 space-y-3">
            <h2 className="text-xs font-semibold text-slate-900 dark:text-white">Core Modules</h2>
            <ul className="space-y-2 text-sm text-slate-600 dark:text-slate-400">
              {FOOTER_MODULES.map((mod) => (
                <li key={mod.href}>
                  <a
                    href={mod.href}
                    onClick={(e) => handleLinkClick(e, mod.href)}
                    className="hover:text-slate-900 dark:hover:text-white transition-colors"
                  >
                    {mod.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-3 space-y-3">
            <h2 className="text-xs font-semibold text-slate-900 dark:text-white">Learn SQL Articles</h2>
            <ul className="space-y-2 text-sm text-slate-600 dark:text-slate-400">
              {LEARN_ARTICLES.map((art) => (
                <li key={art.slug}>
                  <a
                    href={`/learn/${art.slug}`}
                    onClick={(e) => handleLinkClick(e, `/learn/${art.slug}`)}
                    className="hover:text-slate-900 dark:hover:text-white transition-colors"
                  >
                    {art.title}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-slate-500 dark:text-slate-400">
          <p>© {new Date().getFullYear()} SQL Revision Lab. Free browser-native SQLite learning studio.</p>
          <p>Runs locally in your browser via WebAssembly SQLite.</p>
        </div>
      </div>
    </footer>
  );
};
