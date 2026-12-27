import React, { useMemo, useState } from 'react';
import { BookOpen, Bookmark, ChevronRight, ExternalLink, Eye, Gamepad2, Music2, Search, Users, X } from 'lucide-react';
import type { ForceCountry, ForceId, Rank, RankCategory } from '../types/ranks';
import { BR_FORCES, COUNTRY_META, ES_FORCES, FORCE_MAP, FORCES, PT_FORCES, US_FORCES } from '../data/forces';
import { RANKS } from '../data/ranks';
import { COMMUNITY_LINKS } from '../data/community';
import { recordCommunityLinkClick } from '../services/linkClickTracker';
import { RankInsignia } from './RankInsignia';
import { VisualIdentifierPanel } from './VisualIdentifierPanel';
import { InstallHeroBanner } from './InstallHeroBanner';
import { EphemerisCard } from './EphemerisCard';
import { useI18n } from '../i18n/I18nContext';
import { localizeForce, localizeSubCategory } from '../i18n/contentTranslations';

interface ExploreViewProps {
  selectedForce: ForceId;
  onSelectForce: (id: ForceId) => void;
  favorites: string[];
  onToggleFavorite: (rankId: string) => void;
  onOpenRank: (rank: Rank) => void;
  onOpenGlossary: () => void;
  onOpenTutorial: () => void;
}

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
  const [countryView, setCountryView] = useState<'all' | ForceCountry>('all');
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
    if (next === 'PT' && activeForce.country !== 'PT') {
      onSelectForce(PT_FORCES[0].id);
    } else if (next === 'BR' && activeForce.country !== 'BR') {
      onSelectForce(BR_FORCES[0].id);
    } else if (next === 'ES' && activeForce.country !== 'ES') {
      onSelectForce(ES_FORCES[0].id);
    } else if (next === 'US' && activeForce.country !== 'US') {
      onSelectForce(US_FORCES[0].id);
    }
  };

  const filteredRanks = useMemo(() => {
    const q = search.trim().toLowerCase();
    const base = q
      ? RANKS.filter((r) =>
          countryView === 'all' ? true : FORCE_MAP[r.forceId].country === countryView
        )
      : RANKS.filter((r) => r.forceId === selectedForce);

    return base
      .filter((r) => {
        if (onlyFavorites && !favorites.includes(r.id)) return false;
        if (category !== 'all' && r.category !== category) return false;
        if (!q) return true;
        const f = FORCE_MAP[r.forceId];
        return (
          r.name.toLowerCase().includes(q) ||
          (r.natoCode?.toLowerCase().includes(q) ?? false) ||
          r.subCategory.toLowerCase().includes(q) ||
          r.roleSummary.toLowerCase().includes(q) ||
          f.name.toLowerCase().includes(q) ||
          f.shortName.toLowerCase().includes(q)
        );
      })
      .sort((a, b) => {
        if (q) {
          const ca = FORCE_MAP[a.forceId].country;
          const cb = FORCE_MAP[b.forceId].country;
          if (ca !== cb) {
            const order: Record<ForceCountry, number> = { PT: 0, BR: 1, ES: 2, US: 3 };
            return order[ca] - order[cb];
          }
          if (a.forceId !== b.forceId) return a.forceId.localeCompare(b.forceId);
        }
        return b.tier - a.tier;
      });
  }, [selectedForce, countryView, category, search, onlyFavorites, favorites]);

  const clearFilters = () => {
    setCategory('all');
    setSearch('');
    setOnlyFavorites(false);
  };

  const hasFilters = category !== 'all' || search.trim().length > 0 || onlyFavorites;

  return (
    <div className="flex flex-col gap-6">
      {/* Install prompt banner shown on the main landing tab (hidden when already installed) */}
      <InstallHeroBanner onOpenTutorial={onOpenTutorial} />

      {/* Discreet historical milestone card ("Neste Dia") */}
      <EphemerisCard />

      {/* Intro Hero Cover Banner */}
      <section className="relative overflow-hidden rounded-3xl bg-[#0d1924] min-h-[240px] sm:min-h-[290px] p-5 sm:p-7 flex flex-col justify-between gap-6 border border-white/10 shadow-lg">
        <img
          src="/assets/aistudio/photo_2026-12-26_18-30-23_00d8798b.jpg"
          alt="Capa PostosPT"
          className="pointer-events-none select-none absolute inset-0 w-full h-full object-cover object-center sm:object-[center_38%]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#0a0d0a]/90 via-[#0a0d0a]/55 to-[#0a0d0a]/25"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0a0d0a]/92 via-transparent to-[#0a0d0a]/30"
        />

        <div className="relative z-10 flex flex-col md:flex-row md:items-end md:justify-between gap-4">
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="sr-only">PostosPT — Patentes e hierarquias de Portugal</h1>
            {facebookLink?.url && (
              <a
                href={facebookLink.url}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => void recordCommunityLinkClick(facebookLink.id)}
                className="inline-flex items-center gap-3 rounded-2xl bg-[#102030]/75 hover:bg-[#1a3044]/88 backdrop-blur-md border border-[#d4af5a]/50 px-4 py-3 text-[#f4f5f0] transition-colors shadow-md"
              >
                <span className="w-10 h-10 rounded-xl bg-[#d4af5a]/20 border border-[#d4af5a]/45 text-[#d4af5a] flex items-center justify-center shrink-0">
                  <Users className="w-5 h-5" />
                </span>
                <span className="min-w-0 text-left">
                  <span className="block text-sm font-bold leading-tight text-[#f4f5f0]">
                    {facebookLink.label} · Facebook
                  </span>
                  <span className="block text-xs text-[#d5dad0] mt-0.5 leading-tight">
                    {t('explore.fbSubtitle')}
                  </span>
                </span>
                <ExternalLink className="w-4 h-4 text-[#d4af5a] shrink-0 ml-1" />
              </a>
            )}
            {tiktokLink?.url && (
              <a
                href={tiktokLink.url}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => void recordCommunityLinkClick(tiktokLink.id)}
                className="inline-flex items-center gap-3 rounded-2xl bg-[#102030]/75 hover:bg-[#1a3044]/88 backdrop-blur-md border border-[#d4af5a]/50 px-4 py-3 text-[#f4f5f0] transition-colors shadow-md"
              >
                <span className="w-10 h-10 rounded-xl bg-[#d4af5a]/20 border border-[#d4af5a]/45 text-[#d4af5a] flex items-center justify-center shrink-0">
                  <Music2 className="w-5 h-5" />
                </span>
                <span className="min-w-0 text-left">
                  <span className="block text-sm font-bold leading-tight text-[#f4f5f0]">
                    TikTok · @g.o.e.tuga
                  </span>
                  <span className="block text-xs text-[#d5dad0] mt-0.5 leading-tight">
                    {t('explore.tiktokSubtitle')}
                  </span>
                </span>
                <ExternalLink className="w-4 h-4 text-[#d4af5a] shrink-0 ml-1" />
              </a>
            )}
            {discordLink?.url && (
              <a
                href={discordLink.url}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => void recordCommunityLinkClick(discordLink.id)}
                className="inline-flex items-center gap-3 rounded-2xl bg-[#102030]/75 hover:bg-[#1a3044]/88 backdrop-blur-md border border-[#d4af5a]/50 px-4 py-3 text-[#f4f5f0] transition-colors shadow-md"
              >
                <span className="w-10 h-10 rounded-xl bg-[#d4af5a]/20 border border-[#d4af5a]/45 text-[#d4af5a] flex items-center justify-center shrink-0">
                  <Gamepad2 className="w-5 h-5" />
                </span>
                <span className="min-w-0 text-left">
                  <span className="block text-sm font-bold leading-tight text-[#f4f5f0]">
                    {discordLink.label}
                  </span>
                  <span className="block text-xs text-[#d5dad0] mt-0.5 leading-tight">
                    {t('explore.discordSubtitle')}
                  </span>
                </span>
                <ExternalLink className="w-4 h-4 text-[#d4af5a] shrink-0 ml-1" />
              </a>
            )}
          </div>

          <div className="text-[11px] sm:text-xs font-mono tabular-nums text-[#e6e9e1] bg-black/45 backdrop-blur-sm border border-white/12 px-3 py-1.5 rounded-xl shrink-0 self-start md:self-auto whitespace-nowrap">
            🇵🇹 {PT_FORCES.length} · 🇧🇷 {BR_FORCES.length} · 🇪🇸 {ES_FORCES.length} · {RANKS.length} {t('common.ranks')}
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
            className="w-full min-h-[48px] pl-11 pr-11 rounded-2xl bg-[#102030]/75 backdrop-blur-md border border-white/15 text-sm text-[#f4f5f0] placeholder:text-[#c7d6e4] focus:outline-none focus:ring-2 focus:ring-[#d4af5a]"
          />
          {search && (
            <button
              type="button"
              aria-label={t('explore.clearSearchAria')}
              onClick={() => setSearch('')}
              className="absolute right-2 top-1/2 -translate-y-1/2 min-w-[36px] min-h-[36px] rounded-full flex items-center justify-center text-[#d5dad0] hover:bg-white/10 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      </section>

      {/* Quick Tools: Visual Identifier & NATO Glossary */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <button
          type="button"
          onClick={() => setShowIdentifier((v) => !v)}
          aria-expanded={showIdentifier}
          className={`min-h-[48px] px-4 py-2.5 rounded-2xl text-xs font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer ${
            showIdentifier
              ? 'bg-[var(--md-primary-container)] text-[var(--md-on-primary-container)] ring-1 ring-[var(--md-primary)]'
              : 'bg-[var(--md-surface-container)] border border-[var(--md-outline-variant)] text-[var(--md-on-surface)] hover:bg-[var(--md-surface-container-high)]'
          }`}
        >
          <Eye className="w-4 h-4 text-[var(--md-primary)]" />
          <span>{t('explore.visualIdBtn')}</span>
        </button>

        <button
          type="button"
          onClick={onOpenGlossary}
          className="min-h-[48px] px-4 py-2.5 rounded-2xl bg-[var(--md-surface-container)] border border-[var(--md-outline-variant)] hover:bg-[var(--md-surface-container-high)] text-xs font-semibold text-[var(--md-on-surface)] inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
        >
          <BookOpen className="w-4 h-4 text-[var(--md-primary)]" />
          <span>{t('explore.glossaryBtn')}</span>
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
        <div className="grid grid-cols-2 sm:inline-flex gap-1 p-1 rounded-2xl bg-[var(--md-surface-container)] border border-[var(--md-outline-variant)] w-full sm:w-auto self-start">
          {(
            [
              { id: 'all', label: `${t('common.all')} (${FORCES.length})` },
              { id: 'PT', label: `🇵🇹 ${countryName('PT')} (${PT_FORCES.length})` },
              { id: 'BR', label: `🇧🇷 ${countryName('BR')} (${BR_FORCES.length})` },
              { id: 'ES', label: `🇪🇸 ${countryName('ES')} (${ES_FORCES.length})` },
              { id: 'US', label: `🇺🇸 ${countryName('US')} (${US_FORCES.length})` },
            ] as const
          ).map((item) => {
            const active = countryView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelectCountry(item.id)}
                className={`min-h-[38px] px-3.5 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                  active
                    ? item.id === 'BR'
                      ? 'bg-emerald-600 text-white'
                      : item.id === 'ES'
                        ? 'bg-rose-600 text-white'
                        : item.id === 'US'
                          ? 'bg-sky-600 text-white'
                          : 'bg-[var(--md-primary)] text-[var(--md-on-primary)]'
                    : 'text-[var(--md-on-surface-variant)] hover:text-[var(--md-on-surface)]'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>

        <div className={`grid grid-cols-1 gap-3 ${countryView === 'all' ? 'lg:grid-cols-2' : ''}`}>
          {(countryView === 'all' || countryView === 'PT') && (
            <div className={`rounded-2xl border border-[#d4af5a]/30 bg-[var(--md-surface-container)]/80 p-3 flex flex-col gap-2.5 ${countryView === 'all' ? 'lg:col-span-2' : ''}`}>
              <div className="flex items-center justify-between gap-2 px-1">
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#f2cc4d]">
                  {t('explore.ptGroupTitle')}
                </span>
                <span className="text-[10px] font-mono text-[var(--md-on-surface-variant)] whitespace-nowrap shrink-0">
                  {PT_FORCES.length} {t('common.structures')}
                </span>
              </div>
              <div className="flex items-center gap-2 overflow-x-auto pb-0.5 sm:flex-wrap">
                {PT_FORCES.map((force) => {
                  const active = selectedForce === force.id && !search.trim();
                  return (
                    <button
                      key={force.id}
                      type="button"
                      onClick={() => {
                        onSelectForce(force.id);
                        if (search.trim()) setSearch('');
                      }}
                      className={`min-h-[40px] px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer border ${
                        active
                          ? 'bg-[var(--md-primary-container)] text-[var(--md-on-primary-container)] border-[#d4af5a]/70'
                          : 'bg-[var(--md-surface-container-low)] text-[var(--md-on-surface-variant)] border-transparent hover:text-[var(--md-on-surface)] hover:bg-[var(--md-surface-container-high)]'
                      }`}
                    >
                      {force.shortName}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {(countryView === 'all' || countryView === 'BR') && (
            <div className="rounded-2xl border border-emerald-400/40 bg-emerald-950/35 p-3 flex flex-col gap-2.5">
              <div className="flex items-center justify-between gap-2 px-1">
                <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-300">
                  {t('explore.brGroupTitle')}
                </span>
                <span className="text-[10px] font-mono text-emerald-200/80 whitespace-nowrap shrink-0">
                  {BR_FORCES.length} {t('common.structures')}
                </span>
              </div>
              <div className="flex items-center gap-2 overflow-x-auto pb-0.5 sm:flex-wrap">
                {BR_FORCES.map((force) => {
                  const active = selectedForce === force.id && !search.trim();
                  return (
                    <button
                      key={force.id}
                      type="button"
                      onClick={() => {
                        onSelectForce(force.id);
                        if (search.trim()) setSearch('');
                      }}
                      className={`min-h-[40px] px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer border ${
                        active
                          ? 'bg-emerald-600/35 text-emerald-100 border-emerald-300/75'
                          : 'bg-[#1a281d]/80 text-emerald-100/80 border-emerald-400/20 hover:text-white hover:bg-emerald-800/40'
                      }`}
                    >
                      {force.shortName}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {(countryView === 'all' || countryView === 'ES') && (
            <div className="rounded-2xl border border-rose-400/40 bg-rose-950/30 p-3 flex flex-col gap-2.5">
              <div className="flex items-center justify-between gap-2 px-1">
                <span className="text-[11px] font-bold uppercase tracking-wider text-rose-300">
                  {t('explore.esGroupTitle')}
                </span>
                <span className="text-[10px] font-mono text-rose-200/80 whitespace-nowrap shrink-0">
                  {ES_FORCES.length} {t('common.structures')}
                </span>
              </div>
              <div className="flex items-center gap-2 overflow-x-auto pb-0.5 sm:flex-wrap">
                {ES_FORCES.map((force) => {
                  const active = selectedForce === force.id && !search.trim();
                  return (
                    <button
                      key={force.id}
                      type="button"
                      onClick={() => {
                        onSelectForce(force.id);
                        if (search.trim()) setSearch('');
                      }}
                      className={`min-h-[40px] px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer border ${
                        active
                          ? 'bg-rose-600/35 text-rose-100 border-rose-300/75'
                          : 'bg-[#2a1a1d]/80 text-rose-100/80 border-rose-400/20 hover:text-white hover:bg-rose-800/40'
                      }`}
                    >
                      {force.shortName}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {(countryView === 'all' || countryView === 'US') && (
            <div className={`rounded-2xl border border-sky-400/40 bg-sky-950/30 p-3 flex flex-col gap-2.5 ${countryView === 'all' ? 'lg:col-span-2' : ''}`}>
              <div className="flex items-center justify-between gap-2 px-1">
                <span className="text-[11px] font-bold uppercase tracking-wider text-sky-300">
                  {t('explore.usGroupTitle')}
                </span>
                <span className="text-[10px] font-mono text-sky-200/80 whitespace-nowrap shrink-0">
                  {US_FORCES.length} {t('common.structures')}
                </span>
              </div>
              <div className="flex items-center gap-2 overflow-x-auto pb-0.5 sm:flex-wrap">
                {US_FORCES.map((force) => {
                  const active = selectedForce === force.id && !search.trim();
                  return (
                    <button
                      key={force.id}
                      type="button"
                      onClick={() => {
                        onSelectForce(force.id);
                        if (search.trim()) setSearch('');
                      }}
                      className={`min-h-[40px] px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer border ${
                        active
                          ? 'bg-sky-600/35 text-sky-100 border-sky-300/75'
                          : 'bg-[#132538]/80 text-sky-100/80 border-sky-400/20 hover:text-white hover:bg-sky-800/40'
                      }`}
                    >
                      {force.shortName}
                    </button>
                  );
                })}
              </div>
            </div>
          )}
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

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <div className="inline-flex max-w-full overflow-x-auto items-center p-1 rounded-2xl bg-[var(--md-surface-container)]">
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
                    className={`min-h-[38px] px-3 py-1.5 rounded-xl text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      active
                        ? 'bg-[var(--md-primary)] text-[var(--md-on-primary)]'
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
              className={`min-h-[44px] px-3.5 py-2 rounded-2xl text-xs font-medium inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                onlyFavorites
                  ? 'bg-[var(--md-primary-container)] text-[var(--md-on-primary-container)]'
                  : 'bg-[var(--md-surface-container)] text-[var(--md-on-surface-variant)] hover:text-[var(--md-on-surface)]'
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
          {filteredRanks.map((rank) => {
            const force = FORCE_MAP[rank.forceId];
            const cMeta = COUNTRY_META[force.country];
            const isFav = favorites.includes(rank.id);
            return (
              <div
                key={rank.id}
                className={`group rounded-3xl p-4 flex items-center gap-4 transition-colors border ${
                  force.country === 'BR'
                    ? 'bg-[#213325] hover:bg-[#29402d] border-emerald-400/30'
                    : force.country === 'ES'
                      ? 'bg-[#321d20] hover:bg-[#3f2428] border-rose-400/30'
                      : force.country === 'US'
                        ? 'bg-[#18293b] hover:bg-[#20364d] border-sky-400/30'
                        : 'bg-[var(--md-surface-container)] hover:bg-[var(--md-surface-container-high)] border-transparent'
                }`}
              >
                <button
                  type="button"
                  onClick={() => onOpenRank(rank)}
                  className="flex items-center gap-4 min-w-0 flex-1 text-left cursor-pointer"
                >
                  <div className="rounded-2xl bg-[var(--md-surface-container-low)] p-2 shrink-0">
                    <RankInsignia spec={rank.insignia} size="md" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="text-[11px] text-[var(--md-on-surface-variant)] flex items-center gap-1.5 min-w-0">
                      <span
                        className={`text-[9.5px] font-bold px-1.5 py-0.5 rounded shrink-0 ${cMeta.badgeClass}`}
                      >
                        {cMeta.flag} {cMeta.code}
                      </span>
                      <span className="truncate">
                        {search.trim() ? `${force.shortName} · ` : ''}
                        {localizeSubCategory(rank.subCategory, lang)}
                        {rank.natoCode ? (
                          <>
                            {' '}· <span className="font-mono tabular-nums">{rank.natoCode}</span>
                          </>
                        ) : null}
                      </span>
                    </div>
                    <div className="text-[15px] font-semibold text-[var(--md-on-surface)] leading-snug mt-0.5 truncate">
                      {rank.shortName || rank.name}
                    </div>
                    <div className="text-xs text-[var(--md-on-surface-variant)] mt-1 line-clamp-2 leading-relaxed">
                      {rank.roleSummary}
                    </div>
                  </div>
                </button>

                <div className="flex flex-col items-center gap-1 shrink-0">
                  <button
                    type="button"
                    aria-label={isFav ? t('common.removeFav') : t('common.addFav')}
                    onClick={() => onToggleFavorite(rank.id)}
                    className={`min-w-[40px] min-h-[40px] rounded-full flex items-center justify-center transition-colors cursor-pointer ${
                      isFav
                        ? 'text-[var(--md-primary)]'
                        : 'text-[var(--md-on-surface-variant)] hover:bg-[var(--md-surface-container)]'
                    }`}
                  >
                    <Bookmark className={`w-4 h-4 ${isFav ? 'fill-current' : ''}`} />
                  </button>
                  <button
                    type="button"
                    aria-label={t('explore.viewDetailsAria', { name: rank.name })}
                    onClick={() => onOpenRank(rank)}
                    className="min-w-[36px] min-h-[36px] rounded-full flex items-center justify-center text-[var(--md-on-surface-variant)] cursor-pointer"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
