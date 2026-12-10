import React, { useState } from 'react';
import { X, Cloud, CloudOff, Download, Upload, RefreshCw, LogOut } from 'lucide-react';
import { UserProgressState } from '../data/types';
import { SyncStatus } from '../utils/persistence';

interface CloudSyncModalProps {
  open: boolean;
  onClose: () => void;
  syncStatus: SyncStatus;
  progress: UserProgressState;
  onSignIn: (email: string, password: string) => Promise<string | null>;
  onSignUp: (email: string, password: string) => Promise<string | null>;
  onSignOut: () => Promise<void>;
  onSyncNow: () => Promise<void>;
  onImportProgress: (imported: UserProgressState) => void;
}

export const CloudSyncModal: React.FC<CloudSyncModalProps> = ({
  open,
  onClose,
  syncStatus,
  progress,
  onSignIn,
  onSignUp,
  onSignOut,
  onSyncNow,
  onImportProgress,
}) => {
  const [authMode, setAuthMode] = useState<'signin' | 'signup'>('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [authMessage, setAuthMessage] = useState<string | null>(null);
  const [authBusy, setAuthBusy] = useState(false);

  if (!open) return null;

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthBusy(true);
    setAuthMessage(null);
    try {
      const err =
        authMode === 'signin'
          ? await onSignIn(email.trim(), password)
          : await onSignUp(email.trim(), password);
      if (err) {
        setAuthMessage(err);
      } else if (authMode === 'signup') {
        setAuthMessage('Account created! Check your email if confirmation is enabled, or sync now.');
      } else {
        setAuthMessage('Signed in and synced successfully.');
      }
    } finally {
      setAuthBusy(false);
    }
  };

  const handleExportJson = () => {
    const blob = new Blob([JSON.stringify(progress, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `sql-revision-lab-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImportJson = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result)) as UserProgressState;
        if (parsed && typeof parsed === 'object' && parsed.topicStatuses) {
          onImportProgress(parsed);
          setAuthMessage('Backup imported and merged cleanly (newer timestamps preserved).');
        } else {
          setAuthMessage('Invalid backup file format.');
        }
      } catch {
        setAuthMessage('Could not parse JSON backup file.');
      }
    };
    reader.readAsText(file);
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/60 flex items-center justify-center p-4">
      <div className="w-full max-w-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg overflow-hidden max-h-[90vh] flex flex-col">
        <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-2 text-sm font-semibold text-slate-900 dark:text-white">
            {syncStatus.mode === 'cloud_authenticated' ? (
              <Cloud className="w-4 h-4 text-emerald-600" />
            ) : (
              <CloudOff className="w-4 h-4 text-slate-500" />
            )}
            Progress Sync & Backup
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 cursor-pointer"
            aria-label="Close modal"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 overflow-y-auto space-y-5 text-xs">
          {/* Current Status Banner */}
          <div className="p-3.5 rounded-md bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-1">
            <div className="font-semibold text-slate-900 dark:text-white">
              {syncStatus.mode === 'cloud_authenticated'
                ? `Cloud Sync Active (${syncStatus.userEmail})`
                : syncStatus.mode === 'cloud_ready'
                  ? 'Cloud Sync Available — Sign in to sync across devices'
                  : 'Local-First Mode (Saved in Browser)'}
            </div>
            <p className="text-slate-600 dark:text-slate-400 leading-relaxed">
              {syncStatus.mode === 'local_only'
                ? 'Your curriculum progress, solved drills, and mistakes log are saved automatically in your browser. Use JSON export/import below to transfer your backup anytime.'
                : syncStatus.lastSyncedAt
                  ? `Last synced: ${new Date(syncStatus.lastSyncedAt).toLocaleString()} · Timestamp conflict protection enabled.`
                  : 'Sign in or create an account below to back up and sync your SQL progress across devices.'}
            </p>
            {syncStatus.error && (
              <div className="text-rose-600 dark:text-rose-400 font-medium pt-1">
                Sync notice: {syncStatus.error}
              </div>
            )}
          </div>

          {/* Local JSON Backup & Restore */}
          <div className="space-y-2">
            <h3 className="font-semibold text-slate-900 dark:text-white">
              Portable Progress Backup (JSON)
            </h3>
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={handleExportJson}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-md hover:bg-slate-50 cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                Export Progress JSON
              </button>
              <label className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-md hover:bg-slate-50 cursor-pointer">
                <Upload className="w-3.5 h-3.5" />
                Import & Merge Backup
                <input type="file" accept=".json" onChange={handleImportJson} className="hidden" />
              </label>
            </div>
          </div>

          {/* Account Authentication (Shown only when backend cloud auth is configured) */}
          {syncStatus.mode !== 'local_only' && (
            <div className="space-y-3 pt-3 border-t border-slate-100 dark:border-slate-800">
              <h3 className="font-semibold text-slate-900 dark:text-white">
                Cloud Account Sync
              </h3>
              {syncStatus.mode === 'cloud_authenticated' ? (
                <div className="flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    disabled={syncStatus.syncing}
                    onClick={() => void onSyncNow()}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 font-semibold text-white bg-emerald-600 hover:bg-emerald-700 rounded-md cursor-pointer"
                  >
                    <RefreshCw className={`w-3.5 h-3.5 ${syncStatus.syncing ? 'animate-spin' : ''}`} />
                    {syncStatus.syncing ? 'Syncing...' : 'Sync Now'}
                  </button>
                  <button
                    type="button"
                    onClick={() => void onSignOut()}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 font-medium text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-slate-800 rounded-md cursor-pointer"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    Sign Out
                  </button>
                </div>
              ) : (
                <form onSubmit={handleAuthSubmit} className="space-y-3">
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setAuthMode('signin')}
                      className={`px-3 py-1 rounded font-medium cursor-pointer ${
                        authMode === 'signin'
                          ? 'bg-blue-600 text-white'
                          : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      Sign In
                    </button>
                    <button
                      type="button"
                      onClick={() => setAuthMode('signup')}
                      className={`px-3 py-1 rounded font-medium cursor-pointer ${
                        authMode === 'signup'
                          ? 'bg-blue-600 text-white'
                          : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      Create Account
                    </button>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="Email address"
                      className="px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-md"
                    />
                    <input
                      type="password"
                      required
                      minLength={6}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Password (min 6 chars)"
                      className="px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-md"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={authBusy}
                    className="px-4 py-2 font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-md cursor-pointer"
                  >
                    {authBusy
                      ? 'Authenticating...'
                      : authMode === 'signin'
                        ? 'Sign In & Sync'
                        : 'Create Account'}
                  </button>
                </form>
              )}
            </div>
          )}

          {authMessage && (
            <div className="p-3 rounded-md bg-blue-50 dark:bg-blue-950/30 text-blue-800 dark:text-blue-200">
              {authMessage}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
