import { AlertTriangle, Check, CloudOff, HardDrive, RefreshCw, Sparkles } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useWorkspace } from '../contexts/WorkspaceContext';

export function SyncIndicator() {
  const { isLocalMode } = useAuth();
  const {
    isOnline,
    syncStatus,
    pendingCount,
    lastError,
    lastSyncedToast,
    conflicts,
    retrySync,
    resolveConflict,
  } = useWorkspace();

  return (
    <div className="flex items-center gap-2">
      {isLocalMode ? (
        <span
          title="Saved locally in this browser. Configure Supabase .env for cloud sync."
          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-amber-500/15 text-amber-500 border border-amber-500/30"
        >
          <HardDrive className="w-3.5 h-3.5" />
          Local Mode · Browser Only
        </span>
      ) : !isOnline || syncStatus === 'offline' ? (
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-amber-500/15 text-amber-400 border border-amber-500/30">
          <CloudOff className="w-3.5 h-3.5" />
          Offline{pendingCount > 0 ? ` · ${pendingCount} queued` : ''}
        </span>
      ) : syncStatus === 'saving' ? (
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-[var(--kz-accent-soft)] text-[var(--kz-accent)] border border-[var(--kz-border)]">
          <RefreshCw className="w-3.5 h-3.5 animate-spin" />
          Saving...
        </span>
      ) : syncStatus === 'error' ? (
        <button
          type="button"
          onClick={() => void retrySync()}
          title={lastError ?? 'Click to retry saving'}
          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-rose-500/15 text-rose-400 border border-rose-500/30 hover:bg-rose-500/25 transition cursor-pointer"
        >
          <AlertTriangle className="w-3.5 h-3.5" />
          Couldn&apos;t save · Retry
        </button>
      ) : (
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium text-[var(--kz-text-muted)] border border-[var(--kz-border)] bg-[var(--kz-surface)]">
          <Check className="w-3.5 h-3.5 text-[var(--kz-success)]" />
          Saved
        </span>
      )}

      {lastSyncedToast && (
        <span className="hidden md:inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
          <Sparkles className="w-3 h-3" />
          {lastSyncedToast}
        </span>
      )}

      {conflicts.length > 0 && (
        <div className="fixed bottom-4 right-4 z-50 max-w-md kz-card p-4 border-amber-500/40">
          <div className="flex items-start gap-2.5">
            <AlertTriangle className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
            <div className="flex-1 text-xs space-y-2">
              <p className="font-semibold text-sm">Sync conflict detected</p>
              <p className="text-[var(--kz-text-muted)]">
                An offline edit on <strong>{conflicts[0].table}</strong> conflicted with a newer
                cloud update from another device. Choose which version to keep:
              </p>
              <div className="flex gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => void resolveConflict(conflicts[0].id, 'local')}
                  className="px-3 py-1.5 rounded-lg kz-btn-primary text-xs font-medium cursor-pointer"
                >
                  Keep My Offline Edit
                </button>
                <button
                  type="button"
                  onClick={() => void resolveConflict(conflicts[0].id, 'remote')}
                  className="px-3 py-1.5 rounded-lg border border-[var(--kz-border)] text-xs font-medium hover:bg-[var(--kz-surface-hover)] cursor-pointer"
                >
                  Use Cloud Version
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
