import React, { useEffect, useMemo, useRef, useState } from 'react';
import type { User } from 'firebase/auth';
import {
  LogIn,
  LogOut,
  MessageSquare,
  Pencil,
  Send,
  ShieldCheck,
  Trash2,
} from 'lucide-react';
import {
  CHAT_NAME_MAX,
  CHAT_NAME_MIN,
  CHAT_TEXT_MAX,
  deleteChatMessage,
  loadChatNickname,
  saveChatNickname,
  sendChatMessage,
  signInChatUser,
  signOutChatUser,
  subscribeChatAuth,
  subscribeChatMessages,
  type ChatMessage,
} from '../services/chat';
import { isUserPollAdmin } from '../services/polls';
import { useI18n } from '../i18n/I18nContext';

function formatMessageTime(ms: number, lang: 'pt' | 'en' | 'es'): string {
  try {
    const d = new Date(ms);
    const now = new Date();
    const sameDay =
      d.getFullYear() === now.getFullYear() &&
      d.getMonth() === now.getMonth() &&
      d.getDate() === now.getDate();
    const locale = lang === 'en' ? 'en-GB' : lang === 'es' ? 'es-ES' : 'pt-PT';
    if (sameDay) {
      return d.toLocaleTimeString(locale, { hour: '2-digit', minute: '2-digit' });
    }
    return d.toLocaleString(locale, {
      day: '2-digit',
      month: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return '';
  }
}

function getInitials(name: string): string {
  const clean = name.trim();
  if (!clean) return 'OP';
  const parts = clean.split(/\s+/);
  if (parts.length >= 2) {
    return `${parts[0][0] ?? ''}${parts[1][0] ?? ''}`.toUpperCase();
  }
  return clean.slice(0, 2).toUpperCase();
}

export const CommunityChatView: React.FC = () => {
  const { lang } = useI18n();
  const [user, setUser] = useState<User | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);

  const [nickname, setNickname] = useState<string>(() => loadChatNickname(null));
  const [editingNick, setEditingNick] = useState(false);
  const [nickDraft, setNickDraft] = useState('');

  const [draft, setDraft] = useState('');
  const [sending, setSending] = useState(false);
  const [authBusy, setAuthBusy] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [cooldownUntil, setCooldownUntil] = useState(0);

  const scrollBoxRef = useRef<HTMLDivElement | null>(null);
  const didInitialScrollRef = useRef(false);
  const isAdmin = isUserPollAdmin(user);

  const copy = useMemo(() => {
    if (lang === 'en') {
      return {
        title: 'Community Chat',
        subtitle: 'Respect everyone · No spam or personal data',
        loading: 'Loading messages...',
        loadError: 'Could not load chat right now. Check your connection and try again.',
        empty: 'No messages yet. Say hello to the community!',
        signInPrompt: 'Sign in with Google to post (your email is never shown publicly).',
        signInBtn: 'Sign in with Google',
        signOutBtn: 'Sign out',
        nickLabel: 'Callsign',
        save: 'Save',
        cancel: 'Cancel',
        placeholder: 'Write a message...',
        sendAria: 'Send message',
        deleteAria: 'Delete message',
        confirmDelete: 'Delete?',
        adminLabel: 'Admin',
        sending: 'Sending...',
        cooldown: 'Wait a moment before sending again.',
        offline: 'You are offline. Reconnect to send messages.',
        nickTooShort: 'Callsign needs at least 2 characters.',
      };
    }
    if (lang === 'es') {
      return {
        title: 'Chat de la Comunidad',
        subtitle: 'Respeto ante todo · Sin spam ni datos personales',
        loading: 'Cargando mensajes...',
        loadError: 'No se pudo cargar el chat ahora. Revisa tu conexión.',
        empty: 'Aún no hay mensajes. ¡Saluda a la comunidad!',
        signInPrompt: 'Inicia sesión con Google para escribir (tu correo nunca se muestra).',
        signInBtn: 'Entrar con Google',
        signOutBtn: 'Salir',
        nickLabel: 'Indicativo',
        save: 'Guardar',
        cancel: 'Cancelar',
        placeholder: 'Escribe un mensaje...',
        sendAria: 'Enviar mensaje',
        deleteAria: 'Borrar mensaje',
        confirmDelete: '¿Borrar?',
        adminLabel: 'Admin',
        sending: 'Enviando...',
        cooldown: 'Espera un momento antes de volver a enviar.',
        offline: 'Sin conexión. Conéctate para enviar mensajes.',
        nickTooShort: 'El indicativo necesita al menos 2 caracteres.',
      };
    }
    return {
      title: 'Chat da Comunidade',
      subtitle: 'Respeito acima de tudo · Sem spam nem dados pessoais',
      loading: 'A carregar mensagens...',
      loadError: 'Não foi possível carregar o chat agora. Verifica a ligação.',
      empty: 'Ainda não há mensagens. Diz olá à comunidade!',
      signInPrompt: 'Inicia sessão com Google para escrever (o teu email nunca aparece).',
      signInBtn: 'Entrar com Google',
      signOutBtn: 'Sair',
      nickLabel: 'Indicativo',
      save: 'Guardar',
      cancel: 'Cancelar',
      placeholder: 'Escreve uma mensagem...',
      sendAria: 'Enviar mensagem',
      deleteAria: 'Apagar mensagem',
      confirmDelete: 'Apagar?',
      adminLabel: 'Admin',
      sending: 'A enviar...',
      cooldown: 'Aguarda um instante antes de enviar novamente.',
      offline: 'Sem ligação à internet. Liga-te para enviar mensagens.',
      nickTooShort: 'O indicativo precisa de pelo menos 2 caracteres.',
    };
  }, [lang]);

  useEffect(() => {
    return subscribeChatAuth((nextUser) => {
      setUser(nextUser);
      if (nextUser) {
        setNickname(loadChatNickname(nextUser));
      }
    });
  }, []);

  useEffect(() => {
    setLoading(true);
    setLoadError(false);
    const unsubscribe = subscribeChatMessages(
      (list) => {
        setMessages(list);
        setLoading(false);
        setLoadError(false);
      },
      () => {
        setLoading(false);
        setLoadError(true);
      }
    );
    return unsubscribe;
  }, []);

  // Auto-scroll to newest message on initial load or when near bottom
  useEffect(() => {
    const el = scrollBoxRef.current;
    if (!el || messages.length === 0) return;
    if (!didInitialScrollRef.current) {
      el.scrollTop = el.scrollHeight;
      didInitialScrollRef.current = true;
      return;
    }
    const distFromBottom = el.scrollHeight - el.scrollTop - el.clientHeight;
    if (distFromBottom < 180) {
      el.scrollTo({ top: el.scrollHeight, behavior: 'smooth' });
    }
  }, [messages]);

  const handleSignIn = async () => {
    setErrorMsg(null);
    setAuthBusy(true);
    try {
      await signInChatUser();
    } catch (err) {
      const code =
        typeof err === 'object' && err !== null && 'code' in err
          ? String((err as { code?: unknown }).code)
          : err instanceof Error
            ? err.message
            : '';
      if (code.includes('popup-closed') || code.includes('cancelled-popup-request')) {
        setErrorMsg(
          lang === 'en'
            ? 'Sign-in cancelled.'
            : lang === 'es'
              ? 'Inicio de sesión cancelado.'
              : 'Início de sessão cancelado.'
        );
      } else if (code.includes('popup-blocked')) {
        setErrorMsg(
          lang === 'en'
            ? 'Browser blocked the Google pop-up. Allow pop-ups or open in Chrome/Safari.'
            : lang === 'es'
              ? 'El navegador bloqueó la ventana de Google. Permite ventanas emergentes o abre en Chrome/Safari.'
              : 'O navegador bloqueou a janela do Google. Permite pop-ups ou abre no Chrome/Safari.'
        );
      } else if (code.includes('unauthorized-domain')) {
        setErrorMsg(
          lang === 'en'
            ? 'This domain is not yet authorized for Google sign-in.'
            : lang === 'es'
              ? 'Este dominio aún no está autorizado para Google.'
              : 'Este domínio ainda não está autorizado para login Google no Firebase.'
        );
      } else if (code.includes('operation-not-supported')) {
        setErrorMsg(
          lang === 'en'
            ? 'This in-app browser does not support Google sign-in. Open in Chrome or Safari.'
            : lang === 'es'
              ? 'Este navegador interno no soporta Google. Abre en Chrome o Safari.'
              : 'Este navegador interno não suporta login Google. Abre a app no Chrome ou Safari.'
        );
      } else if (code.includes('network-request-failed')) {
        setErrorMsg(copy.offline);
      } else {
        setErrorMsg(
          lang === 'en'
            ? 'Could not sign in with Google. Please try again.'
            : lang === 'es'
              ? 'No se pudo iniciar sesión con Google. Inténtalo de nuevo.'
              : 'Não foi possível iniciar sessão com Google. Tenta novamente.'
        );
      }
    } finally {
      setAuthBusy(false);
    }
  };

  const handleSaveNickname = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = nickDraft.trim();
    if (trimmed.length < CHAT_NAME_MIN) {
      setErrorMsg(copy.nickTooShort);
      return;
    }
    const saved = saveChatNickname(trimmed);
    setNickname(saved);
    setEditingNick(false);
    setErrorMsg(null);
  };

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    if (typeof navigator !== 'undefined' && !navigator.onLine) {
      setErrorMsg(copy.offline);
      return;
    }
    const now = Date.now();
    if (now < cooldownUntil) {
      setErrorMsg(copy.cooldown);
      return;
    }
    const text = draft.trim();
    if (!text) return;

    setSending(true);
    setErrorMsg(null);
    try {
      await sendChatMessage({ authorName: nickname, text });
      setDraft('');
      setCooldownUntil(Date.now() + 2500);
      requestAnimationFrame(() => {
        const el = scrollBoxRef.current;
        if (el) el.scrollTop = el.scrollHeight;
      });
    } catch (err) {
      const raw = err instanceof Error ? err.message : '';
      const isUserFacing = raw.length > 0 && !raw.trim().startsWith('{');
      setErrorMsg(
        isUserFacing
          ? raw
          : lang === 'en'
            ? 'Failed to send message. Please check your connection and try again.'
            : lang === 'es'
              ? 'No se pudo enviar el mensaje. Revisa tu conexión e inténtalo de nuevo.'
              : 'Não foi possível enviar a mensagem. Verifica a ligação e tenta novamente.'
      );
    } finally {
      setSending(false);
    }
  };

  const handleDelete = async (id: string) => {
    setErrorMsg(null);
    setConfirmDeleteId(null);
    try {
      await deleteChatMessage(id);
    } catch {
      setErrorMsg(
        lang === 'en'
          ? 'Could not delete message.'
          : lang === 'es'
            ? 'No se pudo borrar el mensaje.'
            : 'Não foi possível apagar a mensagem.'
      );
    }
  };

  return (
    <div className="max-w-3xl mx-auto w-full flex flex-col gap-3">
      <section className="rounded-3xl bg-[var(--md-surface-container)] border border-[var(--md-outline-variant)]/85 overflow-hidden flex flex-col shadow-[0_14px_34px_rgba(0,0,0,0.34)]">
        {/* Header */}
        <div className="px-4 sm:px-5 py-3.5 border-b border-[var(--md-outline-variant)]/55 flex flex-wrap items-center justify-between gap-2.5 bg-[var(--md-surface-container-low)]/70">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-[var(--md-primary-container)] text-[var(--md-primary)] flex items-center justify-center shrink-0">
              <MessageSquare className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <h1 className="text-sm sm:text-base font-bold text-[var(--md-on-surface)] truncate">
                {copy.title}
              </h1>
              <p className="text-[11px] text-[var(--md-on-surface-variant)] truncate">
                {copy.subtitle}
              </p>
            </div>
          </div>

          {user && !editingNick && (
            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={() => {
                  setNickDraft(nickname);
                  setEditingNick(true);
                }}
                className="tap-snappy min-h-[36px] px-2.5 rounded-xl bg-[var(--md-surface-container)] border border-[var(--md-outline-variant)]/70 text-[11px] font-semibold text-[var(--md-on-surface)] inline-flex items-center gap-1.5 cursor-pointer hover:bg-[var(--md-surface-container-high)]"
              >
                <span className="truncate max-w-[110px]">{nickname}</span>
                <Pencil className="w-3 h-3 text-[var(--md-primary)] shrink-0" />
              </button>
              <button
                type="button"
                onClick={() => void signOutChatUser()}
                title={copy.signOutBtn}
                aria-label={copy.signOutBtn}
                className="tap-snappy min-w-[36px] min-h-[36px] rounded-xl bg-[var(--md-surface-container)] border border-[var(--md-outline-variant)]/70 text-[var(--md-on-surface-variant)] hover:text-[var(--md-on-surface)] flex items-center justify-center cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
              </button>
            </div>
          )}
        </div>

        {/* Inline nickname editor */}
        {user && editingNick && (
          <form
            onSubmit={handleSaveNickname}
            className="px-4 py-2.5 border-b border-[var(--md-outline-variant)]/45 bg-[var(--md-surface-container-low)] flex items-center gap-2"
          >
            <label htmlFor="chat-nick-input" className="text-[11px] font-semibold text-[var(--md-on-surface-variant)] shrink-0">
              {copy.nickLabel}:
            </label>
            <input
              id="chat-nick-input"
              type="text"
              value={nickDraft}
              maxLength={CHAT_NAME_MAX}
              onChange={(e) => setNickDraft(e.target.value)}
              className="flex-1 min-w-0 min-h-[36px] px-3 rounded-xl bg-[var(--md-surface)] border border-[var(--md-outline-variant)]/80 text-xs text-[var(--md-on-surface)] focus:outline-none focus:ring-2 focus:ring-[var(--md-primary)]/70"
              autoFocus
            />
            <button
              type="submit"
              className="tap-snappy min-h-[36px] px-3 rounded-xl bg-[var(--md-primary)] text-[var(--md-on-primary)] text-xs font-bold cursor-pointer shrink-0"
            >
              {copy.save}
            </button>
            <button
              type="button"
              onClick={() => setEditingNick(false)}
              className="tap-snappy min-h-[36px] px-2.5 rounded-xl text-xs font-medium text-[var(--md-on-surface-variant)] hover:text-[var(--md-on-surface)] cursor-pointer shrink-0"
            >
              {copy.cancel}
            </button>
          </form>
        )}

        {/* Messages Feed */}
        <div
          ref={scrollBoxRef}
          className="h-[52dvh] min-h-[320px] max-h-[520px] overflow-y-auto px-3.5 sm:px-5 py-4 flex flex-col gap-2.5"
        >
          {loading ? (
            <div className="m-auto text-xs text-[var(--md-on-surface-variant)]">
              {copy.loading}
            </div>
          ) : loadError ? (
            <div className="m-auto text-center max-w-xs text-xs text-amber-200 leading-relaxed">
              {copy.loadError}
            </div>
          ) : messages.length === 0 ? (
            <div className="m-auto text-center max-w-xs flex flex-col items-center gap-2 text-[var(--md-on-surface-variant)]">
              <MessageSquare className="w-7 h-7 opacity-45" />
              <p className="text-xs leading-relaxed">{copy.empty}</p>
            </div>
          ) : (
            messages.map((msg) => {
              const isMine = user !== null && msg.authorUid === user.uid;
              const canDelete = isMine || isAdmin;
              const isConfirming = confirmDeleteId === msg.id;

              return (
                <div
                  key={msg.id}
                  className={`flex items-end gap-2 ${isMine ? 'justify-end' : 'justify-start'}`}
                >
                  {!isMine && (
                    <div
                      aria-hidden="true"
                      className={`w-7 h-7 rounded-full flex items-center justify-center text-[10px] font-bold shrink-0 mb-0.5 ${
                        msg.isAdmin
                          ? 'bg-[var(--md-primary)] text-[var(--md-on-primary)]'
                          : 'bg-[var(--md-surface-container-high)] text-[var(--md-on-surface)]'
                      }`}
                    >
                      {getInitials(msg.authorName)}
                    </div>
                  )}

                  <div
                    className={`group max-w-[82%] sm:max-w-[74%] rounded-2xl px-3.5 py-2 border ${
                      isMine
                        ? 'bg-[var(--md-primary-container)] border-[var(--md-primary)]/40 text-[var(--md-on-primary-container)] rounded-br-md'
                        : 'bg-[var(--md-surface-container-low)] border-[var(--md-outline-variant)]/55 text-[var(--md-on-surface)] rounded-bl-md'
                    } ${msg.pending ? 'opacity-70' : ''}`}
                  >
                    <div className="flex items-center justify-between gap-3 mb-0.5">
                      <div className="flex items-center gap-1.5 min-w-0">
                        <span
                          className={`text-[11px] font-bold truncate ${
                            msg.isAdmin ? 'text-[var(--md-primary)]' : 'opacity-90'
                          }`}
                        >
                          {msg.authorName}
                        </span>
                        {msg.isAdmin && (
                          <span className="inline-flex items-center gap-0.5 text-[9.5px] font-bold text-[var(--md-primary)] shrink-0">
                            <ShieldCheck className="w-3 h-3" />
                            {copy.adminLabel}
                          </span>
                        )}
                      </div>
                      <span className="text-[10px] font-mono tabular-nums opacity-65 shrink-0">
                        {formatMessageTime(msg.createdAtMs, lang)}
                      </span>
                    </div>

                    <p className="text-[13px] leading-relaxed whitespace-pre-wrap break-words">
                      {msg.text}
                    </p>

                    {canDelete && (
                      <div className="mt-1 flex justify-end">
                        {isConfirming ? (
                          <div className="flex items-center gap-2 text-[10px]">
                            <button
                              type="button"
                              onClick={() => void handleDelete(msg.id)}
                              className="font-bold text-rose-300 hover:text-rose-200 cursor-pointer"
                            >
                              {copy.confirmDelete}
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(null)}
                              className="opacity-70 hover:opacity-100 cursor-pointer"
                            >
                              {copy.cancel}
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(msg.id)}
                            aria-label={copy.deleteAria}
                            className="opacity-55 hover:opacity-100 hover:text-rose-300 transition-opacity p-0.5 cursor-pointer"
                          >
                            <Trash2 className="w-3 h-3" />
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Error strip */}
        {errorMsg && (
          <div
            role="alert"
            className="px-4 py-2 text-[11px] text-rose-200 bg-rose-950/50 border-t border-rose-400/35"
          >
            {errorMsg}
          </div>
        )}

        {/* Composer or Sign-in Gate */}
        <div className="p-3 sm:p-3.5 border-t border-[var(--md-outline-variant)]/55 bg-[var(--md-surface-container-low)]/80">
          {user ? (
            <form onSubmit={(e) => void handleSend(e)} className="flex items-end gap-2">
              <div className="relative flex-1 min-w-0">
                <input
                  type="text"
                  value={draft}
                  maxLength={CHAT_TEXT_MAX}
                  onChange={(e) => {
                    setDraft(e.target.value);
                    if (errorMsg) setErrorMsg(null);
                  }}
                  placeholder={copy.placeholder}
                  className="w-full min-h-[44px] px-3.5 pr-12 rounded-2xl bg-[var(--md-surface)] border border-[var(--md-outline-variant)]/80 text-sm text-[var(--md-on-surface)] placeholder:text-[var(--md-on-surface-variant)]/70 focus:outline-none focus:ring-2 focus:ring-[var(--md-primary)]/75"
                />
                {draft.length > 280 && (
                  <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[10px] font-mono tabular-nums text-[var(--md-on-surface-variant)]">
                    {draft.length}/{CHAT_TEXT_MAX}
                  </span>
                )}
              </div>
              <button
                type="submit"
                disabled={sending || !draft.trim()}
                aria-label={copy.sendAria}
                className="tap-snappy min-w-[44px] min-h-[44px] px-4 rounded-2xl bg-[var(--md-primary)] text-[var(--md-on-primary)] font-bold inline-flex items-center justify-center shrink-0 cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
          ) : (
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2.5">
              <p className="text-[11px] text-[var(--md-on-surface-variant)] leading-relaxed">
                {copy.signInPrompt}
              </p>
              <button
                type="button"
                disabled={authBusy}
                onClick={() => void handleSignIn()}
                className="tap-snappy min-h-[42px] px-4 rounded-2xl bg-[var(--md-primary)] text-[var(--md-on-primary)] text-xs font-bold inline-flex items-center justify-center gap-1.5 shrink-0 cursor-pointer disabled:opacity-55"
              >
                <LogIn className="w-3.5 h-3.5" />
                <span>{copy.signInBtn}</span>
              </button>
            </div>
          )}
        </div>
      </section>
    </div>
  );
};
