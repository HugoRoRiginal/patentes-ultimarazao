import React, { useState } from 'react';
import {
  AlertCircle,
  BarChart3,
  ExternalLink,
  Lock,
  Plus,
  RefreshCw,
  Trash2,
  Unlock,
  X,
} from 'lucide-react';
import {
  createCommunityPoll,
  deleteCommunityPoll,
  setPollStatus,
  type PollView,
} from '../../services/polls';
import { CollapsibleCard } from '../CollapsibleCard';
import { useI18n } from '../../i18n/I18nContext';

interface AdminPollsCardProps {
  polls: PollView[];
  loading: boolean;
  error: string | null;
  onRefresh: () => void;
  onOpenPollsView: () => void;
  defaultOpen?: boolean;
}

export const AdminPollsCard: React.FC<AdminPollsCardProps> = ({
  polls,
  loading,
  error,
  onRefresh,
  onOpenPollsView,
  defaultOpen = false,
}) => {
  const { lang, locale } = useI18n();
  const [busyId, setBusyId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [showCreate, setShowCreate] = useState(false);
  const [statusFilter, setStatusFilter] = useState<'all' | 'open' | 'closed'>('all');
  const [question, setQuestion] = useState('');
  const [sourceNote, setSourceNote] = useState('');
  const [options, setOptions] = useState<string[]>(['', '']);
  const [creating, setCreating] = useState(false);

  const openCount = polls.filter((p) => p.status === 'open').length;
  const closedCount = polls.length - openCount;
  const totalVotes = polls.reduce(
    (sum, p) => sum + p.options.reduce((s, o) => s + o.totalVotes, 0),
    0
  );
  const visiblePolls = polls.filter((p) =>
    statusFilter === 'all' ? true : p.status === statusFilter
  );

  const handleToggleStatus = async (poll: PollView) => {
    setActionError(null);
    setBusyId(poll.id);
    try {
      await setPollStatus(poll, poll.status === 'open' ? 'closed' : 'open');
      onRefresh();
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Não foi possível atualizar a sondagem.');
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (poll: PollView) => {
    setActionError(null);
    setBusyId(poll.id);
    try {
      await deleteCommunityPoll(poll);
      setConfirmDeleteId(null);
      onRefresh();
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Não foi possível apagar a sondagem.');
    } finally {
      setBusyId(null);
    }
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setActionError(null);
    setCreating(true);
    try {
      await createCommunityPoll({
        question,
        sourceNote,
        options,
      });
      setQuestion('');
      setSourceNote('');
      setOptions(['', '']);
      setShowCreate(false);
      onRefresh();
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Não foi possível criar a sondagem.');
    } finally {
      setCreating(false);
    }
  };

  const copy = {
    title:
      lang === 'en'
        ? 'Polls summary & quick actions'
        : lang === 'es'
          ? 'Resumen y gestión de encuestas'
          : 'Resumo e gestão rápida de sondagens',
    subtitle:
      lang === 'en'
        ? 'Open, close, delete or create community polls right from here.'
        : lang === 'es'
          ? 'Abre, cierra, elimina o crea encuestas desde aquí.'
          : 'Abre, fecha, apaga ou cria novas sondagens sem sair da aba Admin.',
    open: lang === 'en' ? 'Open' : lang === 'es' ? 'Abierta' : 'Aberta',
    closed: lang === 'en' ? 'Closed' : lang === 'es' ? 'Cerrada' : 'Encerrada',
    closeBtn: lang === 'en' ? 'Close' : lang === 'es' ? 'Cerrar' : 'Fechar',
    reopenBtn: lang === 'en' ? 'Reopen' : lang === 'es' ? 'Reabrir' : 'Reabrir',
    deleteBtn: lang === 'en' ? 'Delete' : lang === 'es' ? 'Eliminar' : 'Apagar',
    confirmBtn: lang === 'en' ? 'Confirm' : lang === 'es' ? 'Confirmar' : 'Confirmar',
    cancelBtn: lang === 'en' ? 'Cancel' : lang === 'es' ? 'Cancelar' : 'Cancelar',
    newPoll: lang === 'en' ? 'New poll' : lang === 'es' ? 'Nueva encuesta' : 'Nova sondagem',
    fullView: lang === 'en' ? 'Full view' : lang === 'es' ? 'Vista completa' : 'Vista completa',
    votes: lang === 'en' ? 'votes' : lang === 'es' ? 'votos' : 'votos',
    leader: lang === 'en' ? 'Leading' : lang === 'es' ? 'Líder' : 'Mais votada',
    qPlaceholder:
      lang === 'en'
        ? 'Poll question...'
        : lang === 'es'
          ? 'Pregunta de la encuesta...'
          : 'Pergunta da sondagem...',
    notePlaceholder:
      lang === 'en'
        ? 'Optional note...'
        : lang === 'es'
          ? 'Nota opcional...'
          : 'Nota opcional (ex.: origem dos votos)...',
    optPlaceholder:
      lang === 'en' ? 'Option' : lang === 'es' ? 'Opción' : 'Opção',
    addOption:
      lang === 'en' ? 'Add option' : lang === 'es' ? 'Añadir opción' : 'Adicionar opção',
    createSubmit:
      lang === 'en' ? 'Publish poll' : lang === 'es' ? 'Publicar encuesta' : 'Publicar sondagem',
  };

  return (
    <CollapsibleCard
      className="!rounded-3xl !border-[#74b4ed]/30 shadow-md"
      icon={
        <div className="w-9 h-9 rounded-xl bg-[var(--md-primary-container)] text-[var(--md-on-primary-container)] flex items-center justify-center">
          <BarChart3 className="w-4 h-4" />
        </div>
      }
      title={copy.title}
      subtitle={copy.subtitle}
      badge={
        <span className="font-mono text-[10.5px] font-bold tabular-nums text-[#f5d04e]">
          {openCount}/{polls.length}
        </span>
      }
      headerRight={
        <button
          type="button"
          onClick={onRefresh}
          disabled={loading}
          aria-label={lang === 'en' ? 'Refresh polls' : 'Atualizar sondagens'}
          className="min-h-[34px] px-2.5 py-1 rounded-xl bg-[var(--md-surface-container-low)] border border-[var(--md-outline-variant)] text-xs font-semibold text-[var(--md-on-surface)] hover:bg-[var(--md-surface-container-high)] disabled:opacity-60 inline-flex items-center gap-1.5 cursor-pointer transition-colors"
        >
          <RefreshCw className={`w-3.5 h-3.5 text-[#f2cc4d] ${loading ? 'animate-spin' : ''}`} />
        </button>
      }
      defaultOpen={defaultOpen}
      bodyClassName="flex flex-col gap-3"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <div className="flex flex-wrap items-center gap-3 text-[var(--md-on-surface-variant)] tabular-nums">
          <span>
            <strong className="text-emerald-300 font-mono">{openCount}</strong>{' '}
            {copy.open.toLowerCase()}
          </span>
          <span>
            <strong className="text-[var(--md-on-surface)] font-mono">{closedCount}</strong>{' '}
            {copy.closed.toLowerCase()}
          </span>
          <span>
            <strong className="text-[#f5d04e] font-mono">
              {totalVotes.toLocaleString(locale)}
            </strong>{' '}
            {copy.votes}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setShowCreate((prev) => !prev)}
            className="min-h-[34px] px-3 rounded-xl bg-[var(--md-primary)] text-[var(--md-on-primary)] text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer hover:brightness-105 transition"
          >
            {showCreate ? <X className="w-3.5 h-3.5" /> : <Plus className="w-3.5 h-3.5" />}
            <span>{showCreate ? copy.cancelBtn : copy.newPoll}</span>
          </button>
          <button
            type="button"
            onClick={onOpenPollsView}
            className="min-h-[34px] px-3 rounded-xl bg-[var(--md-surface-container-low)] border border-[var(--md-outline-variant)] text-xs font-semibold text-[var(--md-on-surface)] hover:bg-[var(--md-surface-container-high)] inline-flex items-center gap-1.5 cursor-pointer transition-colors"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">{copy.fullView}</span>
          </button>
        </div>
      </div>

      {(error || actionError) && (
        <div className="rounded-xl bg-rose-500/15 border border-rose-400/35 px-3 py-2 text-xs text-rose-200 flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{actionError || error}</span>
        </div>
      )}

      {showCreate && (
        <form
          onSubmit={handleCreate}
          className="rounded-2xl bg-[var(--md-surface-container-low)] border border-[#f5d04e]/35 p-3.5 flex flex-col gap-2.5"
        >
          <input
            type="text"
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            maxLength={160}
            required
            placeholder={copy.qPlaceholder}
            className="w-full min-h-[40px] rounded-xl bg-[var(--md-surface)] border border-[var(--md-outline-variant)] px-3 text-xs text-[var(--md-on-surface)] placeholder:text-[var(--md-on-surface-variant)]/70 focus:outline-none focus:border-[#f5d04e]"
          />
          <input
            type="text"
            value={sourceNote}
            onChange={(e) => setSourceNote(e.target.value)}
            maxLength={140}
            placeholder={copy.notePlaceholder}
            className="w-full min-h-[38px] rounded-xl bg-[var(--md-surface)] border border-[var(--md-outline-variant)] px-3 text-xs text-[var(--md-on-surface)] placeholder:text-[var(--md-on-surface-variant)]/70 focus:outline-none focus:border-[#74b4ed]"
          />
          <div className="flex flex-col gap-2">
            {options.map((opt, idx) => (
              <div key={idx} className="flex items-center gap-2">
                <input
                  type="text"
                  value={opt}
                  onChange={(e) =>
                    setOptions((prev) =>
                      prev.map((item, i) => (i === idx ? e.target.value : item))
                    )
                  }
                  maxLength={100}
                  placeholder={`${copy.optPlaceholder} ${idx + 1}`}
                  className="flex-1 min-h-[38px] rounded-xl bg-[var(--md-surface)] border border-[var(--md-outline-variant)] px-3 text-xs text-[var(--md-on-surface)] placeholder:text-[var(--md-on-surface-variant)]/70 focus:outline-none focus:border-[#74b4ed]"
                />
                {options.length > 2 && (
                  <button
                    type="button"
                    onClick={() => setOptions((prev) => prev.filter((_, i) => i !== idx))}
                    aria-label={copy.deleteBtn}
                    className="min-h-[38px] min-w-[38px] rounded-xl border border-[var(--md-outline-variant)] text-[var(--md-on-surface-variant)] hover:text-rose-300 flex items-center justify-center cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            ))}
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
            {options.length < 6 ? (
              <button
                type="button"
                onClick={() => setOptions((prev) => [...prev, ''])}
                className="min-h-[34px] px-2.5 rounded-xl border border-[var(--md-outline-variant)] text-xs font-semibold text-[#74b4ed] hover:bg-[var(--md-surface-container)] inline-flex items-center gap-1 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>{copy.addOption}</span>
              </button>
            ) : (
              <span />
            )}
            <button
              type="submit"
              disabled={creating}
              className="min-h-[38px] px-4 rounded-xl bg-[var(--md-primary)] text-[var(--md-on-primary)] text-xs font-bold disabled:opacity-60 cursor-pointer"
            >
              {creating ? '...' : copy.createSubmit}
            </button>
          </div>
        </form>
      )}

      <div className="flex items-center gap-1.5">
        {(['all', 'open', 'closed'] as const).map((status) => (
          <button
            key={status}
            type="button"
            onClick={() => setStatusFilter(status)}
            className={`min-h-[32px] px-2.5 rounded-xl text-[11px] font-semibold border cursor-pointer transition-colors ${
              statusFilter === status
                ? 'bg-[#f5d04e]/18 border-[#f5d04e]/55 text-[#f5d04e]'
                : 'bg-[var(--md-surface-container-low)] border-[var(--md-outline-variant)] text-[var(--md-on-surface-variant)] hover:text-[var(--md-on-surface)]'
            }`}
          >
            {status === 'all'
              ? lang === 'en'
                ? 'All'
                : lang === 'es'
                  ? 'Todas'
                  : 'Todas'
              : status === 'open'
                ? copy.open
                : copy.closed}
          </button>
        ))}
      </div>

      <div className="flex flex-col gap-2.5">
        {visiblePolls.map((poll) => {
          const pollVotes = poll.options.reduce((s, o) => s + o.totalVotes, 0);
          const leading = [...poll.options].sort((a, b) => b.totalVotes - a.totalVotes)[0];
          const isBusy = busyId === poll.id;
          const confirmingDelete = confirmDeleteId === poll.id;

          return (
            <div
              key={poll.id}
              className="rounded-2xl bg-[var(--md-surface-container-low)] border border-[var(--md-outline-variant)] p-3.5 flex flex-col gap-2.5"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <div className="text-xs font-bold text-[var(--md-on-surface)] leading-snug">
                    {poll.question}
                  </div>
                  <div className="mt-1 flex flex-wrap items-center gap-2 text-[11px] text-[var(--md-on-surface-variant)]">
                    <span
                      className={`font-semibold ${
                        poll.status === 'open' ? 'text-emerald-300' : 'text-[var(--md-on-surface-variant)]'
                      }`}
                    >
                      {poll.status === 'open' ? copy.open : copy.closed}
                    </span>
                    <span className="font-mono tabular-nums text-[#f5d04e]">
                      {pollVotes.toLocaleString(locale)} {copy.votes}
                    </span>
                    {leading && leading.totalVotes > 0 && (
                      <span className="truncate max-w-[200px]">
                        · {copy.leader}: {leading.label}
                      </span>
                    )}
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  disabled={isBusy}
                  onClick={() => void handleToggleStatus(poll)}
                  className="min-h-[34px] px-3 rounded-xl bg-[var(--md-surface-container)] border border-[var(--md-outline-variant)] text-[11px] font-semibold text-[var(--md-on-surface)] hover:bg-[var(--md-surface-container-high)] disabled:opacity-50 inline-flex items-center gap-1.5 cursor-pointer"
                >
                  {poll.status === 'open' ? (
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

                {!poll.isBuiltIn &&
                  (confirmingDelete ? (
                    <>
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => void handleDelete(poll)}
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
                      onClick={() => setConfirmDeleteId(poll.id)}
                      className="min-h-[34px] px-3 rounded-xl border border-rose-400/35 text-[11px] font-semibold text-rose-200 hover:bg-rose-500/15 disabled:opacity-50 inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>{copy.deleteBtn}</span>
                    </button>
                  ))}
              </div>
            </div>
          );
        })}
      </div>
    </CollapsibleCard>
  );
};
