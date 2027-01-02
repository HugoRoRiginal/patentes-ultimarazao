import React, { useState } from 'react';
import {
  ArrowUpDown,
  CheckCircle2,
  ChevronLeft,
  Flame,
  RotateCcw,
  Trophy,
  XCircle,
} from 'lucide-react';
import type { Rank } from '../../types/ranks';
import { FORCE_MAP } from '../../data/forces';
import { RANKS } from '../../data/ranks';
import { RankInsignia } from '../RankInsignia';
import { playAnswerFeedback, type FeedbackPrefs } from '../../utils/feedback';
import { useI18n } from '../../i18n/I18nContext';
import { readMiniGameBest, saveMiniGameBest, shuffleArray } from './miniGameStorage';
import { GameTop10Panel } from './GameTop10Panel';

interface RankOrderGameProps {
  pool: Rank[];
  feedbackPrefs: FeedbackPrefs;
  onBack: () => void;
}

const ROUND_SIZE = 5;

function buildOrderRound(sourcePool: Rank[]): {
  forceId: Rank['forceId'];
  cards: Rank[];
  expectedIds: string[];
} {
  // Group by force so every rank has a strictly distinct tier
  const byForce = new Map<Rank['forceId'], Rank[]>();
  const source = sourcePool.length >= ROUND_SIZE ? sourcePool : RANKS;
  for (const r of source) {
    const arr = byForce.get(r.forceId) ?? [];
    arr.push(r);
    byForce.set(r.forceId, arr);
  }

  const eligibleForces = Array.from(byForce.entries()).filter(([, list]) => {
    const tiers = new Set(list.map((r) => r.tier));
    return tiers.size >= ROUND_SIZE;
  });

  const fallbackPool = eligibleForces.length > 0 ? eligibleForces : (() => {
    const all = new Map<Rank['forceId'], Rank[]>();
    for (const r of RANKS) {
      const arr = all.get(r.forceId) ?? [];
      arr.push(r);
      all.set(r.forceId, arr);
    }
    return Array.from(all.entries()).filter(
      ([, list]) => new Set(list.map((r) => r.tier)).size >= ROUND_SIZE
    );
  })();

  const [forceId, forceRanks] = shuffleArray(fallbackPool)[0];
  const uniqueTierRanks: Rank[] = [];
  const usedTiers = new Set<number>();
  for (const r of shuffleArray(forceRanks)) {
    if (usedTiers.has(r.tier)) continue;
    usedTiers.add(r.tier);
    uniqueTierRanks.push(r);
    if (uniqueTierRanks.length >= ROUND_SIZE) break;
  }

  const expectedIds = [...uniqueTierRanks]
    .sort((a, b) => a.tier - b.tier)
    .map((r) => r.id);

  return {
    forceId,
    cards: shuffleArray(uniqueTierRanks),
    expectedIds,
  };
}

export const RankOrderGame: React.FC<RankOrderGameProps> = ({
  pool,
  feedbackPrefs,
  onBack,
}) => {
  const { lang } = useI18n();
  const [round, setRound] = useState(() => buildOrderRound(pool));
  const [pickedIds, setPickedIds] = useState<string[]>([]);
  const [checked, setChecked] = useState(false);
  const [streak, setStreak] = useState(0);
  const [sessionBest, setSessionBest] = useState(0);
  const [runId, setRunId] = useState(1);
  const [runEnded, setRunEnded] = useState(false);
  const [bestStreak, setBestStreak] = useState<number | null>(() =>
    readMiniGameBest('order')
  );

  const exactCount = checked
    ? pickedIds.filter((id, idx) => id === round.expectedIds[idx]).length
    : 0;

  const isAllCorrect = checked && exactCount === ROUND_SIZE;

  const handleTap = (rankId: string) => {
    if (checked) return;
    if (pickedIds.includes(rankId)) {
      setPickedIds((prev) => prev.filter((id) => id !== rankId));
    } else if (pickedIds.length < ROUND_SIZE) {
      setPickedIds((prev) => [...prev, rankId]);
    }
  };

  const handleCheck = () => {
    if (pickedIds.length !== ROUND_SIZE || checked) return;
    const correct = pickedIds.every((id, idx) => id === round.expectedIds[idx]);
    setChecked(true);
    playAnswerFeedback(correct, feedbackPrefs);
    if (correct) {
      const next = streak + 1;
      setStreak(next);
      setSessionBest((b) => Math.max(b, next));
      setRunEnded(false);
      setBestStreak(saveMiniGameBest('order', next, false));
    } else {
      if (streak > 0 || sessionBest > 0) {
        setRunEnded(true);
      }
      setStreak(0);
    }
  };

  const nextRound = () => {
    if (runEnded) {
      setSessionBest(0);
      setRunEnded(false);
      setRunId((id) => id + 1);
    }
    setRound(buildOrderRound(pool));
    setPickedIds([]);
    setChecked(false);
  };

  const forceInfo = FORCE_MAP[round.forceId];

  const copy = {
    back: lang === 'en' ? 'Back to Quiz' : lang === 'es' ? 'Volver al Quiz' : 'Voltar ao Quiz',
    title:
      lang === 'en'
        ? 'Hierarchy Order'
        : lang === 'es'
          ? 'Ordenar Jerarquía'
          : 'Ordenar Hierarquia',
    hint:
      lang === 'en'
        ? 'Tap the 5 ranks from LOWEST (1) to HIGHEST (5).'
        : lang === 'es'
          ? 'Toca los 5 rangos del MÁS BAJO (1) al MÁS ALTO (5).'
          : 'Toca nos 5 postos do MAIS BAIXO (1) para o MAIS ALTO (5).',
    check:
      lang === 'en' ? 'Check order' : lang === 'es' ? 'Comprobar orden' : 'Confirmar ordem',
    clear: lang === 'en' ? 'Clear' : lang === 'es' ? 'Limpiar' : 'Limpar',
    next: lang === 'en' ? 'Next round' : lang === 'es' ? 'Siguiente ronda' : 'Próxima ronda',
    perfect:
      lang === 'en' ? 'Spot on! Exact order.' : lang === 'es' ? '¡Exacto! Orden perfecto.' : 'Em cheio! Ordem exata.',
    wrong:
      lang === 'en'
        ? 'Not quite — check the correct order below (1 = lowest).'
        : lang === 'es'
          ? 'Casi — mira el orden correcto abajo (1 = más bajo).'
          : 'Quase! Vê a ordem correta abaixo (1 = mais baixo).',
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
          <span className="px-2.5 py-1 rounded-xl bg-[var(--md-surface-container)] border border-[var(--md-outline-variant)] text-[var(--md-on-surface)] inline-flex items-center gap-1">
            <Flame className={`w-3.5 h-3.5 ${streak > 0 ? 'text-amber-400' : 'text-[var(--md-on-surface-variant)]'}`} />
            {streak}
          </span>
          {bestStreak !== null && (
            <span className="px-2.5 py-1 rounded-xl bg-[#f5d04e]/15 border border-[#f5d04e]/35 text-[#f5d04e] inline-flex items-center gap-1">
              <Trophy className="w-3.5 h-3.5" />
              {bestStreak}
            </span>
          )}
        </div>
      </div>

      <section className="rounded-3xl border border-[#74b4ed]/35 bg-[var(--md-surface-container)] p-4 sm:p-5 flex flex-col gap-4">
        <div>
          <h2 className="text-base sm:text-lg font-bold text-[var(--md-on-surface)] inline-flex items-center gap-2">
            <ArrowUpDown className="w-4 h-4 text-[#f5d04e]" />
            <span>{copy.title}</span>
          </h2>
          <p className="text-xs text-[var(--md-on-surface-variant)] mt-0.5">
            {copy.hint}{' '}
            <strong className="text-[#74b4ed]">{forceInfo.name}</strong>
          </p>
        </div>

        <div className="flex flex-col gap-2">
          {round.cards.map((rank) => {
            const pickedIdx = pickedIds.indexOf(rank.id);
            const isPicked = pickedIdx !== -1;
            const correctIdx = round.expectedIds.indexOf(rank.id);
            const isSpotRight = checked && pickedIdx === correctIdx;

            return (
              <button
                key={rank.id}
                type="button"
                onClick={() => handleTap(rank.id)}
                disabled={checked}
                className={`min-h-[68px] w-full rounded-2xl border px-3.5 py-2.5 flex items-center gap-3 text-left transition-all cursor-pointer ${
                  checked
                    ? isSpotRight
                      ? 'bg-emerald-500/18 border-emerald-400/60'
                      : 'bg-rose-500/15 border-rose-400/55'
                    : isPicked
                      ? 'bg-[var(--md-primary-container)] border-[#f5d04e] ring-1 ring-[#f5d04e]/50'
                      : 'bg-[var(--md-surface-container-low)] border-[var(--md-outline-variant)] hover:border-[#74b4ed]/70'
                }`}
              >
                <div
                  className={`w-8 h-8 rounded-xl font-mono text-sm font-bold flex items-center justify-center shrink-0 ${
                    isPicked
                      ? 'bg-[#f5d04e] text-[#162433]'
                      : 'bg-[var(--md-surface-container)] border border-[var(--md-outline-variant)] text-[var(--md-on-surface-variant)]'
                  }`}
                >
                  {isPicked ? pickedIdx + 1 : '·'}
                </div>

                <div className="shrink-0">
                  <RankInsignia spec={rank.insignia} size="sm" />
                </div>

                <div className="min-w-0 flex-1">
                  <div className="text-xs sm:text-sm font-bold text-[var(--md-on-surface)] truncate">
                    {rank.shortName || rank.name}
                  </div>
                  {checked && (
                    <div className="text-[11px] text-[var(--md-on-surface-variant)] mt-0.5">
                      {lang === 'en' ? 'Position' : lang === 'es' ? 'Posición' : 'Posição'}:{' '}
                      <strong className="text-[#f5d04e]">{correctIdx + 1}º</strong>
                      {rank.natoCode ? ` · ${rank.natoCode}` : ''}
                    </div>
                  )}
                </div>

                {checked &&
                  (isSpotRight ? (
                    <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
                  ) : (
                    <XCircle className="w-5 h-5 text-rose-400 shrink-0" />
                  ))}
              </button>
            );
          })}
        </div>

        {!checked ? (
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setPickedIds([])}
              disabled={pickedIds.length === 0}
              className="min-h-[46px] px-4 rounded-2xl bg-[var(--md-surface-container-low)] border border-[var(--md-outline-variant)] text-xs font-semibold text-[var(--md-on-surface)] disabled:opacity-45 cursor-pointer"
            >
              {copy.clear}
            </button>
            <button
              type="button"
              onClick={handleCheck}
              disabled={pickedIds.length !== ROUND_SIZE}
              className="flex-1 min-h-[46px] rounded-2xl bg-[var(--md-primary)] text-[var(--md-on-primary)] text-sm font-bold disabled:opacity-45 cursor-pointer"
            >
              {copy.check} ({pickedIds.length}/{ROUND_SIZE})
            </button>
          </div>
        ) : (
          <div className="flex flex-col gap-3">
            <div
              className={`rounded-2xl border p-3.5 text-xs font-semibold flex items-center gap-2 ${
                isAllCorrect
                  ? 'bg-emerald-500/15 border-emerald-400/45 text-emerald-200'
                  : 'bg-rose-500/15 border-rose-400/45 text-rose-200'
              }`}
            >
              {isAllCorrect ? (
                <CheckCircle2 className="w-4 h-4 shrink-0" />
              ) : (
                <XCircle className="w-4 h-4 shrink-0" />
              )}
              <span>
                {isAllCorrect
                  ? copy.perfect
                  : `${copy.wrong} (${exactCount}/${ROUND_SIZE})`}
              </span>
            </div>

            <button
              type="button"
              onClick={nextRound}
              className="w-full min-h-[46px] rounded-2xl bg-[var(--md-primary)] text-[var(--md-on-primary)] text-sm font-bold inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              <span>{copy.next}</span>
            </button>
          </div>
        )}
      </section>

      <GameTop10Panel
        game="order"
        finalScore={Math.max(streak, sessionBest)}
        finalMeta={0}
        gameOver={runEnded}
        runId={runId}
      />
    </div>
  );
};
