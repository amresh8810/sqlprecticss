import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Check,
  CheckCircle2,
  ChevronRight,
  Copy,
  Eye,
  EyeOff,
  Lightbulb,
} from 'lucide-react';
import { CURRICULUM_MODULES } from '../data/curriculum';
import { LEARN_ARTICLES, LearnArticle, getArticleBySlug } from '../data/articles';
import { MODULE_SEO_MAP, PAGE_SEO_MAP } from '../data/seoMetadata';
import { SiteFooter } from './SiteFooter';

interface LearnSqlViewProps {
  activeSlug: string | null;
  onNavigatePath: (path: string) => void;
  darkMode: boolean;
  onToggleDarkMode: () => void;
}

const ARTICLE_CATEGORIES: ('All' | LearnArticle['category'])[] = [
  'All',
  'Beginners',
  'Joins & Grouping',
  'Window Functions',
  'Interview Prep',
];

export const LearnSqlView: React.FC<LearnSqlViewProps> = ({
  activeSlug,
  onNavigatePath,
  darkMode,
  onToggleDarkMode,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<'All' | LearnArticle['category']>('All');
  const [levelFilter, setLevelFilter] = useState<'All' | 'Beginner' | 'Intermediate' | 'Advanced'>('All');
  const [topicFilter, setTopicFilter] = useState<string>('All');
  const [hintsShown, setHintsShown] = useState<Record<string, boolean>>({});
  const [solutionsShown, setSolutionsShown] = useState<Record<string, boolean>>({});
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const handleNav = (e: React.MouseEvent<HTMLAnchorElement>, path: string) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    onNavigatePath(path);
  };

  const handleCopySql = async (id: string, sqlText: string) => {
    try {
      await navigator.clipboard.writeText(sqlText);
      setCopiedId(id);
      window.setTimeout(() => {
        setCopiedId((cur) => (cur === id ? null : cur));
      }, 1500);
    } catch {
      // Ignore clipboard failures in restricted frames
    }
  };

  const article = activeSlug ? getArticleBySlug(activeSlug) : undefined;

  const filteredHubArticles = useMemo(() => {
    if (selectedCategory === 'All') return LEARN_ARTICLES;
    return LEARN_ARTICLES.filter((a) => a.category === selectedCategory);
  }, [selectedCategory]);

  const questionTopics = useMemo(() => {
    if (!article) return ['All'];
    return ['All', ...Array.from(new Set(article.practiceQuestions.map((q) => q.topic)))];
  }, [article]);

  const filteredQuestions = useMemo(() => {
    if (!article) return [];
    return article.practiceQuestions.filter((q) => {
      if (levelFilter !== 'All' && q.level !== levelFilter) return false;
      if (topicFilter !== 'All' && q.topic !== topicFilter) return false;
      return true;
    });
  }, [article, levelFilter, topicFilter]);

  if (!article) {
    return (
      <div className="flex-1 flex flex-col">
        <main className="flex-1">
          <section className="bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800">
            <div className="max-w-7xl mx-auto px-5 sm:px-8 py-12 lg:py-14 space-y-5">
              <div className="text-xs font-semibold text-blue-600 dark:text-blue-400">
                Learn SQL · Free Study Guides &amp; Exercise Collections
              </div>
              <h1 className="text-3xl sm:text-4xl font-display font-bold tracking-tight text-slate-900 dark:text-white max-w-3xl text-balance">
                {PAGE_SEO_MAP.learnIndex.h1}
              </h1>
              <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 max-w-2xl leading-relaxed">
                {PAGE_SEO_MAP.learnIndex.intro}
              </p>

              <div className="flex flex-wrap items-center gap-2 pt-2">
                {ARTICLE_CATEGORIES.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setSelectedCategory(cat)}
                    className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                      selectedCategory === cat
                        ? 'bg-slate-900 dark:bg-blue-600 text-white'
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>
          </section>

          <section className="py-12 bg-slate-50 dark:bg-slate-950">
            <div className="max-w-7xl mx-auto px-5 sm:px-8 space-y-10">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredHubArticles.map((art) => (
                  <article
                    key={art.slug}
                    className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-blue-500 rounded-lg p-6 transition-colors flex flex-col justify-between gap-4"
                  >
                    <div className="space-y-2.5">
                      <div className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                        {art.category} · {art.readTime} · {art.levelLabel}
                      </div>
                      <h2 className="text-lg font-display font-semibold text-slate-900 dark:text-white leading-snug">
                        <a
                          href={`/learn/${art.slug}`}
                          onClick={(e) => handleNav(e, `/learn/${art.slug}`)}
                          className="hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
                        >
                          {art.title}
                        </a>
                      </h2>
                      <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                        {art.excerpt}
                      </p>
                    </div>

                    <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs">
                      <span className="text-slate-500 dark:text-slate-400 tabular-nums">
                        {art.sqlExamples.length} examples · {art.practiceQuestions.length} questions
                      </span>
                      <a
                        href={`/learn/${art.slug}`}
                        onClick={(e) => handleNav(e, `/learn/${art.slug}`)}
                        className="inline-flex items-center gap-1 font-semibold text-blue-600 dark:text-blue-400 hover:underline whitespace-nowrap"
                      >
                        Read guide
                        <ArrowRight className="w-3.5 h-3.5" />
                      </a>
                    </div>
                  </article>
                ))}
              </div>

              <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="space-y-1">
                  <h2 className="text-base font-display font-semibold text-slate-900 dark:text-white">
                    Want interactive query validation as you study?
                  </h2>
                  <p className="text-sm text-slate-600 dark:text-slate-300">
                    Every article connects directly to our 10-module SQL curriculum and 48 auto-checked SQLite challenges.
                  </p>
                </div>
                <div className="flex flex-wrap gap-3 shrink-0">
                  <a
                    href="/practice-arena"
                    onClick={(e) => handleNav(e, '/practice-arena')}
                    className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-md whitespace-nowrap"
                  >
                    Open Practice Arena
                    <ArrowRight className="w-3.5 h-3.5" />
                  </a>
                  <a
                    href="/curriculum"
                    onClick={(e) => handleNav(e, '/curriculum')}
                    className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-md whitespace-nowrap"
                  >
                    Browse 10 Modules
                  </a>
                </div>
              </div>
            </div>
          </section>
        </main>

        <SiteFooter
          onNavigatePath={onNavigatePath}
          darkMode={darkMode}
          onToggleDarkMode={onToggleDarkMode}
        />
      </div>
    );
  }

  const currentArticleIdx = LEARN_ARTICLES.findIndex((a) => a.slug === article.slug);
  const prevArticle = currentArticleIdx > 0 ? LEARN_ARTICLES[currentArticleIdx - 1] : null;
  const nextArticle =
    currentArticleIdx >= 0 && currentArticleIdx < LEARN_ARTICLES.length - 1
      ? LEARN_ARTICLES[currentArticleIdx + 1]
      : null;

  const toggleAllVisibleSolutions = (reveal: boolean) => {
    const next: Record<string, boolean> = { ...solutionsShown };
    for (const q of filteredQuestions) {
      next[`${article.slug}-${q.number}`] = reveal;
    }
    setSolutionsShown(next);
  };

  return (
    <div className="flex-1 flex flex-col">
      <main className="flex-1 bg-slate-50 dark:bg-slate-950">
        {/* Article Header */}
        <header className="bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800">
          <div className="max-w-4xl mx-auto px-5 sm:px-8 py-10 lg:py-12 space-y-4">
            <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400 flex-wrap">
              <a
                href="/"
                onClick={(e) => handleNav(e, '/')}
                className="hover:text-slate-900 dark:hover:text-white"
              >
                Home
              </a>
              <ChevronRight className="w-3.5 h-3.5" />
              <a
                href="/learn"
                onClick={(e) => handleNav(e, '/learn')}
                className="hover:text-slate-900 dark:hover:text-white"
              >
                Learn SQL
              </a>
              <ChevronRight className="w-3.5 h-3.5" />
              <span className="text-slate-800 dark:text-slate-200 font-medium truncate">
                {article.title}
              </span>
            </nav>

            <div className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
              {article.category} · {article.readTime} · {article.levelLabel} · {article.datasetUsed} · Updated {article.publishedDate}
            </div>

            <h1 className="text-3xl sm:text-4xl font-display font-bold tracking-tight text-slate-900 dark:text-white text-balance">
              {article.title}
            </h1>

            <p className="text-base text-slate-600 dark:text-slate-300 leading-relaxed">
              {article.excerpt}
            </p>
          </div>
        </header>

        <div className="max-w-4xl mx-auto px-5 sm:px-8 py-10 space-y-10">
          {/* 1. Introduction */}
          <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-6 sm:p-8 space-y-4">
            <h2 className="text-xl font-display font-bold text-slate-900 dark:text-white">
              Introduction
            </h2>
            <div className="space-y-4 text-sm sm:text-base text-slate-700 dark:text-slate-300 leading-relaxed">
              {article.introduction.map((para, i) => (
                <p key={i}>{para}</p>
              ))}
            </div>
          </section>

          {/* 2. Learning Objectives */}
          <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-6 sm:p-8 space-y-4">
            <h2 className="text-xl font-display font-bold text-slate-900 dark:text-white">
              Learning Objectives
            </h2>
            <ul className="space-y-2.5 text-sm text-slate-700 dark:text-slate-300">
              {article.learningObjectives.map((obj, i) => (
                <li key={i} className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                  <span className="leading-relaxed">{obj}</span>
                </li>
              ))}
            </ul>
          </section>

          {/* 3. SQL Examples */}
          <section className="space-y-5">
            <div>
              <h2 className="text-2xl font-display font-bold text-slate-900 dark:text-white">
                Practical SQL Examples
              </h2>
              <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">
                Copy any example below and run it inside our interactive Practice Arena against live SQLite tables.
              </p>
            </div>

            <div className="space-y-5">
              {article.sqlExamples.map((ex, idx) => {
                const exKey = `${article.slug}-ex-${idx}`;
                const copied = copiedId === exKey;
                return (
                  <div
                    key={ex.title}
                    className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-6 space-y-3"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h3 className="text-base font-display font-semibold text-slate-900 dark:text-white">
                        {ex.title}
                      </h3>
                      <span className="text-xs font-mono text-slate-500 dark:text-slate-400">
                        {ex.dataset}
                      </span>
                    </div>
                    <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                      {ex.explanation}
                    </p>
                    <div className="relative">
                      <pre className="p-4 rounded-md bg-slate-900 text-slate-100 text-xs font-mono overflow-x-auto leading-relaxed">
                        {ex.sql}
                      </pre>
                      <button
                        type="button"
                        onClick={() => void handleCopySql(exKey, ex.sql)}
                        className="absolute top-2.5 right-2.5 inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-medium text-slate-200 bg-slate-800 hover:bg-slate-700 rounded cursor-pointer"
                      >
                        {copied ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                        {copied ? 'Copied' : 'Copy'}
                      </button>
                    </div>
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs pt-1">
                      <span className="text-slate-600 dark:text-slate-400">
                        <strong className="text-slate-800 dark:text-slate-200">Expected Output:</strong>{' '}
                        {ex.expectedSummary}
                      </span>
                      <a
                        href="/practice-arena"
                        onClick={(e) => handleNav(e, '/practice-arena')}
                        className="font-semibold text-blue-600 dark:text-blue-400 hover:underline whitespace-nowrap"
                      >
                        Try in Practice Arena
                      </a>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          {/* 4. Practice Questions */}
          <section className="space-y-5">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <h2 className="text-2xl font-display font-bold text-slate-900 dark:text-white">
                  Practice Questions ({article.practiceQuestions.length})
                </h2>
                <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">
                  Try solving each prompt before revealing the hint or verified SQLite query.
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => toggleAllVisibleSolutions(true)}
                  className="px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-md hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
                >
                  Reveal All
                </button>
                <button
                  type="button"
                  onClick={() => toggleAllVisibleSolutions(false)}
                  className="px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-md hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
                >
                  Hide All
                </button>
              </div>
            </div>

            {article.practiceQuestions.length > 5 && (
              <div className="flex flex-wrap items-center gap-3 p-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg">
                <div className="flex items-center gap-1">
                  {(['All', 'Beginner', 'Intermediate', 'Advanced'] as const).map((lvl) => (
                    <button
                      key={lvl}
                      type="button"
                      onClick={() => setLevelFilter(lvl)}
                      className={`px-2.5 py-1 text-xs rounded-md cursor-pointer ${
                        levelFilter === lvl
                          ? 'bg-blue-600 text-white font-medium'
                          : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      {lvl}
                    </button>
                  ))}
                </div>
                <select
                  aria-label="Filter questions by topic"
                  value={topicFilter}
                  onChange={(e) => setTopicFilter(e.target.value)}
                  className="ml-auto px-3 py-1.5 text-xs bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-md"
                >
                  {questionTopics.map((t) => (
                    <option key={t} value={t}>
                      {t === 'All' ? `All Topics (${article.practiceQuestions.length})` : t}
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div className="space-y-4">
              {filteredQuestions.map((q) => {
                const qKey = `${article.slug}-${q.number}`;
                const hintOpen = Boolean(hintsShown[qKey]);
                const solOpen = Boolean(solutionsShown[qKey]);
                const copied = copiedId === qKey;

                return (
                  <div
                    key={qKey}
                    className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-5 space-y-3"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                      <span className="font-mono font-semibold text-blue-600 dark:text-blue-400">
                        Question {String(q.number).padStart(2, '0')}
                      </span>
                      <span>
                        {q.topic} · {q.level}
                      </span>
                    </div>
                    <h3 className="text-sm sm:text-base font-medium text-slate-900 dark:text-white leading-relaxed">
                      {q.question}
                    </h3>

                    <div className="flex flex-wrap items-center gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() =>
                          setHintsShown((prev) => ({ ...prev, [qKey]: !prev[qKey] }))
                        }
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-amber-800 dark:text-amber-300 bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 rounded-md cursor-pointer"
                      >
                        <Lightbulb className="w-3.5 h-3.5" />
                        {hintOpen ? 'Hide Hint' : 'Show Hint'}
                      </button>

                      <button
                        type="button"
                        onClick={() =>
                          setSolutionsShown((prev) => ({ ...prev, [qKey]: !prev[qKey] }))
                        }
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-md cursor-pointer"
                      >
                        {solOpen ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                        {solOpen ? 'Hide SQL Solution' : 'Reveal SQL Solution'}
                      </button>
                    </div>

                    {hintOpen && (
                      <div className="px-3.5 py-2.5 text-xs bg-amber-50/70 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900 rounded-md text-amber-950 dark:text-amber-200">
                        <span className="font-semibold">Hint:</span> {q.hint}
                      </div>
                    )}

                    {solOpen && (
                      <div className="relative pt-1">
                        <pre className="p-3.5 rounded-md bg-slate-900 text-slate-100 text-xs font-mono overflow-x-auto leading-relaxed">
                          {q.solutionSql}
                        </pre>
                        <button
                          type="button"
                          onClick={() => void handleCopySql(qKey, q.solutionSql)}
                          className="absolute top-3.5 right-2.5 inline-flex items-center gap-1 px-2 py-1 text-[11px] font-medium text-slate-200 bg-slate-800 hover:bg-slate-700 rounded cursor-pointer"
                        >
                          {copied ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                          {copied ? 'Copied' : 'Copy'}
                        </button>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </section>

          {/* 5. Recommended Curriculum Modules */}
          <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-6 sm:p-8 space-y-4">
            <h2 className="text-xl font-display font-bold text-slate-900 dark:text-white">
              Practice These Topics in the Interactive Curriculum
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {article.relatedModuleIds.map((modId) => {
                const mod = CURRICULUM_MODULES.find((m) => m.id === modId);
                const seo = MODULE_SEO_MAP[modId];
                if (!mod) return null;
                return (
                  <a
                    key={modId}
                    href={`/curriculum/${modId}`}
                    onClick={(e) => handleNav(e, `/curriculum/${modId}`)}
                    className="p-4 border border-slate-200 dark:border-slate-800 hover:border-blue-500 rounded-md transition-colors flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <div className="text-xs font-mono text-blue-600 dark:text-blue-400">
                        Module {String(mod.number).padStart(2, '0')}
                      </div>
                      <div className="text-sm font-semibold text-slate-900 dark:text-white truncate">
                        {mod.title}
                      </div>
                      {seo && (
                        <div className="text-xs text-slate-500 dark:text-slate-400 truncate mt-0.5">
                          {seo.primaryKeyword}
                        </div>
                      )}
                    </div>
                    <ArrowRight className="w-4 h-4 text-slate-400 shrink-0" />
                  </a>
                );
              })}
            </div>
          </section>

          {/* 6. Article FAQs */}
          <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-6 sm:p-8 space-y-4">
            <h2 className="text-xl font-display font-bold text-slate-900 dark:text-white">
              Frequently Asked Questions
            </h2>
            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {article.faqs.map((faq) => (
                <div key={faq.question} className="py-4 first:pt-1 last:pb-1 space-y-1.5">
                  <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                    {faq.question}
                  </h3>
                  <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                    {faq.answer}
                  </p>
                </div>
              ))}
            </div>
          </section>

          {/* Article Pagination */}
          <nav
            aria-label="Article navigation"
            className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 pt-2"
          >
            <a
              href="/learn"
              onClick={(e) => handleNav(e, '/learn')}
              className="inline-flex items-center gap-2 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:text-blue-600 dark:hover:text-blue-400"
            >
              <BookOpen className="w-4 h-4" />
              All Learn SQL Articles
            </a>

            <div className="flex flex-wrap items-center gap-3">
              {prevArticle && (
                <a
                  href={`/learn/${prevArticle.slug}`}
                  onClick={(e) => handleNav(e, `/learn/${prevArticle.slug}`)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-blue-500 rounded-md"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  {prevArticle.title}
                </a>
              )}
              {nextArticle && (
                <a
                  href={`/learn/${nextArticle.slug}`}
                  onClick={(e) => handleNav(e, `/learn/${nextArticle.slug}`)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-blue-500 rounded-md"
                >
                  {nextArticle.title}
                  <ArrowRight className="w-3.5 h-3.5" />
                </a>
              )}
            </div>
          </nav>
        </div>
      </main>

      <SiteFooter
        onNavigatePath={onNavigatePath}
        darkMode={darkMode}
        onToggleDarkMode={onToggleDarkMode}
      />
    </div>
  );
};
