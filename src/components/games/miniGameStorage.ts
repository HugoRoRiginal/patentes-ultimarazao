export type MiniGameId =
  | 'memory'
  | 'order'
  | 'battle'
  | 'force-guess'
  | 'true-false'
  | 'who-am-i'
  | 'bingo'
  | 'tetris'
  | 'pinball';

export const ALL_MINI_GAME_IDS: MiniGameId[] = [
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

const PREFIX = 'postospt:minigame:';

export function readMiniGameBest(gameId: MiniGameId): number | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(`${PREFIX}${gameId}`);
    if (!raw) return null;
    const n = Number(raw);
    return Number.isFinite(n) && n > 0 ? Math.floor(n) : null;
  } catch {
    return null;
  }
}

export function saveMiniGameBest(
  gameId: MiniGameId,
  value: number,
  lowerIsBetter = false
): number {
  const prev = readMiniGameBest(gameId);
  const next =
    prev === null
      ? Math.floor(value)
      : lowerIsBetter
        ? Math.min(prev, Math.floor(value))
        : Math.max(prev, Math.floor(value));
  try {
    window.localStorage.setItem(`${PREFIX}${gameId}`, String(next));
  } catch {
    // Ignore storage errors
  }
  return next;
}

export function countMiniGameRecords(): number {
  return ALL_MINI_GAME_IDS.filter((id) => readMiniGameBest(id) !== null).length;
}

export function clearAllMiniGameBests(): void {
  if (typeof window === 'undefined') return;
  try {
    for (const id of ALL_MINI_GAME_IDS) {
      window.localStorage.removeItem(`${PREFIX}${id}`);
    }
  } catch {
    // Ignore storage errors
  }
}

export function shuffleArray<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}
