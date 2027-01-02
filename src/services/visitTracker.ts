import {
  doc,
  getDoc,
  runTransaction,
  serverTimestamp,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from './firebase';
import { isAnalyticsEnabled } from './analyticsConsent';

export const VISIT_COUNTRY_CODES = [
  'PT',
  'BR',
  'ES',
  'AO',
  'CV',
  'MZ',
  'GW',
  'ST',
  'TL',
  'FR',
  'IT',
  'DE',
  'CH',
  'GB',
  'US',
  'UA',
  'OTHER',
] as const;

export type VisitCountryCode = (typeof VISIT_COUNTRY_CODES)[number];
export type VisitStatsStatus = 'loading' | 'ready' | 'offline' | 'error';

export interface VisitDayEntry {
  dateKey: string;
  shortLabel: string;
  fullLabel: string;
  visits: number;
  liveVisits: number;
  baselineVisits: number;
  errors: number;
}

export interface VisitCountryEntry {
  code: VisitCountryCode;
  name: string;
  flag: string;
  visits: number;
  liveVisits: number;
  baselineVisits: number;
}

export interface VisitStatsSnapshot {
  status: VisitStatsStatus;
  isRefreshing: boolean;
  updatedAt: Date | null;
  totalVisits7d: number;
  totalErrors7d: number;
  busiestDay: VisitDayEntry | null;
  countriesCount: number;
  topCountry: VisitCountryEntry | null;
  dailySeries: VisitDayEntry[];
  countriesList: VisitCountryEntry[];
  liveVisitsTotal7d: number;
  baselineVisitsTotal7d: number;
  thisSessionRecorded: boolean;
}

export const COUNTRY_META: Readonly<
  Record<VisitCountryCode, { name: string; flag: string }>
> = {
  PT: { name: 'Portugal', flag: '🇵🇹' },
  BR: { name: 'Brasil', flag: '🇧🇷' },
  ES: { name: 'Espanha', flag: '🇪🇸' },
  AO: { name: 'Angola', flag: '🇦🇴' },
  CV: { name: 'Cabo Verde', flag: '🇨🇻' },
  MZ: { name: 'Moçambique', flag: '🇲🇿' },
  GW: { name: 'Guiné-Bissau', flag: '🇬🇼' },
  ST: { name: 'São Tomé e Príncipe', flag: '🇸🇹' },
  TL: { name: 'Timor-Leste', flag: '🇹🇱' },
  FR: { name: 'França', flag: '🇫🇷' },
  IT: { name: 'Itália', flag: '🇮🇹' },
  DE: { name: 'Alemanha', flag: '🇩🇪' },
  CH: { name: 'Suíça', flag: '🇨🇭' },
  GB: { name: 'Reino Unido', flag: '🇬🇧' },
  US: { name: 'Estados Unidos', flag: '🇺🇸' },
  UA: { name: 'Ucrânia', flag: '🇺🇦' },
  OTHER: { name: 'Outros países', flag: '🌍' },
};

// Historical baseline captured directly from the initial AI Studio report (Dec 26–27, 2026: 196 visits from Portugal).
// As new sessions open the app, live Firestore counts are added on top of these figures.
export const BASELINE_VISITS_BY_DAY: Readonly<Record<string, number>> = {
  '2026-12-26': 125,
  '2026-12-27': 71,
};

export const BASELINE_VISITS_BY_COUNTRY: Readonly<
  Partial<Record<VisitCountryCode, number>>
> = {
  PT: 196,
};

const VISIT_DAYS_COLLECTION = 'visitDays';
const VISIT_COUNTRIES_COLLECTION = 'visitCountries';
const VISIT_MARKERS_COLLECTION = 'visitMarkers';

const SESSION_RECORDED_KEY = 'postospt:visit-session-recorded';
const CACHE_KEY = 'postospt:visit-stats-cache-v1';

const SHORT_MONTHS_PT = [
  'jan',
  'fev',
  'mar',
  'abr',
  'mai',
  'jun',
  'jul',
  'ago',
  'set',
  'out',
  'nov',
  'dez',
];

const FULL_MONTHS_PT = [
  'janeiro',
  'fevereiro',
  'março',
  'abril',
  'maio',
  'junho',
  'julho',
  'agosto',
  'setembro',
  'outubro',
  'novembro',
  'dezembro',
];

function safeGetSession(key: string): string | null {
  if (typeof window === 'undefined') return null;
  try {
    return window.sessionStorage.getItem(key);
  } catch {
    return null;
  }
}

function safeSetSession(key: string, value: string): void {
  if (typeof window === 'undefined') return;
  try {
    window.sessionStorage.setItem(key, value);
  } catch {
    // Ignore privacy-mode or quota errors
  }
}

function safeGetLocal(key: string): string | null {
  if (typeof window === 'undefined') return null;
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

function safeSetLocal(key: string, value: string): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(key, value);
  } catch {
    // Ignore privacy-mode or quota errors
  }
}

function generateVisitId(): string {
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

export function getUtcDateKey(date: Date = new Date()): string {
  return date.toISOString().slice(0, 10);
}

function getLast7DateKeys(reference: Date = new Date()): string[] {
  const keys: string[] = [];
  const baseUtc = Date.UTC(
    reference.getUTCFullYear(),
    reference.getUTCMonth(),
    reference.getUTCDate()
  );
  for (let offset = 6; offset >= 0; offset -= 1) {
    const dt = new Date(baseUtc - offset * 86_400_000);
    keys.push(getUtcDateKey(dt));
  }
  return keys;
}

function formatDayLabels(dateKey: string): { shortLabel: string; fullLabel: string } {
  const parts = dateKey.split('-');
  const monthIdx = Number(parts[1]) - 1;
  const day = Number(parts[2]);
  if (Number.isNaN(monthIdx) || Number.isNaN(day) || monthIdx < 0 || monthIdx > 11) {
    return { shortLabel: dateKey, fullLabel: dateKey };
  }
  return {
    shortLabel: `${day} ${SHORT_MONTHS_PT[monthIdx]}`,
    fullLabel: `${day} de ${FULL_MONTHS_PT[monthIdx]}`,
  };
}

export function detectCoarseCountry(): VisitCountryCode {
  try {
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || '';
    if (
      tz === 'Europe/Lisbon' ||
      tz === 'Atlantic/Azores' ||
      tz === 'Atlantic/Madeira'
    ) {
      return 'PT';
    }
    if (
      tz.startsWith('America/Sao_Paulo') ||
      tz.startsWith('America/Fortaleza') ||
      tz.startsWith('America/Recife') ||
      tz.startsWith('America/Bahia') ||
      tz.startsWith('America/Manaus') ||
      tz.startsWith('America/Belem') ||
      tz.startsWith('America/Cuiaba') ||
      tz.startsWith('America/Porto_Velho') ||
      tz.startsWith('America/Boa_Vista') ||
      tz.startsWith('America/Rio_Branco') ||
      tz.startsWith('America/Noronha') ||
      tz.startsWith('America/Campo_Grande') ||
      tz.startsWith('America/Maceio') ||
      tz.startsWith('America/Araguaina') ||
      tz.startsWith('America/Santarem') ||
      tz.startsWith('America/Eirunepe')
    ) {
      return 'BR';
    }
    if (
      tz === 'Europe/Madrid' ||
      tz === 'Atlantic/Canary' ||
      tz === 'Africa/Ceuta'
    ) {
      return 'ES';
    }
    if (tz === 'Africa/Luanda') return 'AO';
    if (tz === 'Atlantic/Cape_Verde') return 'CV';
    if (tz === 'Africa/Maputo') return 'MZ';
    if (tz === 'Africa/Bissau') return 'GW';
    if (tz === 'Africa/Sao_Tome') return 'ST';
    if (tz === 'Asia/Dili') return 'TL';
    if (tz === 'Europe/Paris') return 'FR';
    if (tz === 'Europe/Rome') return 'IT';
    if (tz === 'Europe/Berlin' || tz === 'Europe/Busingen') return 'DE';
    if (tz === 'Europe/Zurich') return 'CH';
    if (tz === 'Europe/London') return 'GB';
    if (tz === 'Europe/Kyiv' || tz === 'Europe/Kiev') return 'UA';
    if (
      tz === 'America/New_York' ||
      tz === 'America/Chicago' ||
      tz === 'America/Denver' ||
      tz === 'America/Los_Angeles' ||
      tz === 'America/Phoenix' ||
      tz === 'America/Anchorage' ||
      tz === 'Pacific/Honolulu' ||
      tz === 'America/Detroit' ||
      tz.startsWith('America/Indiana/')
    ) {
      return 'US';
    }
  } catch {
    // Fallback to navigator.language
  }

  if (typeof navigator !== 'undefined') {
    const lang = (navigator.language || '').toLowerCase();
    if (lang.includes('-pt') || lang === 'pt') return 'PT';
    if (lang.includes('-br')) return 'BR';
    if (lang.includes('-es') || lang === 'es') return 'ES';
    if (lang.includes('-ao')) return 'AO';
    if (lang.includes('-mz')) return 'MZ';
    if (lang.includes('-fr')) return 'FR';
    if (lang.includes('-ch')) return 'CH';
    if (lang.includes('-gb')) return 'GB';
    if (lang.includes('-us')) return 'US';
  }

  return 'OTHER';
}

function toSafeInt(value: unknown): number {
  if (typeof value === 'number' && Number.isInteger(value) && value >= 0) {
    return value;
  }
  return 0;
}

function buildSnapshot(
  liveDays: Record<string, { visits: number; errors: number }>,
  liveCountries: Partial<Record<VisitCountryCode, number>>,
  status: VisitStatsStatus,
  updatedAt: Date | null,
  isRefreshing: boolean
): VisitStatsSnapshot {
  const dateKeys = getLast7DateKeys();
  const dailySeries: VisitDayEntry[] = dateKeys.map((dateKey) => {
    const { shortLabel, fullLabel } = formatDayLabels(dateKey);
    const live = liveDays[dateKey] ?? { visits: 0, errors: 0 };
    const baselineVisits = BASELINE_VISITS_BY_DAY[dateKey] ?? 0;
    return {
      dateKey,
      shortLabel,
      fullLabel,
      visits: baselineVisits + live.visits,
      liveVisits: live.visits,
      baselineVisits,
      errors: live.errors,
    };
  });

  const totalVisits7d = dailySeries.reduce((sum, d) => sum + d.visits, 0);
  const liveVisitsTotal7d = dailySeries.reduce((sum, d) => sum + d.liveVisits, 0);
  const baselineVisitsTotal7d = dailySeries.reduce(
    (sum, d) => sum + d.baselineVisits,
    0
  );
  const totalErrors7d = dailySeries.reduce((sum, d) => sum + d.errors, 0);

  let busiestDay: VisitDayEntry | null = null;
  for (const day of dailySeries) {
    if (day.visits <= 0) continue;
    if (!busiestDay || day.visits >= busiestDay.visits) {
      busiestDay = day;
    }
  }

  const countriesList: VisitCountryEntry[] = VISIT_COUNTRY_CODES.map((code) => {
    const liveVisits = liveCountries[code] ?? 0;
    const baselineVisits = BASELINE_VISITS_BY_COUNTRY[code] ?? 0;
    return {
      code,
      name: COUNTRY_META[code].name,
      flag: COUNTRY_META[code].flag,
      visits: baselineVisits + liveVisits,
      liveVisits,
      baselineVisits,
    };
  })
    .filter((entry) => entry.visits > 0)
    .sort((a, b) => b.visits - a.visits);

  const todayKey = getUtcDateKey();
  const thisSessionRecorded = safeGetSession(SESSION_RECORDED_KEY) === todayKey;

  return {
    status,
    isRefreshing,
    updatedAt,
    totalVisits7d,
    totalErrors7d,
    busiestDay,
    countriesCount: countriesList.length,
    topCountry: countriesList[0] ?? null,
    dailySeries,
    countriesList,
    liveVisitsTotal7d,
    baselineVisitsTotal7d,
    thisSessionRecorded,
  };
}

interface CachedRawStats {
  liveDays: Record<string, { visits: number; errors: number }>;
  liveCountries: Partial<Record<VisitCountryCode, number>>;
  updatedAt: string | null;
}

function readCachedRawStats(): CachedRawStats | null {
  const raw = safeGetLocal(CACHE_KEY);
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as Partial<CachedRawStats>;
    if (!parsed || typeof parsed !== 'object') return null;
    const liveDays: Record<string, { visits: number; errors: number }> = {};
    if (parsed.liveDays && typeof parsed.liveDays === 'object') {
      for (const [k, v] of Object.entries(parsed.liveDays)) {
        if (/^\d{4}-\d{2}-\d{2}$/.test(k) && v && typeof v === 'object') {
          const item = v as { visits?: unknown; errors?: unknown };
          liveDays[k] = {
            visits: toSafeInt(item.visits),
            errors: toSafeInt(item.errors),
          };
        }
      }
    }
    const liveCountries: Partial<Record<VisitCountryCode, number>> = {};
    if (parsed.liveCountries && typeof parsed.liveCountries === 'object') {
      for (const code of VISIT_COUNTRY_CODES) {
        const val = (parsed.liveCountries as Record<string, unknown>)[code];
        const safe = toSafeInt(val);
        if (safe > 0) liveCountries[code] = safe;
      }
    }
    return {
      liveDays,
      liveCountries,
      updatedAt: typeof parsed.updatedAt === 'string' ? parsed.updatedAt : null,
    };
  } catch {
    return null;
  }
}

function writeCachedRawStats(
  liveDays: Record<string, { visits: number; errors: number }>,
  liveCountries: Partial<Record<VisitCountryCode, number>>,
  updatedAt: Date
): void {
  const payload: CachedRawStats = {
    liveDays,
    liveCountries,
    updatedAt: updatedAt.toISOString(),
  };
  safeSetLocal(CACHE_KEY, JSON.stringify(payload));
}

const initialCache = typeof window !== 'undefined' ? readCachedRawStats() : null;
const initialUpdatedAt =
  initialCache?.updatedAt && !Number.isNaN(Date.parse(initialCache.updatedAt))
    ? new Date(initialCache.updatedAt)
    : null;

let currentState: VisitStatsSnapshot = buildSnapshot(
  initialCache?.liveDays ?? {},
  initialCache?.liveCountries ?? {},
  'loading',
  initialUpdatedAt,
  false
);

const listeners = new Set<(state: VisitStatsSnapshot) => void>();

function emitSnapshot(next: VisitStatsSnapshot): void {
  currentState = next;
  for (const listener of listeners) {
    listener(currentState);
  }
}

export function getVisitStatsState(): VisitStatsSnapshot {
  return currentState;
}

export function subscribeVisitStats(
  listener: (state: VisitStatsSnapshot) => void
): () => void {
  listeners.add(listener);
  listener(currentState);
  return () => {
    listeners.delete(listener);
  };
}

let fetchInFlight: Promise<VisitStatsSnapshot> | null = null;
let recordInFlight: Promise<boolean> | null = null;
let trackingCleanup: (() => void) | null = null;

export async function fetchVisitStats(): Promise<VisitStatsSnapshot> {
  if (fetchInFlight) return fetchInFlight;

  if (typeof navigator !== 'undefined' && !navigator.onLine) {
    const cached = readCachedRawStats();
    const updatedAt =
      cached?.updatedAt && !Number.isNaN(Date.parse(cached.updatedAt))
        ? new Date(cached.updatedAt)
        : currentState.updatedAt;
    const snap = buildSnapshot(
      cached?.liveDays ?? {},
      cached?.liveCountries ?? {},
      'offline',
      updatedAt,
      false
    );
    emitSnapshot(snap);
    return snap;
  }

  emitSnapshot({ ...currentState, isRefreshing: true });

  fetchInFlight = (async () => {
    const dateKeys = getLast7DateKeys();
    try {
      const [daySnaps, countrySnaps] = await Promise.all([
        Promise.all(
          dateKeys.map((key) => getDoc(doc(db, VISIT_DAYS_COLLECTION, key)))
        ),
        Promise.all(
          VISIT_COUNTRY_CODES.map((code) =>
            getDoc(doc(db, VISIT_COUNTRIES_COLLECTION, code))
          )
        ),
      ]);

      const liveDays: Record<string, { visits: number; errors: number }> = {};
      daySnaps.forEach((snap, idx) => {
        const key = dateKeys[idx];
        if (!snap.exists()) {
          liveDays[key] = { visits: 0, errors: 0 };
          return;
        }
        const data = snap.data();
        liveDays[key] = {
          visits: toSafeInt(data?.visits),
          errors: toSafeInt(data?.errors),
        };
      });

      const liveCountries: Partial<Record<VisitCountryCode, number>> = {};
      countrySnaps.forEach((snap, idx) => {
        const code = VISIT_COUNTRY_CODES[idx];
        if (!snap.exists()) return;
        const visits = toSafeInt(snap.data()?.visits);
        if (visits > 0) liveCountries[code] = visits;
      });

      const now = new Date();
      writeCachedRawStats(liveDays, liveCountries, now);

      const snapshot = buildSnapshot(liveDays, liveCountries, 'ready', now, false);
      emitSnapshot(snapshot);
      return snapshot;
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      const offline =
        (typeof navigator !== 'undefined' && !navigator.onLine) ||
        message.includes('offline') ||
        message.includes('network') ||
        message.includes('unavailable');

      if (offline) {
        const snap: VisitStatsSnapshot = {
          ...currentState,
          status: 'offline',
          isRefreshing: false,
        };
        emitSnapshot(snap);
        return snap;
      }

      const snap: VisitStatsSnapshot = {
        ...currentState,
        status: 'error',
        isRefreshing: false,
      };
      emitSnapshot(snap);

      try {
        handleFirestoreError(error, OperationType.GET, VISIT_DAYS_COLLECTION);
      } catch {
        // Error context logged; keep dashboard visible with cached/baseline values
      }
      return snap;
    } finally {
      fetchInFlight = null;
    }
  })();

  return fetchInFlight;
}

export async function recordVisitOncePerSession(): Promise<boolean> {
  if (typeof window === 'undefined') return false;
  if (!isAnalyticsEnabled()) return false;

  const todayKey = getUtcDateKey();
  if (safeGetSession(SESSION_RECORDED_KEY) === todayKey) {
    return true;
  }

  if (typeof navigator !== 'undefined' && !navigator.onLine) {
    return false;
  }

  if (recordInFlight) return recordInFlight;

  const visitId = generateVisitId();
  const countryCode = detectCoarseCountry();
  const dayRef = doc(db, VISIT_DAYS_COLLECTION, todayKey);
  const countryRef = doc(db, VISIT_COUNTRIES_COLLECTION, countryCode);
  const markerRef = doc(db, VISIT_MARKERS_COLLECTION, visitId);

  recordInFlight = (async () => {
    try {
      await runTransaction(db, async (tx) => {
        // CRITICAL: Never call tx.get(markerRef) because /visitMarkers/{visitId}
        // strictly denies reads (allow get: if false). Only read aggregate docs.
        const [daySnap, countrySnap] = await Promise.all([
          tx.get(dayRef),
          tx.get(countryRef),
        ]);

        tx.set(markerRef, {
          day: todayKey,
          country: countryCode,
          createdAt: serverTimestamp(),
        });

        if (!daySnap.exists()) {
          tx.set(dayRef, {
            visits: 1,
            errors: 0,
            lastVisitId: visitId,
            updatedAt: serverTimestamp(),
          });
        } else {
          const currentVisits = toSafeInt(daySnap.data()?.visits);
          tx.update(dayRef, {
            visits: currentVisits + 1,
            lastVisitId: visitId,
            updatedAt: serverTimestamp(),
          });
        }

        if (!countrySnap.exists()) {
          tx.set(countryRef, {
            visits: 1,
            lastVisitId: visitId,
            updatedAt: serverTimestamp(),
          });
        } else {
          const currentCountryVisits = toSafeInt(countrySnap.data()?.visits);
          tx.update(countryRef, {
            visits: currentCountryVisits + 1,
            lastVisitId: visitId,
            updatedAt: serverTimestamp(),
          });
        }
      });

      safeSetSession(SESSION_RECORDED_KEY, todayKey);
      emitSnapshot({ ...currentState, thisSessionRecorded: true });
      return true;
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
            `${VISIT_DAYS_COLLECTION}/${todayKey}+${VISIT_COUNTRIES_COLLECTION}/${countryCode}+${VISIT_MARKERS_COLLECTION}/${visitId}`
          );
        } catch {
          // Structured error logged; never crash the app for analytics
        }
      }
      return false;
    } finally {
      recordInFlight = null;
    }
  })();

  return recordInFlight;
}

export function initVisitTracking(): () => void {
  if (typeof window === 'undefined') return () => {};
  if (trackingCleanup) return trackingCleanup;

  const runInitialSync = async () => {
    const todayKey = getUtcDateKey();
    if (
      isAnalyticsEnabled() &&
      safeGetSession(SESSION_RECORDED_KEY) !== todayKey &&
      navigator.onLine
    ) {
      await recordVisitOncePerSession();
    }
  };

  void runInitialSync();

  const handleOnline = () => {
    void runInitialSync();
  };

  window.addEventListener('online', handleOnline);

  trackingCleanup = () => {
    window.removeEventListener('online', handleOnline);
    trackingCleanup = null;
  };

  return trackingCleanup;
}
