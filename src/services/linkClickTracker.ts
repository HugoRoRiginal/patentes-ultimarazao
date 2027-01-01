import {
  doc,
  getDoc,
  runTransaction,
  serverTimestamp,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from './firebase';
import { isAnalyticsEnabled } from './analyticsConsent';
import type { CommunityLinkItem } from '../data/community';

export type CommunityLinkId = CommunityLinkItem['id'];

export const TRACKED_LINK_IDS: readonly CommunityLinkId[] = [
  'goe',
  'fbgrupo',
  'quartel',
  'tiktok',
  'discord',
  'github',
  'airsoft',
] as const;

export type LinkClickCounts = Record<CommunityLinkId, number>;
export type LinkClicksStatus = 'loading' | 'ready' | 'offline' | 'error';

export interface LinkClicksSnapshot {
  counts: LinkClickCounts;
  totalClicks: number;
  status: LinkClicksStatus;
  isRefreshing: boolean;
  updatedAt: Date | null;
}

const LINK_CLICKS_COLLECTION = 'linkClicks';
const LINK_CLICK_MARKERS_COLLECTION = 'linkClickMarkers';
const CACHE_KEY = 'postospt:link-clicks-cache-v1';

const EMPTY_COUNTS: LinkClickCounts = {
  goe: 0,
  fbgrupo: 0,
  quartel: 0,
  tiktok: 0,
  discord: 0,
  github: 0,
  airsoft: 0,
};

function toSafeInt(value: unknown): number {
  if (typeof value === 'number' && Number.isInteger(value) && value >= 0) {
    return value;
  }
  return 0;
}

function generateClickId(): string {
  const bytes = new Uint8Array(16);
  if (typeof crypto !== 'undefined' && typeof crypto.getRandomValues === 'function') {
    crypto.getRandomValues(bytes);
  } else {
    for (let i = 0; i < bytes.length; i += 1) {
      bytes[i] = Math.floor(Math.random() * 256);
    }
  }
  return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
}

function readCache(): { counts: LinkClickCounts; updatedAt: Date | null } | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as {
      counts?: Partial<Record<CommunityLinkId, unknown>>;
      updatedAt?: string | null;
    };
    const counts: LinkClickCounts = { ...EMPTY_COUNTS };
    for (const id of TRACKED_LINK_IDS) {
      counts[id] = toSafeInt(parsed.counts?.[id]);
    }
    const updatedAt =
      parsed.updatedAt && !Number.isNaN(Date.parse(parsed.updatedAt))
        ? new Date(parsed.updatedAt)
        : null;
    return { counts, updatedAt };
  } catch {
    return null;
  }
}

function writeCache(counts: LinkClickCounts, updatedAt: Date): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(
      CACHE_KEY,
      JSON.stringify({ counts, updatedAt: updatedAt.toISOString() })
    );
  } catch {
    // Ignore storage errors
  }
}

function sumCounts(counts: LinkClickCounts): number {
  return TRACKED_LINK_IDS.reduce((sum, id) => sum + counts[id], 0);
}

const initialCache = typeof window !== 'undefined' ? readCache() : null;

let currentState: LinkClicksSnapshot = {
  counts: initialCache?.counts ?? { ...EMPTY_COUNTS },
  totalClicks: sumCounts(initialCache?.counts ?? EMPTY_COUNTS),
  status: 'loading',
  isRefreshing: false,
  updatedAt: initialCache?.updatedAt ?? null,
};

const listeners = new Set<(state: LinkClicksSnapshot) => void>();

function emit(next: LinkClicksSnapshot): void {
  currentState = next;
  for (const listener of listeners) {
    listener(currentState);
  }
}

export function getLinkClicksState(): LinkClicksSnapshot {
  return currentState;
}

export function subscribeLinkClicks(
  listener: (state: LinkClicksSnapshot) => void
): () => void {
  listeners.add(listener);
  listener(currentState);
  return () => {
    listeners.delete(listener);
  };
}

let fetchInFlight: Promise<LinkClicksSnapshot> | null = null;

export async function fetchLinkClicks(): Promise<LinkClicksSnapshot> {
  if (fetchInFlight) return fetchInFlight;

  if (typeof navigator !== 'undefined' && !navigator.onLine) {
    const cached = readCache();
    const counts = cached?.counts ?? currentState.counts;
    const snap: LinkClicksSnapshot = {
      counts,
      totalClicks: sumCounts(counts),
      status: 'offline',
      isRefreshing: false,
      updatedAt: cached?.updatedAt ?? currentState.updatedAt,
    };
    emit(snap);
    return snap;
  }

  emit({ ...currentState, isRefreshing: true });

  fetchInFlight = (async () => {
    try {
      const snaps = await Promise.all(
        TRACKED_LINK_IDS.map((id) => getDoc(doc(db, LINK_CLICKS_COLLECTION, id)))
      );

      const counts: LinkClickCounts = { ...EMPTY_COUNTS };
      snaps.forEach((snap, idx) => {
        const id = TRACKED_LINK_IDS[idx];
        counts[id] = snap.exists() ? toSafeInt(snap.data()?.clicks) : 0;
      });

      const now = new Date();
      writeCache(counts, now);
      const result: LinkClicksSnapshot = {
        counts,
        totalClicks: sumCounts(counts),
        status: 'ready',
        isRefreshing: false,
        updatedAt: now,
      };
      emit(result);
      return result;
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      const offline =
        (typeof navigator !== 'undefined' && !navigator.onLine) ||
        message.includes('offline') ||
        message.includes('network') ||
        message.includes('unavailable');

      const result: LinkClicksSnapshot = {
        ...currentState,
        status: offline ? 'offline' : 'error',
        isRefreshing: false,
      };
      emit(result);

      if (!offline) {
        try {
          handleFirestoreError(error, OperationType.GET, LINK_CLICKS_COLLECTION);
        } catch {
          // Keep dashboard responsive
        }
      }
      return result;
    } finally {
      fetchInFlight = null;
    }
  })();

  return fetchInFlight;
}

export async function recordCommunityLinkClick(linkId: CommunityLinkId): Promise<void> {
  if (typeof window === 'undefined') return;
  if (!isAnalyticsEnabled()) return;

  // Optimistic local update for immediate feedback if user opens Sondagens e Estatísticas right after
  const optimisticCounts: LinkClickCounts = {
    ...currentState.counts,
    [linkId]: currentState.counts[linkId] + 1,
  };
  emit({
    ...currentState,
    counts: optimisticCounts,
    totalClicks: sumCounts(optimisticCounts),
  });

  if (typeof navigator !== 'undefined' && !navigator.onLine) {
    return;
  }

  const clickId = generateClickId();
  const linkRef = doc(db, LINK_CLICKS_COLLECTION, linkId);
  const markerRef = doc(db, LINK_CLICK_MARKERS_COLLECTION, clickId);

  try {
    const updatedClicks = await runTransaction(db, async (tx) => {
      // CRITICAL: Never call tx.get(markerRef) because /linkClickMarkers/{clickId}
      // denies reads (allow get: if false).
      const linkSnap = await tx.get(linkRef);

      tx.set(markerRef, {
        linkId,
        createdAt: serverTimestamp(),
      });

      if (!linkSnap.exists()) {
        tx.set(linkRef, {
          clicks: 1,
          lastClickId: clickId,
          updatedAt: serverTimestamp(),
        });
        return 1;
      }

      const next = toSafeInt(linkSnap.data()?.clicks) + 1;
      tx.update(linkRef, {
        clicks: next,
        lastClickId: clickId,
        updatedAt: serverTimestamp(),
      });
      return next;
    });

    const syncedCounts: LinkClickCounts = {
      ...currentState.counts,
      [linkId]: updatedClicks,
    };
    const now = new Date();
    writeCache(syncedCounts, now);
    emit({
      ...currentState,
      counts: syncedCounts,
      totalClicks: sumCounts(syncedCounts),
      status: 'ready',
      updatedAt: now,
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    const offline =
      (typeof navigator !== 'undefined' && !navigator.onLine) ||
      message.includes('offline') ||
      message.includes('unavailable');
    if (!offline) {
      try {
        handleFirestoreError(
          error,
          OperationType.WRITE,
          `${LINK_CLICKS_COLLECTION}/${linkId}+${LINK_CLICK_MARKERS_COLLECTION}/${clickId}`
        );
      } catch {
        // Non-blocking outbound analytics
      }
    }
  }
}
