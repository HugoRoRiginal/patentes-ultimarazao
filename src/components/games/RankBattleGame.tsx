import React, { useCallback, useEffect, useState } from 'react';
import {
  ChevronLeft,
  Equal,
  Flame,
  Heart,
  RotateCcw,
  Swords,
  Trophy,
} from 'lucide-react';
import type { Rank } from '../../types/ranks';
import { COUNTRY_META, FORCE_MAP } from '../../data/forces';
import { RANKS } from '../../data/ranks';
import { RankInsignia } from '../RankInsignia';
import { playAnswerFeedback, type FeedbackPrefs } from '../../utils/feedback';
import { useI18n } from '../../i18n/I18nContext';
import { readMiniGameBest, saveMiniGameBest, shuffleArray } from './miniGameStorage';
import { GameTop10Panel } from './GameTop10Panel';

interface RankBattleGameProps {
  pool: Rank[];
  feedbackPrefs: FeedbackPrefs;
  onBack: () => void;
}

function buildPair(sourcePool: Rank[]): [Rank, Rank] {
  const base = sourcePool.length >= 6 ? sourcePool : RANKS;
  const shuffled = shuffleArray(base);
  const first = shuffled[0];
  // Mix close ranks AND occasional exact ties for fun suspense
  const candidates = shuffled.slice(1).filter((r) => r.id !== first.id);
  const diffForce = candidates.filter((r) => r.forceId !== first.forceId);
  const pickPool = diffForce.length > 0 ? diffForce : candidates;
  const close = pickPool.filter((r) => Math.abs(r.tier - first.tier) <= 22);
  const second = (close.length > 0 ? close : pickPool)[0] ?? RANKS[1];
  return [first, second];
}

export const RankBattleGame: React.FC<RankBattleGameProps> = ({
  pool,
  feedbackPrefs,
  onBack,
}) => {
  const { lang } = useI18n();
  const [pair, setPair] = useState<[Rank, Rank]>(() => buildPair(pool));
  const [lives, setLives] = useState(3);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [bestRunStreak, setBestRunStreak] = useState(0);
  const [runId, setRunId] = useState(1);
  const [best, setBest] = useState<number | null>(() => readMiniGameBest('battle'));
  const [choice, setChoice] = useState<'left' | 'right' | 'tie' | null>(null);

  const multiplier = streak >= 6 ? 3 : streak >= 3 ? 2 : 1;

  const [left, right] = pair;
  const outcome: 'left' | 'right' | 'tie' =
    left.tier === right.tier ? 'tie' : left.tier > right.tier ? 'left' : 'right';
  const gameOver = lives <= 0;

  const handlePick = useCallback(
    (pick: 'left' | 'right' | 'tie') => {
      if (choice !== null || gameOver) return;
      setChoice(pick);
      const correct = pick === outcome;
      playAnswerFeedback(correct, feedbackPrefs);
      if (correct) {
        const nextStreak = streak + 1;
        const mult = nextStreak >= 6 ? 3 : nextStreak >= 3 ? 2 : 1;
        const nextScore = score + mult;
        setStreak(nextStreak);
        setBestRunStreak((b) => Math.max(b, nextStreak));
        setScore(nextScore);
        setBest(saveMiniGameBest('battle', nextScore, false));
      } else {
        setStreak(0);
        setLives((l) => Math.max(0, l - 1));
      }
    },
    [choice, feedbackPrefs, gameOver, outcome, score, streak]
  );

  const handleNext = useCallback(() => {
    setPair(buildPair(pool));
    setChoice(null);
  }, [pool]);

  const restart = useCallback(() => {
    setPair(buildPair(pool));
    setLives(3);
    setScore(0);
    setStreak(0);
    setBestRunStreak(0);
    setRunId((id) => id + 1);
    setChoice(null);
  }, [pool]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const k = e.key.toLowerCase();
      if (choice !== null && (k === 'enter' || k === ' ')) {
        e.preventDefault();
        if (gameOver) restart();
        else handleNext();
        return;
      }
      if (choice !== null || gameOver) return;
      if (k === 'arrowleft' || k === 'a') {
        e.preventDefault();
        handlePick('left');
      } else if (k === 'arrowright' || k === 'd') {
        e.preventDefault();
        handlePick('right');
      } else if (k === 'arrowdown' || k === 'e' || k === '=') {
        e.preventDefault();
        handlePick('tie');
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [choice, gameOver, handleNext, handlePick, restart]);

  const copy = {
    back: lang === 'en' ? 'Back to Quiz' : lang === 'es' ? 'Volver al Quiz' : 'Voltar ao Quiz',
    title:
      lang === 'en'
        ? 'Rank Battle'
        : lang === 'es'
          ? 'Batalla de Rangos'
          : 'Batalha de Patentes',
    hint:
      lang === 'en'
        ? 'Who outranks whom? Tap the higher insignia or Tie!'
        : lang === 'es'
          ? '¿Quién tiene mayor rango? Toca la insignia superior o ¡Empate!'
          : 'Quem manda mais? Toca na insígnia superior ou em Empate!',
    tie: lang === 'en' ? 'Same level (Tie)' : lang === 'es' ? 'Mismo nivel (Empate)' : 'Mesmo nível (Empate)',
    next: lang === 'en' ? 'Next duel' : lang === 'es' ? 'Siguiente duelo' : 'Próximo duelo',
    over: lang === 'en' ? 'Out of lives!' : lang === 'es' ? '¡Sin vidas!' : 'Fim das vidas!',
    again: lang === 'en' ? 'Play again' : lang === 'es' ? 'Jugar de nuevo' : 'Jogar outra vez',
    winMsg: lang === 'en' ? 'Victory!' : lang === 'es' ? '¡Victoria!' : 'Acertaste!',
    loseMsg: lang === 'en' ? 'Not that one!' : lang === 'es' ? '¡Casi!' : 'Desta vez não!',
  };

  const renderFighter = (side: 'left' | 'right', rank: Rank) => {
    const force = FORCE_MAP[rank.forceId];
    const flag = COUNTRY_META[force.country].flag;
    const isPicked = choice === side;
    const isWinner = choice !== null && outcome === side;
    const isWrongPick = isPicked && choice !== outcome;

    return (
      <button
        type="button"
        onClick={() => handlePick(side)}
        disabled={choice !== null || gameOver}
        className={`rounded-2xl border p-4 flex flex-col items-center justify-center gap-2.5 text-center min-h-[188px] transition-all active:scale-[0.98] cursor-pointer ${
          choice !== null
            ? isWinner
              ? 'bg-emerald-500/20 border-emerald-400/70'
              : isWrongPick
                ? 'bg-rose-500/18 border-rose-400/70'
                : 'bg-[var(--md-surface-container-low)] border-[var(--md-outline-variant)] opacity-85'
            : 'bg-[var(--md-surface-container-low)] border-[#74b4ed]/35 hover:border-[#f5d04e]/75'
        }`}
      >
        <span className="text-[10.5px] font-semibold text-[#74b4ed] line-clamp-1">
          {flag} {force.shortName}
        </span>
        <RankInsignia spec={rank.insignia} size="md" />
        {choice !== null ? (
          <div className="flex flex-col items-center gap-0.5">
            <span className="text-xs font-bold text-[var(--md-on-surface)] leading-tight">
              {rank.shortName || rank.name}
            </span>
            <span className="text-[10px] font-mono text-[#f5d04e]">
              {rank.natoCode ? `${rank.natoCode} · ` : ''}Nível {rank.tier}
            </span>
          </div>
        ) : (
          <span className="text-xs font-bold text-[var(--md-on-surface-variant)]">
            ???
          </span>
        )}
      </button>
    );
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
          <span className="px-2.5 py-1 rounded-xl bg-[var(--md-surface-container)] border border-[var(--md-outline-variant)] inline-flex items-center gap-1">
            {[0, 1, 2].map((i) => (
              <Heart
                key={i}
                className={`w-3.5 h-3.5 ${
                  i < lives ? 'text-rose-400 fill-rose-400' : 'text-[var(--md-on-surface-variant)]/35'
                }`}
              />
            ))}
          </span>
          <span className="px-2.5 py-1 rounded-xl bg-[var(--md-surface-container)] border border-[var(--md-outline-variant)] text-[var(--md-on-surface)] inline-flex items-center gap-1">
            <Flame className={`w-3.5 h-3.5 ${score > 0 ? 'text-amber-400' : 'text-[var(--md-on-surface-variant)]'}`} />
            {score}
            {multiplier > 1 && (
              <span className="ml-0.5 px-1 rounded bg-amber-400/20 text-amber-300 text-[10px] font-bold">
                ×{multiplier}
              </span>
            )}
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
        <div>
          <h2 className="text-base sm:text-lg font-bold text-[var(--md-on-surface)] inline-flex items-center gap-2">
            <Swords className="w-4 h-4 text-[#f5d04e]" />
            <span>{copy.title}</span>
          </h2>
          <p className="text-xs text-[var(--md-on-surface-variant)] mt-0.5">{copy.hint}</p>
        </div>

        <div className="grid grid-cols-2 gap-3">
          {renderFighter('left', left)}
          {renderFighter('right', right)}
        </div>

        <button
          type="button"
          onClick={() => handlePick('tie')}
          disabled={choice !== null || gameOver}
          className={`min-h-[44px] w-full rounded-2xl border text-xs font-bold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer ${
            choice !== null
              ? outcome === 'tie'
                ? 'bg-emerald-500/20 border-emerald-400/70 text-emerald-200'
                : choice === 'tie'
                  ? 'bg-rose-500/18 border-rose-400/70 text-rose-200'
                  : 'bg-[var(--md-surface-container-low)] border-[var(--md-outline-variant)] text-[var(--md-on-surface-variant)] opacity-70'
              : 'bg-[var(--md-surface-container-low)] border-[#74b4ed]/35 text-[var(--md-on-surface)] hover:border-[#f5d04e]/75'
          }`}
        >
          <Equal className="w-4 h-4" />
          <span>{copy.tie}</span>
        </button>

        {choice !== null && (
          <div className="flex flex-col gap-2.5">
            <div
              className={`rounded-2xl border p-3 text-xs font-bold text-center ${
                choice === outcome
                  ? 'bg-emerald-500/15 border-emerald-400/45 text-emerald-200'
                  : 'bg-rose-500/15 border-rose-400/45 text-rose-200'
              }`}
            >
              {gameOver
                ? `${copy.over} (${score})`
                : choice === outcome
                  ? copy.winMsg
                  : copy.loseMsg}
            </div>

            <button
              type="button"
              onClick={gameOver ? restart : handleNext}
              className="w-full min-h-[46px] rounded-2xl bg-[var(--md-primary)] text-[var(--md-on-primary)] text-sm font-bold inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              <span>{gameOver ? copy.again : copy.next}</span>
            </button>
          </div>
        )}
        {!gameOver && (
          <p className="text-[10.5px] text-[var(--md-on-surface-variant)] text-center">
            {lang === 'en'
              ? 'Shortcuts: ← Left · ↓ Tie · → Right · 3+ streak = ×2, 6+ = ×3'
              : lang === 'es'
                ? 'Atajos: ← Izq · ↓ Empate · → Der · Racha 3+ = ×2, 6+ = ×3'
                : 'Atalhos: ← Esq · ↓ Empate · → Dir · Série 3+ = ×2, 6+ = ×3'}
          </p>
        )}
      </section>

      <GameTop10Panel
        game="battle"
        finalScore={score}
        finalMeta={bestRunStreak}
        gameOver={gameOver}
        runId={runId}
      />
    </div>
  );
};
