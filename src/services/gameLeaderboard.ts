import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  type Timestamp,
} from 'firebase/firestore';
import { auth, db, handleFirestoreError, OperationType } from './firebase';
import { isUserPollAdmin } from './polls';

export type LeaderboardGameId =
  | 'tetris'
  | 'pinball'
  | 'memory'
  | 'order'
  | 'battle'
  | 'force-guess'
  | 'true-false'
  | 'who-am-i'
  | 'bingo';

export const ALL_LEADERBOARD_GAMES: LeaderboardGameId[] = [
  'tetris',
  'pinball',
  'memory',
  'order',
  'battle',
  'force-guess',
  'true-false',
  'who-am-i',
  'bingo',
];

export interface LeaderboardEntry {
  id: string;
  game: LeaderboardGameId;
  playerName: string;
  score: number;
  meta: number;
  createdAtMs: number;
}

export const LEADERBOARD_NAME_MIN = 2;
export const LEADERBOARD_NAME_MAX = 20;
export const LEADERBOARD_MIN_SCORE = 1;
export const LEADERBOARD_MAX_SCORE = 500000;
export const LEADERBOARD_MAX_META = 500;
export const LEADERBOARD_LIMIT = 10;

const NICK_KEY = 'postospt:arcade-nickname';
const CHAT_NICK_KEY = 'postospt:chat-nickname';

const RESERVED_NAMES = new Set([
  'admin',
  'administrador',
  'administrator',
  'moderador',
  'moderator',
  'goe admin',
  'postospt admin',
  'postospt',
  'equipa postospt',
  'ultima razao',
  'última razão',
  'suporte',
  'staff',
  'oficial',
]);

function cacheKey(game: LeaderboardGameId): string {
  return `postospt:top10:${game}`;
}

export function loadArcadeNickname(): string {
  if (typeof window === 'undefined') return '';
  try {
    const saved = window.localStorage.getItem(NICK_KEY)?.trim();
    if (saved && saved.length >= LEADERBOARD_NAME_MIN) {
      return saved.slice(0, LEADERBOARD_NAME_MAX);
    }
    const chatNick = window.localStorage.getItem(CHAT_NICK_KEY)?.trim();
    if (chatNick && chatNick.length >= LEADERBOARD_NAME_MIN) {
      return chatNick.slice(0, LEADERBOARD_NAME_MAX);
    }
  } catch {
    // ignore storage errors
  }
  const display = auth.currentUser?.displayName?.trim().split(/\s+/)[0] ?? '';
  return display.length >= LEADERBOARD_NAME_MIN
    ? display.slice(0, LEADERBOARD_NAME_MAX)
    : '';
}

export function saveArcadeNickname(name: string): string {
  const clean = sanitizePlayerName(name);
  if (typeof window !== 'undefined' && clean.length >= LEADERBOARD_NAME_MIN) {
    try {
      window.localStorage.setItem(NICK_KEY, clean);
    } catch {
      // ignore storage errors
    }
  }
  return clean;
}

export function sanitizePlayerName(raw: string): string {
  return raw.replace(/\s+/g, ' ').trim().slice(0, LEADERBOARD_NAME_MAX);
}

export function isReservedArcadeName(raw: string): boolean {
  const clean = sanitizePlayerName(raw).toLowerCase();
  if (isUserPollAdmin(auth.currentUser)) return false;
  return RESERVED_NAMES.has(clean);
}

export function readCachedTop10(game: LeaderboardGameId): LeaderboardEntry[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(cacheKey(game));
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.slice(0, LEADERBOARD_LIMIT).filter(
      (item): item is LeaderboardEntry =>
        item &&
        typeof item.id === 'string' &&
        typeof item.playerName === 'string' &&
        typeof item.score === 'number'
    );
  } catch {
    return [];
  }
}

function writeCachedTop10(game: LeaderboardGameId, entries: LeaderboardEntry[]): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(cacheKey(game), JSON.stringify(entries.slice(0, LEADERBOARD_LIMIT)));
  } catch {
    // ignore storage quota errors
  }
}

function entriesPath(game: LeaderboardGameId): string {
  return `gameLeaderboards/${game}/entries`;
}

export async function fetchGameTop10(game: LeaderboardGameId): Promise<LeaderboardEntry[]> {
  if (typeof navigator !== 'undefined' && !navigator.onLine) {
    return readCachedTop10(game);
  }
  try {
    const q = query(
      collection(db, 'gameLeaderboards', game, 'entries'),
      orderBy('score', 'desc'),
      limit(LEADERBOARD_LIMIT)
    );
    const snap = await getDocs(q);
    const list: LeaderboardEntry[] = [];
    snap.forEach((docSnap) => {
      const d = docSnap.data();
      const ts = d.createdAt as Timestamp | null | undefined;
      list.push({
        id: docSnap.id,
        game,
        playerName: typeof d.playerName === 'string' ? d.playerName : 'Operador',
        score: typeof d.score === 'number' ? d.score : 0,
        meta: typeof d.meta === 'number' ? d.meta : 0,
        createdAtMs: ts && typeof ts.toMillis === 'function' ? ts.toMillis() : Date.now(),
      });
    });
    writeCachedTop10(game, list);
    return list;
  } catch (error) {
    const cached = readCachedTop10(game);
    if (cached.length > 0) return cached;
    handleFirestoreError(error, OperationType.LIST, entriesPath(game));
  }
}

export async function submitGameScore(payload: {
  game: LeaderboardGameId;
  playerName: string;
  score: number;
  meta: number;
}): Promise<LeaderboardEntry> {
  const cleanName = sanitizePlayerName(payload.playerName);
  if (cleanName.length < LEADERBOARD_NAME_MIN) {
    throw new Error('NAME_TOO_SHORT');
  }
  if (isReservedArcadeName(cleanName)) {
    throw new Error('NAME_RESERVED');
  }
  const safeScore = Math.max(
    LEADERBOARD_MIN_SCORE,
    Math.min(LEADERBOARD_MAX_SCORE, Math.round(payload.score))
  );
  const safeMeta = Math.max(0, Math.min(LEADERBOARD_MAX_META, Math.round(payload.meta)));

  saveArcadeNickname(cleanName);

  try {
    const ref = await addDoc(collection(db, 'gameLeaderboards', payload.game, 'entries'), {
      game: payload.game,
      playerName: cleanName,
      score: safeScore,
      meta: safeMeta,
      createdAt: serverTimestamp(),
    });
    const created: LeaderboardEntry = {
      id: ref.id,
      game: payload.game,
      playerName: cleanName,
      score: safeScore,
      meta: safeMeta,
      createdAtMs: Date.now(),
    };
    const merged = [...readCachedTop10(payload.game), created]
      .sort((a, b) => b.score - a.score)
      .slice(0, LEADERBOARD_LIMIT);
    writeCachedTop10(payload.game, merged);
    return created;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, entriesPath(payload.game));
  }
}

export async function deleteGameScore(
  game: LeaderboardGameId,
  entryId: string
): Promise<void> {
  try {
    await deleteDoc(doc(db, 'gameLeaderboards', game, 'entries', entryId));
    const filtered = readCachedTop10(game).filter((e) => e.id !== entryId);
    writeCachedTop10(game, filtered);
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `${entriesPath(game)}/${entryId}`);
  }
}
