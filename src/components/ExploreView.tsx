import React, { useMemo, useState } from 'react';
import { Bookmark, ChevronRight, Search, X } from 'lucide-react';
import type { ForceId, Rank, RankCategory } from '../types/ranks';
import { FORCE_MAP, FORCES } from '../data/forces';
import { RANKS } from '../data/ranks';
import { RankInsignia } from './RankInsignia';

interface ExploreViewProps {
  selectedForce: ForceId;
  onSelectForce: (id: ForceId) => void;
  favorites: string[];
  onToggleFavorite: (rankId: string) => void;
  onOpenRank: (rank: Rank) => void;
}

export const ExploreView: React.FC<ExploreViewProps> = ({
  selectedForce,
  onSelectForce,
  favorites,
  onToggleFavorite,
  onOpenRank,
}) => {
  const [category, setCategory] = useState<'all' | RankCategory>('all');
  const [search, setSearch] = useState('');
  const [onlyFavorites, setOnlyFavorites] = useState(false);

  const activeForce = FORCE_MAP[selectedForce];

  const filteredRanks = useMemo(() => {
    const q = search.trim().toLowerCase();
    const base = q ? RANKS : RANKS.filter((r) => r.forceId === selectedForce);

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
        if (q && a.forceId !== b.forceId) return a.forceId.localeCompare(b.forceId);
        return b.tier - a.tier;
      });
  }, [selectedForce, category, search, onlyFavorites, favorites]);

  const clearFilters = () => {
    setCategory('all');
    setSearch('');
    setOnlyFavorites(false);
  };

  const hasFilters = category !== 'all' || search.trim().length > 0 || onlyFavorites;

  return (
    <div className="flex flex-col gap-6">
      {/* Intro Hero Surface */}
      <section className="rounded-3xl bg-[var(--md-surface-container)] p-5 sm:p-6 flex flex-col gap-5">
        <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4">
          <div className="max-w-2xl">
            <div className="text-xs text-[var(--md-on-surface-variant)]">
              Forças Armadas · PSP · GNR · Bombeiros · Proteção Civil
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[var(--md-on-surface)] mt-1.5 text-balance">
              Patentes e hierarquias de Portugal
            </h1>
            <p className="text-sm text-[var(--md-on-surface-variant)] mt-2 leading-relaxed">
              Consulta as insígnias, códigos OTAN e funções típicas de cada posto — tudo disponível offline no telemóvel.
            </p>
          </div>

          <div className="text-xs font-mono tabular-nums text-[var(--md-on-surface-variant)] shrink-0">
            {RANKS.length} postos · {FORCES.length} estruturas
          </div>
        </div>

        {/* Search Input */}
        <div className="relative">
          <Search className="w-4 h-4 text-[var(--md-on-surface-variant)] absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Pesquisar posto em todas as forças (ex.: Coronel, OF-5, Comissário, Sapador)"
            className="w-full min-h-[48px] pl-11 pr-11 rounded-2xl bg-[var(--md-surface-container-high)] text-sm text-[var(--md-on-surface)] placeholder:text-[var(--md-on-surface-variant)]/75 focus:outline-none focus:ring-2 focus:ring-[var(--md-primary)]"
          />
          {search && (
            <button
              type="button"
              aria-label="Limpar pesquisa"
              onClick={() => setSearch('')}
              className="absolute right-2 top-1/2 -translate-y-1/2 min-w-[36px] min-h-[36px] rounded-full flex items-center justify-center text-[var(--md-on-surface-variant)] hover:bg-[var(--md-surface-container)] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      </section>

      {/* Force Switcher (Horizontal scroll on mobile, clean wrapped grid on desktop) */}
      <section aria-label="Selecionar força" className="flex flex-col gap-3">
        <div className="flex items-center gap-2 overflow-x-auto pb-1 -mx-4 px-4 sm:mx-0 sm:px-0 sm:flex-wrap">
          {FORCES.map((force) => {
            const active = selectedForce === force.id && !search.trim();
            return (
              <button
                key={force.id}
                type="button"
                onClick={() => {
                  onSelectForce(force.id);
                  if (search.trim()) setSearch('');
                }}
                className={`min-h-[44px] px-4 py-2 rounded-2xl text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-[var(--md-primary-container)] text-[var(--md-on-primary-container)]'
                    : 'bg-[var(--md-surface-container)] text-[var(--md-on-surface-variant)] hover:text-[var(--md-on-surface)] hover:bg-[var(--md-surface-container-high)]'
                }`}
              >
                {force.shortName}
              </button>
            );
          })}
        </div>

        {/* Active Force Brief + Category Filter */}
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 pt-1">
          <div className="min-w-0">
            <h2 className="text-lg font-bold text-[var(--md-on-surface)]">
              {search.trim() ? `Resultados para "${search.trim()}"` : activeForce.name}
            </h2>
            <p className="text-xs text-[var(--md-on-surface-variant)] mt-0.5 leading-relaxed">
              {search.trim()
                ? `${filteredRanks.length} posto(s) encontrado(s) em todas as forças.`
                : `${activeForce.nature} · ${activeForce.statuteNote}`}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <div className="inline-flex max-w-full overflow-x-auto items-center p-1 rounded-2xl bg-[var(--md-surface-container)]">
              {(
                [
                  { id: 'all', label: 'Todos' },
                  { id: 'oficiais', label: search.trim() ? 'Oficiais' : activeForce.categoryLabels.oficiais },
                  { id: 'sargentos', label: search.trim() ? 'Sargentos / Chefes' : activeForce.categoryLabels.sargentos },
                  { id: 'pracas', label: search.trim() ? 'Praças / Base' : activeForce.categoryLabels.pracas },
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
              <span>Favoritos</span>
            </button>
          </div>
        </div>
      </section>

      {/* Ranks Grid */}
      {filteredRanks.length === 0 ? (
        <div className="rounded-3xl bg-[var(--md-surface-container)] p-10 text-center flex flex-col items-center gap-3">
          <p className="text-sm font-medium text-[var(--md-on-surface)]">
            Nenhum posto encontrado com os filtros atuais.
          </p>
          {hasFilters && (
            <button
              type="button"
              onClick={clearFilters}
              className="min-h-[44px] px-5 py-2 rounded-2xl bg-[var(--md-primary)] text-[var(--md-on-primary)] text-xs font-semibold cursor-pointer"
            >
              Limpar filtros
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3.5">
          {filteredRanks.map((rank) => {
            const force = FORCE_MAP[rank.forceId];
            const isFav = favorites.includes(rank.id);
            return (
              <div
                key={rank.id}
                className="group rounded-3xl bg-[var(--md-surface-container)] hover:bg-[var(--md-surface-container-high)] p-4 flex items-center gap-4 transition-colors"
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
                    <div className="text-[11px] text-[var(--md-on-surface-variant)] truncate">
                      {search.trim() ? `${force.shortName} · ` : ''}
                      {rank.subCategory}
                      {rank.natoCode ? (
                        <>
                          {' '}· <span className="font-mono tabular-nums">{rank.natoCode}</span>
                        </>
                      ) : null}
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
                    aria-label={isFav ? 'Remover dos favoritos' : 'Guardar nos favoritos'}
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
                    aria-label={`Ver detalhes de ${rank.name}`}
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
