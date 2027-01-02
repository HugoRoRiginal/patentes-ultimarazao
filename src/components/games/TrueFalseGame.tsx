import React, { useCallback, useEffect, useState } from 'react';
import {
  Check,
  ChevronLeft,
  Flame,
  Heart,
  RotateCcw,
  Timer,
  Trophy,
  X,
  Zap,
} from 'lucide-react';
import type { Rank } from '../../types/ranks';
import { COUNTRY_META, FORCE_MAP } from '../../data/forces';
import { RANKS } from '../../data/ranks';
import { RankInsignia } from '../RankInsignia';
import { playAnswerFeedback, type FeedbackPrefs } from '../../utils/feedback';
import { useI18n } from '../../i18n/I18nContext';
import { readMiniGameBest, saveMiniGameBest, shuffleArray } from './miniGameStorage';
import { GameTop10Panel } from './GameTop10Panel';

interface TrueFalseGameProps {
  pool: Rank[];
  feedbackPrefs: FeedbackPrefs;
  onBack: () => void;
}

interface TFCard {
  rank: Rank;
  claimedName: string;
  isTrue: boolean;
}

const SECONDS_PER_CARD = 10;

function buildCard(sourcePool: Rank[]): TFCard {
  const base = sourcePool.length >= 4 ? sourcePool : RANKS;
  const rank = shuffleArray(base)[0];
  const makeTrue = Math.random() < 0.5;
  if (makeTrue) {
    return { rank, claimedName: rank.shortName || rank.name, isTrue: true };
  }
  const sameForce = base.filter((r) => r.forceId === rank.forceId && r.id !== rank.id);
  const decoys = sameForce.length > 0 ? sameForce : RANKS.filter((r) => r.id !== rank.id);
  const decoy = shuffleArray(decoys)[0];
  return {
    rank,
    claimedName: decoy.shortName || decoy.name,
    isTrue: false,
  };
}

export const TrueFalseGame: React.FC<TrueFalseGameProps> = ({
  pool,
  feedbackPrefs,
  onBack,
}) => {
  const { lang } = useI18n();
  const [card, setCard] = useState<TFCard>(() => buildCard(pool));
  const [lives, setLives] = useState(3);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [best, setBest] = useState<number | null>(() => readMiniGameBest('true-false'));
  const [runId, setRunId] = useState(1);
  const [timeLeft, setTimeLeft] = useState(SECONDS_PER_CARD);
  const [result, setResult] = useState<'correct' | 'wrong' | 'timeout' | null>(null);

  const multiplier = streak >= 6 ? 3 : streak >= 3 ? 2 : 1;

  const gameOver = lives <= 0;

  const advance = useCallback(() => {
    setCard(buildCard(pool));
    setTimeLeft(SECONDS_PER_CARD);
    setResult(null);
  }, [pool]);

  useEffect(() => {
    if (result !== null || gameOver) return;
    const id = window.setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(id);
          playAnswerFeedback(false, feedbackPrefs);
          setResult('timeout');
          setStreak(0);
          setLives((l) => Math.max(0, l - 1));
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [result, gameOver, feedbackPrefs]);

  useEffect(() => {
    if (result === null || gameOver) return;
    const t = window.setTimeout(advance, 1050);
    return () => window.clearTimeout(t);
  }, [result, gameOver, advance]);

  const handleAnswer = useCallback(
    (answer: boolean) => {
      if (result !== null || gameOver) return;
      const ok = answer === card.isTrue;
      playAnswerFeedback(ok, feedbackPrefs);
      if (ok) {
        const nextStreak = streak + 1;
        const mult = nextStreak >= 6 ? 3 : nextStreak >= 3 ? 2 : 1;
        const nextScore = score + mult;
        setStreak(nextStreak);
        setScore(nextScore);
        setBest(saveMiniGameBest('true-false', nextScore, false));
        setResult('correct');
      } else {
        setStreak(0);
        setLives((l) => Math.max(0, l - 1));
        setResult('wrong');
      }
    },
    [card.isTrue, feedbackPrefs, gameOver, result, score, streak]
  );

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (result !== null || gameOver) return;
      const k = e.key.toLowerCase();
      if (k === 'arrowright' || k === 'd' || k === 'v' || k === 't') {
        e.preventDefault();
        handleAnswer(true);
      } else if (k === 'arrowleft' || k === 'a' || k === 'f') {
        e.preventDefault();
        handleAnswer(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [gameOver, handleAnswer, result]);

  const restart = () => {
    setCard(buildCard(pool));
    setLives(3);
    setScore(0);
    setStreak(0);
    setTimeLeft(SECONDS_PER_CARD);
    setRunId((id) => id + 1);
    setResult(null);
  };

  const force = FORCE_MAP[card.rank.forceId];
  const flag = COUNTRY_META[force.country].flag;
  const pct = Math.max(0, (timeLeft / SECONDS_PER_CARD) * 100);

  const copy = {
    back: lang === 'en' ? 'Back to Quiz' : lang === 'es' ? 'Volver al Quiz' : 'Voltar ao Quiz',
    title:
      lang === 'en'
        ? 'Quick True / False'
        : lang === 'es'
          ? 'Verdadero o Falso rápido'
          : 'Verdadeiro ou Falso rápido',
    hint:
      lang === 'en'
        ? 'Does this insignia match the claimed rank?'
        : lang === 'es'
          ? '¿Coincide esta insignia con el rango indicado?'
          : 'Esta insígnia corresponde ao posto indicado?',
    trueBtn: lang === 'en' ? 'True' : lang === 'es' ? 'Verdadero' : 'Verdadeiro',
    falseBtn: lang === 'en' ? 'False' : lang === 'es' ? 'Falso' : 'Falso',
    realRank: lang === 'en' ? 'Actual:' : lang === 'es' ? 'Real:' : 'Posto real:',
    over: lang === 'en' ? 'Out of lives!' : lang === 'es' ? '¡Sin vidas!' : 'Fim das vidas!',
    again: lang === 'en' ? 'Play again' : lang === 'es' ? 'Jugar de nuevo' : 'Jogar outra vez',
    timeout: lang === 'en' ? 'Time up!' : lang === 'es' ? '¡Tiempo agotado!' : 'Tempo esgotado!',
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
        <div className="flex items-center justify-between gap-2">
          <div>
            <h2 className="text-base sm:text-lg font-bold text-[var(--md-on-surface)] inline-flex items-center gap-2">
              <Zap className="w-4 h-4 text-[#f5d04e]" />
              <span>{copy.title}</span>
            </h2>
            <p className="text-xs text-[var(--md-on-surface-variant)] mt-0.5">{copy.hint}</p>
          </div>
          <span
            className={`font-mono text-sm font-bold tabular-nums inline-flex items-center gap-1 ${
              timeLeft <= 3 ? 'text-rose-400' : 'text-[#f5d04e]'
            }`}
          >
            <Timer className="w-4 h-4" />
            {timeLeft}s
          </span>
        </div>

        <div className="h-2 rounded-full bg-[var(--md-surface-container-low)] overflow-hidden">
          <div
            className={`h-full rounded-full transition-all duration-500 ${
              timeLeft <= 3 ? 'bg-rose-400' : 'bg-[#f5d04e]'
            }`}
            style={{ width: `${pct}%` }}
          />
        </div>

        <div
          className={`rounded-2xl border py-6 px-4 flex flex-col items-center gap-3 text-center transition-colors ${
            result === 'correct'
              ? 'bg-emerald-500/18 border-emerald-400/65'
              : result === 'wrong' || result === 'timeout'
                ? 'bg-rose-500/18 border-rose-400/65'
                : 'bg-[var(--md-surface-container-low)] border-[var(--md-outline-variant)]'
          }`}
        >
          <span className="text-[11px] font-semibold text-[#74b4ed]">
            {flag} {force.shortName}
          </span>
          <RankInsignia spec={card.rank.insignia} size="lg" />
          <div className="text-lg sm:text-xl font-bold text-[var(--md-on-surface)]">
            «{card.claimedName}»
          </div>
          {result !== null && (
            <div className="text-xs font-semibold text-[#f5d04e]">
              {result === 'timeout' && `${copy.timeout} · `}
              {copy.realRank} {card.rank.shortName || card.rank.name}
            </div>
          )}
        </div>

        {gameOver ? (
          <div className="rounded-2xl bg-[var(--md-surface-container-low)] border border-[#f5d04e]/35 p-4 flex flex-wrap items-center justify-between gap-3">
            <div className="text-sm font-bold text-[#f5d04e]">
              {copy.over} · {score} pts
            </div>
            <button
              type="button"
              onClick={restart}
              className="min-h-[42px] px-4 rounded-xl bg-[var(--md-primary)] text-[var(--md-on-primary)] text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>{copy.again}</span>
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              disabled={result !== null}
              onClick={() => handleAnswer(true)}
              className="min-h-[54px] rounded-2xl bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-400/55 text-emerald-100 text-sm font-bold inline-flex items-center justify-center gap-2 disabled:opacity-55 cursor-pointer active:scale-[0.98] transition"
            >
              <Check className="w-4 h-4" />
              <span>{copy.trueBtn}</span>
            </button>
            <button
              type="button"
              disabled={result !== null}
              onClick={() => handleAnswer(false)}
              className="min-h-[54px] rounded-2xl bg-rose-500/20 hover:bg-rose-500/30 border border-rose-400/55 text-rose-100 text-sm font-bold inline-flex items-center justify-center gap-2 disabled:opacity-55 cursor-pointer active:scale-[0.98] transition"
            >
              <X className="w-4 h-4" />
              <span>{copy.falseBtn}</span>
            </button>
          </div>
        )}
        {!gameOver && (
          <p className="text-[10.5px] text-[var(--md-on-surface-variant)] text-center">
            {lang === 'en'
              ? 'Shortcuts: → / V / T = True · ← / F = False · 3+ streak = ×2, 6+ = ×3'
              : lang === 'es'
                ? 'Atajos: → / V = Verdadero · ← / F = Falso · Racha 3+ = ×2, 6+ = ×3'
                : 'Atalhos: → / V = Verdadeiro · ← / F = Falso · Série 3+ = ×2, 6+ = ×3'}
          </p>
        )}
      </section>

      <GameTop10Panel
        game="true-false"
        finalScore={score}
        finalMeta={0}
        gameOver={gameOver}
        runId={runId}
      />
    </div>
  );
};
