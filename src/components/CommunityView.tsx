import React, { useEffect, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Download,
  History,
  Info,
  ListChecks,
  RefreshCw,
  WifiOff,
} from 'lucide-react';
import {
  APP_VERSION,
  CHANGELOG_ENTRIES,
  FEATURE_DIRECTORY,
} from '../data/changelog';
import {
  applyAppUpdate,
  checkForAppUpdate,
  getUpdateState,
  subscribeUpdateState,
  type UpdateCheckState,
} from '../services/pwaUpdate';
import { useI18n } from '../i18n/I18nContext';
import {
  localizeChangelogEntries,
  localizeFeatureDirectory,
} from '../i18n/contentTranslations';
import { CollapsibleCard } from './CollapsibleCard';

export const CommunityView: React.FC = () => {
  const { t, lang, locale } = useI18n();
  const localizedChangelog = localizeChangelogEntries(CHANGELOG_ENTRIES, lang);
  const localizedDirectory = localizeFeatureDirectory(FEATURE_DIRECTORY, lang);
  const [changelogTab, setChangelogTab] = useState<'history' | 'all'>('history');
  const [updateState, setUpdateState] = useState<UpdateCheckState>(getUpdateState);

  useEffect(() => subscribeUpdateState(setUpdateState), []);

  const isChecking =
    updateState.status === 'checking' || updateState.status === 'downloading';

  const checkedTime = updateState.lastCheckedAt
    ? updateState.lastCheckedAt.toLocaleTimeString(locale, {
        hour: '2-digit',
        minute: '2-digit',
      })
    : null;

  const renderUpdateStatus = () => {
    switch (updateState.status) {
      case 'checking':
        return {
          icon: <RefreshCw className="w-4 h-4 text-[var(--md-primary)] animate-spin shrink-0" />,
          text: t('comm.checking'),
          tone: 'text-[var(--md-on-surface)]',
        };
      case 'downloading':
        return {
          icon: <Download className="w-4 h-4 text-[var(--md-primary)] shrink-0" />,
          text: t('comm.downloading'),
          tone: 'text-[var(--md-primary)]',
        };
      case 'update-ready':
        return {
          icon: <Download className="w-4 h-4 text-[var(--md-primary)] shrink-0" />,
          text: t('comm.ready'),
          tone: 'text-[var(--md-primary)] font-semibold',
        };
      case 'up-to-date':
        return {
          icon: <CheckCircle2 className="w-4 h-4 text-[var(--md-primary)] shrink-0" />,
          text: `${t('comm.upToDate', { v: APP_VERSION })}${checkedTime ? t('comm.checkedAt', { time: checkedTime }) : ''}.`,
          tone: 'text-[var(--md-on-surface)]',
        };
      case 'offline':
        return {
          icon: <WifiOff className="w-4 h-4 text-[var(--md-on-surface-variant)] shrink-0" />,
          text: t('comm.offline'),
          tone: 'text-[var(--md-on-surface-variant)]',
        };
      case 'unavailable':
        return {
          icon: <Info className="w-4 h-4 text-[var(--md-on-surface-variant)] shrink-0" />,
          text: t('comm.unavailable'),
          tone: 'text-[var(--md-on-surface-variant)]',
        };
      case 'error':
        return {
          icon: <AlertCircle className="w-4 h-4 text-[var(--md-error)] shrink-0" />,
          text: t('comm.error'),
          tone: 'text-[var(--md-error)]',
        };
      default:
        return {
          icon: <RefreshCw className="w-4 h-4 text-[var(--md-on-surface-variant)] shrink-0" />,
          text: t('comm.idle'),
          tone: 'text-[var(--md-on-surface-variant)]',
        };
    }
  };

  const statusInfo = renderUpdateStatus();

  return (
    <div className="max-w-4xl mx-auto w-full flex flex-col gap-6">
      {/* Dedicated Changelog & Feature Directory */}
      <section className="rounded-2xl border border-[var(--md-outline-variant)] bg-[var(--md-surface-container)] p-5 sm:p-6 flex flex-col gap-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <History className="w-5 h-5 text-[var(--md-primary)] shrink-0" />
            <div>
              <h1 className="text-lg font-bold text-[var(--md-on-surface)]">
                {t('comm.title')}
              </h1>
              <p className="text-[11px] font-mono tabular-nums text-[var(--md-on-surface-variant)]">
                {t('comm.version', { v: APP_VERSION })}
              </p>
            </div>
          </div>

          <div className="inline-flex p-1 rounded-2xl bg-[var(--md-surface-container-low)] border border-[var(--md-outline-variant)]/85 w-full sm:w-auto gap-1">
            <button
              type="button"
              onClick={() => setChangelogTab('history')}
              className={`tap-snappy flex-1 sm:flex-initial min-h-[38px] px-4 py-1.5 rounded-xl text-xs font-semibold inline-flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer ${
                changelogTab === 'history'
                  ? 'bg-[var(--md-primary)] text-[var(--md-on-primary)] shadow-[0_4px_14px_rgba(245,208,78,0.24)]'
                  : 'text-[var(--md-on-surface-variant)] hover:text-[var(--md-on-surface)]'
              }`}
            >
              <History className="w-3.5 h-3.5" />
              {t('comm.tabHistory')}
            </button>
            <button
              type="button"
              onClick={() => setChangelogTab('all')}
              className={`tap-snappy flex-1 sm:flex-initial min-h-[38px] px-4 py-1.5 rounded-xl text-xs font-semibold inline-flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer ${
                changelogTab === 'all'
                  ? 'bg-[var(--md-primary)] text-[var(--md-on-primary)] shadow-[0_4px_14px_rgba(245,208,78,0.24)]'
                  : 'text-[var(--md-on-surface-variant)] hover:text-[var(--md-on-surface)]'
              }`}
            >
              <ListChecks className="w-3.5 h-3.5" />
              {t('comm.tabAll')}
            </button>
          </div>
        </div>

        {/* Manual App Update Checker */}
        <div className="rounded-2xl bg-[var(--md-surface-container-low)] border border-[var(--md-outline-variant)]/60 p-3.5 sm:p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-start sm:items-center gap-2.5 min-w-0">
            {statusInfo.icon}
            <p className={`text-xs leading-relaxed ${statusInfo.tone}`}>
              {statusInfo.text}
            </p>
          </div>

          {updateState.status === 'update-ready' ? (
            <button
              type="button"
              onClick={() => void applyAppUpdate()}
              className="tap-snappy min-h-[40px] px-4 py-1.5 rounded-xl bg-[var(--md-primary)] text-[var(--md-on-primary)] text-xs font-semibold hover:opacity-95 inline-flex items-center justify-center gap-1.5 shrink-0 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              {t('comm.updateNow')}
            </button>
          ) : (
            <button
              type="button"
              onClick={() => void checkForAppUpdate()}
              disabled={isChecking}
              className="tap-snappy min-h-[40px] px-4 py-1.5 rounded-xl bg-[var(--md-surface-container)] border border-[var(--md-outline-variant)] text-xs font-semibold text-[var(--md-on-surface)] hover:bg-[var(--md-surface-container-high)] disabled:opacity-60 disabled:cursor-wait inline-flex items-center justify-center gap-1.5 shrink-0 cursor-pointer"
            >
              <RefreshCw className={`w-3.5 h-3.5 text-[var(--md-primary)] ${isChecking ? 'animate-spin' : ''}`} />
              {isChecking ? t('comm.checkingBtn') : t('comm.checkBtn')}
            </button>
          )}
        </div>

        {/* New App Icon Reinstall Tip (minimizable) */}
        <CollapsibleCard
          compact
          className="!rounded-2xl !bg-[var(--md-primary-container)]/35 !border-[var(--md-outline-variant)]"
          icon={
            <img
              src="/pwa-192x192.png"
              alt="PostosPT"
              className="w-8 h-8 rounded-lg border border-[var(--md-outline)]/60 shrink-0 shadow-sm object-cover"
            />
          }
          title={<span className="text-[var(--md-primary)]">{t('comm.iconTipTitle')}</span>}
        >
          <p className="text-xs text-[var(--md-on-surface)] leading-relaxed">
            {t('comm.iconTipBody')}
          </p>
        </CollapsibleCard>

        {changelogTab === 'history' ? (
          <div className="flex flex-col gap-2.5">
            {localizedChangelog.map((entry, entryIdx) => (
              <CollapsibleCard
                key={entry.version}
                defaultOpen={entryIdx === 0}
                compact
                className="!rounded-2xl !bg-[var(--md-surface-container-low)] !border-[var(--md-outline-variant)]"
                title={<span className="text-[var(--md-on-surface)]">{entry.title}</span>}
                subtitle={
                  <span className="inline-flex items-center gap-1.5 text-[var(--md-on-surface-variant)]">
                    <span className="font-mono font-bold tabular-nums text-[var(--md-primary)]">
                      v{entry.version}
                    </span>
                    <span aria-hidden="true" className="opacity-50">·</span>
                    <span>{entry.dateLabel}</span>
                  </span>
                }
              >
                <ul className="space-y-2 text-[12.5px] text-[var(--md-on-surface)] leading-[1.6] list-disc pl-4 marker:text-[var(--md-primary)]">
                  {entry.highlights.map((item, idx) => (
                    <li key={idx}>{item}</li>
                  ))}
                </ul>
              </CollapsibleCard>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
            {localizedDirectory.map((group) => (
              <CollapsibleCard
                key={group.section}
                compact
                className="!rounded-2xl !bg-[var(--md-surface-container-low)] !border-[var(--md-outline-variant)]"
                title={<span className="text-[var(--md-on-surface)]">{group.section}</span>}
                subtitle={
                  <span className="font-mono text-[11px] text-[var(--md-on-surface-variant)] tabular-nums">
                    {group.items.length}
                  </span>
                }
              >
                <ul className="space-y-2 text-[12.5px] text-[var(--md-on-surface)] leading-[1.6] list-disc pl-4 marker:text-[var(--md-primary)]">
                  {group.items.map((item, idx) => (
                    <li key={idx}>{item}</li>
                  ))}
                </ul>
              </CollapsibleCard>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};
