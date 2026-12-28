import React, { useState } from 'react';
import {
  AlertCircle,
  Lock,
  Radio,
  RefreshCw,
  Trash2,
  Unlock,
  Users,
} from 'lucide-react';
import {
  deleteGpsRoom,
  formatRelativeAge,
  setGpsRoomStatus,
} from '../../services/gpsSquad';
import type { AdminGpsRoomSummary } from '../../services/adminRooms';
import { CollapsibleCard } from '../CollapsibleCard';
import { useI18n } from '../../i18n/I18nContext';

interface AdminGpsRoomsCardProps {
  rooms: AdminGpsRoomSummary[];
  loading: boolean;
  error: string | null;
  onRefresh: () => void;
}

export const AdminGpsRoomsCard: React.FC<AdminGpsRoomsCardProps> = ({
  rooms,
  loading,
  error,
  onRefresh,
}) => {
  const { lang } = useI18n();
  const [busyId, setBusyId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  const openCount = rooms.filter((r) => r.status === 'open').length;
  const nowMs = Date.now();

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

  const copy = {
    title:
      lang === 'en'
        ? 'Active GPS rooms'
        : lang === 'es'
          ? 'Salas GPS activas'
          : 'Salas GPS ativas',
    subtitle:
      lang === 'en'
        ? 'Inspect team rooms, member counts and close or remove old rooms.'
        : lang === 'es'
          ? 'Consulta salas de equipo, miembros y cierra o elimina salas antiguas.'
          : 'Vê as salas de equipa criadas, número de membros e fecha ou remove salas antigas.',
    empty:
      lang === 'en'
        ? 'No GPS rooms created yet.'
        : lang === 'es'
          ? 'Todavía no hay salas GPS creadas.'
          : 'Ainda não existem salas GPS criadas.',
    open: lang === 'en' ? 'Open' : lang === 'es' ? 'Abierta' : 'Ativa',
    closed: lang === 'en' ? 'Closed' : lang === 'es' ? 'Cerrada' : 'Encerrada',
    closeBtn: lang === 'en' ? 'Close' : lang === 'es' ? 'Cerrar' : 'Fechar',
    reopenBtn: lang === 'en' ? 'Reopen' : lang === 'es' ? 'Reabrir' : 'Reabrir',
    deleteBtn: lang === 'en' ? 'Delete' : lang === 'es' ? 'Eliminar' : 'Apagar',
    confirmBtn: lang === 'en' ? 'Confirm' : lang === 'es' ? 'Confirmar' : 'Confirmar',
    cancelBtn: lang === 'en' ? 'Cancel' : lang === 'es' ? 'Cancelar' : 'Cancelar',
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
          {openCount}/{rooms.length}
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
      defaultOpen={false}
      bodyClassName="flex flex-col gap-3"
    >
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
      ) : (
        <div className="flex flex-col gap-2.5">
          {rooms.map((room) => {
            const isBusy = busyId === room.id;
            const confirmingDelete = confirmDeleteId === room.id;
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
