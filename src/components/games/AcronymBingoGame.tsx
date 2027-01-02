import React, { useMemo, useState } from 'react';
import {
  Check,
  ChevronLeft,
  Grid3X3,
  RotateCcw,
  Trophy,
} from 'lucide-react';
import { ACRONYMS } from '../../data/acronyms';
import { BERET_GUIDE } from '../../data/berets';
import { playAnswerFeedback, type FeedbackPrefs } from '../../utils/feedback';
import { useI18n } from '../../i18n/I18nContext';
import { readMiniGameBest, saveMiniGameBest, shuffleArray } from './miniGameStorage';
import { GameTop10Panel } from './GameTop10Panel';

interface BingoTile {
  id: string;
  label: string;
  sublabel: string;
  clue: string;
  kind: 'acronym' | 'beret';
  colorHex?: string;
}

interface AcronymBingoGameProps {
  feedbackPrefs: FeedbackPrefs;
  onBack: () => void;
}

const WIN_LINES = [
  [0, 1, 2],
  [3, 4, 5],
  [6, 7, 8],
  [0, 3, 6],
  [1, 4, 7],
  [2, 5, 8],
  [0, 4, 8],
  [2, 4, 6],
];

function buildBoard(lang: 'pt' | 'en' | 'es'): { tiles: BingoTile[]; queue: string[] } {
  const acronymPool: BingoTile[] = shuffleArray(ACRONYMS)
    .slice(0, 6)
    .map((a) => ({
      id: `acr-${a.acronym}`,
      label: a.acronym,
      sublabel: a.area,
      clue: `${a.meaning} — ${a.description}`,
      kind: 'acronym',
    }));

  const beretSublabel = lang === 'en' ? 'Beret' : 'Boina';
  const beretPool: BingoTile[] = shuffleArray(BERET_GUIDE)
    .slice(0, 3)
    .map((b) => ({
      id: `ber-${b.id}`,
      label: b.colorName.split('(')[0].trim(),
      sublabel: beretSublabel,
      clue:
        lang === 'en'
          ? `Beret worn by ${b.unit} (${b.force}).`
          : lang === 'es'
            ? `Boina de la unidad ${b.unit} (${b.force}).`
            : `Boina da unidade ${b.unit} (${b.force}).`,
      kind: 'beret',
      colorHex: b.beretHex,
    }));

  const tiles = shuffleArray([...acronymPool, ...beretPool]);
  const queue = shuffleArray(tiles.map((t) => t.id));
  return { tiles, queue };
}

export const AcronymBingoGame: React.FC<AcronymBingoGameProps> = ({
  feedbackPrefs,
  onBack,
}) => {
  const { lang } = useI18n();
  const [board, setBoard] = useState(() => buildBoard(lang));
  const [marked, setMarked] = useState<string[]>([]);
  const [queueIdx, setQueueIdx] = useState(0);
  const [wrongId, setWrongId] = useState<string | null>(null);
  const [bingosWon, setBingosWon] = useState(0);
  const [runId, setRunId] = useState(1);
  const [best, setBest] = useState<number | null>(() => readMiniGameBest('bingo'));

  const currentTargetId = board.queue[queueIdx] ?? null;
  const currentTile = board.tiles.find((t) => t.id === currentTargetId) ?? null;

  const winningIndices = useMemo(() => {
    const markedIdx = new Set(
      board.tiles.map((t, i) => (marked.includes(t.id) ? i : -1)).filter((i) => i >= 0)
    );
    const out = new Set<number>();
    for (const line of WIN_LINES) {
      if (line.every((idx) => markedIdx.has(idx))) {
        line.forEach((idx) => out.add(idx));
      }
    }
    return out;
  }, [board.tiles, marked]);

  const hasBingo = winningIndices.size > 0;

  const fullCard = marked.length === board.tiles.length;

  const handleTap = (tile: BingoTile) => {
    if (marked.includes(tile.id) || fullCard || !currentTile) return;
    if (tile.id === currentTile.id) {
      playAnswerFeedback(true, feedbackPrefs);
      const nextMarked = [...marked, tile.id];
      setMarked(nextMarked);
      setWrongId(null);

      // Check if this move achieved first bingo
      const prevBingo = hasBingo;
      const markedIdx = new Set(
        board.tiles.map((t, i) => (nextMarked.includes(t.id) ? i : -1)).filter((i) => i >= 0)
      );
      const nowBingo = WIN_LINES.some((line) => line.every((idx) => markedIdx.has(idx)));
      if (!prevBingo && nowBingo) {
        const nextCount = bingosWon + 1;
        setBingosWon(nextCount);
        setBest(saveMiniGameBest('bingo', nextCount, false));
      }

      setQueueIdx((idx) => idx + 1);
    } else {
      playAnswerFeedback(false, feedbackPrefs);
      setWrongId(tile.id);
      window.setTimeout(() => setWrongId(null), 500);
    }
  };

  const newCard = () => {
    setBoard(buildBoard(lang));
    setMarked([]);
    setQueueIdx(0);
    setRunId((id) => id + 1);
    setWrongId(null);
  };

  const copy = {
    back: lang === 'en' ? 'Back to Quiz' : lang === 'es' ? 'Volver al Quiz' : 'Voltar ao Quiz',
    title:
      lang === 'en'
        ? 'Acronyms & Berets Bingo'
        : lang === 'es'
          ? 'Bingo de Siglas y Boinas'
          : 'Bingo de Siglas e Boinas',
    hint:
      lang === 'en'
        ? 'Read the clue and stamp the matching tile. Complete any row, column or diagonal!'
        : lang === 'es'
          ? 'Lee la pista y marca la casilla. ¡Completa cualquier fila, columna o diagonal!'
          : 'Lê a pista e marca a casa certa. Completa uma linha, coluna ou diagonal!',
    clueLabel: lang === 'en' ? 'Clue:' : lang === 'es' ? 'Pista:' : 'Pista:',
    bingo: lang === 'en' ? 'BINGO! Line complete!' : lang === 'es' ? '¡BINGO! ¡Línea completa!' : 'BINGO! Linha completa!',
    full: lang === 'en' ? 'Full card cleared!' : lang === 'es' ? '¡Cartón completo!' : 'Cartão cheio completo!',
    newCard: lang === 'en' ? 'New card' : lang === 'es' ? 'Nuevo cartón' : 'Novo cartão',
  };

  return (
    <div data-no-swipe className="max-w-3xl mx-auto w-full flex flex-col gap-4">
      <div className="flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={onBack}
          className="min-h-[40px] pl-2.5 pr-3.5 rounded-xl bg-[var(--md-surface-container)] border border-[var(--md-outline-variant)] hover:border-[#f5d04e]/55 text-xs font-bold text-[var(--md-on-surface)] inline-flex items-center gap-1.5 cursor-pointer"
        >
          <ChevronLeft className="w-4 h-4 text-[#f5d04e]" />
          <span>{copy.back}</span>
        </button>

        <div className="flex items-center gap-2 text-xs font-mono tabular-nums">
          <span className="px-2.5 py-1 rounded-xl bg-[var(--md-surface-container)] border border-[var(--md-outline-variant)] text-[var(--md-on-surface)]">
            {marked.length}/9
          </span>
          {best !== null && (
            <span className="px-2.5 py-1 rounded-xl bg-[#f5d04e]/15 border border-[#f5d04e]/35 text-[#f5d04e] inline-flex items-center gap-1">
              <Trophy className="w-3.5 h-3.5" />
              {best}
            </span>
          )}
        </div>
      </div>

      <section className="rounded-3xl border border-[#74b4ed]/35 bg-[var(--md-surface-container)] p-4 sm:p-5 flex flex-col gap-4">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div>
            <h2 className="text-base sm:text-lg font-bold text-[var(--md-on-surface)] inline-flex items-center gap-2">
              <Grid3X3 className="w-4 h-4 text-[#f5d04e]" />
              <span>{copy.title}</span>
            </h2>
            <p className="text-xs text-[var(--md-on-surface-variant)] mt-0.5">{copy.hint}</p>
          </div>
          <button
            type="button"
            onClick={newCard}
            className="min-h-[36px] px-3 rounded-xl bg-[var(--md-surface-container-low)] border border-[var(--md-outline-variant)] text-xs font-semibold text-[var(--md-on-surface)] inline-flex items-center gap-1.5 cursor-pointer shrink-0"
          >
            <RotateCcw className="w-3.5 h-3.5 text-[#f5d04e]" />
            <span>{copy.newCard}</span>
          </button>
        </div>

        {currentTile && !fullCard && (
          <div className="rounded-2xl bg-[#1f3d5a] border border-[#f5d04e]/45 p-4 text-xs sm:text-sm text-[var(--md-on-surface)] leading-relaxed">
            <span className="font-bold text-[#f5d04e]">{copy.clueLabel} </span>
            {currentTile.clue}
          </div>
        )}

        {(hasBingo || fullCard) && (
          <div className="rounded-2xl bg-[#f5d04e]/18 border border-[#f5d04e]/55 p-3.5 flex flex-wrap items-center justify-between gap-2">
            <span className="text-sm font-bold text-[#f5d04e]">
              {fullCard ? copy.full : copy.bingo}
            </span>
            <button
              type="button"
              onClick={newCard}
              className="min-h-[36px] px-3.5 rounded-xl bg-[var(--md-primary)] text-[var(--md-on-primary)] text-xs font-bold cursor-pointer"
            >
              {copy.newCard}
            </button>
          </div>
        )}

        <div className="h-1.5 rounded-full bg-[var(--md-surface-container-low)] overflow-hidden">
          <div
            className="h-full rounded-full bg-[#f5d04e] transition-all duration-300"
            style={{ width: `${Math.round((marked.length / 9) * 100)}%` }}
          />
        </div>

        <div className="grid grid-cols-3 gap-2.5">
          {board.tiles.map((tile, idx) => {
            const isMarked = marked.includes(tile.id);
            const isWinTile = winningIndices.has(idx);
            const isWrong = wrongId === tile.id;

            return (
              <button
                key={tile.id}
                type="button"
                disabled={isMarked}
                onClick={() => handleTap(tile)}
                className={`min-h-[88px] sm:min-h-[96px] rounded-2xl border p-2.5 flex flex-col items-center justify-center text-center gap-1 transition-all active:scale-95 cursor-pointer ${
                  isWinTile
                    ? 'bg-emerald-500/24 border-[#f5d04e] ring-2 ring-[#f5d04e]/75 shadow-[0_0_16px_rgba(245,208,78,0.28)] cursor-default'
                    : isMarked
                      ? 'bg-[#f5d04e]/22 border-[#f5d04e] ring-1 ring-[#f5d04e]/55 cursor-default'
                      : isWrong
                        ? 'bg-rose-500/22 border-rose-400/75'
                        : 'bg-[var(--md-surface-container-low)] border-[#74b4ed]/35 hover:border-[#f5d04e]/60'
                }`}
              >
                {isMarked ? (
                  <Check className="w-5 h-5 text-[#f5d04e]" />
                ) : tile.kind === 'beret' && tile.colorHex ? (
                  <span
                    className="w-5 h-5 rounded-full border border-white/40 shadow-sm shrink-0"
                    style={{ backgroundColor: tile.colorHex }}
                  />
                ) : null}
                <span className="text-xs sm:text-sm font-bold text-[var(--md-on-surface)] leading-tight line-clamp-2">
                  {tile.label}
                </span>
                <span className="text-[10px] text-[#74b4ed] truncate max-w-full">
                  {tile.sublabel}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      <GameTop10Panel
        game="bingo"
        finalScore={bingosWon}
        finalMeta={0}
        gameOver={hasBingo || fullCard}
        runId={runId}
      />
    </div>
  );
};
