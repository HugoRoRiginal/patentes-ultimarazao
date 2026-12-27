import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  Check,
  ChevronLeft,
  ChevronRight,
  RotateCw,
  Shuffle,
} from 'lucide-react';
import type { ForceId, Rank, RankCategory } from '../types/ranks';
import { BR_FORCES, ES_FORCES, FORCE_MAP, PT_FORCES, US_FORCES } from '../data/forces';
import { RANKS } from '../data/ranks';
import { getFormOfAddress } from '../data/protocol';
import { RankInsignia } from './RankInsignia';
import { useI18n } from '../i18n/I18nContext';
import { localizeForce } from '../i18n/contentTranslations';

interface FlashcardsViewProps {
  initialForce?: 'all' | ForceId;
  initialCategory?: 'all' | RankCategory;
  onBack: () => void;
  onMarkKnown: (rankId: string) => void;
  onMarkReview: (rankId: string) => void;
}

function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export const FlashcardsView: React.FC<FlashcardsViewProps> = ({
  initialForce = 'all',
  initialCategory = 'all',
  onBack,
  onMarkKnown,
  onMarkReview,
}) => {
  const { t, lang, countryName } = useI18n();
  const [forceFilter, setForceFilter] = useState<'all' | ForceId>(initialForce);
  const [categoryFilter, setCategoryFilter] = useState<'all' | RankCategory>(initialCategory);
  const [seed, setSeed] = useState(0);
  const [index, setIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [showForceHint, setShowForceHint] = useState(false);
  const [knownCount, setKnownCount] = useState(0);
  const [reviewCount, setReviewCount] = useState(0);

  const deck: Rank[] = useMemo(() => {
    const base = RANKS.filter((r) => {
      if (forceFilter !== 'all' && r.forceId !== forceFilter) return false;
      if (categoryFilter !== 'all' && r.category !== categoryFilter) return false;
      return true;
    });
    return shuffle(base);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [forceFilter, categoryFilter, seed]);

  const categoryLabels =
    forceFilter === 'all'
      ? { oficiais: t('common.officers'), sargentos: t('common.ncos'), pracas: t('common.enlisted') }
      : localizeForce(forceFilter, lang, FORCE_MAP[forceFilter]).categoryLabels;

  const card = deck[index] ?? deck[0];
  const force = card ? FORCE_MAP[card.forceId] : null;

  const go = (delta: number) => {
    setFlipped(false);
    setIndex((prev) => (prev + delta + deck.length) % deck.length);
  };

  const handleKnown = () => {
    if (!card) return;
    onMarkKnown(card.id);
    setKnownCount((c) => c + 1);
    go(1);
  };

  const handleReview = () => {
    if (!card) return;
    onMarkReview(card.id);
    setReviewCount((c) => c + 1);
    go(1);
  };

  return (
    <div className="max-w-xl mx-auto w-full flex flex-col gap-5">
      <div className="flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBack}
          className="min-h-[40px] px-3 rounded-xl bg-[var(--md-surface-container)] text-xs font-semibold text-[var(--md-on-surface)] inline-flex items-center gap-1.5 cursor-pointer hover:bg-[var(--md-surface-container-high)]"
        >
          <ArrowLeft className="w-4 h-4" />
          {t('common.back')}
        </button>

        <div className="text-xs font-mono tabular-nums text-[var(--md-on-surface-variant)]">
          {deck.length > 0 ? `${index + 1} / ${deck.length}` : '0 / 0'}
        </div>

        <button
          type="button"
          disabled={deck.length < 2}
          onClick={() => {
            setSeed((s) => s + 1);
            setIndex(0);
            setFlipped(false);
          }}
          className="min-h-[40px] px-3 rounded-xl bg-[var(--md-surface-container)] text-xs font-semibold text-[var(--md-on-surface)] inline-flex items-center gap-1.5 cursor-pointer hover:bg-[var(--md-surface-container-high)] disabled:opacity-40"
        >
          <Shuffle className="w-3.5 h-3.5" />
          {t('fc.shuffle')}
        </button>
      </div>

      {/* Force & Category Selectors + Hint Toggle */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
        <select
          aria-label={t('quiz.forceLabel')}
          value={forceFilter}
          onChange={(e) => {
            setForceFilter(e.target.value as 'all' | ForceId);
            setIndex(0);
            setFlipped(false);
          }}
          className="min-h-[44px] px-3.5 rounded-2xl bg-[var(--md-surface-container)] border border-[var(--md-outline-variant)] text-xs font-medium text-[var(--md-on-surface)]"
        >
          <option value="all">{t('fc.allForces', { count: RANKS.length })}</option>
          <optgroup label={`🇵🇹 ${countryName('PT')}`}>
            {PT_FORCES.map((f) => (
              <option key={f.id} value={f.id}>
                🇵🇹 {f.name}
              </option>
            ))}
          </optgroup>
          <optgroup label={`🇧🇷 ${countryName('BR')}`}>
            {BR_FORCES.map((f) => (
              <option key={f.id} value={f.id}>
                🇧🇷 {f.name}
              </option>
            ))}
          </optgroup>
          <optgroup label={`🇪🇸 ${countryName('ES')}`}>
            {ES_FORCES.map((f) => (
              <option key={f.id} value={f.id}>
                🇪🇸 {f.name}
              </option>
            ))}
          </optgroup>
          <optgroup label={`🇺🇸 ${countryName('US')}`}>
            {US_FORCES.map((f) => (
              <option key={f.id} value={f.id}>
                🇺🇸 {f.name}
              </option>
            ))}
          </optgroup>
        </select>

        <select
          aria-label={t('quiz.categoryLabel')}
          value={categoryFilter}
          onChange={(e) => {
            setCategoryFilter(e.target.value as 'all' | RankCategory);
            setIndex(0);
            setFlipped(false);
          }}
          className="min-h-[44px] px-3.5 rounded-2xl bg-[var(--md-surface-container)] border border-[var(--md-outline-variant)] text-xs font-medium text-[var(--md-on-surface)]"
        >
          <option value="all">{t('fc.allCategories')}</option>
          <option value="oficiais">{categoryLabels.oficiais}</option>
          <option value="sargentos">{categoryLabels.sargentos}</option>
          <option value="pracas">{categoryLabels.pracas}</option>
        </select>
      </div>

      <div className="flex justify-end">
        <button
          type="button"
          aria-pressed={showForceHint}
          onClick={() => setShowForceHint((v) => !v)}
          className={`min-h-[38px] px-4 rounded-xl text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
            showForceHint
              ? 'bg-[var(--md-primary-container)] text-[var(--md-on-primary-container)]'
              : 'bg-[var(--md-surface-container)] border border-[var(--md-outline-variant)] text-[var(--md-on-surface-variant)]'
          }`}
        >
          {showForceHint ? t('fc.hintShown') : t('fc.hintHidden')}
        </button>
      </div>

      {!card || !force ? (
        <div className="rounded-3xl border border-[var(--md-outline-variant)] bg-[var(--md-surface-container)] p-8 text-center text-xs text-[var(--md-on-surface-variant)]">
          {t('fc.empty')}
        </div>
      ) : (
        <>

      {/* Interactive Flip Card */}
      <button
        type="button"
        onClick={() => setFlipped((f) => !f)}
        aria-label={t('fc.tapToFlip')}
        className="w-full min-h-[340px] rounded-3xl border border-[var(--md-outline-variant)] bg-[var(--md-surface-container)] hover:bg-[var(--md-surface-container-high)]/90 p-7 flex flex-col items-center justify-center text-center gap-4 transition-all cursor-pointer shadow-md"
      >
        {!flipped ? (
          <>
            <span className="text-[11px] font-medium text-[var(--md-on-surface-variant)] uppercase tracking-wider">
              {showForceHint ? force.shortName : t('fc.whatRank')}
            </span>
            <div className="rounded-3xl bg-[var(--md-surface-container-low)] px-12 py-8">
              <RankInsignia spec={card.insignia} size="lg" />
            </div>
            <div className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--md-primary)] mt-1">
              <RotateCw className="w-3.5 h-3.5" />
              <span>{t('fc.tapToFlip')}</span>
            </div>
          </>
        ) : (
          <div className="flex flex-col items-center gap-3 max-w-sm">
            <RankInsignia spec={card.insignia} size="md" />
            <div>
              <div className="text-xs font-semibold text-[var(--md-primary)]">
                {force.name}
                {card.natoCode ? ` · ${card.natoCode}` : ''}
              </div>
              <h2 className="text-2xl font-bold text-[var(--md-on-surface)] mt-1">
                {card.name}
              </h2>
            </div>
            <div className="rounded-xl bg-[var(--md-secondary-container)] text-[var(--md-on-secondary-container)] px-3.5 py-2 text-xs">
              {t('fc.address')} <strong>{getFormOfAddress(card)}</strong>
            </div>
            <p className="text-xs text-[var(--md-on-surface-variant)] leading-relaxed">
              {card.roleSummary}
            </p>
          </div>
        )}
      </button>

      {/* Study Actions */}
      <div className="grid grid-cols-2 gap-3">
        <button
          type="button"
          onClick={handleReview}
          className="min-h-[50px] rounded-2xl bg-[var(--md-surface-container)] border border-[var(--md-outline-variant)] text-sm font-semibold text-[var(--md-on-surface)] hover:bg-rose-500/15 hover:border-rose-500/40 inline-flex items-center justify-center gap-2 cursor-pointer transition-colors"
        >
          <RotateCw className="w-4 h-4 text-rose-500" />
          {t('fc.reviewLater', { count: reviewCount })}
        </button>
        <button
          type="button"
          onClick={handleKnown}
          className="min-h-[50px] rounded-2xl bg-[var(--md-primary)] text-[var(--md-on-primary)] text-sm font-bold inline-flex items-center justify-center gap-2 cursor-pointer"
        >
          <Check className="w-4 h-4" />
          {t('fc.alreadyKnow', { count: knownCount })}
        </button>
      </div>

      {/* Prev / Next arrows */}
      <div className="flex items-center justify-between text-xs text-[var(--md-on-surface-variant)]">
        <button
          type="button"
          onClick={() => go(-1)}
          className="min-h-[40px] px-3 rounded-xl hover:bg-[var(--md-surface-container)] inline-flex items-center gap-1 cursor-pointer"
        >
          <ChevronLeft className="w-4 h-4" />
          {t('fc.prev')}
        </button>
        <span>{t('fc.offlineStudy')}</span>
        <button
          type="button"
          onClick={() => go(1)}
          className="min-h-[40px] px-3 rounded-xl hover:bg-[var(--md-surface-container)] inline-flex items-center gap-1 cursor-pointer"
        >
          {t('fc.next')}
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>
        </>
      )}
    </div>
  );
};
