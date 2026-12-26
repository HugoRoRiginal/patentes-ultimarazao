import React, { useEffect } from 'react';
import {
  Bookmark,
  ChevronLeft,
  ChevronRight,
  Info,
  X,
} from 'lucide-react';
import type { Rank } from '../types/ranks';
import { FORCE_MAP } from '../data/forces';
import { getEquivalentRanks, getRanksByForce } from '../data/ranks';
import { RankInsignia } from './RankInsignia';

interface RankDetailSheetProps {
  rank: Rank | null;
  isFavorite: boolean;
  onClose: () => void;
  onToggleFavorite: (rankId: string) => void;
  onSelectRank: (rank: Rank) => void;
}

export const RankDetailSheet: React.FC<RankDetailSheetProps> = ({
  rank,
  isFavorite,
  onClose,
  onToggleFavorite,
  onSelectRank,
}) => {
  useEffect(() => {
    if (!rank) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [rank, onClose]);

  if (!rank) return null;

  const force = FORCE_MAP[rank.forceId];
  const siblings = getRanksByForce(rank.forceId);
  const idx = siblings.findIndex((r) => r.id === rank.id);
  const higherRank = idx > 0 ? siblings[idx - 1] : null;
  const lowerRank = idx >= 0 && idx < siblings.length - 1 ? siblings[idx + 1] : null;
  const equivalents = getEquivalentRanks(rank);

  return (
    <div
      className="fixed inset-0 z-50 flex items-end lg:items-stretch lg:justify-end bg-black/55 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="rank-detail-title"
      onClick={onClose}
    >
      <div
        className="w-full max-h-[88dvh] lg:max-h-none lg:h-full lg:max-w-md bg-[var(--md-surface-container)] text-[var(--md-on-surface)] rounded-t-3xl lg:rounded-t-none lg:rounded-l-3xl shadow-2xl flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Mobile drag handle */}
        <div className="lg:hidden pt-3 pb-1 flex justify-center shrink-0">
          <div className="w-10 h-1.5 rounded-full bg-[var(--md-outline)] opacity-50" />
        </div>

        {/* Sheet Header */}
        <div className="px-5 pt-3 lg:pt-5 pb-4 border-b border-[var(--md-outline-variant)] flex items-center justify-between gap-3 shrink-0">
          <div className="min-w-0">
            <div className="text-xs text-[var(--md-on-surface-variant)] truncate">
              {force.shortName} · {rank.subCategory}
              {rank.natoCode ? (
                <>
                  {' '}· <span className="font-mono tabular-nums">{rank.natoCode}</span>
                </>
              ) : null}
            </div>
            <h2
              id="rank-detail-title"
              className="text-lg font-bold tracking-tight text-[var(--md-on-surface)] truncate mt-0.5"
            >
              {rank.name}
            </h2>
          </div>

          <div className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              onClick={() => onToggleFavorite(rank.id)}
              aria-label={isFavorite ? 'Remover dos favoritos' : 'Guardar nos favoritos'}
              className={`min-w-[44px] min-h-[44px] rounded-full flex items-center justify-center transition-colors cursor-pointer ${
                isFavorite
                  ? 'bg-[var(--md-primary-container)] text-[var(--md-on-primary-container)]'
                  : 'text-[var(--md-on-surface-variant)] hover:bg-[var(--md-surface-container-high)]'
              }`}
            >
              <Bookmark className={`w-5 h-5 ${isFavorite ? 'fill-current' : ''}`} />
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Fechar detalhe"
              className="min-w-[44px] min-h-[44px] rounded-full flex items-center justify-center text-[var(--md-on-surface-variant)] hover:bg-[var(--md-surface-container-high)] transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto px-5 py-5 flex flex-col gap-6">
          {/* Large Insignia Showcase */}
          <div className="rounded-3xl bg-[var(--md-surface-container-low)] py-7 px-5 flex flex-col items-center justify-center gap-3">
            <RankInsignia spec={rank.insignia} size="lg" />
            <div className="text-center">
              <div className="text-sm font-semibold text-[var(--md-on-surface)]">
                {rank.roleSummary}
              </div>
              <div className="text-xs text-[var(--md-on-surface-variant)] mt-1">
                {force.name} · {force.nature}
              </div>
            </div>
          </div>

          {/* Description */}
          <div className="flex flex-col gap-2">
            <h3 className="text-xs font-semibold text-[var(--md-on-surface-variant)]">
              Sobre este posto
            </h3>
            <p className="text-sm leading-relaxed text-[var(--md-on-surface)]">
              {rank.description}
            </p>
            {rank.note && (
              <div className="mt-1 rounded-2xl bg-[var(--md-secondary-container)] text-[var(--md-on-secondary-container)] p-3.5 text-xs flex items-start gap-2.5 leading-relaxed">
                <Info className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{rank.note}</span>
              </div>
            )}
          </div>

          {/* Key Metadata Row (clean unboxed text) */}
          <div className="grid grid-cols-3 gap-3 py-3 border-y border-[var(--md-outline-variant)] text-center">
            <div>
              <div className="text-[11px] text-[var(--md-on-surface-variant)]">Categoria</div>
              <div className="text-xs font-semibold text-[var(--md-on-surface)] mt-0.5 truncate">
                {force.categoryLabels[rank.category]}
              </div>
            </div>
            <div>
              <div className="text-[11px] text-[var(--md-on-surface-variant)]">Código OTAN</div>
              <div className="text-xs font-mono font-semibold tabular-nums text-[var(--md-on-surface)] mt-0.5">
                {rank.natoCode ?? 'Civil / SCOS'}
              </div>
            </div>
            <div>
              <div className="text-[11px] text-[var(--md-on-surface-variant)]">Posição</div>
              <div className="text-xs font-mono font-semibold tabular-nums text-[var(--md-on-surface)] mt-0.5">
                {idx + 1} / {siblings.length}
              </div>
            </div>
          </div>

          {/* Equivalents in Other Forces */}
          {equivalents.length > 0 && (
            <div className="flex flex-col gap-2.5">
              <h3 className="text-xs font-semibold text-[var(--md-on-surface-variant)]">
                Equivalências aproximadas noutras forças
              </h3>
              <div className="flex flex-col gap-2">
                {equivalents.map((eq) => {
                  const eqForce = FORCE_MAP[eq.forceId];
                  return (
                    <button
                      key={eq.id}
                      type="button"
                      onClick={() => onSelectRank(eq)}
                      className="w-full min-h-[60px] flex items-center gap-3 px-3.5 py-2.5 rounded-2xl bg-[var(--md-surface-container-low)] hover:bg-[var(--md-surface-container-high)] text-left transition-colors cursor-pointer"
                    >
                      <RankInsignia spec={eq.insignia} size="sm" />
                      <div className="min-w-0 flex-1">
                        <div className="text-sm font-semibold text-[var(--md-on-surface)] truncate">
                          {eq.shortName || eq.name}
                        </div>
                        <div className="text-xs text-[var(--md-on-surface-variant)] truncate">
                          {eqForce.shortName}
                          {eq.natoCode ? ` · ${eq.natoCode}` : ''}
                        </div>
                      </div>
                      <ChevronRight className="w-4 h-4 text-[var(--md-on-surface-variant)] shrink-0" />
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Bottom Prev / Next Hierarchy Navigation */}
        <div className="px-5 py-3.5 pb-[max(0.875rem,env(safe-area-inset-bottom))] border-t border-[var(--md-outline-variant)] grid grid-cols-2 gap-3 shrink-0 bg-[var(--md-surface-container)]">
          <button
            type="button"
            disabled={!lowerRank}
            onClick={() => lowerRank && onSelectRank(lowerRank)}
            className="min-h-[44px] px-3 py-2 rounded-2xl bg-[var(--md-surface-container-high)] text-xs font-medium text-[var(--md-on-surface)] disabled:opacity-35 flex items-center justify-center gap-1.5 cursor-pointer disabled:cursor-not-allowed"
          >
            <ChevronLeft className="w-4 h-4 shrink-0" />
            <span className="truncate">{lowerRank ? 'Posto abaixo' : 'Base'}</span>
          </button>
          <button
            type="button"
            disabled={!higherRank}
            onClick={() => higherRank && onSelectRank(higherRank)}
            className="min-h-[44px] px-3 py-2 rounded-2xl bg-[var(--md-primary-container)] text-xs font-semibold text-[var(--md-on-primary-container)] disabled:opacity-35 flex items-center justify-center gap-1.5 cursor-pointer disabled:cursor-not-allowed"
          >
            <span className="truncate">{higherRank ? 'Posto acima' : 'Topo'}</span>
            <ChevronRight className="w-4 h-4 shrink-0" />
          </button>
        </div>
      </div>
    </div>
  );
};
