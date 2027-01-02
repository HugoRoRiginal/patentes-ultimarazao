import React, { useCallback, useEffect, useState } from 'react';
import {
  CheckCircle2,
  ChevronLeft,
  Flag,
  Flame,
  RotateCcw,
  Trophy,
  XCircle,
} from 'lucide-react';
import type { ForceId, Rank } from '../../types/ranks';
import { COUNTRY_META, FORCES, FORCE_MAP } from '../../data/forces';
import { RANKS } from '../../data/ranks';
import { RankInsignia } from '../RankInsignia';
import { playAnswerFeedback, type FeedbackPrefs } from '../../utils/feedback';
import { useI18n } from '../../i18n/I18nContext';
import { readMiniGameBest, saveMiniGameBest, shuffleArray } from './miniGameStorage';
import { GameTop10Panel } from './GameTop10Panel';

interface ForceGuessGameProps {
  feedbackPrefs: FeedbackPrefs;
  onBack: () => void;
}

const TOTAL_ROUNDS = 10;

interface ForceQuestion {
  rank: Rank;
  options: ForceId[];
}

function buildQuestion(): ForceQuestion {
  const rank = shuffleArray(RANKS)[0];
  const distractors = shuffleArray(
    FORCES.filter((f) => f.id !== rank.forceId).map((f) => f.id)
  ).slice(0, 3);
  return {
    rank,
    options: shuffleArray([rank.forceId, ...distractors]),
  };
}

export const ForceGuessGame: React.FC<ForceGuessGameProps> = ({
  feedbackPrefs,
  onBack,
}) => {
  const { lang } = useI18n();
  const [q, setQ] = useState<ForceQuestion>(() => buildQuestion());
  const [roundNum, setRoundNum] = useState(1);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [picked, setPicked] = useState<ForceId | null>(null);
  const [finished, setFinished] = useState(false);
  const [runId, setRunId] = useState(1);
  const [best, setBest] = useState<number | null>(() =>
    readMiniGameBest('force-guess')
  );

  const handlePick = useCallback(
    (forceId: ForceId) => {
      if (picked !== null || finished) return;
      setPicked(forceId);
      const ok = forceId === q.rank.forceId;
      playAnswerFeedback(ok, feedbackPrefs);
      if (ok) {
        setScore((s) => s + 1);
        setStreak((st) => st + 1);
      } else {
        setStreak(0);
      }
    },
    [feedbackPrefs, finished, picked, q.rank.forceId]
  );

  const handleNext = useCallback(() => {
    if (roundNum >= TOTAL_ROUNDS) {
      setBest(saveMiniGameBest('force-guess', score, false));
      setFinished(true);
      return;
    }
    setRoundNum((n) => n + 1);
    setQ(buildQuestion());
    setPicked(null);
  }, [roundNum, score]);

  const restart = useCallback(() => {
    setRoundNum(1);
    setScore(0);
    setStreak(0);
    setPicked(null);
    setFinished(false);
    setRunId((id) => id + 1);
    setQ(buildQuestion());
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (finished && (e.key === 'Enter' || e.key === ' ')) {
        e.preventDefault();
        restart();
        return;
      }
      if (picked !== null && (e.key === 'Enter' || e.key === ' ')) {
        e.preventDefault();
        handleNext();
        return;
      }
      if (picked === null && !finished && ['1', '2', '3', '4'].includes(e.key)) {
        const opt = q.options[Number(e.key) - 1];
        if (opt) {
          e.preventDefault();
          handlePick(opt);
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [finished, handleNext, handlePick, picked, q.options, restart]);

  const copy = {
    back: lang === 'en' ? 'Back to Quiz' : lang === 'es' ? 'Volver al Quiz' : 'Voltar ao Quiz',
    title:
      lang === 'en'
        ? 'Guess the Force'
        : lang === 'es'
          ? 'Adivina la Fuerza'
          : 'Adivinha a Força',
    hint:
      lang === 'en'
        ? 'Which force or country wears this insignia?'
        : lang === 'es'
          ? '¿Qué fuerza o país lleva esta insignia?'
          : 'A que força ou país pertence esta insígnia?',
    next:
      roundNum >= TOTAL_ROUNDS
        ? lang === 'en'
          ? 'See score'
          : lang === 'es'
            ? 'Ver puntuación'
            : 'Ver pontuação'
        : lang === 'en'
          ? 'Next insignia'
          : lang === 'es'
            ? 'Siguiente insignia'
            : 'Próxima insígnia',
    done:
      lang === 'en' ? 'Round complete!' : lang === 'es' ? '¡Ronda terminada!' : 'Ronda concluída!',
    again: lang === 'en' ? 'Play again' : lang === 'es' ? 'Jugar de nuevo' : 'Jogar outra vez',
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
            {roundNum}/{TOTAL_ROUNDS}
          </span>
          <span className="px-2.5 py-1 rounded-xl bg-[var(--md-surface-container)] border border-[var(--md-outline-variant)] text-[#f5d04e] inline-flex items-center gap-1">
            {streak >= 2 && <Flame className="w-3.5 h-3.5 text-amber-400" />}
            {score} pts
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
        <div className="flex flex-col gap-2">
          <div>
            <h2 className="text-base sm:text-lg font-bold text-[var(--md-on-surface)] inline-flex items-center gap-2">
              <Flag className="w-4 h-4 text-[#f5d04e]" />
              <span>{copy.title}</span>
            </h2>
            <p className="text-xs text-[var(--md-on-surface-variant)] mt-0.5">{copy.hint}</p>
          </div>
          {!finished && (
            <div className="h-1.5 rounded-full bg-[var(--md-surface-container-low)] overflow-hidden">
              <div
                className="h-full rounded-full bg-[#f5d04e] transition-all duration-300"
                style={{ width: `${Math.round(((roundNum - (picked ? 0 : 1)) / TOTAL_ROUNDS) * 100)}%` }}
              />
            </div>
          )}
        </div>

        {finished ? (
          <div className="rounded-2xl bg-[var(--md-surface-container-low)] border border-[#f5d04e]/35 p-6 text-center flex flex-col items-center gap-3">
            <Trophy className="w-8 h-8 text-[#f5d04e]" />
            <div className="text-lg font-bold text-[var(--md-on-surface)]">{copy.done}</div>
            <div className="font-mono text-3xl font-bold text-[#f5d04e] tabular-nums">
              {score}/{TOTAL_ROUNDS}
            </div>
            <button
              type="button"
              onClick={restart}
              className="mt-1 min-h-[44px] px-5 rounded-xl bg-[var(--md-primary)] text-[var(--md-on-primary)] text-xs font-bold inline-flex items-center gap-2 cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              <span>{copy.again}</span>
            </button>
          </div>
        ) : (
          <>
            <div className="rounded-2xl bg-[var(--md-surface-container-low)] border border-[var(--md-outline-variant)] py-6 px-4 flex flex-col items-center gap-2">
              <RankInsignia spec={q.rank.insignia} size="lg" />
              {picked !== null && (
                <div className="text-xs font-bold text-[#f5d04e] text-center mt-1">
                  {q.rank.name}
                  {q.rank.natoCode ? ` · ${q.rank.natoCode}` : ''}
                </div>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {q.options.map((fid) => {
                const force = FORCE_MAP[fid];
                const flag = COUNTRY_META[force.country].flag;
                const isRight = picked !== null && fid === q.rank.forceId;
                const isWrong = picked === fid && fid !== q.rank.forceId;

                return (
                  <button
                    key={fid}
                    type="button"
                    disabled={picked !== null}
                    onClick={() => handlePick(fid)}
                    className={`min-h-[54px] rounded-2xl border px-3.5 py-2.5 flex items-center justify-between gap-2 text-left text-xs font-bold transition-all cursor-pointer ${
                      picked !== null
                        ? isRight
                          ? 'bg-emerald-500/20 border-emerald-400/70 text-emerald-100'
                          : isWrong
                            ? 'bg-rose-500/18 border-rose-400/70 text-rose-100'
                            : 'bg-[var(--md-surface-container-low)] border-[var(--md-outline-variant)] text-[var(--md-on-surface-variant)] opacity-70'
                        : 'bg-[var(--md-surface-container-low)] border-[var(--md-outline-variant)] text-[var(--md-on-surface)] hover:border-[#f5d04e]/65'
                    }`}
                  >
                    <span className="truncate">
                      {flag} {force.name}
                    </span>
                    {isRight && <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />}
                    {isWrong && <XCircle className="w-4 h-4 text-rose-400 shrink-0" />}
                  </button>
                );
              })}
            </div>

            {picked !== null && (
              <button
                type="button"
                onClick={handleNext}
                className="w-full min-h-[46px] rounded-2xl bg-[var(--md-primary)] text-[var(--md-on-primary)] text-sm font-bold cursor-pointer"
              >
                {copy.next}
              </button>
            )}
          </>
        )}
      </section>

      <GameTop10Panel
        game="force-guess"
        finalScore={score}
        finalMeta={0}
        gameOver={finished}
        runId={runId}
      />
    </div>
  );
};
