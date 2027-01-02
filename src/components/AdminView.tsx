import React, { useCallback, useEffect, useState } from 'react';
import type { User } from 'firebase/auth';
import {
  BarChart3,
  LayoutDashboard,
  LogOut,
  MessageSquare,
  Radio,
  RefreshCw,
  ShieldCheck,
} from 'lucide-react';
import type { AppTab } from '../types/ranks';
import { InstallCounterCard } from './InstallCounterCard';
import { VisitsDashboardCard } from './VisitsDashboardCard';
import { LinkClicksCard } from './LinkClicksCard';
import { AdminKpiGrid } from './admin/AdminKpiGrid';
import { AdminQuickActionsCard } from './admin/AdminQuickActionsCard';
import { AdminConversionCard } from './admin/AdminConversionCard';
import { AdminPollsCard } from './admin/AdminPollsCard';
import { AdminChatModerationCard } from './admin/AdminChatModerationCard';
import { AdminGpsRoomsCard } from './admin/AdminGpsRoomsCard';
import { AdminExportCard } from './admin/AdminExportCard';
import { AdminFacebookCard } from './admin/AdminFacebookCard';
import { AdminSystemCard } from './admin/AdminSystemCard';
import {
  fetchInstallCount,
  getInstallStatsState,
  subscribeInstallStats,
  type InstallStatsSnapshot,
} from '../services/installTracker';
import {
  fetchVisitStats,
  getVisitStatsState,
  subscribeVisitStats,
  type VisitStatsSnapshot,
} from '../services/visitTracker';
import {
  fetchLinkClicks,
  getLinkClicksState,
  subscribeLinkClicks,
  type LinkClicksSnapshot,
} from '../services/linkClickTracker';
import { fetchPolls, type PollView } from '../services/polls';
import {
  fetchAllGpsRoomsForAdmin,
  type AdminGpsRoomSummary,
} from '../services/adminRooms';
import {
  fetchFacebookCommunityConfig,
  getInitialFacebookConfig,
  subscribeFacebookConfig,
} from '../services/facebookCommunity';
import { APP_VERSION } from '../data/changelog';
import firebaseConfig from '../../firebase-applet-config.json';
import { useI18n } from '../i18n/I18nContext';

type AdminSubTab = 'overview' | 'stats' | 'community' | 'system';

interface AdminViewProps {
  user: User;
  onSignOut: () => void;
  onOpenPolls: () => void;
  onNavigate?: (tab: AppTab) => void;
}

export const AdminView: React.FC<AdminViewProps> = ({
  user,
  onSignOut,
  onOpenPolls,
  onNavigate,
}) => {
  const { lang } = useI18n();
  const [activeSubTab, setActiveSubTab] = useState<AdminSubTab>('overview');

  const [installState, setInstallState] = useState<InstallStatsSnapshot>(
    getInstallStatsState
  );
  const [visitState, setVisitState] = useState<VisitStatsSnapshot>(
    getVisitStatsState
  );
  const [linkState, setLinkState] = useState<LinkClicksSnapshot>(
    getLinkClicksState
  );
  const [facebookFollowers, setFacebookFollowers] = useState<number>(
    () => getInitialFacebookConfig().followersCount
  );

  const [polls, setPolls] = useState<PollView[]>([]);
  const [pollsLoading, setPollsLoading] = useState(true);
  const [pollsLoaded, setPollsLoaded] = useState(false);
  const [pollsError, setPollsError] = useState<string | null>(null);

  const [rooms, setRooms] = useState<AdminGpsRoomSummary[]>([]);
  const [roomsLoading, setRoomsLoading] = useState(true);
  const [roomsLoaded, setRoomsLoaded] = useState(false);
  const [roomsError, setRoomsError] = useState<string | null>(null);

  const [refreshingAll, setRefreshingAll] = useState(false);

  const refreshPolls = useCallback(async () => {
    setPollsLoading(true);
    setPollsError(null);
    try {
      const res = await fetchPolls();
      setPolls(res.polls);
      setPollsLoaded(true);
      if (res.status === 'error') {
        setPollsError(
          lang === 'en'
            ? 'Could not sync polls.'
            : 'Não foi possível sincronizar as sondagens.'
        );
      }
    } catch {
      setPollsError(
        lang === 'en'
          ? 'Could not load polls.'
          : 'Não foi possível carregar as sondagens.'
      );
    } finally {
      setPollsLoading(false);
    }
  }, [lang]);

  const refreshRooms = useCallback(async () => {
    setRoomsLoading(true);
    setRoomsError(null);
    try {
      const data = await fetchAllGpsRoomsForAdmin();
      setRooms(data);
      setRoomsLoaded(true);
    } catch (err) {
      const isOffline = err instanceof Error && err.message === 'offline';
      setRoomsError(
        isOffline
          ? lang === 'en'
            ? 'Offline — connect to load GPS rooms.'
            : 'Sem ligação — liga-te para ver as salas GPS.'
          : lang === 'en'
            ? 'Could not load GPS rooms.'
            : 'Não foi possível carregar as salas GPS.'
      );
    } finally {
      setRoomsLoading(false);
    }
  }, [lang]);

  useEffect(() => {
    const unsubInstall = subscribeInstallStats(setInstallState);
    const unsubVisit = subscribeVisitStats(setVisitState);
    const unsubLinks = subscribeLinkClicks(setLinkState);
    const unsubFb = subscribeFacebookConfig((cfg) => {
      setFacebookFollowers(cfg.followersCount);
    });
    void fetchFacebookCommunityConfig().then((cfg) => {
      setFacebookFollowers(cfg.followersCount);
    });
    void refreshPolls();
    void refreshRooms();
    return () => {
      unsubInstall();
      unsubVisit();
      unsubLinks();
      unsubFb();
    };
  }, [refreshPolls, refreshRooms]);

  const handleRefreshAll = async () => {
    setRefreshingAll(true);
    try {
      await Promise.allSettled([
        fetchInstallCount(),
        fetchVisitStats(),
        fetchLinkClicks(),
        fetchFacebookCommunityConfig(true).then((cfg) => {
          setFacebookFollowers(cfg.followersCount);
        }),
        refreshPolls(),
        refreshRooms(),
      ]);
    } finally {
      setRefreshingAll(false);
    }
  };

  const dbStatus: 'ready' | 'loading' | 'offline' | 'error' =
    installState.status === 'offline' ||
    visitState.status === 'offline' ||
    linkState.status === 'offline'
      ? 'offline'
      : installState.status === 'error' ||
          visitState.status === 'error' ||
          linkState.status === 'error'
        ? 'error'
        : installState.status === 'ready' ||
            visitState.status === 'ready' ||
            linkState.status === 'ready'
          ? 'ready'
          : 'loading';

  const openPollsCount = polls.filter((p) => p.status === 'open').length;
  const openRoomsCount = rooms.filter((r) => r.status === 'open').length;

  const copy = {
    eyebrow:
      lang === 'en'
        ? 'Private administrator area'
        : lang === 'es'
          ? 'Área privada de administrador'
          : 'Área privada de administrador',
    title:
      lang === 'en'
        ? 'Admin Panel'
        : lang === 'es'
          ? 'Panel de Admin'
          : 'Painel de Admin',
    subtitle:
      lang === 'en'
        ? 'Only visible when signed in as administrator.'
        : lang === 'es'
          ? 'Solo visible al iniciar sesión como administrador.'
          : 'Apenas visível quando inicias sessão como administrador.',
    refreshAll:
      lang === 'en'
        ? 'Refresh all'
        : lang === 'es'
          ? 'Actualizar todo'
          : 'Atualizar tudo',
    managePolls:
      lang === 'en'
        ? 'Polls'
        : lang === 'es'
          ? 'Encuestas'
          : 'Sondagens',
    signOut:
      lang === 'en'
        ? 'Sign out'
        : lang === 'es'
          ? 'Cerrar sesión'
          : 'Terminar sessão',
    tabs: {
      overview: lang === 'en' ? 'Overview' : lang === 'es' ? 'Resumen' : 'Resumo',
      stats: lang === 'en' ? 'Analytics' : lang === 'es' ? 'Estadísticas' : 'Estatísticas',
      community: lang === 'en' ? 'Community' : lang === 'es' ? 'Comunidad' : 'Comunidade',
      system: lang === 'en' ? 'GPS & System' : lang === 'es' ? 'GPS y Sistema' : 'GPS & Sistema',
    },
  };

  const tabItems: Array<{
    id: AdminSubTab;
    label: string;
    icon: React.FC<{ className?: string }>;
    badge?: string;
  }> = [
    { id: 'overview', label: copy.tabs.overview, icon: LayoutDashboard },
    { id: 'stats', label: copy.tabs.stats, icon: BarChart3 },
    {
      id: 'community',
      label: copy.tabs.community,
      icon: MessageSquare,
      badge: pollsLoaded ? String(openPollsCount) : undefined,
    },
    {
      id: 'system',
      label: copy.tabs.system,
      icon: Radio,
      badge: roomsLoaded && openRoomsCount > 0 ? String(openRoomsCount) : undefined,
    },
  ];

  return (
    <div className="max-w-5xl mx-auto w-full flex flex-col gap-4">
      <section className="rounded-3xl border border-[#f5d04e]/35 bg-[var(--md-surface-container)] p-5 sm:p-6 flex flex-col gap-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex items-start gap-3 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-[#f5d04e]/18 border border-[#f5d04e]/45 text-[#f5d04e] flex items-center justify-center shrink-0">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2 text-[11px] font-semibold">
                <span className="text-[#f5d04e]">{copy.eyebrow}</span>
                <span className="font-mono text-[10px] text-[var(--md-on-surface-variant)]">
                  · v{APP_VERSION} · {firebaseConfig.projectId}
                </span>
              </div>
              <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-[var(--md-on-surface)]">
                {copy.title}
              </h1>
              <p className="text-xs text-[var(--md-on-surface-variant)] mt-0.5 leading-relaxed">
                {copy.subtitle}
              </p>
              {user.email && (
                <p className="text-[11px] font-mono text-[#74b4ed] mt-1 truncate">
                  {user.email}
                </p>
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              disabled={refreshingAll}
              onClick={() => void handleRefreshAll()}
              className="min-h-[40px] px-3 rounded-xl bg-[var(--md-surface-container-low)] border border-[var(--md-outline-variant)] text-xs font-semibold text-[var(--md-on-surface)] hover:bg-[var(--md-surface-container-high)] disabled:opacity-60 inline-flex items-center gap-1.5 cursor-pointer transition-colors"
            >
              <RefreshCw
                className={`w-3.5 h-3.5 text-[#f2cc4d] ${refreshingAll ? 'animate-spin' : ''}`}
              />
              <span className="hidden sm:inline">{copy.refreshAll}</span>
            </button>
            <button
              type="button"
              onClick={onOpenPolls}
              className="min-h-[40px] px-3.5 rounded-xl bg-[var(--md-primary)] text-[var(--md-on-primary)] text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer hover:brightness-105 transition"
            >
              <BarChart3 className="w-3.5 h-3.5" />
              <span>{copy.managePolls}</span>
            </button>
            <button
              type="button"
              onClick={onSignOut}
              className="min-h-[40px] px-3.5 rounded-xl bg-[var(--md-surface-container-low)] border border-[var(--md-outline-variant)] text-xs font-semibold text-[var(--md-on-surface)] hover:bg-[var(--md-surface-container-high)] inline-flex items-center gap-1.5 cursor-pointer transition-colors"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>{copy.signOut}</span>
            </button>
          </div>
        </div>

        {/* Clean 4-Tab Segmented Navigation */}
        <div
          role="tablist"
          aria-label={copy.title}
          className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-3 border-t border-[var(--md-outline-variant)]/50"
        >
          {tabItems.map(({ id, label, icon: Icon, badge }) => {
            const active = activeSubTab === id;
            return (
              <button
                key={id}
                role="tab"
                type="button"
                aria-selected={active}
                onClick={() => setActiveSubTab(id)}
                className={`min-h-[42px] px-3 rounded-xl text-xs font-bold inline-flex items-center justify-center gap-1.5 border cursor-pointer transition-all ${
                  active
                    ? 'bg-[#f5d04e]/18 border-[#f5d04e]/60 text-[#f5d04e] shadow-[0_0_16px_rgba(245,208,78,0.12)]'
                    : 'bg-[var(--md-surface-container-low)] border-[var(--md-outline-variant)]/80 text-[var(--md-on-surface-variant)] hover:text-[var(--md-on-surface)] hover:border-[#74b4ed]/40'
                }`}
              >
                <Icon className="w-3.5 h-3.5 shrink-0" />
                <span className="truncate">{label}</span>
                {badge !== undefined && (
                  <span
                    className={`font-mono text-[10px] tabular-nums ${
                      active ? 'text-[#f5d04e]' : 'text-[#74b4ed]'
                    }`}
                  >
                    ({badge})
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </section>

      {/* Sub-tab 1: Overview */}
      {activeSubTab === 'overview' && (
        <div className="flex flex-col gap-4">
          <AdminKpiGrid
            installState={installState}
            visitState={visitState}
            linkState={linkState}
            polls={polls}
            pollsLoaded={pollsLoaded}
            rooms={rooms}
            roomsLoaded={roomsLoaded}
            facebookFollowers={facebookFollowers}
          />
          <AdminQuickActionsCard
            installState={installState}
            visitState={visitState}
            linkState={linkState}
            polls={polls}
            rooms={rooms}
            facebookFollowers={facebookFollowers}
            onNavigate={onNavigate}
          />
        </div>
      )}

      {/* Sub-tab 2: Analytics */}
      {activeSubTab === 'stats' && (
        <div className="flex flex-col gap-4">
          <InstallCounterCard />
          <VisitsDashboardCard />
          <LinkClicksCard />
          <AdminConversionCard
            installState={installState}
            visitState={visitState}
            linkState={linkState}
          />
          <AdminExportCard
            installState={installState}
            visitState={visitState}
            linkState={linkState}
            polls={polls}
            rooms={rooms}
          />
        </div>
      )}

      {/* Sub-tab 3: Community (Chat listener only mounts when this sub-tab is active) */}
      {activeSubTab === 'community' && (
        <div className="flex flex-col gap-4">
          <AdminFacebookCard />
          <AdminPollsCard
            polls={polls}
            loading={pollsLoading}
            error={pollsError}
            onRefresh={() => void refreshPolls()}
            onOpenPollsView={onOpenPolls}
            defaultOpen
          />
          <AdminChatModerationCard
            onOpenChatView={onNavigate ? () => onNavigate('chat') : undefined}
          />
        </div>
      )}

      {/* Sub-tab 4: GPS & System */}
      {activeSubTab === 'system' && (
        <div className="flex flex-col gap-4">
          <AdminGpsRoomsCard
            rooms={rooms}
            loading={roomsLoading}
            error={roomsError}
            onRefresh={() => void refreshRooms()}
            defaultOpen
          />
          <AdminSystemCard dbStatus={dbStatus} defaultOpen />
        </div>
      )}
    </div>
  );
};
