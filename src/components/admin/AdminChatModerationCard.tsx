import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  Check,
  Copy,
  MessageSquare,
  Search,
  Send,
  ShieldCheck,
  Trash2,
  Users,
  X,
} from 'lucide-react';
import {
  CHAT_TEXT_MAX,
  deleteChatMessage,
  loadChatNickname,
  sendChatMessage,
  subscribeChatMessages,
  type ChatMessage,
} from '../../services/chat';
import { useI18n } from '../../i18n/I18nContext';

interface AdminChatModerationCardProps {
  onOpenChatView?: () => void;
}

export const AdminChatModerationCard: React.FC<AdminChatModerationCardProps> = ({
  onOpenChatView,
}) => {
  const { lang, locale } = useI18n();
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [filterMode, setFilterMode] = useState<'all' | 'admin'>('all');

  const [draftText, setDraftText] = useState('');
  const [authorName, setAuthorName] = useState(() => loadChatNickname() || 'Admin');
  const [sending, setSending] = useState(false);
  const [sendMsg, setSendMsg] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Only subscribes while this card is mounted (inside the active Admin Community sub-tab)
  useEffect(() => {
    setLoading(true);
    setError(null);
    const unsub = subscribeChatMessages(
      (list) => {
        setMessages(list);
        setLoading(false);
        setError(null);
      },
      () => {
        setLoading(false);
        setError(
          lang === 'en'
            ? 'Could not load chat messages.'
            : lang === 'es'
              ? 'No se pudieron cargar los mensajes del chat.'
              : 'Não foi possível carregar as mensagens do chat.'
        );
      }
    );
    return () => {
      unsub();
    };
  }, [lang]);

  const uniqueAuthors = useMemo(() => {
    const set = new Set<string>();
    for (const m of messages) {
      if (m.authorUid) set.add(m.authorUid);
    }
    return set.size;
  }, [messages]);

  const filteredMessages = useMemo(() => {
    const q = search.trim().toLowerCase();
    return [...messages]
      .reverse()
      .filter((m) => {
        if (filterMode === 'admin' && !m.isAdmin) return false;
        if (!q) return true;
        return (
          m.authorName.toLowerCase().includes(q) ||
          m.text.toLowerCase().includes(q)
        );
      });
  }, [messages, search, filterMode]);

  const handleSendOfficial = async (e: React.FormEvent) => {
    e.preventDefault();
    setSendMsg(null);
    const cleanText = draftText.trim();
    const cleanName = authorName.trim() || 'Admin';
    if (!cleanText) return;
    setSending(true);
    try {
      await sendChatMessage({ authorName: cleanName, text: cleanText });
      setDraftText('');
      setSendMsg({
        type: 'ok',
        text:
          lang === 'en'
            ? 'Official message sent to Chat!'
            : lang === 'es'
              ? '¡Mensaje oficial enviado al Chat!'
              : 'Mensagem oficial enviada para o Chat!',
      });
      window.setTimeout(() => setSendMsg(null), 3500);
    } catch (err) {
      setSendMsg({
        type: 'err',
        text:
          err instanceof Error
            ? err.message
            : lang === 'en'
              ? 'Could not send message.'
              : 'Não foi possível enviar a mensagem.',
      });
    } finally {
      setSending(false);
    }
  };

  const handleDelete = async (id: string) => {
    setDeletingId(id);
    setError(null);
    try {
      await deleteChatMessage(id);
      setConfirmDeleteId(null);
    } catch {
      setError(
        lang === 'en'
          ? 'Could not delete message.'
          : lang === 'es'
            ? 'No se pudo eliminar el mensaje.'
            : 'Não foi possível apagar a mensagem.'
      );
    } finally {
      setDeletingId(null);
    }
  };

  const handleCopy = async (msg: ChatMessage) => {
    try {
      await navigator.clipboard.writeText(`${msg.authorName}: ${msg.text}`);
      setCopiedId(msg.id);
      window.setTimeout(() => setCopiedId((prev) => (prev === msg.id ? null : prev)), 1800);
    } catch {
      // ignore clipboard errors
    }
  };

  const formatTime = (ms: number) => {
    try {
      return new Intl.DateTimeFormat(locale, {
        day: '2-digit',
        month: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
      }).format(new Date(ms));
    } catch {
      return '';
    }
  };

  const copy = {
    title:
      lang === 'en'
        ? 'Chat moderation'
        : lang === 'es'
          ? 'Moderación del chat'
          : 'Moderação do Chat',
    subtitle:
      lang === 'en'
        ? 'Search, copy or delete messages and send official Admin notices in real time.'
        : lang === 'es'
          ? 'Busca, copia o elimina mensajes y envía avisos oficiales como Admin en tiempo real.'
          : 'Pesquisa, copia ou apaga mensagens e envia comunicados oficiais como Admin em direto.',
    openChat: lang === 'en' ? 'Open Chat' : lang === 'es' ? 'Abrir Chat' : 'Abrir Chat',
    loaded: lang === 'en' ? 'msgs' : lang === 'es' ? 'msgs' : 'msgs',
    authors: lang === 'en' ? 'users' : lang === 'es' ? 'usuarios' : 'utilizadores',
    searchPh:
      lang === 'en'
        ? 'Filter by user or message...'
        : lang === 'es'
          ? 'Filtrar por usuario o mensaje...'
          : 'Filtrar por indicativo ou mensagem...',
    all: lang === 'en' ? 'All' : lang === 'es' ? 'Todas' : 'Todas',
    adminOnly: lang === 'en' ? 'Admin' : lang === 'es' ? 'Admin' : 'Admin',
    officialLabel:
      lang === 'en'
        ? 'Send official message (Admin badge)'
        : lang === 'es'
          ? 'Enviar mensaje oficial (insignia Admin)'
          : 'Enviar mensagem oficial (selo Admin)',
    namePh: lang === 'en' ? 'Callsign' : lang === 'es' ? 'Indicativo' : 'Indicativo',
    msgPh:
      lang === 'en'
        ? 'Write an announcement for the community chat...'
        : lang === 'es'
          ? 'Escribe un anuncio para el chat...'
          : 'Escreve um aviso rápido para o chat da comunidade...',
    send: lang === 'en' ? 'Send' : lang === 'es' ? 'Enviar' : 'Enviar',
    empty:
      lang === 'en'
        ? 'No messages match this filter.'
        : lang === 'es'
          ? 'Ningún mensaje coincide con el filtro.'
          : 'Nenhuma mensagem encontrada para este filtro.',
    loading:
      lang === 'en'
        ? 'Loading latest messages...'
        : lang === 'es'
          ? 'Cargando últimos mensajes...'
          : 'A carregar mensagens recentes...',
    confirm: lang === 'en' ? 'Confirm' : lang === 'es' ? 'Confirmar' : 'Confirmar',
    cancel: lang === 'en' ? 'Cancel' : lang === 'es' ? 'Cancelar' : 'Cancelar',
    del: lang === 'en' ? 'Delete' : lang === 'es' ? 'Eliminar' : 'Apagar',
  };

  return (
    <section className="rounded-3xl border border-[#74b4ed]/30 bg-[var(--md-surface-container)] p-5 flex flex-col gap-4 shadow-md">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-start gap-3 min-w-0">
          <div className="w-9 h-9 rounded-xl bg-[var(--md-primary-container)] text-[var(--md-on-primary-container)] flex items-center justify-center shrink-0">
            <MessageSquare className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-base font-bold text-[var(--md-on-surface)]">
                {copy.title}
              </h2>
              <span className="font-mono text-[11px] font-bold tabular-nums text-[#74b4ed]">
                {messages.length} {copy.loaded}
              </span>
              <span className="inline-flex items-center gap-1 font-mono text-[11px] tabular-nums text-[var(--md-on-surface-variant)]">
                <Users className="w-3 h-3" />
                {uniqueAuthors} {copy.authors}
              </span>
            </div>
            <p className="text-xs text-[var(--md-on-surface-variant)] mt-0.5 leading-relaxed">
              {copy.subtitle}
            </p>
          </div>
        </div>
        {onOpenChatView && (
          <button
            type="button"
            onClick={onOpenChatView}
            className="min-h-[34px] px-3 rounded-xl bg-[var(--md-surface-container-low)] border border-[var(--md-outline-variant)] text-xs font-semibold text-[var(--md-on-surface)] hover:bg-[var(--md-surface-container-high)] cursor-pointer transition-colors"
          >
            {copy.openChat}
          </button>
        )}
      </div>

      {/* Quick Official Admin Message Composer */}
      <form
        onSubmit={(e) => void handleSendOfficial(e)}
        className="rounded-2xl bg-[var(--md-surface-container-low)] border border-[#f5d04e]/30 p-3.5 flex flex-col gap-2.5"
      >
        <div className="flex items-center gap-1.5 text-xs font-bold text-[#f5d04e]">
          <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
          <span>{copy.officialLabel}</span>
        </div>
        <div className="flex flex-col sm:flex-row gap-2">
          <input
            type="text"
            value={authorName}
            onChange={(e) => setAuthorName(e.target.value.slice(0, 24))}
            placeholder={copy.namePh}
            maxLength={24}
            className="sm:w-36 min-h-[38px] px-3 rounded-xl bg-[var(--md-surface)] border border-[var(--md-outline-variant)] text-xs font-semibold text-[var(--md-on-surface)] focus:outline-none focus:border-[#f5d04e]"
          />
          <input
            type="text"
            value={draftText}
            onChange={(e) => setDraftText(e.target.value.slice(0, CHAT_TEXT_MAX))}
            placeholder={copy.msgPh}
            maxLength={CHAT_TEXT_MAX}
            className="flex-1 min-h-[38px] px-3 rounded-xl bg-[var(--md-surface)] border border-[var(--md-outline-variant)] text-xs text-[var(--md-on-surface)] focus:outline-none focus:border-[#f5d04e]"
          />
          <button
            type="submit"
            disabled={sending || !draftText.trim()}
            className="min-h-[38px] px-4 rounded-xl bg-[var(--md-primary)] text-[var(--md-on-primary)] text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
          >
            <Send className="w-3.5 h-3.5" />
            <span>{copy.send}</span>
          </button>
        </div>
        {sendMsg && (
          <p
            className={`text-xs font-semibold ${
              sendMsg.type === 'ok' ? 'text-emerald-300' : 'text-rose-300'
            }`}
          >
            {sendMsg.text}
          </p>
        )}
      </form>

      {/* Search & Filter */}
      <div className="flex flex-col sm:flex-row gap-2">
        <div className="relative flex-1">
          <Search className="w-3.5 h-3.5 text-[var(--md-on-surface-variant)] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={copy.searchPh}
            className="w-full min-h-[38px] pl-9 pr-8 rounded-xl bg-[var(--md-surface-container-low)] border border-[var(--md-outline-variant)] text-xs text-[var(--md-on-surface)] focus:outline-none focus:border-[#74b4ed]"
          />
          {search && (
            <button
              type="button"
              onClick={() => setSearch('')}
              aria-label={copy.cancel}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[var(--md-on-surface-variant)] hover:text-[var(--md-on-surface)] cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
        <div className="flex items-center gap-1.5 shrink-0">
          {(['all', 'admin'] as const).map((mode) => (
            <button
              key={mode}
              type="button"
              onClick={() => setFilterMode(mode)}
              className={`min-h-[38px] px-3 rounded-xl text-xs font-semibold border cursor-pointer transition-colors ${
                filterMode === mode
                  ? 'bg-[#74b4ed]/20 border-[#74b4ed]/60 text-[#74b4ed]'
                  : 'bg-[var(--md-surface-container-low)] border-[var(--md-outline-variant)] text-[var(--md-on-surface-variant)] hover:text-[var(--md-on-surface)]'
              }`}
            >
              {mode === 'all' ? copy.all : copy.adminOnly}
            </button>
          ))}
        </div>
      </div>

      {error && (
        <div className="rounded-xl bg-rose-500/15 border border-rose-400/35 px-3 py-2 text-xs text-rose-200 flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Messages List */}
      <div className="flex flex-col gap-2 max-h-[380px] overflow-y-auto pr-0.5">
        {loading ? (
          <div className="rounded-2xl bg-[var(--md-surface-container-low)] border border-[var(--md-outline-variant)] p-4 text-xs text-[var(--md-on-surface-variant)]">
            {copy.loading}
          </div>
        ) : filteredMessages.length === 0 ? (
          <div className="rounded-2xl bg-[var(--md-surface-container-low)] border border-[var(--md-outline-variant)] p-4 text-xs text-[var(--md-on-surface-variant)]">
            {copy.empty}
          </div>
        ) : (
          filteredMessages.map((msg) => {
            const isConfirming = confirmDeleteId === msg.id;
            const isDeleting = deletingId === msg.id;
            const isCopied = copiedId === msg.id;

            return (
              <div
                key={msg.id}
                className="rounded-2xl bg-[var(--md-surface-container-low)] border border-[var(--md-outline-variant)]/80 p-3 flex flex-col gap-2"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
                      <span
                        className={`font-bold ${
                          msg.isAdmin ? 'text-[#f5d04e]' : 'text-[var(--md-on-surface)]'
                        }`}
                      >
                        {msg.isAdmin ? `★ ${msg.authorName}` : msg.authorName}
                      </span>
                      {msg.isAdmin && (
                        <span className="font-mono text-[10px] font-bold text-[#f5d04e]/90">
                          ADMIN
                        </span>
                      )}
                      <span className="font-mono text-[10px] text-[var(--md-on-surface-variant)] tabular-nums">
                        · {formatTime(msg.createdAtMs)}
                      </span>
                    </div>
                    <p className="text-xs text-[var(--md-on-surface)]/95 mt-1 break-words leading-relaxed">
                      {msg.text}
                    </p>
                  </div>

                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => void handleCopy(msg)}
                      title="Copiar"
                      className="w-8 h-8 rounded-lg bg-[var(--md-surface-container)] border border-[var(--md-outline-variant)]/70 flex items-center justify-center text-[var(--md-on-surface-variant)] hover:text-[#74b4ed] cursor-pointer"
                    >
                      {isCopied ? (
                        <Check className="w-3.5 h-3.5 text-emerald-300" />
                      ) : (
                        <Copy className="w-3.5 h-3.5" />
                      )}
                    </button>

                    {!isConfirming ? (
                      <button
                        type="button"
                        disabled={isDeleting}
                        onClick={() => setConfirmDeleteId(msg.id)}
                        title={copy.del}
                        className="w-8 h-8 rounded-lg bg-[var(--md-surface-container)] border border-rose-400/35 flex items-center justify-center text-rose-300 hover:bg-rose-500/15 cursor-pointer disabled:opacity-50"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    ) : (
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          disabled={isDeleting}
                          onClick={() => void handleDelete(msg.id)}
                          className="min-h-[32px] px-2.5 rounded-lg bg-rose-500/85 text-white text-[11px] font-bold cursor-pointer disabled:opacity-50"
                        >
                          {copy.confirm}
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(null)}
                          className="min-h-[32px] px-2 rounded-lg border border-[var(--md-outline-variant)] text-[11px] font-semibold text-[var(--md-on-surface-variant)] cursor-pointer"
                        >
                          {copy.cancel}
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </section>
  );
};
