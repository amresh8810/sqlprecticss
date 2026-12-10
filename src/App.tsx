import { Suspense, lazy, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Database as SqlJsDatabase } from 'sql.js';
import { Menu, X } from 'lucide-react';
import {
  MistakeEntry,
  MockAssessmentResult,
  TopicStatus,
  UserProgressState,
  WorkflowStep,
} from './data/types';
import { CURRICULUM_MODULES } from './data/curriculum';
import {
  DatasetId,
  TableSchemaMeta,
  createSeededDatabase,
  inspectDatabaseSchema,
} from './db/sqliteEngine';
import {
  DEFAULT_PROGRESS_STATE,
  SyncStatus,
  createConfiguredSupabaseClient,
  fetchCloudProgress,
  loadLocalProgress,
  mergeProgressStates,
  pushCloudProgress,
  saveLocalProgress,
} from './utils/persistence';
import { HomePage } from './components/HomePage';
import { getArticleBySlug, LEARN_ARTICLES } from './data/articles';
import {
  HOMEPAGE_FAQS,
  MODULE_SEO_MAP,
  PAGE_SEO_MAP,
  RouteFaqItem,
  SITE_NAME,
  SITE_URL,
} from './data/seoMetadata';
import { updateDocumentSeo } from './utils/seo';

const ModuleWorkspace = lazy(() =>
  import('./components/ModuleWorkspace').then((m) => ({ default: m.ModuleWorkspace }))
);
const LearnSqlView = lazy(() =>
  import('./components/LearnSqlView').then((m) => ({ default: m.LearnSqlView }))
);
const SandboxView = lazy(() =>
  import('./components/SandboxView').then((m) => ({ default: m.SandboxView }))
);
const InterviewPrepView = lazy(() =>
  import('./components/InterviewPrepView').then((m) => ({ default: m.InterviewPrepView }))
);
const ProgressDashboardView = lazy(() =>
  import('./components/ProgressDashboardView').then((m) => ({ default: m.ProgressDashboardView }))
);
const LabDocsView = lazy(() =>
  import('./components/LabDocsView').then((m) => ({ default: m.LabDocsView }))
);
const CloudSyncModal = lazy(() =>
  import('./components/CloudSyncModal').then((m) => ({ default: m.CloudSyncModal }))
);

type AppTab = 'home' | 'curriculum' | 'sandbox' | 'interview' | 'learn' | 'progress' | 'docs';

const NAV_ITEMS: { id: AppTab; label: string; href: string }[] = [
  { id: 'curriculum', label: 'Curriculum', href: '/curriculum' },
  { id: 'sandbox', label: 'Practice Arena', href: '/practice-arena' },
  { id: 'interview', label: 'Interview Prep', href: '/interview-prep' },
  { id: 'learn', label: 'Learn SQL', href: '/learn' },
  { id: 'progress', label: 'Progress', href: '/progress' },
];

function buildFaqSchema(faqs: RouteFaqItem[] | undefined): Record<string, unknown> | null {
  if (!faqs || faqs.length === 0) return null;
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map((item) => ({
      '@type': 'Question',
      name: item.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: item.answer,
      },
    })),
  };
}

function parseRouteFromPathname(pathname: string): {
  tab: AppTab;
  moduleId: string;
  articleSlug: string | null;
} {
  const clean = pathname.replace(/\/+$/, '') || '/';
  const defaultModId = CURRICULUM_MODULES[0].id;
  if (clean === '/') {
    return { tab: 'home', moduleId: defaultModId, articleSlug: null };
  }
  if (clean === '/curriculum') {
    return { tab: 'curriculum', moduleId: defaultModId, articleSlug: null };
  }
  if (clean.startsWith('/curriculum/')) {
    const slug = clean.slice('/curriculum/'.length);
    const matched = CURRICULUM_MODULES.find((m) => m.id === slug);
    return {
      tab: 'curriculum',
      moduleId: matched ? matched.id : defaultModId,
      articleSlug: null,
    };
  }
  if (clean === '/practice-arena') {
    return { tab: 'sandbox', moduleId: defaultModId, articleSlug: null };
  }
  if (clean === '/interview-prep') {
    return { tab: 'interview', moduleId: defaultModId, articleSlug: null };
  }
  if (clean === '/learn') {
    return { tab: 'learn', moduleId: defaultModId, articleSlug: null };
  }
  if (clean.startsWith('/learn/')) {
    const slug = clean.slice('/learn/'.length);
    const matched = getArticleBySlug(slug);
    return {
      tab: 'learn',
      moduleId: defaultModId,
      articleSlug: matched ? matched.slug : null,
    };
  }
  if (clean === '/progress') {
    return { tab: 'progress', moduleId: defaultModId, articleSlug: null };
  }
  if (clean === '/lab-files') {
    return { tab: 'docs', moduleId: defaultModId, articleSlug: null };
  }
  return { tab: 'home', moduleId: defaultModId, articleSlug: null };
}

function getPathForRoute(
  tab: AppTab,
  moduleId?: string,
  articleSlug?: string | null
): string {
  switch (tab) {
    case 'home':
      return '/';
    case 'sandbox':
      return '/practice-arena';
    case 'interview':
      return '/interview-prep';
    case 'learn':
      return articleSlug ? `/learn/${articleSlug}` : '/learn';
    case 'progress':
      return '/progress';
    case 'docs':
      return '/lab-files';
    case 'curriculum':
    default:
      return moduleId ? `/curriculum/${moduleId}` : '/curriculum';
  }
}

export default function App() {
  const initialRoute = useMemo(() => {
    if (typeof window === 'undefined') {
      return {
        tab: 'home' as AppTab,
        moduleId: CURRICULUM_MODULES[0].id,
        articleSlug: null as string | null,
      };
    }
    return parseRouteFromPathname(window.location.pathname);
  }, []);

  const [activeTab, setActiveTab] = useState<AppTab>(initialRoute.tab);
  const [activeModuleId, setActiveModuleId] = useState<string>(initialRoute.moduleId);
  const [activeArticleSlug, setActiveArticleSlug] = useState<string | null>(initialRoute.articleSlug);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [darkMode, setDarkMode] = useState<boolean>(() => {
    try {
      return localStorage.getItem('sql_lab_theme') === 'dark';
    } catch {
      return false;
    }
  });

  // SQLite WASM state (Curriculum/Interview on NovaCommerce + Practice Arena switchable Hospital/NovaCommerce)
  const [db, setDb] = useState<SqlJsDatabase | null>(null);
  const [dbLoading, setDbLoading] = useState(true);
  const [dbError, setDbError] = useState<string | null>(null);
  const [schemaTables, setSchemaTables] = useState<TableSchemaMeta[]>([]);

  const [arenaDataset, setArenaDataset] = useState<DatasetId>('hospital');
  const [arenaDb, setArenaDb] = useState<SqlJsDatabase | null>(null);
  const [arenaSchemaTables, setArenaSchemaTables] = useState<TableSchemaMeta[]>([]);

  // Progress & Cloud Sync state
  const [progress, setProgress] = useState<UserProgressState>(DEFAULT_PROGRESS_STATE);
  const [progressLoaded, setProgressLoaded] = useState(false);
  const [syncModalOpen, setSyncModalOpen] = useState(false);
  const [syncStatus, setSyncStatus] = useState<SyncStatus>({
    mode: 'local_only',
    syncing: false,
    lastSyncedAt: null,
    pendingLocalChanges: false,
    error: null,
    userEmail: null,
  });

  const supabaseRef = useRef(createConfiguredSupabaseClient());
  const progressRef = useRef(progress);
  progressRef.current = progress;

  // Apply theme class on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (darkMode) root.classList.add('dark');
    else root.classList.remove('dark');
    try {
      localStorage.setItem('sql_lab_theme', darkMode ? 'dark' : 'light');
    } catch {
      // Ignore storage errors
    }
  }, [darkMode]);

  const navigateTo = useCallback(
    (tab: AppTab, moduleId?: string, articleSlug?: string | null) => {
      const targetModuleId = moduleId ?? activeModuleId;
      const targetSlug = articleSlug === undefined ? (tab === 'learn' ? activeArticleSlug : null) : articleSlug;
      setActiveTab(tab);
      if (moduleId) {
        setActiveModuleId(moduleId);
      }
      setActiveArticleSlug(tab === 'learn' ? targetSlug : null);
      setMobileMenuOpen(false);
      if (typeof window !== 'undefined') {
        const nextPath =
          tab === 'curriculum' && !moduleId
            ? '/curriculum'
            : getPathForRoute(tab, targetModuleId, targetSlug);
        if (window.location.pathname !== nextPath) {
          window.history.pushState(null, '', nextPath);
        }
        window.scrollTo({ top: 0, behavior: 'auto' });
      }
    },
    [activeModuleId, activeArticleSlug]
  );

  const navigateByPath = useCallback((path: string) => {
    const parsed = parseRouteFromPathname(path);
    setActiveTab(parsed.tab);
    setActiveModuleId(parsed.moduleId);
    setActiveArticleSlug(parsed.articleSlug);
    setMobileMenuOpen(false);
    if (typeof window !== 'undefined') {
      const clean = path.replace(/\/+$/, '') || '/';
      if (window.location.pathname !== clean) {
        window.history.pushState(null, '', clean);
      }
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
  }, []);

  const handleSelectModule = useCallback(
    (modId: string) => {
      setActiveModuleId(modId);
      if (typeof window !== 'undefined' && activeTab === 'curriculum') {
        const nextPath = `/curriculum/${modId}`;
        if (window.location.pathname !== nextPath) {
          window.history.pushState(null, '', nextPath);
        }
        window.scrollTo({ top: 0, behavior: 'auto' });
      }
    },
    [activeTab]
  );

  useEffect(() => {
    const onPopState = () => {
      const parsed = parseRouteFromPathname(window.location.pathname);
      setActiveTab(parsed.tab);
      setActiveModuleId(parsed.moduleId);
      setActiveArticleSlug(parsed.articleSlug);
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  // Sync dynamic page title, meta description, canonical URL, robots, and route-accurate JSON-LD
  useEffect(() => {
    const mod = CURRICULUM_MODULES.find((m) => m.id === activeModuleId);
    const modSeo = mod ? MODULE_SEO_MAP[mod.id] : undefined;

    if (activeTab === 'home') {
      const schemas: Record<string, unknown>[] = [
        {
          '@context': 'https://schema.org',
          '@type': 'Course',
          name: 'SQL Revision Lab — Interactive 10-Module SQL Curriculum',
          description: PAGE_SEO_MAP.home.description,
          provider: {
            '@type': 'Organization',
            name: SITE_NAME,
            url: SITE_URL,
          },
          isAccessibleForFree: true,
        },
      ];
      const homeFaq = buildFaqSchema(HOMEPAGE_FAQS);
      if (homeFaq) schemas.push(homeFaq);
      updateDocumentSeo({
        title: PAGE_SEO_MAP.home.title,
        description: PAGE_SEO_MAP.home.description,
        robots: PAGE_SEO_MAP.home.robots,
        canonicalPath: '/',
        schemas,
      });
      return;
    }

    if (activeTab === 'curriculum') {
      const isCurriculumRoot =
        typeof window !== 'undefined' &&
        (window.location.pathname.replace(/\/+$/, '') || '/') === '/curriculum';
      const seo = modSeo ?? PAGE_SEO_MAP.curriculumIndex;
      const canonicalPath = isCurriculumRoot ? '/curriculum' : `/curriculum/${activeModuleId}`;
      const schemas: Record<string, unknown>[] = [
        {
          '@context': 'https://schema.org',
          '@type': 'LearningResource',
          name: seo.h1,
          description: seo.description,
          educationalLevel: mod?.track || 'Beginner to Advanced',
          learningResourceType: 'Interactive SQL Exercise',
          isAccessibleForFree: true,
          url: `${SITE_URL}${canonicalPath}`,
        },
      ];
      const modFaq = buildFaqSchema(seo.faqs);
      if (modFaq) schemas.push(modFaq);
      updateDocumentSeo({
        title: isCurriculumRoot ? PAGE_SEO_MAP.curriculumIndex.title : seo.title,
        description: isCurriculumRoot ? PAGE_SEO_MAP.curriculumIndex.description : seo.description,
        robots: 'index, follow',
        canonicalPath,
        schemas,
      });
      return;
    }

    if (activeTab === 'learn') {
      const article = activeArticleSlug ? getArticleBySlug(activeArticleSlug) : undefined;
      if (article) {
        const canonicalPath = `/learn/${article.slug}`;
        const schemas: Record<string, unknown>[] = [
          {
            '@context': 'https://schema.org',
            '@type': 'Article',
            headline: article.title,
            description: article.metaDescription,
            datePublished: article.publishedDate,
            dateModified: article.publishedDate,
            author: {
              '@type': 'Organization',
              name: SITE_NAME,
              url: SITE_URL,
            },
            publisher: {
              '@type': 'Organization',
              name: SITE_NAME,
              url: SITE_URL,
            },
            mainEntityOfPage: `${SITE_URL}${canonicalPath}`,
          },
          {
            '@context': 'https://schema.org',
            '@type': 'BreadcrumbList',
            itemListElement: [
              { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_URL}/` },
              { '@type': 'ListItem', position: 2, name: 'Learn SQL', item: `${SITE_URL}/learn` },
              { '@type': 'ListItem', position: 3, name: article.title, item: `${SITE_URL}${canonicalPath}` },
            ],
          },
        ];
        const artFaq = buildFaqSchema(article.faqs);
        if (artFaq) schemas.push(artFaq);
        updateDocumentSeo({
          title: article.seoTitle,
          description: article.metaDescription,
          robots: 'index, follow',
          ogType: 'article',
          canonicalPath,
          schemas,
        });
        return;
      }

      updateDocumentSeo({
        title: PAGE_SEO_MAP.learnIndex.title,
        description: PAGE_SEO_MAP.learnIndex.description,
        robots: PAGE_SEO_MAP.learnIndex.robots,
        canonicalPath: '/learn',
        schemas: [
          {
            '@context': 'https://schema.org',
            '@type': 'CollectionPage',
            name: PAGE_SEO_MAP.learnIndex.h1,
            description: PAGE_SEO_MAP.learnIndex.description,
            url: `${SITE_URL}/learn`,
            hasPart: LEARN_ARTICLES.map((a) => ({
              '@type': 'Article',
              headline: a.title,
              url: `${SITE_URL}/learn/${a.slug}`,
            })),
          },
        ],
      });
      return;
    }

    if (activeTab === 'sandbox') {
      const faq = buildFaqSchema(PAGE_SEO_MAP.sandbox.faqs);
      updateDocumentSeo({
        title: PAGE_SEO_MAP.sandbox.title,
        description: PAGE_SEO_MAP.sandbox.description,
        robots: PAGE_SEO_MAP.sandbox.robots,
        canonicalPath: '/practice-arena',
        schemas: faq ? [faq] : [],
      });
      return;
    }

    if (activeTab === 'interview') {
      const faq = buildFaqSchema(PAGE_SEO_MAP.interview.faqs);
      updateDocumentSeo({
        title: PAGE_SEO_MAP.interview.title,
        description: PAGE_SEO_MAP.interview.description,
        robots: PAGE_SEO_MAP.interview.robots,
        canonicalPath: '/interview-prep',
        schemas: faq ? [faq] : [],
      });
      return;
    }

    if (activeTab === 'progress') {
      updateDocumentSeo({
        title: PAGE_SEO_MAP.progress.title,
        description: PAGE_SEO_MAP.progress.description,
        robots: 'noindex, follow',
        canonicalPath: '/progress',
        schemas: [],
      });
      return;
    }

    updateDocumentSeo({
      title: PAGE_SEO_MAP.docs.title,
      description: PAGE_SEO_MAP.docs.description,
      robots: PAGE_SEO_MAP.docs.robots,
      canonicalPath: '/lab-files',
      schemas: [],
    });
  }, [activeTab, activeModuleId, activeArticleSlug]);

  // Initialize seeded SQLite WASM databases
  const initDb = useCallback(async () => {
    setDbLoading(true);
    setDbError(null);
    try {
      const [freshDb, freshArenaDb] = await Promise.all([
        createSeededDatabase('ecommerce'),
        createSeededDatabase('hospital'),
      ]);
      setDb((prev) => {
        prev?.close();
        return freshDb;
      });
      setSchemaTables(inspectDatabaseSchema(freshDb));
      setArenaDb((prev) => {
        prev?.close();
        return freshArenaDb;
      });
      setArenaSchemaTables(inspectDatabaseSchema(freshArenaDb));
    } catch (err) {
      setDbError(err instanceof Error ? err.message : 'Failed to initialize SQLite engine.');
    } finally {
      setDbLoading(false);
    }
  }, []);

  useEffect(() => {
    void initDb();
    return () => {
      setDb((prev) => {
        prev?.close();
        return null;
      });
      setArenaDb((prev) => {
        prev?.close();
        return null;
      });
    };
  }, [initDb]);

  const handleSwitchArenaDataset = useCallback(async (ds: DatasetId) => {
    const nextDb = await createSeededDatabase(ds);
    setArenaDataset(ds);
    setArenaDb((prev) => {
      prev?.close();
      return nextDb;
    });
    setArenaSchemaTables(inspectDatabaseSchema(nextDb));
  }, []);

  const handleResetArenaDb = useCallback(async () => {
    const nextDb = await createSeededDatabase(arenaDataset);
    setArenaDb((prev) => {
      prev?.close();
      return nextDb;
    });
    setArenaSchemaTables(inspectDatabaseSchema(nextDb));
  }, [arenaDataset]);

  const refreshArenaSchema = useCallback(() => {
    if (!arenaDb) return;
    setArenaSchemaTables(inspectDatabaseSchema(arenaDb));
  }, [arenaDb]);

  const schemaCompletions = useMemo(() => {
    const map: Record<string, string[]> = {};
    for (const t of schemaTables) {
      map[t.name] = t.columns.map((c) => c.name);
    }
    return map;
  }, [schemaTables]);

  const arenaSchemaCompletions = useMemo(() => {
    const map: Record<string, string[]> = {};
    for (const t of arenaSchemaTables) {
      map[t.name] = t.columns.map((c) => c.name);
    }
    return map;
  }, [arenaSchemaTables]);

  // Sync helper
  const syncWithCloud = useCallback(async (currentState: UserProgressState) => {
    const client = supabaseRef.current;
    if (!client) {
      setSyncStatus((s) => ({ ...s, mode: 'local_only', userEmail: null }));
      return;
    }

    const { data: sessionData } = await client.auth.getSession();
    const user = sessionData.session?.user;
    if (!user) {
      setSyncStatus((s) => ({ ...s, mode: 'cloud_ready', userEmail: null }));
      return;
    }

    setSyncStatus((s) => ({
      ...s,
      mode: 'cloud_authenticated',
      userEmail: user.email || 'Signed-in user',
      syncing: true,
      error: null,
    }));

    const { data: remote, error: fetchErr } = await fetchCloudProgress(client, user);
    if (fetchErr) {
      setSyncStatus((s) => ({
        ...s,
        syncing: false,
        pendingLocalChanges: true,
        error: fetchErr,
      }));
      return;
    }

    const merged = remote ? mergeProgressStates(currentState, remote) : currentState;
    if (remote) {
      setProgress(merged);
      await saveLocalProgress(merged);
    }

    const { error: pushErr } = await pushCloudProgress(client, user, merged);
    setSyncStatus((s) => ({
      ...s,
      syncing: false,
      pendingLocalChanges: Boolean(pushErr),
      lastSyncedAt: pushErr ? s.lastSyncedAt : new Date().toISOString(),
      error: pushErr,
    }));
  }, []);

  // Load local progress on startup & attach online listener
  useEffect(() => {
    let active = true;
    (async () => {
      const local = await loadLocalProgress();
      if (!active) return;
      setProgress(local);
      setProgressLoaded(true);
      await syncWithCloud(local);
    })();

    const onOnline = () => {
      void syncWithCloud(progressRef.current);
    };
    window.addEventListener('online', onOnline);
    return () => {
      active = false;
      window.removeEventListener('online', onOnline);
    };
  }, [syncWithCloud]);

  // Persist progress changes locally & asynchronously push to Supabase if authenticated
  const commitProgress = useCallback(
    (updater: (prev: UserProgressState) => UserProgressState) => {
      setProgress((prev) => {
        const next: UserProgressState = {
          ...updater(prev),
          updatedAt: new Date().toISOString(),
        };
        void saveLocalProgress(next).then(async () => {
          const client = supabaseRef.current;
          if (!client) return;
          const { data } = await client.auth.getSession();
          const user = data.session?.user;
          if (!user) return;
          const { error } = await pushCloudProgress(client, user, next);
          setSyncStatus((s) => ({
            ...s,
            pendingLocalChanges: Boolean(error),
            lastSyncedAt: error ? s.lastSyncedAt : new Date().toISOString(),
            error,
          }));
        });
        return next;
      });
    },
    []
  );

  // Progress Mutation Handlers
  const handleVisitStep = useCallback(
    (moduleId: string, step: WorkflowStep) => {
      if (!progressLoaded) return;
      commitProgress((prev) => {
        const existingSteps = prev.topicStepVisited[moduleId] || [];
        const hasStep = existingSteps.includes(step);
        const currentStatus = prev.topicStatuses[moduleId] ?? 'not_started';
        if (hasStep && currentStatus !== 'not_started') return prev;
        return {
          ...prev,
          topicStatuses: {
            ...prev.topicStatuses,
            [moduleId]: currentStatus === 'not_started' ? 'in_progress' : currentStatus,
          },
          topicStepVisited: {
            ...prev.topicStepVisited,
            [moduleId]: hasStep ? existingSteps : [...existingSteps, step],
          },
        };
      });
    },
    [commitProgress, progressLoaded]
  );

  const handleUpdateModuleStatus = useCallback(
    (moduleId: string, status: TopicStatus) => {
      commitProgress((prev) => ({
        ...prev,
        topicStatuses: { ...prev.topicStatuses, [moduleId]: status },
        lastRevisedAt:
          status === 'completed'
            ? { ...prev.lastRevisedAt, [moduleId]: new Date().toISOString() }
            : prev.lastRevisedAt,
      }));
    },
    [commitProgress]
  );

  const handleRecordRevised = useCallback(
    (moduleId: string) => {
      commitProgress((prev) => ({
        ...prev,
        lastRevisedAt: { ...prev.lastRevisedAt, [moduleId]: new Date().toISOString() },
      }));
    },
    [commitProgress]
  );

  const handleRecordExerciseAttempt = useCallback(
    (exerciseId: string, solved: boolean, sql: string) => {
      commitProgress((prev) => {
        const prior = prev.exerciseAttempts[exerciseId];
        return {
          ...prev,
          exerciseAttempts: {
            ...prev.exerciseAttempts,
            [exerciseId]: {
              attempted: true,
              solved: prior?.solved || solved,
              attemptsCount: (prior?.attemptsCount ?? 0) + 1,
              lastSql: sql,
              lastUpdated: new Date().toISOString(),
            },
          },
        };
      });
    },
    [commitProgress]
  );

  const handleRecordQuizAttempt = useCallback(
    (moduleId: string, score: number, total: number, answers: Record<string, number>) => {
      commitProgress((prev) => ({
        ...prev,
        quizAttempts: {
          ...prev.quizAttempts,
          [moduleId]: {
            score,
            total,
            answers,
            completedAt: new Date().toISOString(),
          },
        },
      }));
    },
    [commitProgress]
  );

  const handleAddMistake = useCallback(
    (entry: Omit<MistakeEntry, 'id' | 'timestamp' | 'resolved'>) => {
      commitProgress((prev) => ({
        ...prev,
        mistakesLog: [
          {
            ...entry,
            id: `mk-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
            timestamp: new Date().toISOString(),
            resolved: false,
          },
          ...prev.mistakesLog,
        ],
      }));
    },
    [commitProgress]
  );

  const handleToggleMistakeResolved = useCallback(
    (id: string) => {
      commitProgress((prev) => ({
        ...prev,
        mistakesLog: prev.mistakesLog.map((m) =>
          m.id === id ? { ...m, resolved: !m.resolved } : m
        ),
      }));
    },
    [commitProgress]
  );

  const handleDeleteMistake = useCallback(
    (id: string) => {
      commitProgress((prev) => ({
        ...prev,
        mistakesLog: prev.mistakesLog.filter((m) => m.id !== id),
      }));
    },
    [commitProgress]
  );

  const handleSaveSnippet = useCallback(
    (title: string, sql: string) => {
      commitProgress((prev) => ({
        ...prev,
        savedQueries: [
          {
            id: `sq-${Date.now()}`,
            title,
            sql,
            savedAt: new Date().toISOString(),
          },
          ...prev.savedQueries,
        ],
      }));
    },
    [commitProgress]
  );

  const handleDeleteSnippet = useCallback(
    (id: string) => {
      commitProgress((prev) => ({
        ...prev,
        savedQueries: prev.savedQueries.filter((s) => s.id !== id),
      }));
    },
    [commitProgress]
  );

  const handleSaveMockResult = useCallback(
    (res: Omit<MockAssessmentResult, 'id' | 'completedAt'>) => {
      commitProgress((prev) => ({
        ...prev,
        mockAssessments: [
          {
            ...res,
            id: `mock-${Date.now()}`,
            completedAt: new Date().toISOString(),
          },
          ...prev.mockAssessments,
        ],
      }));
    },
    [commitProgress]
  );

  // Auth Handlers
  const handleSignIn = async (email: string, password: string): Promise<string | null> => {
    const client = supabaseRef.current;
    if (!client) return 'Supabase is not configured.';
    const { error } = await client.auth.signInWithPassword({ email, password });
    if (error) return error.message;
    await syncWithCloud(progressRef.current);
    return null;
  };

  const handleSignUp = async (email: string, password: string): Promise<string | null> => {
    const client = supabaseRef.current;
    if (!client) return 'Supabase is not configured.';
    const { error } = await client.auth.signUp({ email, password });
    if (error) return error.message;
    await syncWithCloud(progressRef.current);
    return null;
  };

  const handleSignOut = async () => {
    const client = supabaseRef.current;
    if (!client) return;
    await client.auth.signOut();
    setSyncStatus({
      mode: 'cloud_ready',
      syncing: false,
      lastSyncedAt: null,
      pendingLocalChanges: false,
      error: null,
      userEmail: null,
    });
  };

  const handleImportProgress = (imported: UserProgressState) => {
    commitProgress((prev) => mergeProgressStates(prev, imported));
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100">
      {/* Strict 3-Zone Top Bar */}
      <header className="sticky top-0 z-30 h-14 px-5 sm:px-8 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-8">
        {/* Zone 1: Single Text Wordmark */}
        <a
          href="/"
          onClick={(e) => {
            if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
            e.preventDefault();
            navigateTo('home');
          }}
          className="text-base sm:text-lg font-display font-bold tracking-tight text-slate-900 dark:text-white whitespace-nowrap shrink-0 cursor-pointer"
        >
          SQL Revision Lab
        </a>

        {/* Zone 2: 5 Clean Single-Line Nav Links */}
        <nav aria-label="Main navigation" className="hidden md:flex items-center gap-6 text-sm font-medium">
          {NAV_ITEMS.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <a
                key={item.id}
                href={item.href}
                aria-current={isActive ? 'page' : undefined}
                onClick={(e) => {
                  if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
                  e.preventDefault();
                  if (item.id === 'learn') {
                    navigateTo('learn', undefined, null);
                  } else {
                    navigateTo(item.id);
                  }
                }}
                className={`py-1 transition-colors whitespace-nowrap shrink-0 cursor-pointer border-b-2 ${
                  isActive
                    ? 'text-slate-900 dark:text-white border-blue-600 dark:border-blue-400'
                    : 'text-slate-600 dark:text-slate-400 border-transparent hover:text-slate-900 dark:hover:text-slate-200'
                }`}
              >
                {item.label}
              </a>
            );
          })}
        </nav>

        {/* Zone 3: 1 Primary Action */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setSyncModalOpen(true)}
            className="px-4 py-2 text-xs font-medium text-white bg-slate-900 dark:bg-blue-600 hover:bg-slate-800 dark:hover:bg-blue-700 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Cloud Sync
          </button>
          <button
            type="button"
            onClick={() => setMobileMenuOpen((v) => !v)}
            className="md:hidden p-2 text-slate-600 dark:text-slate-300 cursor-pointer"
            aria-label="Toggle navigation"
            aria-expanded={mobileMenuOpen}
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </header>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 px-5 py-3 flex flex-wrap items-center gap-2">
          {NAV_ITEMS.map((item) => (
            <a
              key={item.id}
              href={item.href}
              aria-current={activeTab === item.id ? 'page' : undefined}
              onClick={(e) => {
                if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
                e.preventDefault();
                if (item.id === 'learn') {
                  navigateTo('learn', undefined, null);
                } else {
                  navigateTo(item.id);
                }
              }}
              className={`px-3 py-1.5 text-xs font-medium rounded-md cursor-pointer ${
                activeTab === item.id
                  ? 'bg-blue-600 text-white'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
              }`}
            >
              {item.label}
            </a>
          ))}
          <a
            href="/lab-files"
            aria-current={activeTab === 'docs' ? 'page' : undefined}
            onClick={(e) => {
              if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
              e.preventDefault();
              navigateTo('docs');
            }}
            className={`px-3 py-1.5 text-xs font-medium rounded-md cursor-pointer ${
              activeTab === 'docs'
                ? 'bg-blue-600 text-white'
                : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
            }`}
          >
            Lab Files
          </a>
          <button
            type="button"
            onClick={() => setDarkMode((d) => !d)}
            className="ml-auto px-3 py-1.5 text-xs font-medium rounded-md bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 cursor-pointer"
          >
            {darkMode ? 'Light' : 'Dark'}
          </button>
        </div>
      )}

      {/* Database Initialization Banner (scoped to live SQL workspace tabs) */}
      {dbError && (activeTab === 'curriculum' || activeTab === 'sandbox' || activeTab === 'interview') && (
        <div className="px-6 py-3 bg-rose-50 dark:bg-rose-950/40 border-b border-rose-200 dark:border-rose-900 text-xs text-rose-800 dark:text-rose-200 flex items-center justify-between">
          <span>SQLite Engine Error: {dbError}</span>
          <button
            type="button"
            onClick={() => void initDb()}
            className="px-3 py-1 font-semibold bg-rose-600 text-white rounded cursor-pointer"
          >
            Retry Init
          </button>
        </div>
      )}

      {dbLoading && !db && (activeTab === 'curriculum' || activeTab === 'sandbox' || activeTab === 'interview') && (
        <div className="px-6 py-3 bg-slate-100 dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 text-xs text-slate-600 dark:text-slate-300">
          Initializing local SQLite WebAssembly engine and sample datasets...
        </div>
      )}

      {/* Active Workspace View */}
      {activeTab === 'home' && (
        <HomePage
          db={db}
          onNavigatePath={navigateByPath}
          darkMode={darkMode}
          onToggleDarkMode={() => setDarkMode((d) => !d)}
        />
      )}

      {activeTab !== 'home' && (
        <Suspense
          fallback={
            <div className="flex-1 flex items-center justify-center p-8 text-sm text-slate-500 dark:text-slate-400">
              Loading workspace...
            </div>
          }
        >
          {activeTab === 'curriculum' && (
            <ModuleWorkspace
              db={db}
              schemaTables={schemaTables}
              schemaCompletions={schemaCompletions}
              progress={progress}
              activeModuleId={activeModuleId}
              onSelectModule={handleSelectModule}
              onNavigatePath={navigateByPath}
              onVisitStep={handleVisitStep}
              onUpdateModuleStatus={handleUpdateModuleStatus}
              onRecordRevised={handleRecordRevised}
              onRecordExerciseAttempt={handleRecordExerciseAttempt}
              onRecordQuizAttempt={handleRecordQuizAttempt}
              onAddMistake={handleAddMistake}
              darkMode={darkMode}
              onToggleDarkMode={() => setDarkMode((d) => !d)}
            />
          )}

          {activeTab === 'learn' && (
            <LearnSqlView
              activeSlug={activeArticleSlug}
              onNavigatePath={navigateByPath}
              darkMode={darkMode}
              onToggleDarkMode={() => setDarkMode((d) => !d)}
            />
          )}

          {activeTab === 'sandbox' && (
            <SandboxView
              db={arenaDb}
              activeDataset={arenaDataset}
              onChangeDataset={handleSwitchArenaDataset}
              schemaTables={arenaSchemaTables}
              schemaCompletions={arenaSchemaCompletions}
              progress={progress}
              onRecordExerciseAttempt={handleRecordExerciseAttempt}
              onSaveSnippet={handleSaveSnippet}
              onDeleteSnippet={handleDeleteSnippet}
              onResetDatabase={handleResetArenaDb}
              onSchemaChanged={refreshArenaSchema}
              onNavigatePath={navigateByPath}
              darkMode={darkMode}
            />
          )}

          {activeTab === 'interview' && (
            <InterviewPrepView
              db={db}
              schemaCompletions={schemaCompletions}
              mockHistory={progress.mockAssessments}
              onSaveMockResult={handleSaveMockResult}
              onNavigatePath={navigateByPath}
              darkMode={darkMode}
            />
          )}

          {activeTab === 'progress' && (
            <ProgressDashboardView
              progress={progress}
              onJumpToModule={(modId) => navigateTo('curriculum', modId)}
              onAddMistake={handleAddMistake}
              onToggleMistakeResolved={handleToggleMistakeResolved}
              onDeleteMistake={handleDeleteMistake}
              darkMode={darkMode}
            />
          )}

          {activeTab === 'docs' && (
            <LabDocsView
              progress={progress}
              onJumpToModule={(modId) => navigateTo('curriculum', modId)}
            />
          )}
        </Suspense>
      )}

      {syncModalOpen && (
        <Suspense fallback={null}>
          <CloudSyncModal
            open={syncModalOpen}
            onClose={() => setSyncModalOpen(false)}
            syncStatus={syncStatus}
            progress={progress}
            onSignIn={handleSignIn}
            onSignUp={handleSignUp}
            onSignOut={handleSignOut}
            onSyncNow={() => syncWithCloud(progressRef.current)}
            onImportProgress={handleImportProgress}
          />
        </Suspense>
      )}
    </div>
  );
}
