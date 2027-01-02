import {
  doc,
  getDoc,
  serverTimestamp,
  setDoc,
  type Timestamp,
} from 'firebase/firestore';
import { auth, db, handleFirestoreError, OperationType } from './firebase';
import type { UserProgress } from '../types/ranks';
import {
  ALL_MINI_GAME_IDS,
  readMiniGameBest,
  saveMiniGameBest,
  type MiniGameId,
} from '../components/games/miniGameStorage';

export interface CloudProfileData {
  uid: string;
  favorites: string[];
  bestScoreInsignia: number;
  bestScoreEquivalence: number;
  bestScoreSuperior: number;
  bestStreak: number;
  bestSuddenDeath: number;
  bestTimeAttack: number;
  totalQuizzes: number;
  totalCorrect: number;
  totalAnswered: number;
  flashcardsReviewed: number;
  dailyStreak: number;
  dailyBestStreak: number;
  dailyLastDate: string;
  miniGameBests: Partial<Record<MiniGameId, number>>;
  updatedAtMs: number | null;
}

const LAST_SYNC_KEY = 'postospt:cloud-sync-last';
const DATE_KEY_RE = /^\d{4}-\d{2}-\d{2}$/;
const MAX_FAVORITES = 200;

function clampInt(val: unknown, max: number): number {
  const n = typeof val === 'number' && Number.isFinite(val) ? Math.floor(val) : 0;
  return Math.max(0, Math.min(max, n));
}

function collectLocalMiniGameBests(): Partial<Record<MiniGameId, number>> {
  const out: Partial<Record<MiniGameId, number>> = {};
  for (const id of ALL_MINI_GAME_IDS) {
    const val = readMiniGameBest(id);
    if (val !== null && val > 0) {
      out[id] = clampInt(val, 500000);
    }
  }
  return out;
}

export function readLastCloudSyncMs(): number | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(LAST_SYNC_KEY);
    if (!raw) return null;
    const n = Number(raw);
    return Number.isFinite(n) && n > 0 ? n : null;
  } catch {
    return null;
  }
}

function saveLastCloudSyncMs(ms: number): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(LAST_SYNC_KEY, String(ms));
  } catch {
    // ignore storage errors
  }
}

function buildPayload(uid: string, progress: UserProgress) {
  const safeFavorites = Array.from(
    new Set(progress.favorites.filter((f) => typeof f === 'string' && f.trim().length > 0))
  ).slice(0, MAX_FAVORITES);

  const safeDate =
    progress.dailyLastDate && DATE_KEY_RE.test(progress.dailyLastDate)
      ? progress.dailyLastDate
      : '';

  return {
    uid,
    favorites: safeFavorites,
    bestScoreInsignia: clampInt(progress.bestScoreInsignia, 100),
    bestScoreEquivalence: clampInt(progress.bestScoreEquivalence, 100),
    bestScoreSuperior: clampInt(progress.bestScoreSuperior, 100),
    bestStreak: clampInt(progress.bestStreak, 10000),
    bestSuddenDeath: clampInt(progress.bestSuddenDeath, 10000),
    bestTimeAttack: clampInt(progress.bestTimeAttack, 1000),
    totalQuizzes: clampInt(progress.totalQuizzes, 1000000),
    totalCorrect: clampInt(progress.totalCorrect, 10000000),
    totalAnswered: clampInt(progress.totalAnswered, 10000000),
    flashcardsReviewed: clampInt(progress.flashcardsReviewed, 1000000),
    dailyStreak: clampInt(progress.dailyStreak, 10000),
    dailyBestStreak: clampInt(progress.dailyBestStreak, 10000),
    dailyLastDate: safeDate,
    miniGameBests: collectLocalMiniGameBests(),
  };
}

export async function saveProfileToCloud(progress: UserProgress): Promise<number> {
  const user = auth.currentUser;
  if (!user || !user.emailVerified) {
    throw new Error('AUTH_REQUIRED');
  }
  const path = `userProfiles/${user.uid}`;
  try {
    const payload = buildPayload(user.uid, progress);
    await setDoc(doc(db, 'userProfiles', user.uid), {
      ...payload,
      updatedAt: serverTimestamp(),
    });
    const now = Date.now();
    saveLastCloudSyncMs(now);
    return now;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function loadProfileFromCloud(): Promise<CloudProfileData | null> {
  const user = auth.currentUser;
  if (!user || !user.emailVerified) {
    throw new Error('AUTH_REQUIRED');
  }
  const path = `userProfiles/${user.uid}`;
  try {
    const snap = await getDoc(doc(db, 'userProfiles', user.uid));
    if (!snap.exists()) return null;
    const d = snap.data();
    const ts = d.updatedAt as Timestamp | null | undefined;
    const rawBests =
      d.miniGameBests && typeof d.miniGameBests === 'object'
        ? (d.miniGameBests as Record<string, unknown>)
        : {};
    const miniGameBests: Partial<Record<MiniGameId, number>> = {};
    for (const id of ALL_MINI_GAME_IDS) {
      const v = rawBests[id];
      if (typeof v === 'number' && Number.isFinite(v) && v > 0) {
        miniGameBests[id] = clampInt(v, 500000);
      }
    }
    const updatedAtMs = ts && typeof ts.toMillis === 'function' ? ts.toMillis() : null;
    if (updatedAtMs) saveLastCloudSyncMs(updatedAtMs);

    return {
      uid: user.uid,
      favorites: Array.isArray(d.favorites)
        ? d.favorites.filter((x): x is string => typeof x === 'string').slice(0, MAX_FAVORITES)
        : [],
      bestScoreInsignia: clampInt(d.bestScoreInsignia, 100),
      bestScoreEquivalence: clampInt(d.bestScoreEquivalence, 100),
      bestScoreSuperior: clampInt(d.bestScoreSuperior, 100),
      bestStreak: clampInt(d.bestStreak, 10000),
      bestSuddenDeath: clampInt(d.bestSuddenDeath, 10000),
      bestTimeAttack: clampInt(d.bestTimeAttack, 1000),
      totalQuizzes: clampInt(d.totalQuizzes, 1000000),
      totalCorrect: clampInt(d.totalCorrect, 10000000),
      totalAnswered: clampInt(d.totalAnswered, 10000000),
      flashcardsReviewed: clampInt(d.flashcardsReviewed, 1000000),
      dailyStreak: clampInt(d.dailyStreak, 10000),
      dailyBestStreak: clampInt(d.dailyBestStreak, 10000),
      dailyLastDate:
        typeof d.dailyLastDate === 'string' && DATE_KEY_RE.test(d.dailyLastDate)
          ? d.dailyLastDate
          : '',
      miniGameBests,
      updatedAtMs,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

/**
 * Merges cloud backup into local UserProgress keeping the best records and
 * the union of saved favorites (never loses local progress).
 */
export function mergeCloudProfile(
  local: UserProgress,
  cloud: CloudProfileData
): { merged: UserProgress; gamesUpdated: number } {
  const favorites = Array.from(new Set([...local.favorites, ...cloud.favorites])).slice(
    0,
    MAX_FAVORITES
  );

  let latestDate = local.dailyLastDate || '';
  let latestCorrect = local.dailyLastCorrect;
  if (cloud.dailyLastDate && (!latestDate || cloud.dailyLastDate > latestDate)) {
    latestDate = cloud.dailyLastDate;
    latestCorrect = null;
  }

  let gamesUpdated = 0;
  for (const id of ALL_MINI_GAME_IDS) {
    const cloudVal = cloud.miniGameBests[id];
    if (typeof cloudVal === 'number' && cloudVal > 0) {
      const localVal = readMiniGameBest(id);
      const lowerIsBetter = id === 'memory';
      const shouldUpdate =
        localVal === null ||
        (lowerIsBetter ? cloudVal < localVal : cloudVal > localVal);
      if (shouldUpdate) {
        saveMiniGameBest(id, cloudVal, lowerIsBetter);
        gamesUpdated += 1;
      }
    }
  }

  const merged: UserProgress = {
    favorites,
    bestScoreInsignia: Math.max(local.bestScoreInsignia, cloud.bestScoreInsignia),
    bestScoreEquivalence: Math.max(local.bestScoreEquivalence, cloud.bestScoreEquivalence),
    bestScoreSuperior: Math.max(local.bestScoreSuperior, cloud.bestScoreSuperior),
    bestStreak: Math.max(local.bestStreak, cloud.bestStreak),
    bestSuddenDeath: Math.max(local.bestSuddenDeath, cloud.bestSuddenDeath),
    bestTimeAttack: Math.max(local.bestTimeAttack, cloud.bestTimeAttack),
    totalQuizzes: Math.max(local.totalQuizzes, cloud.totalQuizzes),
    totalCorrect: Math.max(local.totalCorrect, cloud.totalCorrect),
    totalAnswered: Math.max(local.totalAnswered, cloud.totalAnswered),
    missedCounts: local.missedCounts,
    flashcardsReviewed: Math.max(local.flashcardsReviewed, cloud.flashcardsReviewed),
    dailyStreak: Math.max(local.dailyStreak, cloud.dailyStreak),
    dailyBestStreak: Math.max(local.dailyBestStreak, cloud.dailyBestStreak),
    dailyLastDate: latestDate || null,
    dailyLastCorrect: latestCorrect,
  };

  return { merged, gamesUpdated };
}
