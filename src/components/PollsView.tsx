import React, { useCallback, useEffect, useState } from 'react';
import type { User } from 'firebase/auth';
import {
  AlertCircle,
  BarChart3,
  Check,
  CheckCircle2,
  Lock,
  LogIn,
  LogOut,
  Plus,
  RefreshCw,
  Send,
  ShieldCheck,
  Trash2,
  Unlock,
  WifiOff,
  X,
} from 'lucide-react';
import {
  addOptionToPoll,
  castPollVote,
  createCommunityPoll,
  deleteCommunityPoll,
  fetchPolls,
  isUserPollAdmin,
  setPollStatus,
  signInPollAdmin,
  signOutPollAdmin,
  subscribePollAuth,
  type PollsLoadStatus,
  type PollView,
} from '../services/polls';
import { useI18n } from '../i18n/I18nContext';
import { POLL_ADMIN_COPY } from '../i18n/contentTranslations';
import { localizeBuiltInOptionLabel, localizeBuiltInPollText } from '../data/polls';
import { CollapsibleCard } from './CollapsibleCard';

interface PollsViewProps {
  onOpenAdmin?: () => void;
}

export const PollsView: React.FC<PollsViewProps> = ({ onOpenAdmin }) => {
  const { t, lang, locale } = useI18n();
  const adminCopy = POLL_ADMIN_COPY[lang];
  const [polls, setPolls] = useState<PollView[]>([]);
  const [status, setStatus] = useState<PollsLoadStatus>('loading');
  const [userVotes, setUserVotes] = useState<Record<string, string>>({});
  const [lastSyncedAt, setLastSyncedAt] = useState<Date | null>(null);
  const [isRefreshing, setIsRefreshing] = useState(false);

  // Local pending selection before user taps "Enviar voto"
  const [selections, setSelections] = useState<Record<string, string>>({});
  const [submittingPollId, setSubmittingPollId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{
    pollId: string;
    tone: 'ok' | 'error';
    text: string;
  } | null>(null);

  // Admin state
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [authBusy, setAuthBusy] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  // New poll composer (Admin only)
  const [showCreator, setShowCreator] = useState(false);
  const [newQuestion, setNewQuestion] = useState('');
  const [newSourceNote, setNewSourceNote] = useState('');
  const [newOptions, setNewOptions] = useState<string[]>(['', '']);
  const [adminBusy, setAdminBusy] = useState(false);
  const [adminMessage, setAdminMessage] = useState<{
    tone: 'ok' | 'error';
    text: string;
  } | null>(null);

  // Add option inline (Admin only)
  const [addingOptionPollId, setAddingOptionPollId] = useState<string | null>(null);
  const [newOptionText, setNewOptionText] = useState('');
  const [confirmDeletePollId, setConfirmDeletePollId] = useState<string | null>(null);

  const isAdmin = isUserPollAdmin(currentUser);

  const loadPolls = useCallback(async () => {
    setIsRefreshing(true);
    const res = await fetchPolls();
    setPolls(res.polls);
    setStatus(res.status);
    setUserVotes(res.userVotes);
    if (res.lastSyncedAt) {
      setLastSyncedAt(res.lastSyncedAt);
    }
    setIsRefreshing(false);
  }, []);

  useEffect(() => {
    void loadPolls();
    const unsubAuth = subscribePollAuth((user) => {
      setCurrentUser(user);
    });
    return unsubAuth;
  }, [loadPolls]);

  const handleVote = async (poll: PollView) => {
    const selectedOptionId = selections[poll.id];
    if (!selectedOptionId) return;
    const option = poll.options.find((o) => o.id === selectedOptionId);
    if (!option) return;

    setSubmittingPollId(poll.id);
    setFeedback(null);

    const res = await castPollVote(poll, option);
    if (res.ok) {
      setUserVotes(res.userVotes);
      setSelections((prev) => {
        const next = { ...prev };
        delete next[poll.id];
        return next;
      });
      // Optimistically update counts right away, then sync from Firestore
      setPolls((prev) =>
        prev.map((p) => {
          if (p.id !== poll.id) return p;
          const nextOpts = p.options.map((o) =>
            o.id === option.id
              ? {
                  ...o,
                  appVotes: o.appVotes + 1,
                  totalVotes: o.totalVotes + 1,
                  existsInDb: true,
                }
              : o
          );
          return {
            ...p,
            options: nextOpts,
            totalVotes: nextOpts.reduce((sum, o) => sum + o.totalVotes, 0),
          };
        })
      );
      setFeedback({
        pollId: poll.id,
        tone: 'ok',
        text: t('polls.voteOk'),
      });
      void loadPolls();
    } else if (res.reason === 'already-voted') {
      setUserVotes(res.userVotes);
      setFeedback({
        pollId: poll.id,
        tone: 'error',
        text: t('polls.voteAlready'),
      });
    } else if (res.reason === 'closed') {
      setFeedback({
        pollId: poll.id,
        tone: 'error',
        text: t('polls.voteClosed'),
      });
    } else if (res.reason === 'offline') {
      setFeedback({
        pollId: poll.id,
        tone: 'error',
        text: t('polls.voteOffline'),
      });
    } else {
      setFeedback({
        pollId: poll.id,
        tone: 'error',
        text: t('polls.voteError'),
      });
    }

    setSubmittingPollId(null);
  };

  const handleAdminSignIn = async () => {
    setAuthBusy(true);
    setAuthError(null);
    try {
      const user = await signInPollAdmin();
      if (!isUserPollAdmin(user)) {
        setAuthError(t('polls.authDenied'));
      }
    } catch (error) {
      const msg = error instanceof Error ? error.message : '';
      if (!msg.includes('popup-closed-by-user')) {
        setAuthError(t('polls.authError'));
      }
    } finally {
      setAuthBusy(false);
    }
  };

  const handleAdminSignOut = async () => {
    setAuthBusy(true);
    setAuthError(null);
    setShowCreator(false);
    try {
      await signOutPollAdmin();
    } finally {
      setAuthBusy(false);
    }
  };

  const handleCreatePoll = async (e: React.FormEvent) => {
    e.preventDefault();
    setAdminBusy(true);
    setAdminMessage(null);
    try {
      await createCommunityPoll({
        question: newQuestion,
        sourceNote: newSourceNote,
        options: newOptions,
      });
      setNewQuestion('');
      setNewSourceNote('');
      setNewOptions(['', '']);
      setShowCreator(false);
      setAdminMessage({ tone: 'ok', text: 'Sondagem publicada para todos!' });
      await loadPolls();
    } catch (error) {
      setAdminMessage({
        tone: 'error',
        text:
          error instanceof Error
            ? error.message
            : 'Erro ao publicar a sondagem.',
      });
    } finally {
      setAdminBusy(false);
    }
  };

  const handleTogglePollStatus = async (poll: PollView) => {
    setAdminBusy(true);
    setAdminMessage(null);
    try {
      const next = poll.status === 'open' ? 'closed' : 'open';
      await setPollStatus(poll, next);
      await loadPolls();
    } catch {
      setAdminMessage({
        tone: 'error',
        text: 'Não foi possível alterar o estado da sondagem.',
      });
    } finally {
      setAdminBusy(false);
    }
  };

  const handleAddOption = async (poll: PollView) => {
    if (!newOptionText.trim()) return;
    setAdminBusy(true);
    setAdminMessage(null);
    try {
      await addOptionToPoll(poll, newOptionText);
      setNewOptionText('');
      setAddingOptionPollId(null);
      await loadPolls();
    } catch (error) {
      setAdminMessage({
        tone: 'error',
        text:
          error instanceof Error ? error.message : 'Erro ao adicionar opção.',
      });
    } finally {
      setAdminBusy(false);
    }
  };

  const handleDeletePoll = async (poll: PollView) => {
    setAdminBusy(true);
    setAdminMessage(null);
    try {
      await deleteCommunityPoll(poll);
      setConfirmDeletePollId(null);
      setAdminMessage({ tone: 'ok', text: 'Sondagem removida.' });
      await loadPolls();
    } catch {
      setAdminMessage({
        tone: 'error',
        text: 'Não foi possível remover a sondagem.',
      });
    } finally {
      setAdminBusy(false);
    }
  };

  const syncedTime = lastSyncedAt
    ? lastSyncedAt.toLocaleTimeString(locale, {
        hour: '2-digit',
        minute: '2-digit',
      })
    : null;

  return (
    <div className="max-w-3xl mx-auto w-full flex flex-col gap-6">
      {/* Header Card */}
      <section className="rounded-2xl border border-[var(--md-outline-variant)] bg-[var(--md-surface-container)] p-5 sm:p-6 flex flex-col gap-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex items-start gap-3 min-w-0 flex-1">
            <div className="w-10 h-10 rounded-xl bg-[var(--md-primary-container)] text-[var(--md-on-primary-container)] flex items-center justify-center shrink-0">
              <BarChart3 className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h1 className="text-xl font-bold text-[var(--md-on-surface)]">
                {t('polls.title')}
              </h1>
              <p className="text-xs text-[var(--md-on-surface-variant)] mt-0.5 leading-relaxed">
                {t('polls.subtitle')}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => void loadPolls()}
            disabled={isRefreshing}
            className="tap-snappy min-h-[40px] px-4 py-1.5 rounded-xl bg-[var(--md-surface-container-low)] border border-[var(--md-outline-variant)] text-xs font-semibold text-[var(--md-on-surface)] hover:bg-[var(--md-surface-container-high)] disabled:opacity-60 disabled:cursor-wait inline-flex items-center gap-1.5 cursor-pointer shrink-0"
          >
            <RefreshCw
              className={`w-3.5 h-3.5 text-[#f2cc4d] ${isRefreshing ? 'animate-spin' : ''}`}
            />
            {isRefreshing ? t('common.refreshing') : t('common.refresh')}
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs">
          {status === 'ready' && (
            <span className="inline-flex items-center gap-1.5 text-emerald-300 font-medium">
              <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
              {t('polls.syncedAt')}{syncedTime ? ` · ${syncedTime}` : ''}
            </span>
          )}
          {status === 'loading' && (
            <span className="text-[var(--md-on-surface-variant)]">
              {t('polls.loading')}
            </span>
          )}
          {status === 'offline' && (
            <span className="inline-flex items-center gap-1.5 text-[var(--md-on-surface-variant)]">
              <WifiOff className="w-3.5 h-3.5 shrink-0" />
              {t('polls.offlineSaved')}
            </span>
          )}
          {status === 'error' && (
            <span className="inline-flex items-center gap-1.5 text-[var(--md-error)]">
              <AlertCircle className="w-3.5 h-3.5 shrink-0" />
              {t('polls.errorSync')}
            </span>
          )}
        </div>
      </section>

      {/* Admin feedback banner */}
      {adminMessage && (
        <div
          className={`rounded-xl px-4 py-3 text-xs font-medium border flex items-center justify-between gap-2 ${
            adminMessage.tone === 'ok'
              ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-300'
              : 'bg-rose-500/15 border-rose-500/40 text-rose-300'
          }`}
        >
          <span>{adminMessage.text}</span>
          <button
            type="button"
            onClick={() => setAdminMessage(null)}
            aria-label={t('common.close')}
            className="cursor-pointer opacity-80 hover:opacity-100"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Poll List */}
      <div className="flex flex-col gap-5">
        {polls.map((poll, pollIdx) => {
          const votedOptionId = userVotes[poll.id];
          const hasVoted = Boolean(votedOptionId);
          const pendingChoice = selections[poll.id];
          const isOpen = poll.status === 'open';
          const canVote = isOpen && !hasVoted;
          const isSubmitting = submittingPollId === poll.id;
          const maxVotes = poll.options.reduce(
            (m, o) => (o.totalVotes > m ? o.totalVotes : m),
            0
          );
          const pollFeedback = feedback?.pollId === poll.id ? feedback : null;
          const localizedPoll = poll.isBuiltIn
            ? localizeBuiltInPollText(poll.id, lang, poll.question, poll.sourceNote)
            : { question: poll.question, sourceNote: poll.sourceNote };

          return (
            <CollapsibleCard
              key={poll.id}
              defaultOpen={pollIdx === 0}
              className="!rounded-3xl !border-[#d4af5a]/30 shadow-md"
              title={localizedPoll.question}
              subtitle={
                <span className="inline-flex flex-wrap items-center gap-1.5 text-[11.5px]">
                  <span className="font-mono font-semibold tabular-nums text-[#e5c86b]">
                    {poll.totalVotes.toLocaleString(locale)}{' '}
                    {poll.totalVotes === 1 ? t('polls.vote') : t('polls.votes')}
                  </span>
                  <span aria-hidden="true" className="opacity-40">·</span>
                  <span
                    className={`inline-flex items-center gap-1 font-medium ${
                      isOpen ? 'text-emerald-300' : 'text-[var(--md-on-surface-variant)]'
                    }`}
                  >
                    {isOpen ? (
                      <CheckCircle2 className="w-3 h-3 shrink-0" />
                    ) : (
                      <Lock className="w-3 h-3 shrink-0" />
                    )}
                    {isOpen ? t('polls.open') : t('polls.closed')}
                  </span>
                </span>
              }
              bodyClassName="flex flex-col gap-4"
            >
              {isAdmin && (
                <div className="flex flex-wrap items-center justify-end gap-1.5">
                  <button
                    type="button"
                    disabled={adminBusy}
                    onClick={() => void handleTogglePollStatus(poll)}
                    className="px-2.5 py-1 rounded-lg bg-[var(--md-surface-container-low)] border border-[var(--md-outline-variant)] text-[11px] font-semibold text-[var(--md-on-surface)] hover:bg-[var(--md-surface-container-high)] inline-flex items-center gap-1 cursor-pointer disabled:opacity-50"
                  >
                    {isOpen ? (
                      <>
                        <Lock className="w-3 h-3" />
                        {t('polls.closePoll')}
                      </>
                    ) : (
                      <>
                        <Unlock className="w-3 h-3" />
                        {t('polls.reopenPoll')}
                      </>
                    )}
                  </button>
                  {!poll.isBuiltIn && (
                    <>
                      {confirmDeletePollId === poll.id ? (
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            disabled={adminBusy}
                            onClick={() => void handleDeletePoll(poll)}
                            className="px-2.5 py-1 rounded-lg bg-rose-500/20 border border-rose-500/50 text-[11px] font-bold text-rose-300 cursor-pointer"
                          >
                            {t('polls.confirm')}
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeletePollId(null)}
                            className="px-2 py-1 rounded-lg text-[11px] text-[var(--md-on-surface-variant)] cursor-pointer"
                          >
                            {t('common.cancel')}
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          disabled={adminBusy}
                          onClick={() => setConfirmDeletePollId(poll.id)}
                          aria-label={adminCopy.deletePollAria}
                          className="p-1.5 rounded-lg bg-[var(--md-surface-container-low)] border border-[var(--md-outline-variant)] text-[var(--md-on-surface-variant)] hover:text-rose-300 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </>
                  )}
                </div>
              )}

              {/* Options List (Messenger-inspired rows with visible public bars + counts) */}
              <div className="flex flex-col gap-3">
                {poll.options.map((opt) => {
                  const pct =
                    poll.totalVotes > 0
                      ? Math.round((opt.totalVotes / poll.totalVotes) * 100)
                      : 0;
                  const isChosenByMe = votedOptionId === opt.id;
                  const isPending = canVote && pendingChoice === opt.id;
                  const isLeading = maxVotes > 0 && opt.totalVotes === maxVotes;

                  return (
                    <button
                      key={opt.id}
                      type="button"
                      disabled={!canVote || isSubmitting}
                      onClick={() => {
                        if (!canVote) return;
                        setSelections((prev) => ({ ...prev, [poll.id]: opt.id }));
                        setFeedback(null);
                      }}
                      className={`tap-snappy relative overflow-hidden w-full text-left rounded-2xl border p-3.5 sm:p-4 ${
                        canVote ? 'cursor-pointer' : 'cursor-default'
                      } ${
                        isChosenByMe || isPending
                          ? 'border-[#f2cc4d] bg-[#d4af5a]/14 shadow-[0_6px_18px_rgba(242,204,77,0.12)]'
                          : 'border-[var(--md-outline-variant)]/85 bg-[var(--md-surface-container-low)] hover:border-[#d4af5a]/55'
                      }`}
                    >
                      {/* Public percentage progress bar background */}
                      <div
                        aria-hidden="true"
                        className={`absolute inset-y-0 left-0 transition-all duration-500 ease-out ${
                          isChosenByMe
                            ? 'bg-gradient-to-r from-[#f2cc4d]/26 to-[#f2cc4d]/14'
                            : isLeading
                              ? 'bg-gradient-to-r from-emerald-500/20 to-emerald-500/10'
                              : 'bg-white/[0.06]'
                        }`}
                        style={{ width: `${pct}%` }}
                      />

                      <div className="relative flex items-center justify-between gap-3">
                        <div className="flex items-center gap-3 min-w-0 flex-1">
                          {/* Radio / Check circle matching Messenger poll */}
                          <span
                            className={`w-6 h-6 rounded-full border-2 flex items-center justify-center shrink-0 transition-colors ${
                              isChosenByMe || isPending
                                ? 'bg-[#f2cc4d] border-[#f2cc4d] text-[#162433]'
                                : 'border-[var(--md-on-surface-variant)]/70 bg-transparent'
                            }`}
                          >
                            {(isChosenByMe || isPending) && (
                              <Check className="w-3.5 h-3.5 stroke-[3]" />
                            )}
                          </span>

                          <div className="min-w-0 flex-1">
                            <span className="block text-sm font-semibold text-[var(--md-on-surface)] leading-snug">
                              {opt.isBuiltIn
                                ? localizeBuiltInOptionLabel(poll.id, opt.id, lang, opt.label)
                                : opt.label}
                            </span>
                            {isChosenByMe && (
                              <span className="text-[11px] font-medium text-[#f2cc4d]">
                                {t('polls.yourVote')}
                              </span>
                            )}
                          </div>
                        </div>

                        {/* Public vote tally badge */}
                        <div className="text-right shrink-0 pl-2">
                          <div
                            className={`font-mono text-xs sm:text-sm font-bold tabular-nums ${
                              isLeading || isChosenByMe
                                ? 'text-[#f2cc4d]'
                                : 'text-[var(--md-on-surface)]'
                            }`}
                          >
                            +{opt.totalVotes.toLocaleString(locale)}
                          </div>
                          <div className="font-mono text-[11px] tabular-nums text-[var(--md-on-surface-variant)]">
                            {pct}%
                          </div>
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Admin inline "+ Adicionar opção" matching screenshot */}
              {isAdmin && isOpen && poll.options.length < 10 && (
                <div>
                  {addingOptionPollId === poll.id ? (
                    <div className="flex flex-col sm:flex-row gap-2">
                      <input
                        type="text"
                        value={newOptionText}
                        onChange={(e) => setNewOptionText(e.target.value)}
                        maxLength={100}
                        placeholder={t('polls.newOptionPlaceholder')}
                        className="flex-1 rounded-xl bg-[var(--md-surface-container-low)] border border-[var(--md-outline-variant)] px-3.5 py-2.5 text-sm text-[var(--md-on-surface)] placeholder:text-[var(--md-on-surface-variant)]/60 focus:outline-none focus:border-[#f2cc4d]"
                      />
                      <div className="flex gap-2">
                        <button
                          type="button"
                          disabled={adminBusy || !newOptionText.trim()}
                          onClick={() => void handleAddOption(poll)}
                          className="min-h-[40px] px-4 rounded-xl bg-[#f2cc4d] text-[#162433] text-xs font-bold cursor-pointer disabled:opacity-50"
                        >
                          {t('common.save')}
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setAddingOptionPollId(null);
                            setNewOptionText('');
                          }}
                          className="min-h-[40px] px-3 rounded-xl border border-[var(--md-outline-variant)] text-xs text-[var(--md-on-surface-variant)] cursor-pointer"
                        >
                          {t('common.cancel')}
                        </button>
                      </div>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => {
                        setAddingOptionPollId(poll.id);
                        setNewOptionText('');
                      }}
                      className="inline-flex items-center gap-2 text-xs font-semibold text-[#e5c86b] hover:text-[#f2cc4d] py-1 cursor-pointer"
                    >
                      <span className="w-5 h-5 rounded-full bg-[#d4af5a]/20 border border-[#d4af5a]/50 flex items-center justify-center">
                        <Plus className="w-3.5 h-3.5" />
                      </span>
                      {t('polls.addOption')}
                    </button>
                  )}
                </div>
              )}

              {/* Submit Vote Button (like Messenger "Enviar") */}
              {canVote && (
                <button
                  type="button"
                  disabled={!pendingChoice || isSubmitting}
                  onClick={() => void handleVote(poll)}
                  className="w-full min-h-[46px] rounded-2xl bg-[var(--md-primary)] text-[var(--md-on-primary)] text-sm font-bold inline-flex items-center justify-center gap-2 hover:brightness-105 disabled:opacity-45 disabled:cursor-not-allowed transition cursor-pointer"
                >
                  <Send className="w-4 h-4" />
                  {isSubmitting ? t('polls.submitting') : t('polls.submitVote')}
                </button>
              )}

              {hasVoted && (
                <div className="rounded-xl bg-[#d4af5a]/12 border border-[#d4af5a]/35 px-3.5 py-2.5 text-xs text-[#f2cc4d] font-medium flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  <span>{t('polls.votedNotice')}</span>
                </div>
              )}

              {pollFeedback && (
                <div
                  className={`rounded-xl px-3.5 py-2.5 text-xs font-medium border flex items-center gap-2 ${
                    pollFeedback.tone === 'ok'
                      ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-300'
                      : 'bg-rose-500/15 border-rose-500/40 text-rose-300'
                  }`}
                >
                  {pollFeedback.tone === 'ok' ? (
                    <CheckCircle2 className="w-4 h-4 shrink-0" />
                  ) : (
                    <AlertCircle className="w-4 h-4 shrink-0" />
                  )}
                  <span>{pollFeedback.text}</span>
                </div>
              )}

              {localizedPoll.sourceNote && (
                <p className="text-[11px] text-[var(--md-on-surface-variant)] leading-relaxed pt-1 border-t border-[var(--md-outline-variant)]/40">
                  {localizedPoll.sourceNote}
                </p>
              )}
            </CollapsibleCard>
          );
        })}
      </div>

      {/* Admin Management Panel (minimizable, discreet at the bottom) */}
      <CollapsibleCard
        icon={<ShieldCheck className="w-5 h-5 text-[#f2cc4d]" />}
        title={t('polls.adminTitle')}
        subtitle={isAdmin ? t('polls.adminActive') : t('polls.adminHint')}
        bodyClassName="flex flex-col gap-4"
      >
        <div className="flex flex-wrap items-center justify-end gap-2">

          {currentUser ? (
            <div className="flex flex-wrap items-center gap-2">
              {isAdmin && onOpenAdmin && (
                <button
                  type="button"
                  onClick={onOpenAdmin}
                  className="min-h-[38px] px-3.5 py-1.5 rounded-xl bg-[#f5d04e]/18 border border-[#f5d04e]/55 text-[#f5d04e] text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer hover:bg-[#f5d04e]/25 transition-colors"
                >
                  <ShieldCheck className="w-3.5 h-3.5" />
                  {lang === 'en'
                    ? 'Open Admin tab'
                    : lang === 'es'
                      ? 'Abrir pestaña Admin'
                      : 'Abrir aba Admin'}
                </button>
              )}
              {isAdmin && (
                <button
                  type="button"
                  onClick={() => setShowCreator((v) => !v)}
                  className="min-h-[38px] px-3.5 py-1.5 rounded-xl bg-[var(--md-primary)] text-[var(--md-on-primary)] text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  {showCreator ? t('common.close') : t('polls.newPoll')}
                </button>
              )}
              <button
                type="button"
                disabled={authBusy}
                onClick={() => void handleAdminSignOut()}
                className="min-h-[38px] px-3 py-1.5 rounded-xl bg-[var(--md-surface-container-low)] border border-[var(--md-outline-variant)] text-xs font-semibold text-[var(--md-on-surface)] inline-flex items-center gap-1.5 cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
                {t('polls.logout')}
              </button>
            </div>
          ) : (
            <button
              type="button"
              disabled={authBusy}
              onClick={() => void handleAdminSignIn()}
              className="min-h-[38px] px-3.5 py-1.5 rounded-xl bg-[var(--md-surface-container-low)] border border-[var(--md-outline-variant)] text-xs font-semibold text-[var(--md-on-surface)] hover:bg-[var(--md-surface-container-high)] inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
            >
              <LogIn className="w-3.5 h-3.5 text-[#f2cc4d]" />
              {authBusy ? t('polls.loggingIn') : t('polls.loginAdmin')}
            </button>
          )}
        </div>

        {authError && (
          <p className="text-xs text-[var(--md-error)]">{authError}</p>
        )}

        {isAdmin && showCreator && (
          <form
            onSubmit={(e) => void handleCreatePoll(e)}
            className="rounded-2xl bg-[var(--md-surface-container-low)] border border-[var(--md-outline-variant)]/60 p-4 flex flex-col gap-3.5"
          >
            <div className="flex flex-col gap-1">
              <label className="text-xs font-semibold text-[var(--md-on-surface)]">
                {t('polls.questionLabel')}
              </label>
              <input
                type="text"
                required
                minLength={5}
                maxLength={160}
                value={newQuestion}
                onChange={(e) => setNewQuestion(e.target.value)}
                placeholder={adminCopy.questionPlaceholder}
                className="rounded-xl bg-[var(--md-surface-container)] border border-[var(--md-outline-variant)] px-3.5 py-2.5 text-sm text-[var(--md-on-surface)] placeholder:text-[var(--md-on-surface-variant)]/60 focus:outline-none focus:border-[#f2cc4d]"
              />
            </div>

            <div className="flex flex-col gap-1">
              <label className="text-xs font-semibold text-[var(--md-on-surface)]">
                {t('polls.sourceNoteLabel')}
              </label>
              <input
                type="text"
                maxLength={140}
                value={newSourceNote}
                onChange={(e) => setNewSourceNote(e.target.value)}
                placeholder={adminCopy.sourcePlaceholder}
                className="rounded-xl bg-[var(--md-surface-container)] border border-[var(--md-outline-variant)] px-3.5 py-2 text-xs text-[var(--md-on-surface)] placeholder:text-[var(--md-on-surface-variant)]/60 focus:outline-none focus:border-[#f2cc4d]"
              />
            </div>

            <div className="flex flex-col gap-2">
              <label className="text-xs font-semibold text-[var(--md-on-surface)]">
                {t('polls.optionsLabel')}
              </label>
              {newOptions.map((opt, idx) => (
                <div key={idx} className="flex items-center gap-2">
                  <input
                    type="text"
                    required={idx < 2}
                    maxLength={100}
                    value={opt}
                    onChange={(e) => {
                      const val = e.target.value;
                      setNewOptions((prev) =>
                        prev.map((item, i) => (i === idx ? val : item))
                      );
                    }}
                    placeholder={adminCopy.optionPlaceholder(idx + 1)}
                    className="flex-1 rounded-xl bg-[var(--md-surface-container)] border border-[var(--md-outline-variant)] px-3.5 py-2 text-sm text-[var(--md-on-surface)] placeholder:text-[var(--md-on-surface-variant)]/60 focus:outline-none focus:border-[#f2cc4d]"
                  />
                  {newOptions.length > 2 && (
                    <button
                      type="button"
                      onClick={() =>
                        setNewOptions((prev) => prev.filter((_, i) => i !== idx))
                      }
                      aria-label={adminCopy.removeOptionAria(idx + 1)}
                      className="p-2 rounded-lg text-[var(--md-on-surface-variant)] hover:text-rose-300 cursor-pointer"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  )}
                </div>
              ))}

              {newOptions.length < 10 && (
                <button
                  type="button"
                  onClick={() => setNewOptions((prev) => [...prev, ''])}
                  className="self-start text-xs font-semibold text-[#e5c86b] hover:text-[#f2cc4d] inline-flex items-center gap-1.5 py-1 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  {t('polls.addAnotherOption')}
                </button>
              )}
            </div>

            <button
              type="submit"
              disabled={adminBusy}
              className="min-h-[44px] rounded-xl bg-[var(--md-primary)] text-[var(--md-on-primary)] text-sm font-bold hover:brightness-105 disabled:opacity-60 cursor-pointer"
            >
              {adminBusy ? t('polls.publishing') : t('polls.publishPoll')}
            </button>
          </form>
        )}
      </CollapsibleCard>
    </div>
  );
};
