import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ChevronLeft, Clock, RotateCcw, Sparkles, Trophy } from 'lucide-react';
import type { Rank } from '../../types/ranks';
import { FORCE_MAP } from '../../data/forces';
import { RANKS } from '../../data/ranks';
import { RankInsignia } from '../RankInsignia';
import { playAnswerFeedback, type FeedbackPrefs } from '../../utils/feedback';
import { useI18n } from '../../i18n/I18nContext';
import { readMiniGameBest, saveMiniGameBest, shuffleArray } from './miniGameStorage';
import { GameTop10Panel } from './GameTop10Panel';

interface MemoryCard {
  uid: string;
  pairId: string;
  kind: 'insignia' | 'label';
  rank: Rank;
}

interface MemoryMatchGameProps {
  pool: Rank[];
  feedbackPrefs: FeedbackPrefs;
  onBack: () => void;
}

const PAIRS_COUNT = 6;

function buildDeck(sourcePool: Rank[]): MemoryCard[] {
  const base = sourcePool.length >= PAIRS_COUNT ? sourcePool : RANKS;
  // Prefer distinct names so pairs never feel ambiguous
  const uniqueByName: Rank[] = [];
  const seen = new Set<string>();
  for (const r of shuffleArray(base)) {
    const key = `${r.forceId}:${r.shortName || r.name}`;
    if (seen.has(key)) continue;
    seen.add(key);
    uniqueByName.push(r);
    if (uniqueByName.length >= PAIRS_COUNT) break;
  }

  const cards: MemoryCard[] = [];
  uniqueByName.forEach((rank) => {
    cards.push({ uid: `${rank.id}-img`, pairId: rank.id, kind: 'insignia', rank });
    cards.push({ uid: `${rank.id}-lbl`, pairId: rank.id, kind: 'label', rank });
  });
  return shuffleArray(cards);
}

export const MemoryMatchGame: React.FC<MemoryMatchGameProps> = ({
  pool,
  feedbackPrefs,
  onBack,
}) => {
  const { lang } = useI18n();
  const [deck, setDeck] = useState<MemoryCard[]>(() => buildDeck(pool));
  const [flipped, setFlipped] = useState<string[]>([]);
  const [mismatched, setMismatched] = useState<string[]>([]);
  const [matched, setMatched] = useState<string[]>([]);
  const [moves, setMoves] = useState(0);
  const [combo, setCombo] = useState(0);
  const [elapsedSec, setElapsedSec] = useState(0);
  const [bestMoves, setBestMoves] = useState<number | null>(() => readMiniGameBest('memory'));
  const [runId, setRunId] = useState(1);
  const lockRef = useRef(false);
  const timerRef = useRef<number | null>(null);

  const won = useMemo(
    () => deck.length > 0 && matched.length === deck.length / 2,
    [deck.length, matched.length]
  );

  useEffect(() => {
    if (won) return;
    const id = window.setInterval(() => setElapsedSec((s) => s + 1), 1000);
    return () => window.clearInterval(id);
  }, [won]);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    };
  }, []);

  useEffect(() => {
    if (!won || moves === 0) return;
    setBestMoves(saveMiniGameBest('memory', moves, true));
  }, [won, moves]);

  const restart = () => {
    if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    lockRef.current = false;
    setDeck(buildDeck(pool));
    setFlipped([]);
    setMismatched([]);
    setMatched([]);
    setMoves(0);
    setCombo(0);
    setElapsedSec(0);
    setRunId((id) => id + 1);
  };

  const handleFlip = (card: MemoryCard) => {
    if (lockRef.current || won) return;
    if (flipped.includes(card.uid) || matched.includes(card.pairId)) return;

    const nextFlipped = [...flipped, card.uid];
    setFlipped(nextFlipped);

    if (nextFlipped.length < 2) return;

    const [firstUid, secondUid] = nextFlipped;
    const first = deck.find((c) => c.uid === firstUid);
    const second = deck.find((c) => c.uid === secondUid);
    if (!first || !second) return;

    setMoves((m) => m + 1);

    if (first.pairId === second.pairId) {
      playAnswerFeedback(true, feedbackPrefs);
      setCombo((c) => c + 1);
      setMatched((prev) => [...prev, first.pairId]);
      setFlipped([]);
    } else {
      playAnswerFeedback(false, feedbackPrefs);
      setCombo(0);
      setMismatched(nextFlipped);
      lockRef.current = true;
      timerRef.current = window.setTimeout(() => {
        setFlipped([]);
        setMismatched([]);
        lockRef.current = false;
      }, 720);
    }
  };

  const copy = {
    back: lang === 'en' ? 'Back to Quiz' : lang === 'es' ? 'Volver al Quiz' : 'Voltar ao Quiz',
    title:
      lang === 'en'
        ? 'Insignia Memory'
        : lang === 'es'
          ? 'Memoria de Insignias'
          : 'Memória de Insígnias',
    hint:
      lang === 'en'
        ? 'Match each insignia with its rank name and force.'
        : lang === 'es'
          ? 'Empareja cada insignia con su rango y fuerza.'
          : 'Liga cada insígnia ao nome do respetivo posto e força.',
    moves: lang === 'en' ? 'Moves' : lang === 'es' ? 'Intentos' : 'Jogadas',
    best: lang === 'en' ? 'Best' : lang === 'es' ? 'Récord' : 'Recorde',
    wonTitle:
      lang === 'en'
        ? 'All pairs matched!'
        : lang === 'es'
          ? '¡Todas las parejas encontradas!'
          : 'Todos os pares encontrados!',
    playAgain:
      lang === 'en' ? 'Play again' : lang === 'es' ? 'Jugar de nuevo' : 'Jogar outra vez',
  };

  const formatTime = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${m}:${String(s).padStart(2, '0')}`;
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

        <button
          type="button"
          onClick={restart}
          className="min-h-[40px] px-3 rounded-xl bg-[var(--md-surface-container)] border border-[var(--md-outline-variant)] text-xs font-semibold text-[var(--md-on-surface)] inline-flex items-center gap-1.5 cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5 text-[#f5d04e]" />
          <span className="hidden sm:inline">{copy.playAgain}</span>
        </button>
      </div>

      <section className="rounded-3xl border border-[#74b4ed]/35 bg-[var(--md-surface-container)] p-4 sm:p-5 flex flex-col gap-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-base sm:text-lg font-bold text-[var(--md-on-surface)] inline-flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-[#f5d04e]" />
              <span>{copy.title}</span>
            </h2>
            <p className="text-xs text-[var(--md-on-surface-variant)] mt-0.5">{copy.hint}</p>
          </div>
          <div className="flex flex-wrap items-center gap-2 text-xs font-mono tabular-nums">
            <span className="px-2.5 py-1 rounded-xl bg-[var(--md-surface-container-low)] border border-[var(--md-outline-variant)] text-[var(--md-on-surface)]">
              {matched.length}/{PAIRS_COUNT}
            </span>
            {combo >= 2 && (
              <span className="px-2 py-1 rounded-xl bg-amber-500/20 border border-amber-400/50 text-amber-300 font-bold">
                ×{combo}
              </span>
            )}
            <span className="px-2.5 py-1 rounded-xl bg-[var(--md-surface-container-low)] border border-[var(--md-outline-variant)] text-[var(--md-on-surface)]">
              {copy.moves}: <strong>{moves}</strong>
            </span>
            <span className="px-2.5 py-1 rounded-xl bg-[var(--md-surface-container-low)] border border-[var(--md-outline-variant)] text-[#74b4ed] inline-flex items-center gap-1">
              <Clock className="w-3 h-3" />
              {formatTime(elapsedSec)}
            </span>
            {bestMoves !== null && (
              <span className="px-2.5 py-1 rounded-xl bg-[#f5d04e]/15 border border-[#f5d04e]/35 text-[#f5d04e] inline-flex items-center gap-1">
                <Trophy className="w-3 h-3" />
                {bestMoves}
              </span>
            )}
          </div>
        </div>

        <div className="h-1.5 rounded-full bg-[var(--md-surface-container-low)] overflow-hidden">
          <div
            className="h-full rounded-full bg-[#f5d04e] transition-all duration-300"
            style={{ width: `${Math.round((matched.length / PAIRS_COUNT) * 100)}%` }}
          />
        </div>

        <div className="grid grid-cols-3 sm:grid-cols-4 gap-2.5">
          {deck.map((card) => {
            const isMatched = matched.includes(card.pairId);
            const isMismatch = mismatched.includes(card.uid);
            const isRevealed = isMatched || flipped.includes(card.uid);
            const forceShort = FORCE_MAP[card.rank.forceId].shortName;

            return (
              <button
                key={card.uid}
                type="button"
                onClick={() => handleFlip(card)}
                disabled={isMatched}
                aria-label={isRevealed ? card.rank.name : '?'}
                className={`min-h-[104px] sm:min-h-[116px] rounded-2xl border p-2 flex flex-col items-center justify-center text-center transition-all active:scale-95 cursor-pointer ${
                  isMatched
                    ? 'bg-emerald-500/18 border-[#f5d04e]/60 ring-1 ring-[#f5d04e]/40 cursor-default'
                    : isMismatch
                      ? 'bg-rose-500/20 border-rose-400/75 ring-1 ring-rose-400/40'
                      : isRevealed
                        ? 'bg-[var(--md-surface-container-high)] border-[#74b4ed]/70'
                        : 'bg-[#1f3d5a] border-[#74b4ed]/30 hover:border-[#f5d04e]/55'
                }`}
              >
                {!isRevealed ? (
                  <span className="text-xl font-bold text-[#f5d04e]/85">?</span>
                ) : card.kind === 'insignia' ? (
                  <div className="flex flex-col items-center gap-1">
                    <RankInsignia spec={card.rank.insignia} size="sm" />
                  </div>
                ) : (
                  <div className="flex flex-col items-center gap-1 px-1">
                    <span className="text-[11px] sm:text-xs font-bold leading-tight text-[var(--md-on-surface)] line-clamp-2">
                      {card.rank.shortName || card.rank.name}
                    </span>
                    <span className="text-[10px] font-semibold text-[#74b4ed] truncate max-w-full">
                      {forceShort}
                    </span>
                  </div>
                )}
              </button>
            );
          })}
        </div>

        {won && (
          <div className="rounded-2xl bg-[#f5d04e]/15 border border-[#f5d04e]/45 p-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="text-sm font-bold text-[#f5d04e]">{copy.wonTitle}</div>
              <div className="text-xs text-[var(--md-on-surface)] mt-0.5 tabular-nums">
                {moves} {copy.moves.toLowerCase()} · {formatTime(elapsedSec)}
                {bestMoves !== null ? ` · ${copy.best}: ${bestMoves}` : ''}
              </div>
            </div>
            <button
              type="button"
              onClick={restart}
              className="min-h-[40px] px-4 rounded-xl bg-[var(--md-primary)] text-[var(--md-on-primary)] text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>{copy.playAgain}</span>
            </button>
          </div>
        )}
      </section>

      <GameTop10Panel
        game="memory"
        finalScore={won && moves > 0 ? Math.max(10, 220 - moves * 10) : 0}
        finalMeta={moves}
        gameOver={won}
        runId={runId}
      />
    </div>
  );
};
