import React, { useEffect, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  RefreshCw,
  Smartphone,
  WifiOff,
} from 'lucide-react';
import {
  fetchInstallCount,
  getInstallStatsState,
  subscribeInstallStats,
  type InstallStatsSnapshot,
} from '../services/installTracker';
import { isUserPollAdmin, subscribePollAuth } from '../services/polls';
import { useI18n } from '../i18n/I18nContext';

interface InstallCounterCardProps {
  compact?: boolean;
}

export const InstallCounterCard: React.FC<InstallCounterCardProps> = ({
  compact = false,
}) => {
  const { t, locale } = useI18n();
  const [isAdmin, setIsAdmin] = useState(false);
  const [stats, setStats] = useState<InstallStatsSnapshot>(getInstallStatsState);

  useEffect(() => {
    return subscribePollAuth((user) => setIsAdmin(isUserPollAdmin(user)));
  }, []);

  useEffect(() => {
    if (!isAdmin) return;
    const unsubscribe = subscribeInstallStats(setStats);
    if (getInstallStatsState().count === null && !getInstallStatsState().isRefreshing) {
      void fetchInstallCount();
    }
    return unsubscribe;
  }, [isAdmin]);

  if (!isAdmin) return null;

  const formattedCount =
    stats.count !== null ? stats.count.toLocaleString(locale) : '—';

  const updatedLabel = stats.updatedAt
    ? stats.updatedAt.toLocaleDateString(locale, {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
      })
    : null;

  const handleRefresh = () => {
    void fetchInstallCount();
  };

  if (compact) {
    return (
      <div className="rounded-xl bg-[var(--md-surface-container-low)] border border-[var(--md-outline-variant)]/60 px-3.5 py-2.5 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <Smartphone className="w-4 h-4 text-[#f2cc4d] shrink-0" />
          <div className="text-xs text-[var(--md-on-surface-variant)] leading-snug min-w-0">
            <span className="font-mono font-bold tabular-nums text-[var(--md-on-surface)] mr-1">
              {formattedCount}
            </span>
            {stats.count === 1 ? t('installs.compactOne') : t('installs.compactMany')}
            {stats.status === 'offline' && ` (${t('common.offline').toLowerCase()})`}
            {stats.status === 'error' && ` (${t('common.syncError').toLowerCase()})`}
          </div>
        </div>
        <button
          type="button"
          onClick={handleRefresh}
          disabled={stats.isRefreshing}
          aria-label={t('common.refresh')}
          className="p-1.5 rounded-lg text-[var(--md-on-surface-variant)] hover:text-[#f2cc4d] hover:bg-[var(--md-surface-container-high)] disabled:opacity-50 cursor-pointer transition-colors shrink-0"
        >
          <RefreshCw
            className={`w-3.5 h-3.5 ${stats.isRefreshing ? 'animate-spin' : ''}`}
          />
        </button>
      </div>
    );
  }

  return (
    <section
      aria-label={t('installs.title')}
      className="rounded-2xl border border-[#d4af5a]/35 bg-[var(--md-surface-container)] p-5 sm:p-6 flex flex-col gap-4"
    >
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex items-start gap-3 min-w-0 flex-1">
          <div className="w-10 h-10 rounded-xl bg-[#d4af5a]/18 border border-[#d4af5a]/45 text-[#f2cc4d] flex items-center justify-center shrink-0">
            <Smartphone className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <h2 className="text-base font-bold text-[var(--md-on-surface)]">
              {t('installs.title')}
            </h2>
            <p className="text-xs text-[var(--md-on-surface-variant)] mt-0.5 leading-relaxed">
              {t('installs.subtitle')}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={handleRefresh}
          disabled={stats.isRefreshing}
          className="min-h-[38px] px-3.5 py-1.5 rounded-xl bg-[var(--md-surface-container-low)] border border-[var(--md-outline-variant)] text-xs font-semibold text-[var(--md-on-surface)] hover:bg-[var(--md-surface-container-high)] disabled:opacity-60 disabled:cursor-wait inline-flex items-center gap-1.5 cursor-pointer transition-colors shrink-0"
        >
          <RefreshCw
            className={`w-3.5 h-3.5 text-[#f2cc4d] ${stats.isRefreshing ? 'animate-spin' : ''}`}
          />
          {stats.isRefreshing ? t('common.refreshing') : t('common.refresh')}
        </button>
      </div>

      <div className="rounded-2xl bg-[var(--md-surface-container-low)] border border-[var(--md-outline-variant)]/60 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-baseline gap-2.5">
          <span className="font-mono text-3xl sm:text-4xl font-bold tabular-nums text-[#f2cc4d]">
            {formattedCount}
          </span>
          <span className="text-xs sm:text-sm font-medium text-[var(--md-on-surface-variant)]">
            {stats.count === 1 ? t('installs.one') : t('installs.many')}
          </span>
        </div>

        <div className="flex flex-col sm:items-end gap-1 text-xs">
          {stats.status === 'loading' && stats.count === null && (
            <span className="text-[var(--md-on-surface-variant)]">
              {t('installs.loading')}
            </span>
          )}

          {stats.status === 'ready' && (
            <span className="inline-flex items-center gap-1.5 text-emerald-300 font-medium">
              <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
              {updatedLabel
                ? t('installs.syncedLast', { date: updatedLabel })
                : t('installs.liveConnected')}
            </span>
          )}

          {stats.status === 'offline' && (
            <span className="inline-flex items-center gap-1.5 text-[var(--md-on-surface-variant)]">
              <WifiOff className="w-3.5 h-3.5 shrink-0" />
              {stats.count !== null
                ? t('installs.offlineLast')
                : t('installs.offlineNone')}
            </span>
          )}

          {stats.status === 'error' && (
            <span className="inline-flex items-center gap-1.5 text-[var(--md-error)]">
              <AlertCircle className="w-3.5 h-3.5 shrink-0" />
              {t('installs.error')}
            </span>
          )}

          {stats.thisDeviceRecorded ? (
            <span className="text-[11px] text-[#e5c86b]">
              {t('installs.recorded')}
            </span>
          ) : stats.isStandalone ? (
            <span className="text-[11px] text-[var(--md-on-surface-variant)]">
              {t('installs.standalonePending')}
            </span>
          ) : (
            <span className="text-[11px] text-[var(--md-on-surface-variant)]">
              {t('installs.iosHint')}
            </span>
          )}
        </div>
      </div>
    </section>
  );
};
