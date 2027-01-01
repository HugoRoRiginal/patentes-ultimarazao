import React, { useEffect, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Gamepad2,
  Github,
  MessageCircle,
  MousePointerClick,
  Music2,
  RefreshCw,
  ShoppingBag,
  Users,
  WifiOff,
} from 'lucide-react';
import {
  AIRSOFT_EXTERNAL_LINK,
  COMMUNITY_LINKS,
  type CommunityLinkItem,
} from '../data/community';
import {
  fetchLinkClicks,
  getLinkClicksState,
  subscribeLinkClicks,
  type LinkClicksSnapshot,
} from '../services/linkClickTracker';
import { useI18n } from '../i18n/I18nContext';
import { localizeCommunitySubtitle } from '../i18n/contentTranslations';
import { CollapsibleCard } from './CollapsibleCard';

const LINK_ICONS: Record<
  CommunityLinkItem['id'],
  React.ComponentType<{ className?: string }>
> = {
  goe: Users,
  fbgrupo: Users,
  quartel: MessageCircle,
  tiktok: Music2,
  discord: Gamepad2,
  github: Github,
  airsoft: ShoppingBag,
};

export const LinkClicksCard: React.FC = () => {
  const { t, lang, locale } = useI18n();
  const [state, setState] = useState<LinkClicksSnapshot>(getLinkClicksState);

  useEffect(() => {
    const unsub = subscribeLinkClicks(setState);
    void fetchLinkClicks();
    return unsub;
  }, []);

  const trackedItems: CommunityLinkItem[] = [
    ...COMMUNITY_LINKS,
    {
      id: 'airsoft',
      label: `${AIRSOFT_EXTERNAL_LINK.name} (${AIRSOFT_EXTERNAL_LINK.tag[lang]})`,
      subtitle: AIRSOFT_EXTERNAL_LINK.shortDesc[lang],
      url: AIRSOFT_EXTERNAL_LINK.url,
    },
  ];

  const rows = trackedItems
    .map((item) => ({
      item,
      clicks: state.counts[item.id] ?? 0,
    }))
    .sort((a, b) => b.clicks - a.clicks);

  const maxClicks = rows.reduce((m, r) => (r.clicks > m ? r.clicks : m), 0);

  return (
    <CollapsibleCard
      className="!rounded-3xl !border-[#d4af5a]/25 shadow-md"
      icon={
        <div className="w-9 h-9 rounded-xl bg-[var(--md-primary-container)] text-[var(--md-on-primary-container)] flex items-center justify-center">
          <MousePointerClick className="w-4 h-4" />
        </div>
      }
      title={t('clicks.title')}
      subtitle={t('clicks.subtitle')}
      badge={
        <span className="font-mono text-[10.5px] font-bold tabular-nums text-[#f2cc4d]">
          {state.totalClicks.toLocaleString(locale)}
        </span>
      }
      headerRight={
        <button
          type="button"
          onClick={() => void fetchLinkClicks()}
          disabled={state.isRefreshing}
          aria-label={t('common.refresh')}
          className="min-h-[34px] px-2.5 py-1 rounded-xl bg-[var(--md-surface-container-low)] border border-[var(--md-outline-variant)] text-xs font-semibold text-[var(--md-on-surface)] hover:bg-[var(--md-surface-container-high)] disabled:opacity-60 inline-flex items-center gap-1.5 cursor-pointer transition-colors"
        >
          <RefreshCw
            className={`w-3.5 h-3.5 text-[#f2cc4d] ${state.isRefreshing ? 'animate-spin' : ''}`}
          />
          <span className="hidden sm:inline">
            {state.isRefreshing ? t('common.refreshing') : t('common.refresh')}
          </span>
        </button>
      }
      bodyClassName="flex flex-col gap-4"
    >

      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <span className="font-mono font-bold tabular-nums text-[#f2cc4d]">
          {state.totalClicks.toLocaleString(locale)}{' '}
          {state.totalClicks === 1 ? t('clicks.one') : t('clicks.many')}
        </span>
        {state.status === 'ready' && (
          <span className="inline-flex items-center gap-1.5 text-emerald-300 font-medium">
            <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
            {t('common.synced')}
          </span>
        )}
        {state.status === 'offline' && (
          <span className="inline-flex items-center gap-1.5 text-[var(--md-on-surface-variant)]">
            <WifiOff className="w-3.5 h-3.5 shrink-0" />
            {t('common.offline')}
          </span>
        )}
        {state.status === 'error' && (
          <span className="inline-flex items-center gap-1.5 text-[var(--md-error)]">
            <AlertCircle className="w-3.5 h-3.5 shrink-0" />
            {t('common.syncError')}
          </span>
        )}
      </div>

      <div className="flex flex-col gap-2.5">
        {rows.map(({ item, clicks }) => {
          const Icon = LINK_ICONS[item.id];
          const pct =
            maxClicks > 0 ? Math.max(4, Math.round((clicks / maxClicks) * 100)) : 0;
          const sharePct =
            state.totalClicks > 0
              ? Math.round((clicks / state.totalClicks) * 100)
              : 0;

          return (
            <div
              key={item.id}
              className="relative overflow-hidden rounded-2xl bg-[var(--md-surface-container-low)] border border-[var(--md-outline-variant)]/60 p-3.5 flex items-center justify-between gap-3"
            >
              {clicks > 0 && (
                <div
                  aria-hidden="true"
                  className="absolute inset-y-0 left-0 bg-[#5b9bd5]/18 transition-all duration-500"
                  style={{ width: `${pct}%` }}
                />
              )}

              <div className="relative flex items-center gap-3 min-w-0">
                <span className="w-8 h-8 rounded-lg bg-[var(--md-primary-container)] text-[#f2cc4d] flex items-center justify-center shrink-0">
                  <Icon className="w-4 h-4" />
                </span>
                <div className="min-w-0">
                  <div className="text-sm font-semibold text-[var(--md-on-surface)] truncate">
                    {item.label}
                  </div>
                  <div className="text-[11px] text-[var(--md-on-surface-variant)] truncate">
                    {item.id === 'airsoft'
                      ? item.subtitle
                      : localizeCommunitySubtitle(item.id, lang, item.subtitle)}
                  </div>
                </div>
              </div>

              <div className="relative text-right shrink-0 pl-2">
                <div className="font-mono text-sm font-bold tabular-nums text-[#f2cc4d]">
                  {clicks.toLocaleString(locale)}
                </div>
                <div className="font-mono text-[10px] tabular-nums text-[var(--md-on-surface-variant)]">
                  {state.totalClicks > 0 ? `${sharePct}%` : '0%'}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <p className="text-[11px] text-[var(--md-on-surface-variant)] leading-relaxed pt-1 border-t border-[var(--md-outline-variant)]/40">
        {t('clicks.footnote')}
      </p>
    </CollapsibleCard>
  );
};
