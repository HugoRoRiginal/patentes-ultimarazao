import React, { useEffect, useRef, useState } from 'react';
import {
  Bookmark,
  ChevronLeft,
  ChevronRight,
  Info,
  Maximize2,
  Share2,
  X,
} from 'lucide-react';
import type { Rank } from '../types/ranks';
import { COUNTRY_META, FORCE_MAP } from '../data/forces';
import { getEquivalentRanks, getRanksByForce } from '../data/ranks';
import { getFormOfAddress } from '../data/protocol';
import { shareOrDownloadRankCard } from '../utils/shareRankCard';
import { RankInsignia } from './RankInsignia';
import { useI18n } from '../i18n/I18nContext';
import { useHorizontalSwipe, useSwipeDownDismiss } from '../hooks/useGestures';
import {
  RANK_DESC_LANG_NOTE,
  localizeForce,
  localizeRankNote,
  localizeSubCategory,
} from '../i18n/contentTranslations';

interface RankDetailSheetProps {
  rank: Rank | null;
  isFavorite: boolean;
  onClose: () => void;
  onToggleFavorite: (rankId: string) => void;
  onSelectRank: (rank: Rank) => void;
  gesturesEnabled?: boolean;
  hapticsEnabled?: boolean;
}

export const RankDetailSheet: React.FC<RankDetailSheetProps> = ({
  rank,
  isFavorite,
  onClose,
  onToggleFavorite,
  onSelectRank,
  gesturesEnabled = true,
  hapticsEnabled = true,
}) => {
  const { t, lang, natureLabel } = useI18n();
  const [fullscreenOpen, setFullscreenOpen] = useState(false);
  const [sharing, setSharing] = useState(false);
  const [shareFeedback, setShareFeedback] = useState<string | null>(null);
  const insigniaSvgRef = useRef<SVGSVGElement | null>(null);

  useEffect(() => {
    setFullscreenOpen(false);
    setShareFeedback(null);
  }, [rank?.id]);

  useEffect(() => {
    if (!rank) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (fullscreenOpen) {
          setFullscreenOpen(false);
        } else {
          onClose();
        }
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [rank, fullscreenOpen, onClose]);

  const siblings = rank ? getRanksByForce(rank.forceId) : [];
  const idx = rank ? siblings.findIndex((r) => r.id === rank.id) : -1;
  const higherRank = idx > 0 ? siblings[idx - 1] : null;
  const lowerRank = idx >= 0 && idx < siblings.length - 1 ? siblings[idx + 1] : null;

  const { dragOffsetY, isDragging, dragHandlers } = useSwipeDownDismiss({
    onDismiss: onClose,
    enabled: Boolean(rank) && gesturesEnabled && !fullscreenOpen,
    hapticsEnabled,
  });

  const insigniaSwipe = useHorizontalSwipe({
    onSwipeLeft: lowerRank ? () => onSelectRank(lowerRank) : undefined,
    onSwipeRight: higherRank ? () => onSelectRank(higherRank) : undefined,
    enabled: Boolean(rank) && gesturesEnabled && !fullscreenOpen,
    hapticsEnabled,
  });

  if (!rank) return null;

  const force = FORCE_MAP[rank.forceId];
  const localizedForce = localizeForce(force.id, lang, force);
  const descLangNote = RANK_DESC_LANG_NOTE[lang];
  const equivalents = getEquivalentRanks(rank);

  const handleShareCard = async () => {
    if (sharing) return;
    setSharing(true);
    setShareFeedback(null);
    const result = await shareOrDownloadRankCard(rank, insigniaSvgRef.current, lang);
    setSharing(false);
    if (result === 'shared') {
      setShareFeedback(t('common.shareReady'));
    } else if (result === 'downloaded') {
      setShareFeedback(t('detail.cardSaved'));
    } else {
      setShareFeedback(t('common.shareError'));
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end lg:items-stretch lg:justify-end bg-black/55 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="rank-detail-title"
      onClick={onClose}
    >
      <div
        className={`w-full max-h-[88dvh] lg:max-h-none lg:h-full lg:max-w-md bg-[var(--md-surface-container)] text-[var(--md-on-surface)] rounded-t-3xl lg:rounded-t-none lg:rounded-l-3xl shadow-2xl flex flex-col overflow-hidden ${
          isDragging ? '' : 'transition-transform duration-200 ease-out'
        }`}
        style={
          dragOffsetY > 0
            ? { transform: `translate3d(0, ${dragOffsetY}px, 0)` }
            : undefined
        }
        onClick={(e) => e.stopPropagation()}
      >
        {/* Mobile drag handle (swipe down to close) */}
        <div
          {...dragHandlers}
          className="lg:hidden pt-3 pb-1 flex justify-center shrink-0 touch-none cursor-grab active:cursor-grabbing"
        >
          <div className="w-10 h-1.5 rounded-full bg-[var(--md-outline)] opacity-55" />
        </div>

        {/* Sheet Header */}
        <div
          {...dragHandlers}
          className="px-5 pt-3 lg:pt-5 pb-4 border-b border-[var(--md-outline-variant)] flex items-center justify-between gap-3 shrink-0 touch-none lg:touch-auto"
        >
          <div className="min-w-0">
            <div className="text-xs text-[var(--md-on-surface-variant)] flex items-center gap-1.5 min-w-0">
              <span
                className={`text-[9.5px] font-bold px-1.5 py-0.5 rounded shrink-0 ${COUNTRY_META[force.country].badgeClass}`}
              >
                {COUNTRY_META[force.country].flag} {COUNTRY_META[force.country].code}
              </span>
              <span className="truncate">
                {force.shortName} · {localizeSubCategory(rank.subCategory, lang)}
                {rank.natoCode ? (
                  <>
                    {' '}· <span className="font-mono tabular-nums">{rank.natoCode}</span>
                  </>
                ) : null}
              </span>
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
              aria-label={isFavorite ? t('common.removeFav') : t('common.addFav')}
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
              aria-label={t('detail.closeAria')}
              className="min-w-[44px] min-h-[44px] rounded-full flex items-center justify-center text-[var(--md-on-surface-variant)] hover:bg-[var(--md-surface-container-high)] transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto px-5 py-5 flex flex-col gap-6">
          {/* Large Insignia Showcase (swipe left/right to browse adjacent ranks) */}
          <div
            {...insigniaSwipe}
            data-no-swipe="true"
            className="rounded-3xl bg-[var(--md-surface-container-low)] py-6 px-5 flex flex-col items-center justify-center gap-3"
          >
            <button
              type="button"
              onClick={() => setFullscreenOpen(true)}
              aria-label={t('detail.enlarge')}
              className="group relative rounded-2xl p-2 transition-transform active:scale-[0.98] cursor-pointer focus:outline-none focus:ring-2 focus:ring-[var(--md-primary)]"
            >
              <RankInsignia spec={rank.insignia} size="lg" svgRef={insigniaSvgRef} />
            </button>
            <div className="text-center">
              <div className="text-sm font-semibold text-[var(--md-on-surface)]">
                {rank.roleSummary}
              </div>
              <div className="text-xs text-[var(--md-on-surface-variant)] mt-1">
                {force.name} · {natureLabel(force.nature)}
              </div>
            </div>

            <div className="w-full grid grid-cols-2 gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setFullscreenOpen(true)}
                className="min-h-[42px] px-3 rounded-xl bg-[var(--md-surface-container)] border border-[var(--md-outline-variant)] text-xs font-semibold text-[var(--md-on-surface)] hover:bg-[var(--md-surface-container-high)] inline-flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
              >
                <Maximize2 className="w-3.5 h-3.5 text-[var(--md-primary)]" />
                {t('detail.enlarge')}
              </button>
              <button
                type="button"
                disabled={sharing}
                onClick={() => void handleShareCard()}
                className="min-h-[42px] px-3 rounded-xl bg-[var(--md-primary-container)] border border-[var(--md-primary)]/35 text-xs font-semibold text-[var(--md-on-primary-container)] hover:opacity-90 disabled:opacity-60 inline-flex items-center justify-center gap-1.5 cursor-pointer transition-opacity"
              >
                <Share2 className="w-3.5 h-3.5" />
                {sharing ? t('common.generating') : t('detail.shareCard')}
              </button>
            </div>
            {shareFeedback && (
              <p className="text-[11px] font-medium text-[var(--md-primary)]">
                {shareFeedback}
              </p>
            )}
          </div>

          {/* Description */}
          <div className="flex flex-col gap-2">
            <h3 className="text-xs font-semibold text-[var(--md-on-surface-variant)]">
              {t('detail.aboutRank')}
            </h3>
            <p className="text-sm leading-relaxed text-[var(--md-on-surface)]">
              {rank.description}
            </p>
            {descLangNote && (
              <p className="text-[11px] italic text-[var(--md-on-surface-variant)] leading-relaxed">
                {descLangNote}
              </p>
            )}
            {rank.note && (
              <div className="mt-1 rounded-2xl bg-[var(--md-secondary-container)] text-[var(--md-on-secondary-container)] p-3.5 text-xs flex items-start gap-2.5 leading-relaxed">
                <Info className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{localizeRankNote(rank.note, lang)}</span>
              </div>
            )}
          </div>

          {/* Form of Address */}
          <div className="rounded-2xl bg-[var(--md-surface-container-low)] px-4 py-3 flex items-center justify-between gap-3">
            <span className="text-xs text-[var(--md-on-surface-variant)] shrink-0">
              {t('detail.address')}
            </span>
            <span className="text-xs font-semibold text-[var(--md-on-surface)] text-right">
              {getFormOfAddress(rank)}
            </span>
          </div>

          {/* Key Metadata Row (clean unboxed text) */}
          <div className="grid grid-cols-3 gap-3 py-3 border-y border-[var(--md-outline-variant)] text-center">
            <div>
              <div className="text-[11px] text-[var(--md-on-surface-variant)]">{t('detail.category')}</div>
              <div className="text-xs font-semibold text-[var(--md-on-surface)] mt-0.5 truncate">
                {localizedForce.categoryLabels[rank.category]}
              </div>
            </div>
            <div>
              <div className="text-[11px] text-[var(--md-on-surface-variant)]">{t('detail.natoCode')}</div>
              <div className="text-xs font-mono font-semibold tabular-nums text-[var(--md-on-surface)] mt-0.5">
                {rank.natoCode ?? 'Civil / SCOS'}
              </div>
            </div>
            <div>
              <div className="text-[11px] text-[var(--md-on-surface-variant)]">{t('detail.position')}</div>
              <div className="text-xs font-mono font-semibold tabular-nums text-[var(--md-on-surface)] mt-0.5">
                {idx + 1} / {siblings.length}
              </div>
            </div>
          </div>

          {/* Equivalents in Other Forces */}
          {equivalents.length > 0 && (
            <div className="flex flex-col gap-2.5">
              <h3 className="text-xs font-semibold text-[var(--md-on-surface-variant)]">
                {t('detail.equivalents')}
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
            <span className="truncate">{lowerRank ? t('detail.rankBelow') : t('detail.base')}</span>
          </button>
          <button
            type="button"
            disabled={!higherRank}
            onClick={() => higherRank && onSelectRank(higherRank)}
            className="min-h-[44px] px-3 py-2 rounded-2xl bg-[var(--md-primary-container)] text-xs font-semibold text-[var(--md-on-primary-container)] disabled:opacity-35 flex items-center justify-center gap-1.5 cursor-pointer disabled:cursor-not-allowed"
          >
            <span className="truncate">{higherRank ? t('detail.rankAbove') : t('detail.top')}</span>
            <ChevronRight className="w-4 h-4 shrink-0" />
          </button>
        </div>
      </div>

      {/* Fullscreen Insignia Viewer */}
      {fullscreenOpen && (
        <div
          className="fixed inset-0 z-[60] bg-[#0b0e0b]/96 backdrop-blur-sm flex flex-col items-center justify-center p-6"
          role="dialog"
          aria-modal="true"
          aria-label={rank.name}
          onClick={(e) => {
            e.stopPropagation();
            setFullscreenOpen(false);
          }}
        >
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setFullscreenOpen(false);
            }}
            aria-label={t('detail.fullscreenClose')}
            className="absolute top-5 right-5 min-w-[44px] min-h-[44px] rounded-full bg-[var(--md-surface-container)] border border-[var(--md-outline-variant)] text-[var(--md-on-surface)] flex items-center justify-center cursor-pointer hover:bg-[var(--md-surface-container-high)]"
          >
            <X className="w-5 h-5" />
          </button>

          <div
            className="flex flex-col items-center gap-5 text-center max-w-sm"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="rounded-3xl bg-[var(--md-surface-container-low)] border border-[var(--md-outline-variant)]/70 p-8 sm:p-10 shadow-2xl">
              <RankInsignia spec={rank.insignia} size="xl" />
            </div>
            <div>
              <div className="text-xs font-mono tabular-nums text-[var(--md-primary)]">
                {force.shortName}
                {rank.natoCode ? ` · ${rank.natoCode}` : ''}
              </div>
              <h3 className="text-2xl font-bold text-[var(--md-on-surface)] mt-1">
                {rank.name}
              </h3>
              <p className="text-xs text-[var(--md-on-surface-variant)] mt-1.5">
                {t('detail.address')}: <strong className="text-[var(--md-on-surface)]">{getFormOfAddress(rank)}</strong>
              </p>
            </div>
            <p className="text-[11px] text-[var(--md-on-surface-variant)]">
              {t('detail.fullscreenHint')}
            </p>
          </div>
        </div>
      )}
    </div>
  );
};
