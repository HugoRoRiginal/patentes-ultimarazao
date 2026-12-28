import type { Rank } from '../types/ranks';
import { FORCE_MAP } from '../data/forces';
import { RANKS } from '../data/ranks';
import type { AppLanguage } from '../i18n/translations';

export interface DailyChallenge {
  dateKey: string;
  target: Rank;
  options: Rank[];
  promptLabel: string;
  explanation: string;
}

export function getLocalDateKey(date: Date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getYesterdayDateKey(date: Date = new Date()): string {
  const prev = new Date(date.getFullYear(), date.getMonth(), date.getDate() - 1);
  return getLocalDateKey(prev);
}

function hashDateKey(str: string): number {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function createRng(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state += 0x6d2b79f5;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t ^= t + Math.imul(t ^ (t >>> 7), 61 | t);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function seededShuffle<T>(arr: T[], rng: () => number): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function getDailyChallenge(
  dateKey: string = getLocalDateKey(),
  lang: AppLanguage = 'pt'
): DailyChallenge {
  const rng = createRng(hashDateKey(`postospt-daily:${dateKey}`));
  const targetIdx = Math.floor(rng() * RANKS.length);
  const target = RANKS[targetIdx];

  const sameForce = RANKS.filter((r) => r.forceId === target.forceId && r.id !== target.id);
  const distractors = seededShuffle(sameForce, rng).slice(0, 3);
  const options = seededShuffle([target, ...distractors], rng);
  const forceShort = FORCE_MAP[target.forceId].shortName;
  const labelPrefix =
    lang === 'en' ? 'Daily Challenge' : lang === 'es' ? 'Reto diario' : 'Desafio do dia';

  return {
    dateKey,
    target,
    options,
    promptLabel: `${labelPrefix} · ${forceShort}`,
    explanation: `${target.name}${target.natoCode ? ` (${target.natoCode})` : ''} — ${target.roleSummary}`,
  };
}
