import React, { useDeferredValue, useMemo, useState } from 'react';
import { BookOpen, Bookmark, ChevronRight, ExternalLink, Eye, Gamepad2, Music2, Search, Users, X } from 'lucide-react';
import type { ForceCountry, ForceId, Rank, RankCategory } from '../types/ranks';
import { COUNTRY_META, COUNTRY_ORDER, FORCE_MAP, FORCES, FORCES_BY_COUNTRY } from '../data/forces';
import { RANKS } from '../data/ranks';
import { COMMUNITY_LINKS } from '../data/community';
import { recordCommunityLinkClick } from '../services/linkClickTracker';
import { RankInsignia } from './RankInsignia';
import { VisualIdentifierPanel } from './VisualIdentifierPanel';
import { InstallHeroBanner } from './InstallHeroBanner';
import { EphemerisCard } from './EphemerisCard';
import { useI18n } from '../i18n/I18nContext';
import { localizeForce, localizeSubCategory } from '../i18n/contentTranslations';

// Pre-computed lowercase search index & country sort order for sub-millisecond filtering over 796 ranks
const COUNTRY_RANK_ORDER = new Map<ForceCountry, number>(
  COUNTRY_ORDER.map((c, idx) => [c, idx])
);
const RANK_SEARCH_INDEX = new Map<string, string>(
  RANKS.map((r) => {
    const f = FORCE_MAP[r.forceId];
    return [
      r.id,
      [
        r.name,
        r.shortName ?? '',
        r.natoCode ?? '',
        r.subCategory,
        r.roleSummary,
        f.name,
        f.shortName,
      ]
        .join(' ')
        .toLowerCase(),
    ];
  })
);

interface ExploreViewProps {
  selectedForce: ForceId;
  onSelectForce: (id: ForceId) => void;
  favorites: string[];
  onToggleFavorite: (rankId: string) => void;
  onOpenRank: (rank: Rank) => void;
  onOpenGlossary: () => void;
  onOpenTutorial: () => void;
}

interface ExploreRankCardProps {
  rank: Rank;
  isFav: boolean;
  showForcePrefix: boolean;
  lang: 'pt' | 'en' | 'es';
  addFavLabel: string;
  removeFavLabel: string;
  viewDetailsLabel: string;
  onOpenRank: (rank: Rank) => void;
  onToggleFavorite: (rankId: string) => void;
}

const ExploreRankCard: React.FC<ExploreRankCardProps> = React.memo(
  ({
    rank,
    isFav,
    showForcePrefix,
    lang,
    addFavLabel,
    removeFavLabel,
    viewDetailsLabel,
    onOpenRank,
    onToggleFavorite,
  }) => {
    const force = FORCE_MAP[rank.forceId];
    const cMeta = COUNTRY_META[force.country];
    return (
      <div
        className={`rank-card-fast group rounded-3xl p-3.5 sm:p-4 flex items-center gap-3.5 sm:gap-4 border ${cMeta.cardClass} ${cMeta.cardHoverClass}`}
      >
        <button
          type="button"
          onClick={() => onOpenRank(rank)}
          className="flex items-center gap-3.5 sm:gap-4 min-w-0 flex-1 text-left cursor-pointer focus-visible:outline-none"
        >
          <div className="rounded-2xl bg-[var(--md-surface-container-low)] ring-1 ring-white/10 group-hover:ring-[var(--md-primary)]/40 p-2 shrink-0 transition-[transform,box-shadow] duration-150 group-hover:scale-[1.04] group-hover:shadow-[0_6px_18px_rgba(0,0,0,0.28)]">
            <RankInsignia spec={rank.insignia} size="md" />
          </div>
          <div className="min-w-0 flex-1">
            <div className="text-[11px] text-[var(--md-on-surface-variant)] flex items-center gap-1.5 min-w-0">
              <span className="font-semibold text-[var(--md-on-surface)]/85 shrink-0">
                {cMeta.flag} {cMeta.code}
              </span>
              <span aria-hidden="true" className="opacity-45 shrink-0">·</span>
              <span className="truncate">
                {showForcePrefix ? `${force.shortName} · ` : ''}
                {localizeSubCategory(rank.subCategory, lang)}
                {rank.natoCode ? (
                  <>
                    {' '}· <span className="font-mono tabular-nums">{rank.natoCode}</span>
                  </>
                ) : null}
              </span>
            </div>
            <div className="text-[15px] font-semibold tracking-[-0.01em] text-[var(--md-on-surface)] leading-snug mt-0.5 truncate">
              {rank.shortName || rank.name}
            </div>
            <div className="text-xs text-[var(--md-on-surface-variant)] mt-1 line-clamp-2 leading-relaxed">
              {rank.roleSummary}
            </div>
          </div>
        </button>

        <div className="flex flex-col items-center gap-0.5 shrink-0">
          <button
            type="button"
            aria-label={isFav ? removeFavLabel : addFavLabel}
            onClick={() => onToggleFavorite(rank.id)}
            className={`tap-snappy min-w-[44px] min-h-[44px] rounded-full flex items-center justify-center cursor-pointer ${
              isFav
                ? 'text-[var(--md-primary)]'
                : 'text-[var(--md-on-surface-variant)] hover:bg-[var(--md-surface-container)]'
            }`}
          >
            <Bookmark className={`w-4 h-4 ${isFav ? 'fill-current' : ''}`} />
          </button>
          <button
            type="button"
            aria-label={viewDetailsLabel}
            onClick={() => onOpenRank(rank)}
            className="tap-snappy min-w-[44px] min-h-[36px] rounded-full flex items-center justify-center text-[var(--md-on-surface-variant)] hover:text-[var(--md-primary)] cursor-pointer"
          >
            <ChevronRight className="w-4 h-4 transition-transform duration-150 group-hover:translate-x-0.5" />
          </button>
        </div>
      </div>
    );
  }
);

export const ExploreView: React.FC<ExploreViewProps> = ({
  selectedForce,
  onSelectForce,
  favorites,
  onToggleFavorite,
  onOpenRank,
  onOpenGlossary,
  onOpenTutorial,
}) => {
  const { t, lang, countryName, natureLabel } = useI18n();
  const [countryView, setCountryView] = useState<'all' | ForceCountry>('PT');
  const [category, setCategory] = useState<'all' | RankCategory>('all');
  const [search, setSearch] = useState('');
  const [onlyFavorites, setOnlyFavorites] = useState(false);
  const [showIdentifier, setShowIdentifier] = useState(false);

  const activeForce = FORCE_MAP[selectedForce];
  const localizedActiveForce = localizeForce(activeForce.id, lang, activeForce);
  const activeCountryMeta = COUNTRY_META[activeForce.country];
  const facebookLink = COMMUNITY_LINKS.find((item) => item.id === 'goe');
  const tiktokLink = COMMUNITY_LINKS.find((item) => item.id === 'tiktok');
  const discordLink = COMMUNITY_LINKS.find((item) => item.id === 'discord');

  const handleSelectCountry = (next: 'all' | ForceCountry) => {
    setCountryView(next);
    if (next !== 'all' && activeForce.country !== next) {
      const firstForce = FORCES_BY_COUNTRY[next][0];
      if (firstForce) onSelectForce(firstForce.id);
    }
  };

  const favoritesSet = useMemo(() => new Set(favorites), [favorites]);

  const deferredSearch = useDeferredValue(search);

  const filteredRanks = useMemo(() => {
    const q = deferredSearch.trim().toLowerCase();
    const base = q
      ? RANKS.filter((r) =>
          countryView === 'all' ? true : FORCE_MAP[r.forceId].country === countryView
        )
      : RANKS.filter((r) => r.forceId === selectedForce);

    return base
      .filter((r) => {
        if (onlyFavorites && !favoritesSet.has(r.id)) return false;
        if (category !== 'all' && r.category !== category) return false;
        if (!q) return true;
        return RANK_SEARCH_INDEX.get(r.id)?.includes(q) ?? false;
      })
      .sort((a, b) => {
        if (q) {
          const ca = FORCE_MAP[a.forceId].country;
          const cb = FORCE_MAP[b.forceId].country;
          if (ca !== cb) {
            return (COUNTRY_RANK_ORDER.get(ca) ?? 99) - (COUNTRY_RANK_ORDER.get(cb) ?? 99);
          }
          if (a.forceId !== b.forceId) return a.forceId.localeCompare(b.forceId);
        }
        return b.tier - a.tier;
      });
  }, [selectedForce, countryView, category, deferredSearch, onlyFavorites, favoritesSet]);

  const clearFilters = () => {
    setCategory('all');
    setSearch('');
    setOnlyFavorites(false);
  };

  const hasFilters = category !== 'all' || search.trim().length > 0 || onlyFavorites;

  return (
    <div className="flex flex-col gap-4">
      {/* Install prompt banner shown on the main landing tab (hidden when already installed) */}
      <InstallHeroBanner onOpenTutorial={onOpenTutorial} />

      {/* Compact Intro Hero Cover Banner */}
      <section className="relative overflow-hidden rounded-3xl bg-[#0d1924] min-h-[124px] sm:min-h-[156px] p-3.5 sm:p-5 flex flex-col justify-between gap-2.5 sm:gap-3.5 border border-white/10 shadow-lg">
        <img
          src="/assets/aistudio/photo_2026-12-26_18-30-23_00d8798b.jpg"
          alt="Capa PostosPT"
          decoding="async"
          fetchPriority="high"
          className="pointer-events-none select-none absolute inset-0 w-full h-full object-cover object-center sm:object-[center_38%]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#0a0d0a]/90 via-[#0a0d0a]/60 to-[#0a0d0a]/30"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0a0d0a]/92 via-transparent to-[#0a0d0a]/35"
        />

        <div className="relative z-10 flex items-center justify-between gap-2 overflow-x-auto no-scrollbar">
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <h1 className="sr-only">PostosPT — Patentes e hierarquias</h1>
            {facebookLink?.url && (
              <a
                href={facebookLink.url}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => void recordCommunityLinkClick(facebookLink.id)}
                className="tap-snappy min-h-[34px] inline-flex items-center gap-1.5 rounded-full bg-[#102030]/82 hover:bg-[#1a3044]/95 backdrop-blur-md border border-[#d4af5a]/45 px-3 py-1.5 text-[11px] font-semibold text-[#f4f5f0] whitespace-nowrap"
              >
                <Users className="w-3.5 h-3.5 text-[#f2cc4d]" />
                <span>Facebook</span>
                <ExternalLink className="w-3 h-3 text-[#d4af5a]/80" />
              </a>
            )}
            {tiktokLink?.url && (
              <a
                href={tiktokLink.url}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => void recordCommunityLinkClick(tiktokLink.id)}
                className="tap-snappy min-h-[34px] inline-flex items-center gap-1.5 rounded-full bg-[#102030]/82 hover:bg-[#1a3044]/95 backdrop-blur-md border border-[#d4af5a]/45 px-3 py-1.5 text-[11px] font-semibold text-[#f4f5f0] whitespace-nowrap"
              >
                <Music2 className="w-3.5 h-3.5 text-[#f2cc4d]" />
                <span>TikTok</span>
                <ExternalLink className="w-3 h-3 text-[#d4af5a]/80" />
              </a>
            )}
            {discordLink?.url && (
              <a
                href={discordLink.url}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => void recordCommunityLinkClick(discordLink.id)}
                className="tap-snappy min-h-[34px] inline-flex items-center gap-1.5 rounded-full bg-[#102030]/82 hover:bg-[#1a3044]/95 backdrop-blur-md border border-[#d4af5a]/45 px-3 py-1.5 text-[11px] font-semibold text-[#f4f5f0] whitespace-nowrap"
              >
                <Gamepad2 className="w-3.5 h-3.5 text-[#f2cc4d]" />
                <span>Discord</span>
                <ExternalLink className="w-3 h-3 text-[#d4af5a]/80" />
              </a>
            )}
          </div>

          <div className="text-[11px] font-mono tabular-nums text-[#eef2ea]/90 shrink-0 whitespace-nowrap drop-shadow-sm">
            {COUNTRY_ORDER.length} países · {FORCES.length} {t('common.structures')} · {RANKS.length} {t('common.ranks')}
          </div>
        </div>

        {/* Search Input */}
        <div className="relative z-10">
          <Search className="w-4 h-4 text-[#d5dad0] absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={t('explore.searchPlaceholder')}
            className="w-full min-h-[46px] pl-11 pr-11 rounded-2xl bg-[#0d1926]/82 backdrop-blur-xl border border-white/18 text-sm text-[#f4f5f0] placeholder:text-[#c7d6e4]/90 shadow-[inset_0_1px_0_rgba(255,255,255,0.12)] focus:outline-none focus:ring-2 focus:ring-[var(--md-primary)]/80 focus:border-[var(--md-primary)]/60 transition-shadow"
          />
          {search && (
            <button
              type="button"
              aria-label={t('explore.clearSearchAria')}
              onClick={() => setSearch('')}
              className="tap-snappy absolute right-2 top-1/2 -translate-y-1/2 min-w-[34px] min-h-[34px] rounded-full flex items-center justify-center text-[#d5dad0] hover:bg-white/10 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      </section>

      {/* Discreet historical milestone card ("Neste Dia") */}
      <EphemerisCard />

      {/* Quick Tools: Visual Identifier & NATO Glossary */}
      <div className="grid grid-cols-2 gap-2.5">
        <button
          type="button"
          onClick={() => setShowIdentifier((v) => !v)}
          aria-expanded={showIdentifier}
          className={`tap-snappy min-h-[46px] px-3 sm:px-4 py-2 rounded-2xl text-xs font-semibold inline-flex items-center justify-center gap-1.5 sm:gap-2 shadow-[inset_0_1px_0_rgba(255,255,255,0.10),0_4px_14px_rgba(0,0,0,0.18)] cursor-pointer ${
            showIdentifier
              ? 'bg-[var(--md-primary-container)] text-[var(--md-on-primary-container)] ring-1 ring-[var(--md-primary)]'
              : 'bg-[var(--md-surface-container)] border border-[var(--md-outline-variant)]/85 text-[var(--md-on-surface)] hover:bg-[var(--md-surface-container-high)]'
          }`}
        >
          <Eye className="w-4 h-4 text-[var(--md-primary)] shrink-0" />
          <span className="truncate">{t('explore.visualIdBtn')}</span>
        </button>

        <button
          type="button"
          onClick={onOpenGlossary}
          className="tap-snappy min-h-[46px] px-3 sm:px-4 py-2 rounded-2xl bg-[var(--md-surface-container)] border border-[var(--md-outline-variant)]/85 hover:bg-[var(--md-surface-container-high)] text-xs font-semibold text-[var(--md-on-surface)] inline-flex items-center justify-center gap-1.5 sm:gap-2 shadow-[inset_0_1px_0_rgba(255,255,255,0.10),0_4px_14px_rgba(0,0,0,0.18)] cursor-pointer"
        >
          <BookOpen className="w-4 h-4 text-[var(--md-primary)] shrink-0" />
          <span className="truncate">{t('explore.glossaryBtn')}</span>
        </button>
      </div>

      {showIdentifier && (
        <VisualIdentifierPanel
          onClose={() => setShowIdentifier(false)}
          onOpenRank={onOpenRank}
        />
      )}

      {/* Country Tabs + Separated Portugal & Brasil Force Groups */}
      <section aria-label={t('explore.selectCountryAria')} className="flex flex-col gap-4">
        <div className="scroll-fade-x flex items-center gap-1 p-1 rounded-2xl bg-[var(--md-surface-container)] border border-[var(--md-outline-variant)]/85 w-full overflow-x-auto no-scrollbar">
          <button
            type="button"
            onClick={() => handleSelectCountry('all')}
            className={`tap-snappy min-h-[38px] px-3.5 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap shrink-0 cursor-pointer ${
              countryView === 'all'
                ? 'bg-[var(--md-primary)] text-[var(--md-on-primary)] shadow-[0_3px_12px_rgba(245,208,78,0.22)]'
                : 'text-[var(--md-on-surface-variant)] hover:text-[var(--md-on-surface)]'
            }`}
          >
            {t('common.all')} ({FORCES.length})
          </button>
          {COUNTRY_ORDER.map((code) => {
            const meta = COUNTRY_META[code];
            const forcesList = FORCES_BY_COUNTRY[code];
            const active = countryView === code;
            return (
              <button
                key={code}
                type="button"
                onClick={() => handleSelectCountry(code)}
                className={`tap-snappy min-h-[38px] px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap shrink-0 cursor-pointer border ${
                  active
                    ? meta.tabActiveClass
                    : 'border-transparent text-[var(--md-on-surface-variant)] hover:text-[var(--md-on-surface)]'
                }`}
              >
                {meta.flag} {countryName(code)} ({forcesList.length})
              </button>
            );
          })}
        </div>

        <div className={`grid grid-cols-1 gap-3 ${countryView === 'all' ? 'lg:grid-cols-2' : ''}`}>
          {(countryView === 'all' ? COUNTRY_ORDER : [countryView]).map((code) => {
            const meta = COUNTRY_META[code];
            const forcesList = FORCES_BY_COUNTRY[code];
            const spanFull = countryView === 'all' && code === 'PT';
            const groupTitleKey = `explore.${code.toLowerCase()}GroupTitle` as Parameters<typeof t>[0];
            return (
              <div
                key={code}
                className={`rounded-2xl border p-3 flex flex-col gap-2.5 ${meta.panelBorderClass} ${meta.panelBgClass} ${spanFull ? 'lg:col-span-2' : ''}`}
              >
                <div className="flex items-center justify-between gap-2 px-1">
                  <span className={`text-[11px] font-bold uppercase tracking-wider ${meta.headingClass}`}>
                    {t(groupTitleKey)}
                  </span>
                  <span className={`text-[10px] font-mono whitespace-nowrap shrink-0 ${meta.countClass}`}>
                    {forcesList.length} {t('common.structures')}
                  </span>
                </div>
                <div className="flex items-center gap-2 overflow-x-auto pb-0.5 sm:flex-wrap">
                  {forcesList.map((force) => {
                    const active = selectedForce === force.id && !search.trim();
                    return (
                      <button
                        key={force.id}
                        type="button"
                        onClick={() => {
                          onSelectForce(force.id);
                          if (search.trim()) setSearch('');
                        }}
                        className={`tap-snappy min-h-[40px] px-3.5 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer border ${
                          active ? meta.forceActiveClass : meta.forceIdleClass
                        }`}
                      >
                        {force.shortName}
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>

        {/* Active Force Brief + Category Filter */}
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 pt-1">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              {!search.trim() && (
                <span
                  className={`inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-md shrink-0 ${activeCountryMeta.badgeClass}`}
                >
                  {activeCountryMeta.flag} {countryName(activeForce.country).toUpperCase()}
                </span>
              )}
              <h2 className="text-lg font-bold text-[var(--md-on-surface)] truncate">
                {search.trim() ? t('explore.searchResults', { q: search.trim() }) : activeForce.name}
              </h2>
            </div>
            <p className="text-xs text-[var(--md-on-surface-variant)] mt-0.5 leading-relaxed">
              {search.trim()
                ? countryView === 'all'
                  ? t('explore.searchCountAll', { count: filteredRanks.length })
                  : t('explore.searchCountCountry', {
                      count: filteredRanks.length,
                      country: countryName(countryView),
                    })
                : `${natureLabel(activeForce.nature)} · ${localizedActiveForce.statuteNote}`}
            </p>
          </div>

          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar max-w-full shrink-0 pb-0.5">
            <div className="inline-flex items-center p-1 rounded-2xl bg-[var(--md-surface-container)] border border-[var(--md-outline-variant)]/60 shrink-0">
              {(
                [
                  { id: 'all', label: t('common.all') },
                  { id: 'oficiais', label: search.trim() ? t('common.officers') : localizedActiveForce.categoryLabels.oficiais },
                  { id: 'sargentos', label: search.trim() ? t('common.ncos') : localizedActiveForce.categoryLabels.sargentos },
                  { id: 'pracas', label: search.trim() ? t('common.enlisted') : localizedActiveForce.categoryLabels.pracas },
                ] as const
              ).map((tab) => {
                const active = category === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setCategory(tab.id)}
                    className={`tap-snappy min-h-[38px] px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer ${
                      active
                        ? 'bg-[var(--md-primary)] text-[var(--md-on-primary)] shadow-[0_3px_12px_rgba(245,208,78,0.22)]'
                        : 'text-[var(--md-on-surface-variant)] hover:text-[var(--md-on-surface)]'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={() => setOnlyFavorites((v) => !v)}
              aria-pressed={onlyFavorites}
              className={`tap-snappy min-h-[44px] px-3.5 py-2 rounded-2xl text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer border ${
                onlyFavorites
                  ? 'bg-[var(--md-primary-container)] text-[var(--md-on-primary-container)] border-[var(--md-primary)]/60'
                  : 'bg-[var(--md-surface-container)] border-[var(--md-outline-variant)]/60 text-[var(--md-on-surface-variant)] hover:text-[var(--md-on-surface)]'
              }`}
            >
              <Bookmark className={`w-3.5 h-3.5 ${onlyFavorites ? 'fill-current' : ''}`} />
              <span>{t('common.favorites')}</span>
            </button>
          </div>
        </div>
      </section>

      {/* Ranks Grid */}
      {filteredRanks.length === 0 ? (
        <div className="rounded-3xl bg-[var(--md-surface-container)] p-10 text-center flex flex-col items-center gap-3">
          <p className="text-sm font-medium text-[var(--md-on-surface)]">
            {t('explore.empty')}
          </p>
          {hasFilters && (
            <button
              type="button"
              onClick={clearFilters}
              className="min-h-[44px] px-5 py-2 rounded-2xl bg-[var(--md-primary)] text-[var(--md-on-primary)] text-xs font-semibold cursor-pointer"
            >
              {t('explore.clearFilters')}
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3.5">
          {filteredRanks.map((rank) => (
            <ExploreRankCard
              key={rank.id}
              rank={rank}
              isFav={favoritesSet.has(rank.id)}
              showForcePrefix={deferredSearch.trim().length > 0}
              lang={lang}
              addFavLabel={t('common.addFav')}
              removeFavLabel={t('common.removeFav')}
              viewDetailsLabel={t('explore.viewDetailsAria', { name: rank.name })}
              onOpenRank={onOpenRank}
              onToggleFavorite={onToggleFavorite}
            />
          ))}
        </div>
      )}
    </div>
  );
};
