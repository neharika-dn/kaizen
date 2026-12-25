import { getSupabaseClient } from './supabase';
import type { SyncConflict } from '../types/kaizen';

export type SyncOp = 'upsert' | 'delete';

export interface QueuedMutation {
  id: string;
  table: string;
  op: SyncOp;
  recordId: string;
  payload: Record<string, unknown>;
  expectedServerUpdatedAt?: string | null;
  enqueuedAt: string;
  retries: number;
}

const OUTBOX_PREFIX = 'kaizen_outbox_';
const CACHE_PREFIX = 'kaizen_cache_';

export function loadOutbox(userId: string): QueuedMutation[] {
  try {
    const raw = localStorage.getItem(`${OUTBOX_PREFIX}${userId}`);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveOutbox(userId: string, items: QueuedMutation[]) {
  try {
    localStorage.setItem(`${OUTBOX_PREFIX}${userId}`, JSON.stringify(items));
  } catch {
    // Ignore storage quota errors safely
  }
}

export function loadLocalCache<T>(userId: string): T | null {
  try {
    const raw = localStorage.getItem(`${CACHE_PREFIX}${userId}`);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
}

export function saveLocalCache(userId: string, snapshot: unknown) {
  try {
    localStorage.setItem(`${CACHE_PREFIX}${userId}`, JSON.stringify(snapshot));
  } catch {
    // Ignore storage quota errors safely
  }
}

export function mergeMutationIntoOutbox(
  existing: QueuedMutation[],
  incoming: QueuedMutation
): QueuedMutation[] {
  // Collapse multiple upserts or delete overriding upsert for the same table + recordId
  const filtered = existing.filter(
    (m) => !(m.table === incoming.table && m.recordId === incoming.recordId)
  );
  // Keep original expectedServerUpdatedAt if an earlier upsert already existed
  const prev = existing.find(
    (m) => m.table === incoming.table && m.recordId === incoming.recordId && m.op === 'upsert'
  );
  if (prev && incoming.op === 'upsert' && prev.expectedServerUpdatedAt !== undefined) {
    incoming = { ...incoming, expectedServerUpdatedAt: prev.expectedServerUpdatedAt };
  }
  return [...filtered, incoming];
}

export interface FlushResult {
  remaining: QueuedMutation[];
  syncedCount: number;
  conflicts: SyncConflict[];
  hadError: boolean;
  errorMessage?: string;
}

export async function flushOutbox(
  userId: string,
  queue: QueuedMutation[]
): Promise<FlushResult> {
  const supabase = getSupabaseClient();
  if (!supabase || typeof navigator !== 'undefined' && !navigator.onLine) {
    return { remaining: queue, syncedCount: 0, conflicts: [], hadError: false };
  }

  let remaining: QueuedMutation[] = [...queue];
  let syncedCount = 0;
  const conflicts: SyncConflict[] = [];
  let hadError = false;
  let errorMessage: string | undefined;

  for (const item of queue) {
    try {
      if (item.op === 'delete') {
        const { error } = await supabase
          .from(item.table)
          .delete()
          .eq('id', item.recordId);
        if (error) throw error;
      } else {
        // Conflict check when expectedServerUpdatedAt is known
        if (item.expectedServerUpdatedAt) {
          const { data: remoteRow, error: checkErr } = await supabase
            .from(item.table)
            .select('*')
            .eq('id', item.recordId)
            .maybeSingle();
          if (checkErr) throw checkErr;
          if (
            remoteRow &&
            remoteRow.updated_at &&
            new Date(remoteRow.updated_at).getTime() >
              new Date(item.expectedServerUpdatedAt).getTime() + 1500
          ) {
            conflicts.push({
              id: `${item.table}:${item.recordId}`,
              table: item.table,
              recordId: item.recordId,
              localPayload: item.payload,
              remotePayload: remoteRow as Record<string, unknown>,
              detectedAt: new Date().toISOString(),
            });
            remaining = remaining.filter((q) => q.id !== item.id);
            continue;
          }
        }

        const cleanPayload = { ...item.payload };
        delete cleanPayload.updated_at;
        const { error } = await supabase
          .from(item.table)
          .upsert(cleanPayload, { onConflict: 'id' });
        if (error) throw error;
      }

      remaining = remaining.filter((q) => q.id !== item.id);
      syncedCount += 1;
    } catch (err) {
      hadError = true;
      errorMessage = err instanceof Error ? err.message : 'Sync failed';
      remaining = remaining.map((q) =>
        q.id === item.id ? { ...q, retries: q.retries + 1 } : q
      );
      break;
    }
  }

  saveOutbox(userId, remaining);
  return { remaining, syncedCount, conflicts, hadError, errorMessage };
}
