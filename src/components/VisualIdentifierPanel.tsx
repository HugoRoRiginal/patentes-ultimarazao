import React, { useMemo, useState } from 'react';
import { ChevronRight, Eye, RotateCcw, X } from 'lucide-react';
import type { Rank } from '../types/ranks';
import { FORCE_MAP } from '../data/forces';
import { RANKS } from '../data/ranks';
import {
  INSIGNIA_COLOR_FILTERS,
  INSIGNIA_EMBLEM_FILTERS,
  INSIGNIA_STYLE_FILTERS,
  type ColorFilterId,
  type EmblemFilterId,
} from '../data/protocol';
import { RankInsignia } from './RankInsignia';
import { useI18n } from '../i18n/I18nContext';
import {
  localizeColorLabel,
  localizeEmblemLabel,
  localizeStyleLabel,
} from '../i18n/contentTranslations';

interface VisualIdentifierPanelProps {
  onClose: () => void;
  onOpenRank: (rank: Rank) => void;
}

export const VisualIdentifierPanel: React.FC<VisualIdentifierPanelProps> = ({
  onClose,
  onOpenRank,
}) => {
  const { t, lang } = useI18n();
  const [colorId, setColorId] = useState<ColorFilterId>('all');
  const [styleId, setStyleId] = useState<'all' | Rank['insignia']['style']>('all');
  const [emblemId, setEmblemId] = useState<EmblemFilterId>('all');

  const matches = useMemo(() => {
    const colorPreset =
      INSIGNIA_COLOR_FILTERS.find((c) => c.id === colorId) ?? INSIGNIA_COLOR_FILTERS[0];
    return RANKS.filter((r) => {
      if (!colorPreset.matches(r.insignia.bg)) return false;
      if (styleId !== 'all' && r.insignia.style !== styleId) return false;
      if (emblemId === 'anchor' && !r.insignia.hasAnchor) return false;
      if (emblemId === 'wings' && !r.insignia.hasWings) return false;
      if (emblemId === 'helmet' && !r.insignia.hasHelmet) return false;
      if (emblemId === 'triangle' && !r.insignia.hasTriangle) return false;
      if (emblemId === 'cross' && !r.insignia.hasCross) return false;
      if (emblemId === 'leaf' && !r.insignia.hasLeaf) return false;
      if (emblemId === 'skull' && !r.insignia.hasSkull) return false;
      return true;
    }).sort((a, b) => b.tier - a.tier);
  }, [colorId, styleId, emblemId]);

  const hasFilters = colorId !== 'all' || styleId !== 'all' || emblemId !== 'all';

  const reset = () => {
    setColorId('all');
    setStyleId('all');
    setEmblemId('all');
  };

  return (
    <section
      aria-label={t('vis.aria')}
      className="rounded-3xl border border-[var(--md-outline-variant)] bg-[var(--md-surface-container)] p-5 sm:p-6 flex flex-col gap-5"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-start gap-3 min-w-0">
          <div className="w-10 h-10 rounded-xl bg-[var(--md-primary-container)] text-[var(--md-on-primary-container)] flex items-center justify-center shrink-0">
            <Eye className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <h2 className="text-base font-bold text-[var(--md-on-surface)]">
              {t('vis.title')}
            </h2>
            <p className="text-xs text-[var(--md-on-surface-variant)] mt-0.5 leading-relaxed">
              {t('vis.subtitle')}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onClose}
          aria-label={t('common.close')}
          className="min-w-[40px] min-h-[40px] rounded-full flex items-center justify-center text-[var(--md-on-surface-variant)] hover:bg-[var(--md-surface-container-high)] cursor-pointer shrink-0"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Color Picker */}
      <div className="flex flex-col gap-2">
        <span className="text-xs font-semibold text-[var(--md-on-surface-variant)]">
          {t('vis.step1')}
        </span>
        <div className="flex flex-wrap gap-2">
          {INSIGNIA_COLOR_FILTERS.map((preset) => {
            const active = colorId === preset.id;
            return (
              <button
                key={preset.id}
                type="button"
                aria-pressed={active}
                onClick={() => setColorId(preset.id)}
                className={`min-h-[40px] px-3 py-1.5 rounded-2xl text-xs font-medium inline-flex items-center gap-2 transition-colors cursor-pointer ${
                  active
                    ? 'bg-[var(--md-primary-container)] text-[var(--md-on-primary-container)] ring-1 ring-[var(--md-primary)]'
                    : 'bg-[var(--md-surface-container-low)] text-[var(--md-on-surface-variant)] hover:text-[var(--md-on-surface)]'
                }`}
              >
                <span
                  aria-hidden="true"
                  className="w-3.5 h-3.5 rounded-full border border-white/25 shrink-0"
                  style={{ background: preset.swatch }}
                />
                <span>{localizeColorLabel(preset.id, lang, preset.label)}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Element & Extra Emblem */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="visual-style-filter"
            className="text-xs font-semibold text-[var(--md-on-surface-variant)]"
          >
            {t('vis.step2')}
          </label>
          <select
            id="visual-style-filter"
            value={styleId}
            onChange={(e) => setStyleId(e.target.value as 'all' | Rank['insignia']['style'])}
            className="w-full min-h-[46px] px-3.5 rounded-2xl bg-[var(--md-surface-container-high)] text-sm text-[var(--md-on-surface)] focus:outline-none focus:ring-2 focus:ring-[var(--md-primary)]"
          >
            {INSIGNIA_STYLE_FILTERS.map((opt) => (
              <option key={opt.id} value={opt.id}>
                {localizeStyleLabel(opt.id, lang, opt.label)}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="visual-emblem-filter"
            className="text-xs font-semibold text-[var(--md-on-surface-variant)]"
          >
            {t('vis.step3')}
          </label>
          <select
            id="visual-emblem-filter"
            value={emblemId}
            onChange={(e) => setEmblemId(e.target.value as EmblemFilterId)}
            className="w-full min-h-[46px] px-3.5 rounded-2xl bg-[var(--md-surface-container-high)] text-sm text-[var(--md-on-surface)] focus:outline-none focus:ring-2 focus:ring-[var(--md-primary)]"
          >
            {INSIGNIA_EMBLEM_FILTERS.map((opt) => (
              <option key={opt.id} value={opt.id}>
                {localizeEmblemLabel(opt.id, lang, opt.label)}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Results Header */}
      <div className="flex items-center justify-between gap-2 pt-1 border-t border-[var(--md-outline-variant)]">
        <span className="text-xs font-mono tabular-nums text-[var(--md-on-surface-variant)]">
          {t('vis.matches', { count: matches.length })}
        </span>
        {hasFilters && (
          <button
            type="button"
            onClick={reset}
            className="text-xs font-medium text-[var(--md-primary)] inline-flex items-center gap-1 cursor-pointer hover:underline"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            {t('common.clear')}
          </button>
        )}
      </div>

      {matches.length === 0 ? (
        <div className="rounded-2xl bg-[var(--md-surface-container-low)] p-6 text-center text-xs text-[var(--md-on-surface-variant)]">
          {t('vis.empty')}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 max-h-[360px] overflow-y-auto pr-1">
          {matches.slice(0, 36).map((rank) => {
            const force = FORCE_MAP[rank.forceId];
            return (
              <button
                key={rank.id}
                type="button"
                onClick={() => onOpenRank(rank)}
                className="p-3 rounded-2xl bg-[var(--md-surface-container-low)] hover:bg-[var(--md-surface-container-high)] flex items-center gap-3 text-left transition-colors cursor-pointer"
              >
                <RankInsignia spec={rank.insignia} size="sm" />
                <div className="min-w-0 flex-1">
                  <div className="text-xs font-semibold text-[var(--md-on-surface)] truncate">
                    {rank.shortName || rank.name}
                  </div>
                  <div className="text-[11px] text-[var(--md-on-surface-variant)] truncate">
                    {force.shortName}
                    {rank.natoCode ? ` · ${rank.natoCode}` : ''}
                  </div>
                </div>
                <ChevronRight className="w-4 h-4 text-[var(--md-on-surface-variant)] shrink-0" />
              </button>
            );
          })}
        </div>
      )}
      {matches.length > 36 && (
        <p className="text-[11px] text-[var(--md-on-surface-variant)] text-center">
          {t('vis.more')}
        </p>
      )}
    </section>
  );
};
