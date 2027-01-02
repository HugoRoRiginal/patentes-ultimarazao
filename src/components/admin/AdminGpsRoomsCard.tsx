import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  Check,
  Copy,
  Lock,
  Radio,
  RefreshCw,
  Search,
  Trash2,
  Unlock,
  Users,
  X,
} from 'lucide-react';
import {
  deleteGpsRoom,
  formatRelativeAge,
  setGpsRoomStatus,
} from '../../services/gpsSquad';
import type { AdminGpsRoomSummary } from '../../services/adminRooms';
import { APP_OFFICIAL_ORIGIN } from '../../data/community';
import { CollapsibleCard } from '../CollapsibleCard';
import { useI18n } from '../../i18n/I18nContext';

interface AdminGpsRoomsCardProps {
  rooms: AdminGpsRoomSummary[];
  loading: boolean;
  error: string | null;
  onRefresh: () => void;
  defaultOpen?: boolean;
}

export const AdminGpsRoomsCard: React.FC<AdminGpsRoomsCardProps> = ({
  rooms,
  loading,
  error,
  onRefresh,
  defaultOpen = false,
}) => {
  const { lang } = useI18n();
  const [busyId, setBusyId] = useState<string | null>(null);
  const [bulkBusy, setBulkBusy] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [confirmBulkDeleteClosed, setConfirmBulkDeleteClosed] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'open' | 'closed'>('all');

  const openCount = rooms.filter((r) => r.status === 'open').length;
  const closedRooms = rooms.filter((r) => r.status === 'closed');
  const emptyOpenRooms = rooms.filter(
    (r) => r.status === 'open' && r.memberCount === 0
  );
  const totalMembers = rooms.reduce((sum, r) => sum + (r.memberCount ?? 0), 0);
  const nowMs = Date.now();

  const filteredRooms = useMemo(() => {
    const q = search.trim().toLowerCase();
    return rooms.filter((room) => {
      if (statusFilter !== 'all' && room.status !== statusFilter) return false;
      if (!q) return true;
      return (
        room.name.toLowerCase().includes(q) ||
        room.id.toLowerCase().includes(q)
      );
    });
  }, [rooms, search, statusFilter]);

  const handleToggleStatus = async (room: AdminGpsRoomSummary) => {
    setActionError(null);
    setBusyId(room.id);
    try {
      await setGpsRoomStatus(room.id, room.status === 'open' ? 'closed' : 'open');
      onRefresh();
    } catch {
      setActionError(
        lang === 'en'
          ? 'Could not update room status.'
          : 'Não foi possível alterar o estado da sala.'
      );
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (room: AdminGpsRoomSummary) => {
    setActionError(null);
    setBusyId(room.id);
    try {
      await deleteGpsRoom(room.id);
      setConfirmDeleteId(null);
      onRefresh();
    } catch {
      setActionError(
        lang === 'en'
          ? 'Could not delete this room.'
          : 'Não foi possível apagar esta sala.'
      );
    } finally {
      setBusyId(null);
    }
  };

  const handleCloseEmptyOpen = async () => {
    if (emptyOpenRooms.length === 0) return;
    setActionError(null);
    setBulkBusy(true);
    try {
      await Promise.allSettled(
        emptyOpenRooms.map((room) => setGpsRoomStatus(room.id, 'closed'))
      );
      onRefresh();
    } finally {
      setBulkBusy(false);
    }
  };

  const handleDeleteAllClosed = async () => {
    if (closedRooms.length === 0) return;
    setActionError(null);
    setBulkBusy(true);
    try {
      await Promise.allSettled(closedRooms.map((room) => deleteGpsRoom(room.id)));
      setConfirmBulkDeleteClosed(false);
      onRefresh();
    } finally {
      setBulkBusy(false);
    }
  };

  const handleCopyInviteLink = async (room: AdminGpsRoomSummary) => {
    const inviteUrl = `${APP_OFFICIAL_ORIGIN}/?tab=tools&tool=radar&room=${encodeURIComponent(room.id)}`;
    try {
      await navigator.clipboard.writeText(inviteUrl);
      setCopiedId(room.id);
      window.setTimeout(() => setCopiedId((prev) => (prev === room.id ? null : prev)), 2000);
    } catch {
      // ignore clipboard errors
    }
  };

  const copy = {
    title:
      lang === 'en'
        ? 'Active GPS rooms'
        : lang === 'es'
          ? 'Salas GPS activas'
          : 'Salas GPS ativas',
    subtitle:
      lang === 'en'
        ? 'Filter team rooms, copy invite links and close or remove old rooms.'
        : lang === 'es'
          ? 'Filtra salas de equipo, copia enlaces de invitación y limpia salas antiguas.'
          : 'Filtra salas de equipa, copia convites e fecha ou remove salas antigas.',
    empty:
      lang === 'en'
        ? 'No GPS rooms created yet.'
        : lang === 'es'
          ? 'Todavía no hay salas GPS creadas.'
          : 'Ainda não existem salas GPS criadas.',
    noMatch:
      lang === 'en'
        ? 'No rooms match this filter.'
        : lang === 'es'
          ? 'Ninguna sala coincide con el filtro.'
          : 'Nenhuma sala encontrada para este filtro.',
    searchPh:
      lang === 'en'
        ? 'Search by name or code...'
        : lang === 'es'
          ? 'Buscar por nombre o código...'
          : 'Pesquisar por nome ou código...',
    all: lang === 'en' ? 'All' : lang === 'es' ? 'Todas' : 'Todas',
    open: lang === 'en' ? 'Open' : lang === 'es' ? 'Abierta' : 'Ativa',
    closed: lang === 'en' ? 'Closed' : lang === 'es' ? 'Cerrada' : 'Encerrada',
    closeBtn: lang === 'en' ? 'Close' : lang === 'es' ? 'Cerrar' : 'Fechar',
    reopenBtn: lang === 'en' ? 'Reopen' : lang === 'es' ? 'Reabrir' : 'Reabrir',
    deleteBtn: lang === 'en' ? 'Delete' : lang === 'es' ? 'Eliminar' : 'Apagar',
    confirmBtn: lang === 'en' ? 'Confirm' : lang === 'es' ? 'Confirmar' : 'Confirmar',
    cancelBtn: lang === 'en' ? 'Cancel' : lang === 'es' ? 'Cancelar' : 'Cancelar',
    copyLink: lang === 'en' ? 'Invite' : lang === 'es' ? 'Enlace' : 'Convite',
    copied: lang === 'en' ? 'Copied' : lang === 'es' ? 'Copiado' : 'Copiado',
    closeEmpty:
      lang === 'en'
        ? `Close empty (${emptyOpenRooms.length})`
        : lang === 'es'
          ? `Cerrar vacías (${emptyOpenRooms.length})`
          : `Fechar vazias (${emptyOpenRooms.length})`,
    deleteClosed:
      lang === 'en'
        ? `Delete closed (${closedRooms.length})`
        : lang === 'es'
          ? `Borrar cerradas (${closedRooms.length})`
          : `Limpar encerradas (${closedRooms.length})`,
    members: lang === 'en' ? 'members' : lang === 'es' ? 'miembros' : 'membros',
    member: lang === 'en' ? 'member' : lang === 'es' ? 'miembro' : 'membro',
  };

  return (
    <CollapsibleCard
      className="!rounded-3xl !border-[#74b4ed]/30 shadow-md"
      icon={
        <div className="w-9 h-9 rounded-xl bg-[var(--md-primary-container)] text-[var(--md-on-primary-container)] flex items-center justify-center">
          <Radio className="w-4 h-4" />
        </div>
      }
      title={copy.title}
      subtitle={copy.subtitle}
      badge={
        <span className="font-mono text-[10.5px] font-bold tabular-nums text-[#74b4ed]">
          {openCount}/{rooms.length} · {totalMembers}
        </span>
      }
      headerRight={
        <button
          type="button"
          onClick={onRefresh}
          disabled={loading}
          aria-label={lang === 'en' ? 'Refresh GPS rooms' : 'Atualizar salas GPS'}
          className="min-h-[34px] px-2.5 py-1 rounded-xl bg-[var(--md-surface-container-low)] border border-[var(--md-outline-variant)] text-xs font-semibold text-[var(--md-on-surface)] hover:bg-[var(--md-surface-container-high)] disabled:opacity-60 inline-flex items-center gap-1.5 cursor-pointer transition-colors"
        >
          <RefreshCw className={`w-3.5 h-3.5 text-[#f2cc4d] ${loading ? 'animate-spin' : ''}`} />
        </button>
      }
      defaultOpen={defaultOpen}
      bodyClassName="flex flex-col gap-3"
    >
      {/* Search, filter & bulk cleanup */}
      {rooms.length > 0 && (
        <div className="flex flex-col gap-2.5">
          <div className="flex flex-col sm:flex-row gap-2">
            <div className="relative flex-1">
              <Search className="w-3.5 h-3.5 text-[var(--md-on-surface-variant)] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={copy.searchPh}
                className="w-full min-h-[36px] pl-9 pr-8 rounded-xl bg-[var(--md-surface-container-low)] border border-[var(--md-outline-variant)] text-xs text-[var(--md-on-surface)] focus:outline-none focus:border-[#74b4ed]"
              />
              {search && (
                <button
                  type="button"
                  onClick={() => setSearch('')}
                  aria-label={copy.cancelBtn}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[var(--md-on-surface-variant)] hover:text-[var(--md-on-surface)] cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
            <div className="flex items-center gap-1.5 shrink-0">
              {(['all', 'open', 'closed'] as const).map((status) => (
                <button
                  key={status}
                  type="button"
                  onClick={() => setStatusFilter(status)}
                  className={`min-h-[36px] px-2.5 rounded-xl text-[11px] font-semibold border cursor-pointer transition-colors ${
                    statusFilter === status
                      ? 'bg-[#74b4ed]/20 border-[#74b4ed]/60 text-[#74b4ed]'
                      : 'bg-[var(--md-surface-container-low)] border-[var(--md-outline-variant)] text-[var(--md-on-surface-variant)] hover:text-[var(--md-on-surface)]'
                  }`}
                >
                  {status === 'all' ? copy.all : status === 'open' ? copy.open : copy.closed}
                </button>
              ))}
            </div>
          </div>

          {(emptyOpenRooms.length > 0 || closedRooms.length > 0) && (
            <div className="flex flex-wrap items-center gap-2">
              {emptyOpenRooms.length > 0 && (
                <button
                  type="button"
                  disabled={bulkBusy}
                  onClick={() => void handleCloseEmptyOpen()}
                  className="min-h-[32px] px-2.5 rounded-xl bg-[var(--md-surface-container-low)] border border-[#f5d04e]/35 text-[11px] font-semibold text-[#f5d04e] hover:bg-[#f5d04e]/10 disabled:opacity-50 inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Lock className="w-3 h-3" />
                  <span>{copy.closeEmpty}</span>
                </button>
              )}
              {closedRooms.length > 0 &&
                (confirmBulkDeleteClosed ? (
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      disabled={bulkBusy}
                      onClick={() => void handleDeleteAllClosed()}
                      className="min-h-[32px] px-2.5 rounded-xl bg-rose-500/85 text-white text-[11px] font-bold disabled:opacity-50 cursor-pointer"
                    >
                      {copy.confirmBtn} ({closedRooms.length})
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmBulkDeleteClosed(false)}
                      className="min-h-[32px] px-2 rounded-xl border border-[var(--md-outline-variant)] text-[11px] font-semibold text-[var(--md-on-surface-variant)] cursor-pointer"
                    >
                      {copy.cancelBtn}
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    disabled={bulkBusy}
                    onClick={() => setConfirmBulkDeleteClosed(true)}
                    className="min-h-[32px] px-2.5 rounded-xl border border-rose-400/35 text-[11px] font-semibold text-rose-200 hover:bg-rose-500/15 disabled:opacity-50 inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <Trash2 className="w-3 h-3" />
                    <span>{copy.deleteClosed}</span>
                  </button>
                ))}
            </div>
          )}
        </div>
      )}

      {(error || actionError) && (
        <div className="rounded-xl bg-rose-500/15 border border-rose-400/35 px-3 py-2 text-xs text-rose-200 flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{actionError || error}</span>
        </div>
      )}

      {loading && rooms.length === 0 ? (
        <div className="text-xs text-[var(--md-on-surface-variant)]">
          {lang === 'en' ? 'Loading rooms...' : 'A carregar salas...'}
        </div>
      ) : rooms.length === 0 ? (
        <div className="rounded-2xl bg-[var(--md-surface-container-low)] border border-[var(--md-outline-variant)] p-4 text-xs text-[var(--md-on-surface-variant)]">
          {copy.empty}
        </div>
      ) : filteredRooms.length === 0 ? (
        <div className="rounded-2xl bg-[var(--md-surface-container-low)] border border-[var(--md-outline-variant)] p-4 text-xs text-[var(--md-on-surface-variant)]">
          {copy.noMatch}
        </div>
      ) : (
        <div className="flex flex-col gap-2.5">
          {filteredRooms.map((room) => {
            const isBusy = busyId === room.id || bulkBusy;
            const confirmingDelete = confirmDeleteId === room.id;
            const isCopied = copiedId === room.id;
            const lastMs = room.updatedAtMs || room.createdAtMs;

            return (
              <div
                key={room.id}
                className="rounded-2xl bg-[var(--md-surface-container-low)] border border-[var(--md-outline-variant)] p-3.5 flex flex-col gap-2.5"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-xs font-bold text-[var(--md-on-surface)] truncate">
                        {room.name}
                      </span>
                      <span className="font-mono text-[10.5px] font-bold text-[#f5d04e]">
                        {room.id}
                      </span>
                    </div>
                    <div className="mt-1 flex flex-wrap items-center gap-2 text-[11px] text-[var(--md-on-surface-variant)]">
                      <span
                        className={`font-semibold ${
                          room.status === 'open' ? 'text-emerald-300' : 'text-[var(--md-on-surface-variant)]'
                        }`}
                      >
                        {room.status === 'open' ? copy.open : copy.closed}
                      </span>
                      <span className="inline-flex items-center gap-1 font-mono tabular-nums">
                        <Users className="w-3 h-3" />
                        {room.memberCount ?? '—'}{' '}
                        {room.memberCount === 1 ? copy.member : copy.members}
                      </span>
                      {lastMs > 0 && (
                        <span>· {formatRelativeAge(lastMs, nowMs, lang)}</span>
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => void handleCopyInviteLink(room)}
                    className="min-h-[34px] px-3 rounded-xl bg-[var(--md-surface-container)] border border-[var(--md-outline-variant)] text-[11px] font-semibold text-[#74b4ed] hover:bg-[var(--md-surface-container-high)] inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    {isCopied ? (
                      <Check className="w-3.5 h-3.5 text-emerald-300" />
                    ) : (
                      <Copy className="w-3.5 h-3.5" />
                    )}
                    <span>{isCopied ? copy.copied : copy.copyLink}</span>
                  </button>

                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={() => void handleToggleStatus(room)}
                    className="min-h-[34px] px-3 rounded-xl bg-[var(--md-surface-container)] border border-[var(--md-outline-variant)] text-[11px] font-semibold text-[var(--md-on-surface)] hover:bg-[var(--md-surface-container-high)] disabled:opacity-50 inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    {room.status === 'open' ? (
                      <>
                        <Lock className="w-3.5 h-3.5 text-[#f5d04e]" />
                        <span>{copy.closeBtn}</span>
                      </>
                    ) : (
                      <>
                        <Unlock className="w-3.5 h-3.5 text-emerald-300" />
                        <span>{copy.reopenBtn}</span>
                      </>
                    )}
                  </button>

                  {confirmingDelete ? (
                    <>
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => void handleDelete(room)}
                        className="min-h-[34px] px-3 rounded-xl bg-rose-500/85 text-white text-[11px] font-bold disabled:opacity-50 cursor-pointer"
                      >
                        {copy.confirmBtn}
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(null)}
                        className="min-h-[34px] px-2.5 rounded-xl border border-[var(--md-outline-variant)] text-[11px] font-semibold text-[var(--md-on-surface-variant)] cursor-pointer"
                      >
                        {copy.cancelBtn}
                      </button>
                    </>
                  ) : (
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => setConfirmDeleteId(room.id)}
                      className="min-h-[34px] px-3 rounded-xl border border-rose-400/35 text-[11px] font-semibold text-rose-200 hover:bg-rose-500/15 disabled:opacity-50 inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>{copy.deleteBtn}</span>
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </CollapsibleCard>
  );
};
