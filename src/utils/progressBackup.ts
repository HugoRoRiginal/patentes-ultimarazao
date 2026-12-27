import type { UserProgress } from '../types/ranks';
import { RANKS } from '../data/ranks';

const BACKUP_PREFIX = 'POSTOSPT1:';
const VALID_RANK_IDS = new Set(RANKS.map((r) => r.id));

function toBase64Url(str: string): string {
  const bytes = new TextEncoder().encode(str);
  let binary = '';
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function fromBase64Url(b64: string): string {
  const padded = b64.replace(/-/g, '+').replace(/_/g, '/');
  const padLen = (4 - (padded.length % 4)) % 4;
  const binary = atob(padded + '='.repeat(padLen));
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return new TextDecoder().decode(bytes);
}

function safeInt(value: unknown, max = 1_000_000): number {
  if (typeof value !== 'number' || !Number.isFinite(value) || value < 0) return 0;
  return Math.min(max, Math.floor(value));
}

function safeDateKey(value: unknown): string | null {
  if (typeof value !== 'string') return null;
  return /^\d{4}-\d{2}-\d{2}$/.test(value) ? value : null;
}

export function exportProgressCode(progress: UserProgress): string {
  const payload = {
    v: 1,
    f: progress.favorites.filter((id) => VALID_RANK_IDS.has(id)),
    bi: progress.bestScoreInsignia,
    be: progress.bestScoreEquivalence,
    bsu: progress.bestScoreSuperior,
    bs: progress.bestStreak,
    bd: progress.bestSuddenDeath,
    bt: progress.bestTimeAttack,
    tq: progress.totalQuizzes,
    tc: progress.totalCorrect,
    ta: progress.totalAnswered,
    mc: progress.missedCounts,
    fr: progress.flashcardsReviewed,
    ds: progress.dailyStreak,
    db: progress.dailyBestStreak,
    dl: progress.dailyLastDate,
    dc: progress.dailyLastCorrect,
  };
  return `${BACKUP_PREFIX}${toBase64Url(JSON.stringify(payload))}`;
}

export function parseProgressCode(rawInput: string): UserProgress | null {
  const cleaned = rawInput.trim().replace(/\s+/g, '');
  if (!cleaned.startsWith(BACKUP_PREFIX)) return null;

  try {
    const json = fromBase64Url(cleaned.slice(BACKUP_PREFIX.length));
    const parsed = JSON.parse(json) as Record<string, unknown>;
    if (!parsed || typeof parsed !== 'object' || parsed.v !== 1) return null;

    const favorites = Array.isArray(parsed.f)
      ? Array.from(
          new Set(
            parsed.f.filter(
              (id): id is string => typeof id === 'string' && VALID_RANK_IDS.has(id)
            )
          )
        )
      : [];

    const missedCounts: Record<string, number> = {};
    if (parsed.mc && typeof parsed.mc === 'object' && !Array.isArray(parsed.mc)) {
      for (const [k, v] of Object.entries(parsed.mc as Record<string, unknown>)) {
        if (VALID_RANK_IDS.has(k)) {
          const count = safeInt(v, 999);
          if (count > 0) missedCounts[k] = count;
        }
      }
    }

    const totalCorrect = safeInt(parsed.tc);
    const totalAnswered = Math.max(totalCorrect, safeInt(parsed.ta));
    const dailyStreak = safeInt(parsed.ds, 10000);
    const dailyBestStreak = Math.max(dailyStreak, safeInt(parsed.db, 10000));

    return {
      favorites,
      bestScoreInsignia: safeInt(parsed.bi, 10),
      bestScoreEquivalence: safeInt(parsed.be, 10),
      bestScoreSuperior: safeInt(parsed.bsu, 10),
      bestStreak: safeInt(parsed.bs, 10000),
      bestSuddenDeath: safeInt(parsed.bd, 10000),
      bestTimeAttack: safeInt(parsed.bt, 1000),
      totalQuizzes: safeInt(parsed.tq),
      totalCorrect,
      totalAnswered,
      missedCounts,
      flashcardsReviewed: safeInt(parsed.fr),
      dailyStreak,
      dailyBestStreak,
      dailyLastDate: safeDateKey(parsed.dl),
      dailyLastCorrect: typeof parsed.dc === 'boolean' ? parsed.dc : null,
    };
  } catch {
    return null;
  }
}
