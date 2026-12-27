import React, { useMemo, useState } from 'react';
import { Info, Share2 } from 'lucide-react';
import type { ForceId, Rank, RankCategory } from '../types/ranks';
import { BR_FORCES, COUNTRY_META, ES_FORCES, FORCE_MAP, PT_FORCES, US_FORCES } from '../data/forces';
import { RANKS } from '../data/ranks';
import { shareOrDownloadCompareCard } from '../utils/shareCompareCard';
import { RankInsignia } from './RankInsignia';
import { useI18n } from '../i18n/I18nContext';
import { localizeSubCategory } from '../i18n/contentTranslations';
import type { TranslationKey } from '../i18n/translations';
import { CollapsibleCard } from './CollapsibleCard';

interface CompareViewProps {
  onOpenRank: (rank: Rank) => void;
}

const TIER_BANDS: Array<{
  id: string;
  labelKey: TranslationKey;
  category: RankCategory;
  min: number;
  max: number;
}> = [
  { id: 'generais', labelKey: 'compare.band.generais', category: 'oficiais', min: 74, max: 100 },
  { id: 'superiores', labelKey: 'compare.band.superiores', category: 'oficiais', min: 56, max: 73 },
  { id: 'intermedios', labelKey: 'compare.band.intermedios', category: 'oficiais', min: 48, max: 55 },
  { id: 'subalternos', labelKey: 'compare.band.subalternos', category: 'oficiais', min: 37, max: 47 },
  { id: 'sargentos', labelKey: 'compare.band.sargentos', category: 'sargentos', min: 15, max: 36 },
  { id: 'pracas', labelKey: 'compare.band.pracas', category: 'pracas', min: 1, max: 14 },
];

export const CompareView: React.FC<CompareViewProps> = ({ onOpenRank }) => {
  const { t, lang, countryName } = useI18n();
  const [selectedForces, setSelectedForces] = useState<ForceId[]>([
    'exercito',
    'marinha',
    'psp',
  ]);
  const [categoryFilter, setCategoryFilter] = useState<'all' | RankCategory>('all');
  const [sharing, setSharing] = useState(false);
  const [shareStatus, setShareStatus] = useState<string | null>(null);

  const handleShareCompare = async () => {
    if (sharing) return;
    setSharing(true);
    setShareStatus(null);
    const result = await shareOrDownloadCompareCard({
      forceIds: selectedForces,
      categoryFilter,
    });
    setSharing(false);
    if (result === 'shared') {
      setShareStatus(t('common.shareReady'));
    } else if (result === 'downloaded') {
      setShareStatus(t('compare.downloaded'));
    } else {
      setShareStatus(t('common.shareError'));
    }
    window.setTimeout(() => setShareStatus(null), 3200);
  };

  const toggleForce = (id: ForceId) => {
    setSelectedForces((prev) => {
      if (prev.includes(id)) {
        if (prev.length <= 2) return prev;
        return prev.filter((f) => f !== id);
      }
      if (prev.length >= 3) {
        return [...prev.slice(1), id];
      }
      return [...prev, id];
    });
  };

  const bands = useMemo(
    () =>
      categoryFilter === 'all'
        ? TIER_BANDS
        : TIER_BANDS.filter((b) => b.category === categoryFilter),
    [categoryFilter]
  );

  return (
    <div className="flex flex-col gap-6">
      <section className="rounded-3xl bg-[var(--md-surface-container)] p-5 sm:p-6 flex flex-col gap-5">
        <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-4">
          <div className="max-w-2xl">
            <div className="text-xs text-[var(--md-on-surface-variant)]">
              {t('compare.eyebrow')}
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[var(--md-on-surface)] mt-1 text-balance">
              {t('compare.title')}
            </h1>
            <p className="text-sm text-[var(--md-on-surface-variant)] mt-1.5 leading-relaxed">
              {t('compare.subtitle')}
            </p>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center gap-2.5 shrink-0">
            <div className="inline-flex max-w-full overflow-x-auto items-center p-1 rounded-2xl bg-[var(--md-surface-container-high)] shrink-0">
              {(
                [
                  { id: 'all', label: t('common.everything') },
                  { id: 'oficiais', label: t('common.officers') },
                  { id: 'sargentos', label: t('common.ncos') },
                  { id: 'pracas', label: t('common.enlisted') },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setCategoryFilter(tab.id)}
                  className={`min-h-[38px] px-3 py-1.5 rounded-xl text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                    categoryFilter === tab.id
                      ? 'bg-[var(--md-primary)] text-[var(--md-on-primary)]'
                      : 'text-[var(--md-on-surface-variant)] hover:text-[var(--md-on-surface)]'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <button
              type="button"
              disabled={sharing}
              onClick={() => void handleShareCompare()}
              className="min-h-[42px] px-4 py-2 rounded-2xl bg-[#d4af5a]/18 border border-[#d4af5a]/55 text-[#f2cc4d] text-xs font-bold inline-flex items-center justify-center gap-1.5 hover:bg-[#d4af5a]/28 disabled:opacity-60 whitespace-nowrap shrink-0 cursor-pointer transition-colors"
            >
              <Share2 className="w-3.5 h-3.5" />
              {sharing ? t('common.generating') : t('common.shareStories')}
            </button>
          </div>
        </div>
        {shareStatus && (
          <p className="text-xs font-medium text-[#f2cc4d] -mt-2">{shareStatus}</p>
        )}

        {/* Force Multi-selector split by Country */}
        <div className="flex flex-col gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#f2cc4d] mr-1">
              🇵🇹 {countryName('PT')}
            </span>
            {PT_FORCES.map((force) => {
              const active = selectedForces.includes(force.id);
              return (
                <button
                  key={force.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => toggleForce(force.id)}
                  className={`min-h-[38px] px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer border ${
                    active
                      ? 'bg-[var(--md-primary-container)] text-[var(--md-on-primary-container)] border-[#d4af5a]/65'
                      : 'bg-[var(--md-surface-container-high)] text-[var(--md-on-surface-variant)] border-transparent hover:text-[var(--md-on-surface)]'
                  }`}
                >
                  {force.shortName}
                </button>
              );
            })}
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-300 mr-1">
              🇧🇷 {countryName('BR')}
            </span>
            {BR_FORCES.map((force) => {
              const active = selectedForces.includes(force.id);
              return (
                <button
                  key={force.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => toggleForce(force.id)}
                  className={`min-h-[38px] px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer border ${
                    active
                      ? 'bg-emerald-600/35 text-emerald-100 border-emerald-300/75'
                      : 'bg-[#1a281d]/80 text-emerald-100/80 border-emerald-400/25 hover:text-white'
                  }`}
                >
                  {force.shortName}
                </button>
              );
            })}
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-rose-300 mr-1">
              🇪🇸 {countryName('ES')}
            </span>
            {ES_FORCES.map((force) => {
              const active = selectedForces.includes(force.id);
              return (
                <button
                  key={force.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => toggleForce(force.id)}
                  className={`min-h-[38px] px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer border ${
                    active
                      ? 'bg-rose-600/35 text-rose-100 border-rose-300/75'
                      : 'bg-[#2a1a1d]/80 text-rose-100/80 border-rose-400/25 hover:text-white'
                  }`}
                >
                  {force.shortName}
                </button>
              );
            })}
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-sky-300 mr-1">
              🇺🇸 {countryName('US')}
            </span>
            {US_FORCES.map((force) => {
              const active = selectedForces.includes(force.id);
              return (
                <button
                  key={force.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => toggleForce(force.id)}
                  className={`min-h-[38px] px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer border ${
                    active
                      ? 'bg-sky-600/35 text-sky-100 border-sky-300/75'
                      : 'bg-[#132538]/80 text-sky-100/80 border-sky-400/25 hover:text-white'
                  }`}
                >
                  {force.shortName}
                </button>
              );
            })}
          </div>
        </div>

        <CollapsibleCard
          compact
          className="!bg-[var(--md-secondary-container)] !border-[var(--md-outline-variant)]/60"
          icon={<Info className="w-4 h-4 text-[var(--md-on-secondary-container)]" />}
          title={t('compare.eyebrow')}
        >
          <p className="text-xs text-[var(--md-on-secondary-container)] leading-relaxed">
            {t('compare.note')}
          </p>
        </CollapsibleCard>
      </section>

      {/* Aligned Comparison Bands (minimizable) */}
      <div className="flex flex-col gap-3.5">
        {bands.map((band, bandIdx) => (
          <CollapsibleCard
            key={band.id}
            defaultOpen={categoryFilter !== 'all' || bandIdx === 0}
            className="!rounded-3xl"
            title={t(band.labelKey)}
            bodyClassName="flex flex-col gap-3"
          >

            <div
              className={`grid gap-3 ${
                selectedForces.length === 3 ? 'grid-cols-1 md:grid-cols-3' : 'grid-cols-1 md:grid-cols-2'
              }`}
            >
              {selectedForces.map((forceId) => {
                const force = FORCE_MAP[forceId];
                const cMeta = COUNTRY_META[force.country];
                const ranksInBand = RANKS.filter(
                  (r) => r.forceId === forceId && r.tier >= band.min && r.tier <= band.max
                ).sort((a, b) => b.tier - a.tier);

                return (
                  <div
                    key={forceId}
                    className={`rounded-2xl p-3.5 flex flex-col gap-2.5 border ${
                      force.country === 'BR'
                        ? 'bg-[#213325] border-emerald-400/30'
                        : force.country === 'ES'
                          ? 'bg-[#321d20] border-rose-400/30'
                          : force.country === 'US'
                            ? 'bg-[#18293b] border-sky-400/30'
                            : 'bg-[var(--md-surface-container-low)] border-transparent'
                    }`}
                  >
                    <div className="text-xs font-semibold text-[var(--md-on-surface-variant)] pb-2 border-b border-[var(--md-outline-variant)] flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 min-w-0 truncate">
                        <span
                          className={`text-[9.5px] font-bold px-1.5 py-0.5 rounded shrink-0 ${cMeta.badgeClass}`}
                        >
                          {cMeta.flag} {cMeta.code}
                        </span>
                        <span className="truncate">{force.shortName}</span>
                      </span>
                      <span className="font-mono tabular-nums shrink-0">{ranksInBand.length}</span>
                    </div>

                    {ranksInBand.length === 0 ? (
                      <div className="py-4 text-xs text-[var(--md-on-surface-variant)] text-center opacity-75">
                        {t('compare.emptyBand')}
                      </div>
                    ) : (
                      <div className="flex flex-col gap-2">
                        {ranksInBand.map((rank) => (
                          <button
                            key={rank.id}
                            type="button"
                            onClick={() => onOpenRank(rank)}
                            className="w-full min-h-[56px] p-2 rounded-xl hover:bg-[var(--md-surface-container-high)] flex items-center gap-3 text-left transition-colors cursor-pointer"
                          >
                            <RankInsignia spec={rank.insignia} size="sm" />
                            <div className="min-w-0 flex-1">
                              <div className="text-xs font-semibold text-[var(--md-on-surface)] truncate">
                                {rank.shortName || rank.name}
                              </div>
                              <div className="text-[11px] font-mono tabular-nums text-[var(--md-on-surface-variant)]">
                                {rank.natoCode ?? localizeSubCategory(rank.subCategory, lang)}
                              </div>
                            </div>
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </CollapsibleCard>
        ))}
      </div>
    </div>
  );
};
