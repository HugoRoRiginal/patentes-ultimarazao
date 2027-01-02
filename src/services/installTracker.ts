import {
  doc,
  getDoc,
  runTransaction,
  serverTimestamp,
  type Timestamp,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from './firebase';
import { isAnalyticsEnabled, subscribeAnalyticsConsent } from './analyticsConsent';

export type InstallPlatform = 'android' | 'ios' | 'desktop' | 'other';
export type InstallSource = 'appinstalled' | 'standalone';
export type InstallStatsStatus = 'loading' | 'ready' | 'offline' | 'error';

export interface InstallStatsSnapshot {
  count: number | null;
  status: InstallStatsStatus;
  updatedAt: Date | null;
  thisDeviceRecorded: boolean;
  isStandalone: boolean;
  isRefreshing: boolean;
}

const STATS_COLLECTION = 'stats';
const STATS_DOC_ID = 'app';
const STATS_PATH = `${STATS_COLLECTION}/${STATS_DOC_ID}`;
const INSTALLS_COLLECTION = 'installs';

const STORAGE_INSTALL_ID_KEY = 'postospt:install-id';
const STORAGE_INSTALL_RECORDED_KEY = 'postospt:install-recorded';
const STORAGE_INSTALL_PENDING_KEY = 'postospt:install-pending-source';
const STORAGE_COUNT_CACHE_KEY = 'postospt:install-count-cache';

const VALID_ID_REGEX = /^[a-zA-Z0-9_-]{16,64}$/;

function safeGetStorage(key: string): string | null {
  if (typeof window === 'undefined') return null;
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

function safeSetStorage(key: string, value: string): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(key, value);
  } catch {
    // Ignore storage quota or privacy-mode errors
  }
}

function safeRemoveStorage(key: string): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.removeItem(key);
  } catch {
    // Ignore storage errors
  }
}

function readCachedCount(): { count: number; updatedAt: Date | null } | null {
  const raw = safeGetStorage(STORAGE_COUNT_CACHE_KEY);
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as { count?: unknown; updatedAt?: unknown };
    if (
      typeof parsed.count === 'number' &&
      Number.isInteger(parsed.count) &&
      parsed.count >= 0
    ) {
      const updatedAt =
        typeof parsed.updatedAt === 'string' && !Number.isNaN(Date.parse(parsed.updatedAt))
          ? new Date(parsed.updatedAt)
          : null;
      return { count: parsed.count, updatedAt };
    }
  } catch {
    // Ignore malformed cache
  }
  return null;
}

function writeCachedCount(count: number, updatedAt: Date | null): void {
  safeSetStorage(
    STORAGE_COUNT_CACHE_KEY,
    JSON.stringify({
      count,
      updatedAt: updatedAt ? updatedAt.toISOString() : null,
    })
  );
}

function generateInstallId(): string {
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

function getOrCreateInstallId(): string {
  const existing = safeGetStorage(STORAGE_INSTALL_ID_KEY);
  if (existing && VALID_ID_REGEX.test(existing)) {
    return existing;
  }
  const fresh = generateInstallId();
  safeSetStorage(STORAGE_INSTALL_ID_KEY, fresh);
  return fresh;
}

function detectPlatform(): InstallPlatform {
  if (typeof navigator === 'undefined') return 'other';
  const ua = navigator.userAgent.toLowerCase();
  if (/android/.test(ua)) return 'android';
  if (/iphone|ipad|ipod/.test(ua)) return 'ios';
  if (/macintosh/.test(ua) && navigator.maxTouchPoints > 1) return 'ios';
  if (/windows|macintosh|linux|cros/.test(ua)) return 'desktop';
  return 'other';
}

export function isRunningInstalled(): boolean {
  if (typeof window === 'undefined') return false;
  const nav = window.navigator as Navigator & { standalone?: boolean };
  return (
    window.matchMedia('(display-mode: standalone)').matches ||
    window.matchMedia('(display-mode: fullscreen)').matches ||
    window.matchMedia('(display-mode: minimal-ui)').matches ||
    nav.standalone === true ||
    document.referrer.startsWith('android-app://')
  );
}

function isDeviceRecorded(): boolean {
  return safeGetStorage(STORAGE_INSTALL_RECORDED_KEY) === '1';
}

function getPendingSource(): InstallSource | null {
  const raw = safeGetStorage(STORAGE_INSTALL_PENDING_KEY);
  if (raw === 'appinstalled' || raw === 'standalone') {
    return raw;
  }
  return null;
}

function parseTimestamp(value: unknown): Date | null {
  if (!value) return null;
  if (typeof value === 'object' && 'toDate' in value && typeof (value as Timestamp).toDate === 'function') {
    const dt = (value as Timestamp).toDate();
    return Number.isNaN(dt.getTime()) ? null : dt;
  }
  return null;
}

const initialCache = typeof window !== 'undefined' ? readCachedCount() : null;

let currentState: InstallStatsSnapshot = {
  count: initialCache?.count ?? null,
  status: 'loading',
  updatedAt: initialCache?.updatedAt ?? null,
  thisDeviceRecorded: typeof window !== 'undefined' ? isDeviceRecorded() : false,
  isStandalone: typeof window !== 'undefined' ? isRunningInstalled() : false,
  isRefreshing: false,
};

const listeners = new Set<(state: InstallStatsSnapshot) => void>();

function emit(patch: Partial<InstallStatsSnapshot>): void {
  currentState = { ...currentState, ...patch };
  for (const listener of listeners) {
    listener(currentState);
  }
}

export function getInstallStatsState(): InstallStatsSnapshot {
  return currentState;
}

export function subscribeInstallStats(
  listener: (state: InstallStatsSnapshot) => void
): () => void {
  listeners.add(listener);
  listener(currentState);
  return () => {
    listeners.delete(listener);
  };
}

let fetchInFlight: Promise<number | null> | null = null;
let recordInFlight: Promise<boolean> | null = null;
let trackingCleanup: (() => void) | null = null;

export async function fetchInstallCount(): Promise<number | null> {
  if (fetchInFlight) return fetchInFlight;

  if (typeof navigator !== 'undefined' && !navigator.onLine) {
    const cached = readCachedCount();
    emit({
      count: cached?.count ?? currentState.count,
      updatedAt: cached?.updatedAt ?? currentState.updatedAt,
      status: 'offline',
      isRefreshing: false,
      thisDeviceRecorded: isDeviceRecorded(),
      isStandalone: isRunningInstalled(),
    });
    return cached?.count ?? currentState.count;
  }

  emit({
    isRefreshing: true,
    status: currentState.count === null ? 'loading' : currentState.status,
  });

  fetchInFlight = (async () => {
    try {
      const snap = await getDoc(doc(db, STATS_COLLECTION, STATS_DOC_ID));

      if (!snap.exists()) {
        writeCachedCount(0, null);
        emit({
          count: 0,
          updatedAt: null,
          status: 'ready',
          isRefreshing: false,
          thisDeviceRecorded: isDeviceRecorded(),
          isStandalone: isRunningInstalled(),
        });
        return 0;
      }

      const data = snap.data();
      const rawCount = data?.installCount;
      const count =
        typeof rawCount === 'number' && Number.isInteger(rawCount) && rawCount >= 0
          ? rawCount
          : 0;
      const updatedAt = parseTimestamp(data?.updatedAt);

      writeCachedCount(count, updatedAt);
      emit({
        count,
        updatedAt,
        status: 'ready',
        isRefreshing: false,
        thisDeviceRecorded: isDeviceRecorded(),
        isStandalone: isRunningInstalled(),
      });
      return count;
    } catch (error) {
      const offline =
        (typeof navigator !== 'undefined' && !navigator.onLine) ||
        (error instanceof Error &&
          (error.message.includes('offline') || error.message.includes('network')));

      if (offline) {
        emit({
          status: 'offline',
          isRefreshing: false,
          thisDeviceRecorded: isDeviceRecorded(),
          isStandalone: isRunningInstalled(),
        });
        return currentState.count;
      }

      emit({
        status: 'error',
        isRefreshing: false,
        thisDeviceRecorded: isDeviceRecorded(),
        isStandalone: isRunningInstalled(),
      });

      try {
        handleFirestoreError(error, OperationType.GET, STATS_PATH);
      } catch {
        // Error context already logged by handleFirestoreError; keep UI responsive
      }
      return currentState.count;
    } finally {
      fetchInFlight = null;
    }
  })();

  return fetchInFlight;
}

export async function recordInstallIfNeeded(
  source: InstallSource
): Promise<boolean> {
  if (typeof window === 'undefined') return false;
  if (!isAnalyticsEnabled()) return false;

  if (isDeviceRecorded()) {
    safeRemoveStorage(STORAGE_INSTALL_PENDING_KEY);
    emit({ thisDeviceRecorded: true, isStandalone: isRunningInstalled() });
    return true;
  }

  // Persist pending intent so offline installs sync automatically when back online.
  safeSetStorage(STORAGE_INSTALL_PENDING_KEY, source);

  if (typeof navigator !== 'undefined' && !navigator.onLine) {
    emit({ status: 'offline', isStandalone: isRunningInstalled() });
    return false;
  }

  if (recordInFlight) return recordInFlight;

  const installId = getOrCreateInstallId();
  const platform = detectPlatform();
  const statsRef = doc(db, STATS_COLLECTION, STATS_DOC_ID);
  const installRef = doc(db, INSTALLS_COLLECTION, installId);

  recordInFlight = (async () => {
    try {
      const nextCount = await runTransaction(db, async (tx) => {
        // CRITICAL: Never call tx.get(installRef) because /installs/{installId}
        // strictly denies reads (allow get: if false). Only read /stats/app.
        const statsSnap = await tx.get(statsRef);

        if (!statsSnap.exists()) {
          tx.set(installRef, {
            platform,
            source,
            createdAt: serverTimestamp(),
          });
          tx.set(statsRef, {
            installCount: 1,
            lastInstallId: installId,
            updatedAt: serverTimestamp(),
          });
          return 1;
        }

        const rawCurrent = statsSnap.data()?.installCount;
        if (typeof rawCurrent !== 'number' || !Number.isInteger(rawCurrent) || rawCurrent < 0) {
          throw new Error('Valor inválido no contador de instalações.');
        }

        const incremented = rawCurrent + 1;
        tx.set(installRef, {
          platform,
          source,
          createdAt: serverTimestamp(),
        });
        tx.update(statsRef, {
          installCount: incremented,
          lastInstallId: installId,
          updatedAt: serverTimestamp(),
        });
        return incremented;
      });

      const now = new Date();
      safeSetStorage(STORAGE_INSTALL_RECORDED_KEY, '1');
      safeRemoveStorage(STORAGE_INSTALL_PENDING_KEY);
      writeCachedCount(nextCount, now);

      emit({
        count: nextCount,
        updatedAt: now,
        status: 'ready',
        isRefreshing: false,
        thisDeviceRecorded: true,
        isStandalone: isRunningInstalled() || source === 'appinstalled',
      });
      return true;
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      const offline =
        (typeof navigator !== 'undefined' && !navigator.onLine) ||
        message.includes('offline') ||
        message.includes('unavailable');

      if (offline) {
        emit({ status: 'offline' });
        return false;
      }

      emit({
        status: currentState.count === null ? 'error' : currentState.status,
        isRefreshing: false,
      });

      try {
        handleFirestoreError(
          error,
          OperationType.WRITE,
          `${STATS_PATH}+${INSTALLS_COLLECTION}/${installId}`
        );
      } catch {
        // Logged structured Firestore error; keep pending flag for retry if transient
      }
      return false;
    } finally {
      recordInFlight = null;
    }
  })();

  return recordInFlight;
}

export function initInstallTracking(): () => void {
  if (typeof window === 'undefined') return () => {};

  if (trackingCleanup) {
    return trackingCleanup;
  }

  const standalone = isRunningInstalled();
  emit({
    isStandalone: standalone,
    thisDeviceRecorded: isDeviceRecorded(),
  });

  const pending = getPendingSource();
  if (isAnalyticsEnabled() && standalone && !isDeviceRecorded()) {
    void recordInstallIfNeeded('standalone');
  } else if (isAnalyticsEnabled() && pending && !isDeviceRecorded()) {
    void recordInstallIfNeeded(pending);
  }

  const handleAppInstalled = () => {
    emit({ isStandalone: true });
    void recordInstallIfNeeded('appinstalled');
  };

  const handleOnline = () => {
    const retrySource = getPendingSource() ?? (isRunningInstalled() ? 'standalone' : null);
    if (isAnalyticsEnabled() && retrySource && !isDeviceRecorded()) {
      void recordInstallIfNeeded(retrySource);
    }
  };

  const displayModeQueries = [
    window.matchMedia('(display-mode: standalone)'),
    window.matchMedia('(display-mode: fullscreen)'),
    window.matchMedia('(display-mode: minimal-ui)'),
  ];
  const handleDisplayModeChange = () => {
    const nowStandalone = isRunningInstalled();
    emit({ isStandalone: nowStandalone });
    if (nowStandalone && isAnalyticsEnabled() && !isDeviceRecorded()) {
      void recordInstallIfNeeded('standalone');
    }
  };

  const unsubConsent = subscribeAnalyticsConsent((enabled) => {
    if (!enabled || isDeviceRecorded()) return;
    const retrySource = getPendingSource() ?? (isRunningInstalled() ? 'standalone' : null);
    if (retrySource) {
      void recordInstallIfNeeded(retrySource);
    }
  });

  window.addEventListener('appinstalled', handleAppInstalled);
  window.addEventListener('online', handleOnline);
  for (const mq of displayModeQueries) {
    mq.addEventListener?.('change', handleDisplayModeChange);
  }

  trackingCleanup = () => {
    window.removeEventListener('appinstalled', handleAppInstalled);
    window.removeEventListener('online', handleOnline);
    for (const mq of displayModeQueries) {
      mq.removeEventListener?.('change', handleDisplayModeChange);
    }
    unsubConsent();
    trackingCleanup = null;
  };

  return trackingCleanup;
}
