import { createClient, SupabaseClient, User } from '@supabase/supabase-js';
import { UserProgressState } from '../data/types';

const IDB_NAME = 'sql_revision_lab_idb';
const IDB_STORE = 'progress_store';
const IDB_KEY = 'user_progress_v1';
const LS_PROGRESS_KEY = 'sql_revision_lab_progress_v1';

interface SupabaseConfig {
  url: string;
  anonKey: string;
}

export interface SyncStatus {
  mode: 'local_only' | 'cloud_ready' | 'cloud_authenticated';
  syncing: boolean;
  lastSyncedAt: string | null;
  pendingLocalChanges: boolean;
  error: string | null;
  userEmail: string | null;
}

export const DEFAULT_PROGRESS_STATE: UserProgressState = {
  version: 1,
  updatedAt: new Date().toISOString(),
  userName: 'Data Analyst Candidate',
  topicStatuses: {},
  topicStepVisited: {},
  lastRevisedAt: {},
  exerciseAttempts: {},
  quizAttempts: {},
  mistakesLog: [],
  mockAssessments: [],
  savedQueries: [],
};

function openIdb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB unavailable'));
      return;
    }
    const req = indexedDB.open(IDB_NAME, 1);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(IDB_STORE)) {
        db.createObjectStore(IDB_STORE);
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

export async function loadLocalProgress(): Promise<UserProgressState> {
  try {
    const db = await openIdb();
    const record = await new Promise<UserProgressState | undefined>((resolve, reject) => {
      const tx = db.transaction(IDB_STORE, 'readonly');
      const store = tx.objectStore(IDB_STORE);
      const getReq = store.get(IDB_KEY);
      getReq.onsuccess = () => resolve(getReq.result as UserProgressState | undefined);
      getReq.onerror = () => reject(getReq.error);
    });
    db.close();
    if (record && typeof record === 'object') {
      return { ...DEFAULT_PROGRESS_STATE, ...record };
    }
  } catch {
    // Fallback to localStorage if IndexedDB fails in restricted mode
  }

  try {
    const raw = localStorage.getItem(LS_PROGRESS_KEY);
    if (raw) {
      return { ...DEFAULT_PROGRESS_STATE, ...JSON.parse(raw) };
    }
  } catch {
    // Ignore parse errors
  }

  return { ...DEFAULT_PROGRESS_STATE, updatedAt: new Date().toISOString() };
}

export async function saveLocalProgress(state: UserProgressState): Promise<void> {
  const payload: UserProgressState = {
    ...state,
    updatedAt: state.updatedAt || new Date().toISOString(),
  };

  try {
    localStorage.setItem(LS_PROGRESS_KEY, JSON.stringify(payload));
  } catch {
    // Quota or private mode
  }

  try {
    const db = await openIdb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(IDB_STORE, 'readwrite');
      const store = tx.objectStore(IDB_STORE);
      const putReq = store.put(payload, IDB_KEY);
      putReq.onsuccess = () => resolve();
      putReq.onerror = () => reject(putReq.error);
    });
    db.close();
  } catch {
    // IndexedDB unavailable
  }
}

function getSupabaseConfig(): SupabaseConfig | null {
  const envUrl = import.meta.env.VITE_SUPABASE_URL as string | undefined;
  const envKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;
  if (envUrl && envKey && envUrl.startsWith('http')) {
    return { url: envUrl.trim(), anonKey: envKey.trim() };
  }
  return null;
}

export function createConfiguredSupabaseClient(): SupabaseClient | null {
  const cfg = getSupabaseConfig();
  if (!cfg) return null;
  return createClient(cfg.url, cfg.anonKey, {
    auth: {
      persistSession: true,
      autoRefreshToken: true,
    },
  });
}

/**
 * Prevents overwriting newer progress with older local/remote snapshots.
 * Compares updatedAt timestamps and preserves newest per-exercise/quiz records.
 */
export function mergeProgressStates(
  local: UserProgressState,
  remote: UserProgressState
): UserProgressState {
  const localTime = Date.parse(local.updatedAt || '1970-01-01');
  const remoteTime = Date.parse(remote.updatedAt || '1970-01-01');
  const primary = remoteTime >= localTime ? remote : local;
  const secondary = remoteTime >= localTime ? local : remote;

  const mergedExercises = { ...secondary.exerciseAttempts };
  for (const [id, rec] of Object.entries(primary.exerciseAttempts)) {
    const prev = mergedExercises[id];
    if (!prev || Date.parse(rec.lastUpdated) >= Date.parse(prev.lastUpdated) || (rec.solved && !prev.solved)) {
      mergedExercises[id] = rec;
    }
  }

  const mergedQuizzes = { ...secondary.quizAttempts };
  for (const [id, rec] of Object.entries(primary.quizAttempts)) {
    const prev = mergedQuizzes[id];
    if (!prev || Date.parse(rec.completedAt) >= Date.parse(prev.completedAt)) {
      mergedQuizzes[id] = rec;
    }
  }

  const mergedStatuses = { ...secondary.topicStatuses };
  for (const [id, st] of Object.entries(primary.topicStatuses)) {
    const prev = mergedStatuses[id];
    if (prev === 'completed' && remoteTime < localTime) continue;
    mergedStatuses[id] = st;
  }

  const mistakeMap = new Map<string, (typeof primary.mistakesLog)[0]>();
  for (const m of [...secondary.mistakesLog, ...primary.mistakesLog]) {
    mistakeMap.set(m.id, m);
  }

  const mockMap = new Map<string, (typeof primary.mockAssessments)[0]>();
  for (const m of [...secondary.mockAssessments, ...primary.mockAssessments]) {
    mockMap.set(m.id, m);
  }

  const mergedSteps: Record<string, (typeof primary.topicStepVisited)[string]> = {
    ...secondary.topicStepVisited,
  };
  for (const [k, steps] of Object.entries(primary.topicStepVisited)) {
    mergedSteps[k] = Array.from(new Set([...(mergedSteps[k] || []), ...steps]));
  }

  return {
    version: Math.max(local.version, remote.version),
    updatedAt: new Date(Math.max(localTime, remoteTime)).toISOString(),
    userName: primary.userName || secondary.userName,
    topicStatuses: mergedStatuses,
    topicStepVisited: mergedSteps,
    lastRevisedAt: { ...secondary.lastRevisedAt, ...primary.lastRevisedAt },
    exerciseAttempts: mergedExercises,
    quizAttempts: mergedQuizzes,
    mistakesLog: Array.from(mistakeMap.values()).sort(
      (a, b) => Date.parse(b.timestamp) - Date.parse(a.timestamp)
    ),
    mockAssessments: Array.from(mockMap.values()).sort(
      (a, b) => Date.parse(b.completedAt) - Date.parse(a.completedAt)
    ),
    savedQueries: primary.savedQueries.length >= secondary.savedQueries.length
      ? primary.savedQueries
      : secondary.savedQueries,
  };
}

export async function fetchCloudProgress(
  client: SupabaseClient,
  user: User
): Promise<{ data: UserProgressState | null; error: string | null }> {
  try {
    const { data, error } = await client
      .from('sql_lab_progress')
      .select('progress_data, updated_at')
      .eq('user_id', user.id)
      .maybeSingle();

    if (error) return { data: null, error: error.message };
    if (!data || !data.progress_data) return { data: null, error: null };
    return {
      data: {
        ...DEFAULT_PROGRESS_STATE,
        ...(data.progress_data as Partial<UserProgressState>),
      },
      error: null,
    };
  } catch (err) {
    return { data: null, error: err instanceof Error ? err.message : 'Network error' };
  }
}

export async function pushCloudProgress(
  client: SupabaseClient,
  user: User,
  state: UserProgressState
): Promise<{ error: string | null }> {
  if (typeof navigator !== 'undefined' && !navigator.onLine) {
    return { error: 'Offline: changes saved locally and will sync when back online.' };
  }

  try {
    const { error } = await client.from('sql_lab_progress').upsert(
      {
        user_id: user.id,
        progress_data: state,
        updated_at: state.updatedAt || new Date().toISOString(),
      },
      { onConflict: 'user_id' }
    );
    if (error) return { error: error.message };
    return { error: null };
  } catch (err) {
    return { error: err instanceof Error ? err.message : 'Sync failed' };
  }
}
