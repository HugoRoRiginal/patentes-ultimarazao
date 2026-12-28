import React, { useCallback, useEffect, useState } from 'react';
import type { User } from 'firebase/auth';
import { BarChart3, LogOut, RefreshCw, ShieldCheck } from 'lucide-react';
import { InstallCounterCard } from './InstallCounterCard';
import { VisitsDashboardCard } from './VisitsDashboardCard';
import { LinkClicksCard } from './LinkClicksCard';
import { AdminKpiGrid } from './admin/AdminKpiGrid';
import { AdminConversionCard } from './admin/AdminConversionCard';
import { AdminPollsCard } from './admin/AdminPollsCard';
import { AdminGpsRoomsCard } from './admin/AdminGpsRoomsCard';
import { AdminExportCard } from './admin/AdminExportCard';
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
import { useI18n } from '../i18n/I18nContext';

interface AdminViewProps {
  user: User;
  onSignOut: () => void;
  onOpenPolls: () => void;
}

export const AdminView: React.FC<AdminViewProps> = ({
  user,
  onSignOut,
  onOpenPolls,
}) => {
  const { lang } = useI18n();

  const [installState, setInstallState] = useState<InstallStatsSnapshot>(
    getInstallStatsState
  );
  const [visitState, setVisitState] = useState<VisitStatsSnapshot>(
    getVisitStatsState
  );
  const [linkState, setLinkState] = useState<LinkClicksSnapshot>(
    getLinkClicksState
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
    void refreshPolls();
    void refreshRooms();
    return () => {
      unsubInstall();
      unsubVisit();
      unsubLinks();
    };
  }, [refreshPolls, refreshRooms]);

  const handleRefreshAll = async () => {
    setRefreshingAll(true);
    try {
      await Promise.allSettled([
        fetchInstallCount(),
        fetchVisitStats(),
        fetchLinkClicks(),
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
  };

  return (
    <div className="max-w-4xl mx-auto w-full flex flex-col gap-4">
      <section className="rounded-3xl border border-[#f5d04e]/35 bg-[var(--md-surface-container)] p-5 sm:p-6 flex flex-col gap-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex items-start gap-3 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-[#f5d04e]/18 border border-[#f5d04e]/45 text-[#f5d04e] flex items-center justify-center shrink-0">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <div className="text-[11px] font-semibold text-[#f5d04e]">
                {copy.eyebrow}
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
      </section>

      {/* 1. Resumo rápido (KPIs no topo) */}
      <AdminKpiGrid
        installState={installState}
        visitState={visitState}
        linkState={linkState}
        polls={polls}
        pollsLoaded={pollsLoaded}
        rooms={rooms}
        roomsLoaded={roomsLoaded}
      />

      {/* Métricas detalhadas já existentes */}
      <InstallCounterCard />
      <VisitsDashboardCard />
      <LinkClicksCard />

      {/* 6. Taxa de conversão e desempenho por origem */}
      <AdminConversionCard
        installState={installState}
        visitState={visitState}
        linkState={linkState}
      />

      {/* 2. Resumo e gestão rápida de Sondagens */}
      <AdminPollsCard
        polls={polls}
        loading={pollsLoading}
        error={pollsError}
        onRefresh={() => void refreshPolls()}
        onOpenPollsView={onOpenPolls}
      />

      {/* 3. Salas GPS ativas */}
      <AdminGpsRoomsCard
        rooms={rooms}
        loading={roomsLoading}
        error={roomsError}
        onRefresh={() => void refreshRooms()}
      />

      {/* 4. Exportar relatório (CSV / JSON) */}
      <AdminExportCard
        installState={installState}
        visitState={visitState}
        linkState={linkState}
        polls={polls}
        rooms={rooms}
      />

      {/* 5. Estado e manutenção da App */}
      <AdminSystemCard dbStatus={dbStatus} />
    </div>
  );
};
