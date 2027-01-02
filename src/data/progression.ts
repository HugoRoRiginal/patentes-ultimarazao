import type { InsigniaSpec } from '../types/ranks';

export interface UserRankTier {
  id: string;
  title: string;
  minCorrect: number;
  insignia: InsigniaSpec;
}

const BG = '#2E3D29';
const TRIM = '#1E281B';
const GOLD = '#E5B94E';
const SILVER = '#D6DEE8';
const BRONZE = '#C58A52';

export const USER_RANK_TIERS: UserRankTier[] = [
  {
    id: 'recruta',
    title: 'Recruta',
    minCorrect: 0,
    insignia: { bg: BG, trim: TRIM, metal: BRONZE, style: 'chevron', chevrons: 1 },
  },
  {
    id: 'soldado',
    title: 'Soldado',
    minCorrect: 10,
    insignia: { bg: BG, trim: TRIM, metal: SILVER, style: 'chevron', chevrons: 1 },
  },
  {
    id: 'cabo',
    title: 'Cabo',
    minCorrect: 25,
    insignia: { bg: BG, trim: TRIM, metal: SILVER, style: 'chevron', chevrons: 2 },
  },
  {
    id: 'cabo-adjunto',
    title: 'Cabo-Adjunto',
    minCorrect: 45,
    insignia: { bg: BG, trim: TRIM, metal: SILVER, style: 'chevron', chevrons: 3 },
  },
  {
    id: 'segundo-sargento',
    title: '2.º Sargento',
    minCorrect: 70,
    insignia: { bg: BG, trim: TRIM, metal: GOLD, style: 'chevron-up', chevrons: 2 },
  },
  {
    id: 'primeiro-sargento',
    title: '1.º Sargento',
    minCorrect: 105,
    insignia: { bg: BG, trim: TRIM, metal: GOLD, style: 'chevron-up', chevrons: 3 },
  },
  {
    id: 'sargento-mor',
    title: 'Sargento-Mor',
    minCorrect: 150,
    insignia: { bg: BG, trim: TRIM, metal: GOLD, style: 'diamond', bars: 2, hasLeaf: true },
  },
  {
    id: 'alferes',
    title: 'Alferes',
    minCorrect: 200,
    insignia: { bg: BG, trim: TRIM, metal: SILVER, style: 'bar-silver', bars: 1 },
  },
  {
    id: 'tenente',
    title: 'Tenente',
    minCorrect: 260,
    insignia: { bg: BG, trim: TRIM, metal: GOLD, style: 'bar-gold', bars: 2 },
  },
  {
    id: 'capitao',
    title: 'Capitão',
    minCorrect: 330,
    insignia: { bg: BG, trim: TRIM, metal: GOLD, style: 'bar-gold', bars: 3 },
  },
  {
    id: 'major',
    title: 'Major',
    minCorrect: 410,
    insignia: { bg: BG, trim: TRIM, metal: GOLD, style: 'bar-gold', thickBars: 1, bars: 1 },
  },
  {
    id: 'coronel',
    title: 'Coronel',
    minCorrect: 500,
    insignia: { bg: BG, trim: TRIM, metal: GOLD, style: 'bar-gold', thickBars: 1, bars: 3 },
  },
  {
    id: 'general',
    title: 'General',
    minCorrect: 620,
    insignia: { bg: BG, trim: GOLD, metal: GOLD, style: 'star', stars: 4, hasLeaf: true },
  },
];

export interface UserRankStatus {
  current: UserRankTier;
  next: UserRankTier | null;
  levelIndex: number;
  totalLevels: number;
  progressPct: number;
  remaining: number;
}

export function getUserRankStatus(totalCorrect: number): UserRankStatus {
  let idx = 0;
  for (let i = 0; i < USER_RANK_TIERS.length; i++) {
    if (totalCorrect >= USER_RANK_TIERS[i].minCorrect) {
      idx = i;
    } else {
      break;
    }
  }
  const current = USER_RANK_TIERS[idx];
  const next = idx < USER_RANK_TIERS.length - 1 ? USER_RANK_TIERS[idx + 1] : null;
  if (!next) {
    return {
      current,
      next: null,
      levelIndex: idx + 1,
      totalLevels: USER_RANK_TIERS.length,
      progressPct: 100,
      remaining: 0,
    };
  }
  const span = next.minCorrect - current.minCorrect;
  const done = Math.max(0, totalCorrect - current.minCorrect);
  return {
    current,
    next,
    levelIndex: idx + 1,
    totalLevels: USER_RANK_TIERS.length,
    progressPct: Math.min(100, Math.round((done / span) * 100)),
    remaining: Math.max(0, next.minCorrect - totalCorrect),
  };
}

export interface CareerXpBreakdown {
  totalXp: number;
  quizXp: number;
  arcadeXp: number;
  studyXp: number;
  streakXp: number;
}

export function getCareerXpBreakdown(
  progress: {
    totalCorrect: number;
    flashcardsReviewed: number;
    dailyBestStreak: number;
    dailyStreak: number;
  },
  miniGameRecordsCount: number
): CareerXpBreakdown {
  const quizXp = Math.max(0, Math.floor(progress.totalCorrect));
  const arcadeXp = Math.max(0, Math.floor(miniGameRecordsCount)) * 15;
  const studyXp = Math.max(0, Math.floor(progress.flashcardsReviewed * 0.5));
  const streakXp =
    Math.max(0, Math.max(progress.dailyBestStreak, progress.dailyStreak)) * 5;
  return {
    totalXp: quizXp + arcadeXp + studyXp + streakXp,
    quizXp,
    arcadeXp,
    studyXp,
    streakXp,
  };
}
