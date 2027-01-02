import React, { useCallback, useEffect, useState } from 'react';
import {
  CheckCircle2,
  ChevronLeft,
  Eye,
  Flame,
  HelpCircle,
  RotateCcw,
  Trophy,
  XCircle,
} from 'lucide-react';
import type { Rank } from '../../types/ranks';
import { COUNTRY_META, FORCE_MAP } from '../../data/forces';
import { RANKS } from '../../data/ranks';
import { RankInsignia } from '../RankInsignia';
import { playAnswerFeedback, type FeedbackPrefs } from '../../utils/feedback';
import { useI18n } from '../../i18n/I18nContext';
import { readMiniGameBest, saveMiniGameBest, shuffleArray } from './miniGameStorage';
import { GameTop10Panel } from './GameTop10Panel';

interface WhoAmIGameProps {
  pool: Rank[];
  feedbackPrefs: FeedbackPrefs;
  onBack: () => void;
}

const TOTAL_ROUNDS = 5;

interface MysteryRound {
  target: Rank;
  options: Rank[];
}

function buildRound(sourcePool: Rank[]): MysteryRound {
  const base = sourcePool.length >= 6 ? sourcePool : RANKS;
  const target = shuffleArray(base)[0];
  const sameForce = base.filter((r) => r.forceId === target.forceId && r.id !== target.id);
  const decoyPool = sameForce.length >= 3 ? sameForce : RANKS.filter((r) => r.id !== target.id);
  const distractors = shuffleArray(decoyPool).slice(0, 3);
  return {
    target,
    options: shuffleArray([target, ...distractors]),
  };
}

export const WhoAmIGame: React.FC<WhoAmIGameProps> = ({
  pool,
  feedbackPrefs,
  onBack,
}) => {
  const { lang, t } = useI18n();
  const [round, setRound] = useState<MysteryRound>(() => buildRound(pool));
  const [roundNum, setRoundNum] = useState(1);
  const [cluesShown, setCluesShown] = useState<1 | 2 | 3>(1);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [pickedId, setPickedId] = useState<string | null>(null);
  const [finished, setFinished] = useState(false);
  const [runId, setRunId] = useState(1);
  const [best, setBest] = useState<number | null>(() => readMiniGameBest('who-am-i'));

  const pointsIfRight = cluesShown === 1 ? 30 : cluesShown === 2 ? 20 : 10;
  const force = FORCE_MAP[round.target.forceId];
  const flag = COUNTRY_META[force.country].flag;

  const categoryText =
    round.target.category === 'oficiais'
      ? t('common.officers')
      : round.target.category === 'sargentos'
        ? t('common.ncos')
        : t('common.enlisted');

  const handlePick = useCallback(
    (rankId: string) => {
      if (pickedId !== null || finished) return;
      setPickedId(rankId);
      const ok = rankId === round.target.id;
      playAnswerFeedback(ok, feedbackPrefs);
      if (ok) {
        setScore((s) => s + pointsIfRight);
        setStreak((st) => st + 1);
      } else {
        setStreak(0);
      }
    },
    [feedbackPrefs, finished, pickedId, pointsIfRight, round.target.id]
  );

  const handleNext = useCallback(() => {
    if (roundNum >= TOTAL_ROUNDS) {
      setBest(saveMiniGameBest('who-am-i', score, false));
      setFinished(true);
      return;
    }
    setRoundNum((n) => n + 1);
    setRound(buildRound(pool));
    setCluesShown(1);
    setPickedId(null);
  }, [pool, roundNum, score]);

  const restart = useCallback(() => {
    setRoundNum(1);
    setRound(buildRound(pool));
    setCluesShown(1);
    setScore(0);
    setStreak(0);
    setPickedId(null);
    setRunId((id) => id + 1);
    setFinished(false);
  }, [pool]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const k = e.key.toLowerCase();
      if (finished && (k === 'enter' || k === ' ')) {
        e.preventDefault();
        restart();
        return;
      }
      if (pickedId !== null && (k === 'enter' || k === ' ')) {
        e.preventDefault();
        handleNext();
        return;
      }
      if (pickedId === null && !finished) {
        if (k === 'h' && cluesShown < 3) {
          e.preventDefault();
          setCluesShown((c) => (c === 1 ? 2 : 3));
        } else if (['1', '2', '3', '4'].includes(k)) {
          const opt = round.options[Number(k) - 1];
          if (opt) {
            e.preventDefault();
            handlePick(opt.id);
          }
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [cluesShown, finished, handleNext, handlePick, pickedId, restart, round.options]);

  const copy = {
    back: lang === 'en' ? 'Back to Quiz' : lang === 'es' ? 'Volver al Quiz' : 'Voltar ao Quiz',
    title: lang === 'en' ? 'Who Am I?' : lang === 'es' ? '¿Quién Soy?' : 'Quem Sou Eu?',
    hint:
      lang === 'en'
        ? 'Guess earlier for more points (30 / 20 / 10 pts).'
        : lang === 'es'
          ? 'Adivina antes para ganar más puntos (30 / 20 / 10 pts).'
          : 'Adivinha com menos pistas para ganhar mais pontos (30 / 20 / 10 pts).',
    clue1: lang === 'en' ? 'Clue 1' : lang === 'es' ? 'Pista 1' : 'Pista 1',
    clue2: lang === 'en' ? 'Clue 2' : lang === 'es' ? 'Pista 2' : 'Pista 2',
    clue3: lang === 'en' ? 'Clue 3 (Insignia)' : lang === 'es' ? 'Pista 3 (Insignia)' : 'Pista 3 (Insígnia)',
    revealBtn:
      lang === 'en' ? 'Next clue' : lang === 'es' ? 'Siguiente pista' : 'Mostrar próxima pista',
    worth: lang === 'en' ? 'Worth' : lang === 'es' ? 'Vale' : 'Vale',
    next:
      roundNum >= TOTAL_ROUNDS
        ? lang === 'en' ? 'See score' : lang === 'es' ? 'Ver puntuación' : 'Ver pontuação'
        : lang === 'en' ? 'Next mystery' : lang === 'es' ? 'Siguiente misterio' : 'Próximo mistério',
    done: lang === 'en' ? 'Challenge complete!' : lang === 'es' ? '¡Reto completado!' : 'Desafio concluído!',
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
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div>
              <h2 className="text-base sm:text-lg font-bold text-[var(--md-on-surface)] inline-flex items-center gap-2">
                <HelpCircle className="w-4 h-4 text-[#f5d04e]" />
                <span>{copy.title}</span>
              </h2>
              <p className="text-xs text-[var(--md-on-surface-variant)] mt-0.5">{copy.hint}</p>
            </div>
            {!finished && pickedId === null && (
              <span className="text-xs font-mono font-bold text-[#f5d04e] px-2.5 py-1 rounded-xl bg-[#f5d04e]/15 border border-[#f5d04e]/35">
                {copy.worth} +{pointsIfRight}
              </span>
            )}
          </div>
          {!finished && (
            <div className="h-1.5 rounded-full bg-[var(--md-surface-container-low)] overflow-hidden">
              <div
                className="h-full rounded-full bg-[#f5d04e] transition-all duration-300"
                style={{ width: `${Math.round(((roundNum - (pickedId ? 0 : 1)) / TOTAL_ROUNDS) * 100)}%` }}
              />
            </div>
          )}
        </div>

        {finished ? (
          <div className="rounded-2xl bg-[var(--md-surface-container-low)] border border-[#f5d04e]/35 p-6 text-center flex flex-col items-center gap-3">
            <Trophy className="w-8 h-8 text-[#f5d04e]" />
            <div className="text-lg font-bold text-[var(--md-on-surface)]">{copy.done}</div>
            <div className="font-mono text-3xl font-bold text-[#f5d04e] tabular-nums">
              {score} / {TOTAL_ROUNDS * 30}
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
            <div className="flex flex-col gap-2">
              <div className="rounded-2xl bg-[var(--md-surface-container-low)] border border-[#74b4ed]/35 p-3.5 text-xs">
                <span className="font-bold text-[#74b4ed]">{copy.clue1}: </span>
                <span className="text-[var(--md-on-surface)]">
                  {flag} {force.name} · {categoryText}
                </span>
              </div>

              {cluesShown >= 2 && (
                <div className="rounded-2xl bg-[var(--md-surface-container-low)] border border-[#74b4ed]/35 p-3.5 text-xs">
                  <span className="font-bold text-[#74b4ed]">{copy.clue2}: </span>
                  <span className="text-[var(--md-on-surface)]">
                    {round.target.natoCode ? `NATO ${round.target.natoCode} · ` : ''}
                    {round.target.roleSummary}
                  </span>
                </div>
              )}

              {(cluesShown >= 3 || pickedId !== null) && (
                <div className="rounded-2xl bg-[var(--md-surface-container-low)] border border-[#f5d04e]/40 p-4 flex flex-col items-center gap-2">
                  <span className="text-[11px] font-bold text-[#f5d04e]">{copy.clue3}</span>
                  <RankInsignia spec={round.target.insignia} size="md" />
                </div>
              )}

              {cluesShown < 3 && pickedId === null && (
                <button
                  type="button"
                  onClick={() => setCluesShown((c) => (c === 1 ? 2 : 3))}
                  className="self-start min-h-[38px] px-3.5 rounded-xl bg-[var(--md-surface-container-low)] border border-[#f5d04e]/40 text-xs font-bold text-[#f5d04e] inline-flex items-center gap-1.5 cursor-pointer hover:bg-[var(--md-surface-container-high)]"
                >
                  <Eye className="w-3.5 h-3.5" />
                  <span>{copy.revealBtn}</span>
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {round.options.map((opt) => {
                const isRight = pickedId !== null && opt.id === round.target.id;
                const isWrong = pickedId === opt.id && opt.id !== round.target.id;

                return (
                  <button
                    key={opt.id}
                    type="button"
                    disabled={pickedId !== null}
                    onClick={() => handlePick(opt.id)}
                    className={`min-h-[52px] rounded-2xl border px-3.5 py-2.5 flex items-center justify-between gap-2 text-left text-xs font-bold transition-all cursor-pointer ${
                      pickedId !== null
                        ? isRight
                          ? 'bg-emerald-500/20 border-emerald-400/70 text-emerald-100'
                          : isWrong
                            ? 'bg-rose-500/18 border-rose-400/70 text-rose-100'
                            : 'bg-[var(--md-surface-container-low)] border-[var(--md-outline-variant)] text-[var(--md-on-surface-variant)] opacity-70'
                        : 'bg-[var(--md-surface-container-low)] border-[var(--md-outline-variant)] text-[var(--md-on-surface)] hover:border-[#f5d04e]/65'
                    }`}
                  >
                    <span className="truncate">{opt.shortName || opt.name}</span>
                    {isRight && <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />}
                    {isWrong && <XCircle className="w-4 h-4 text-rose-400 shrink-0" />}
                  </button>
                );
              })}
            </div>

            {pickedId !== null && (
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
        game="who-am-i"
        finalScore={score}
        finalMeta={0}
        gameOver={finished}
        runId={runId}
      />
    </div>
  );
};
