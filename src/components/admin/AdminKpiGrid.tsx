import React from 'react';
import {
  Activity,
  BarChart3,
  Download,
  Facebook,
  MousePointerClick,
  Radio,
} from 'lucide-react';
import type { InstallStatsSnapshot } from '../../services/installTracker';
import type { VisitStatsSnapshot } from '../../services/visitTracker';
import type { LinkClicksSnapshot } from '../../services/linkClickTracker';
import type { PollView } from '../../services/polls';
import type { AdminGpsRoomSummary } from '../../services/adminRooms';
import { COMMUNITY_LINKS } from '../../data/community';
import { useI18n } from '../../i18n/I18nContext';

interface AdminKpiGridProps {
  installState: InstallStatsSnapshot;
  visitState: VisitStatsSnapshot;
  linkState: LinkClicksSnapshot;
  polls: PollView[];
  pollsLoaded: boolean;
  rooms: AdminGpsRoomSummary[];
  roomsLoaded: boolean;
  facebookFollowers: number;
}

export const AdminKpiGrid: React.FC<AdminKpiGridProps> = ({
  installState,
  visitState,
  linkState,
  polls,
  pollsLoaded,
  rooms,
  roomsLoaded,
  facebookFollowers,
}) => {
  const { lang, locale } = useI18n();

  const totalVisits = visitState.totalVisits7d;
  const installs = installState.count;
  const conversionPct =
    installs !== null && totalVisits > 0
      ? Math.min(100, (installs / totalVisits) * 100)
      : null;

  const todayEntry =
    visitState.dailySeries.length > 0
      ? visitState.dailySeries[visitState.dailySeries.length - 1]
      : null;

  const topLinkEntry = [...COMMUNITY_LINKS]
    .map((item) => ({
      item,
      clicks: linkState.counts[item.id] ?? 0,
    }))
    .sort((a, b) => b.clicks - a.clicks)[0];

  const openPolls = polls.filter((p) => p.status === 'open').length;
  const openRooms = rooms.filter((r) => r.status === 'open').length;

  const labels = {
    visits: lang === 'en' ? 'Visits (7d)' : lang === 'es' ? 'Visitas (7d)' : 'Visitas (7 dias)',
    today: lang === 'en' ? 'today' : lang === 'es' ? 'hoy' : 'hoje',
    peak: lang === 'en' ? 'peak' : lang === 'es' ? 'pico' : 'pico',
    installs: lang === 'en' ? 'Installs' : lang === 'es' ? 'Instalaciones' : 'Instalações',
    conversion:
      lang === 'en'
        ? 'vs. 7d visits'
        : lang === 'es'
          ? 'sobre visitas 7d'
          : 'das visitas (7d)',
    noConv:
      lang === 'en'
        ? 'Waiting for data'
        : lang === 'es'
          ? 'Esperando datos'
          : 'A aguardar dados',
    clicks:
      lang === 'en'
        ? 'Community clicks'
        : lang === 'es'
          ? 'Clics comunidad'
          : 'Cliques comunidade',
    topLink: lang === 'en' ? 'Top:' : lang === 'es' ? 'Top:' : 'Top:',
    noClicks: lang === 'en' ? 'No clicks yet' : lang === 'es' ? 'Sin clics' : 'Sem cliques',
    fb:
      lang === 'en'
        ? 'FB followers'
        : lang === 'es'
          ? 'Seguidores FB'
          : 'Seguidores FB',
    fbSub: 'facebook.com/maybeagoe',
    activity:
      lang === 'en'
        ? 'Polls & GPS'
        : lang === 'es'
          ? 'Encuestas y GPS'
          : 'Sondagens e GPS',
    openPolls:
      lang === 'en'
        ? 'open polls'
        : lang === 'es'
          ? 'encuestas abiertas'
          : 'sondagens abertas',
    activeRooms:
      lang === 'en'
        ? 'active rooms'
        : lang === 'es'
          ? 'salas activas'
          : 'salas GPS ativas',
  };

  return (
    <section
      aria-label={lang === 'en' ? 'Quick summary' : lang === 'es' ? 'Resumen rápido' : 'Resumo rápido'}
      className="grid grid-cols-2 lg:grid-cols-5 gap-3"
    >
      <div className="rounded-2xl border border-[#74b4ed]/30 bg-[var(--md-surface-container)] p-4 flex flex-col gap-1.5">
        <div className="flex items-center justify-between gap-2 text-[var(--md-on-surface-variant)]">
          <span className="text-[11px] font-semibold truncate">{labels.visits}</span>
          <Activity className="w-4 h-4 text-[#74b4ed] shrink-0" />
        </div>
        <div className="font-mono text-2xl font-bold tabular-nums text-[var(--md-on-surface)]">
          {totalVisits.toLocaleString(locale)}
        </div>
        <div className="text-[11px] text-[var(--md-on-surface-variant)] truncate">
          {todayEntry
            ? `${todayEntry.visits.toLocaleString(locale)} ${labels.today}`
            : '—'}
          {visitState.busiestDay && visitState.busiestDay.visits > 0
            ? ` · ${labels.peak} ${visitState.busiestDay.shortLabel}`
            : ''}
        </div>
      </div>

      <div className="rounded-2xl border border-[#f5d04e]/35 bg-[var(--md-surface-container)] p-4 flex flex-col gap-1.5">
        <div className="flex items-center justify-between gap-2 text-[var(--md-on-surface-variant)]">
          <span className="text-[11px] font-semibold truncate">{labels.installs}</span>
          <Download className="w-4 h-4 text-[#f5d04e] shrink-0" />
        </div>
        <div className="font-mono text-2xl font-bold tabular-nums text-[#f5d04e]">
          {installs !== null ? installs.toLocaleString(locale) : '—'}
        </div>
        <div className="text-[11px] text-[var(--md-on-surface-variant)] truncate">
          {conversionPct !== null
            ? `${conversionPct.toFixed(1).replace('.', lang === 'en' ? '.' : ',')}% ${labels.conversion}`
            : labels.noConv}
        </div>
      </div>

      <div className="rounded-2xl border border-[#74b4ed]/30 bg-[var(--md-surface-container)] p-4 flex flex-col gap-1.5">
        <div className="flex items-center justify-between gap-2 text-[var(--md-on-surface-variant)]">
          <span className="text-[11px] font-semibold truncate">{labels.clicks}</span>
          <MousePointerClick className="w-4 h-4 text-[#74b4ed] shrink-0" />
        </div>
        <div className="font-mono text-2xl font-bold tabular-nums text-[var(--md-on-surface)]">
          {linkState.totalClicks.toLocaleString(locale)}
        </div>
        <div className="text-[11px] text-[var(--md-on-surface-variant)] truncate">
          {topLinkEntry && topLinkEntry.clicks > 0
            ? `${labels.topLink} ${topLinkEntry.item.label}`
            : labels.noClicks}
        </div>
      </div>

      <div className="rounded-2xl border border-[#74b4ed]/30 bg-[var(--md-surface-container)] p-4 flex flex-col gap-1.5">
        <div className="flex items-center justify-between gap-2 text-[var(--md-on-surface-variant)]">
          <span className="text-[11px] font-semibold truncate">{labels.fb}</span>
          <Facebook className="w-4 h-4 text-[#74b4ed] shrink-0" />
        </div>
        <div className="font-mono text-2xl font-bold tabular-nums text-[var(--md-on-surface)]">
          {facebookFollowers.toLocaleString(locale)}
        </div>
        <div className="text-[11px] text-[var(--md-on-surface-variant)] truncate">
          {labels.fbSub}
        </div>
      </div>

      <div className="col-span-2 lg:col-span-1 rounded-2xl border border-[#74b4ed]/30 bg-[var(--md-surface-container)] p-4 flex flex-col gap-1.5">
        <div className="flex items-center justify-between gap-2 text-[var(--md-on-surface-variant)]">
          <span className="text-[11px] font-semibold truncate">{labels.activity}</span>
          <BarChart3 className="w-4 h-4 text-[#74b4ed] shrink-0" />
        </div>
        <div className="flex items-baseline gap-2 font-mono text-2xl font-bold tabular-nums text-[var(--md-on-surface)]">
          <span>{pollsLoaded ? openPolls : '—'}</span>
          <span className="text-sm text-[var(--md-on-surface-variant)]">/</span>
          <span className="inline-flex items-center gap-1 text-[#74b4ed]">
            <Radio className="w-3.5 h-3.5 shrink-0" />
            {roomsLoaded ? openRooms : '—'}
          </span>
        </div>
        <div className="text-[11px] text-[var(--md-on-surface-variant)] truncate">
          {pollsLoaded ? `${openPolls} ${labels.openPolls}` : '—'} ·{' '}
          {roomsLoaded ? `${openRooms} ${labels.activeRooms}` : '—'}
        </div>
      </div>
    </section>
  );
};
