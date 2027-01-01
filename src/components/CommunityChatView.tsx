import React, { useEffect, useMemo, useRef, useState } from 'react';
import type { User } from 'firebase/auth';
import {
  ChevronDown,
  LogIn,
  LogOut,
  MessageSquare,
  Pencil,
  Reply,
  Send,
  ShieldCheck,
  Smile,
  Trash2,
  X,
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
    const locale = lang === 'en' ? 'en-GB' : lang === 'es' ? 'es-ES' : 'pt-PT';
    return d.toLocaleTimeString(locale, { hour: '2-digit', minute: '2-digit' });
  } catch {
    return '';
  }
}

function getDayKey(ms: number): string {
  const d = new Date(ms);
  return `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;
}

function formatDaySeparator(ms: number, lang: 'pt' | 'en' | 'es'): string {
  try {
    const d = new Date(ms);
    const now = new Date();
    const todayKey = getDayKey(now.getTime());
    const yest = new Date(now);
    yest.setDate(now.getDate() - 1);
    const key = getDayKey(ms);
    if (key === todayKey) {
      return lang === 'en' ? 'Today' : lang === 'es' ? 'Hoy' : 'Hoje';
    }
    if (key === getDayKey(yest.getTime())) {
      return lang === 'en' ? 'Yesterday' : lang === 'es' ? 'Ayer' : 'Ontem';
    }
    const locale = lang === 'en' ? 'en-GB' : lang === 'es' ? 'es-ES' : 'pt-PT';
    return d.toLocaleDateString(locale, { day: '2-digit', month: 'short', year: 'numeric' });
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

type EmojiCategoryId = 'smiles' | 'tactical' | 'support' | 'flags';

const EMOJI_GROUPS: {
  id: EmojiCategoryId;
  icon: string;
  label: Record<'pt' | 'en' | 'es', string>;
  emojis: string[];
}[] = [
  {
    id: 'smiles',
    icon: '😄',
    label: { pt: 'Expressões', en: 'Smiles', es: 'Expresiones' },
    emojis: [
      '😀', '😄', '😁', '😂', '🤣', '😉', '😊', '😎',
      '🤩', '🤔', '😏', '😮', '😅', '😬', '😴', '🤯',
      '😇', '🥳', '😤', '😡', '😢', '🙏', '🤝', '👀',
    ],
  },
  {
    id: 'tactical',
    icon: '🎖️',
    label: { pt: 'Tático', en: 'Tactical', es: 'Táctico' },
    emojis: [
      '💀', '🪖', '🎖️', '🛡️', '⚔️', '🎯', '🧭', '🗺️',
      '📍', '📡', '📻', '🔦', '🚁', '✈️', '🚢', '🚓',
      '🚒', '⚡', '🔥', '⏱️', '🦅', '🐺', '⭐', '🏆',
    ],
  },
  {
    id: 'support',
    icon: '👍',
    label: { pt: 'Apoio', en: 'Support', es: 'Apoyo' },
    emojis: [
      '👍', '👎', '🫡', '💪', '👏', '🙌', '👌', '✌️',
      '✊', '👊', '🤙', '☝️', '✅', '❌', '⚠️', 'ℹ️',
      '❓', '❗', '💯', '🚀', '💬', '📸', '🎮', '☕',
    ],
  },
  {
    id: 'flags',
    icon: '🇵🇹',
    label: { pt: 'Bandeiras', en: 'Flags', es: 'Banderas' },
    emojis: [
      '🇵🇹', '🇧🇷', '🇪🇸', '🇺🇸', '🇬🇧', '🇫🇷',
      '🇮🇹', '🇩🇪', '🇦🇴', '🇨🇻', '🇲🇿', '🇪🇺',
    ],
  },
];

function renderMessageWithMentions(text: string): React.ReactNode {
  // Safe React tokenization for @callsign highlights without HTML injection
  const parts = text.split(/(@[\p{L}\p{N}_.-]{2,24})/gu);
  return parts.map((part, idx) =>
    part.startsWith('@') && part.length >= 3 ? (
      <span
        key={idx}
        className="font-bold text-[var(--md-primary)] underline decoration-[var(--md-primary)]/40 underline-offset-2"
      >
        {part}
      </span>
    ) : (
      <React.Fragment key={idx}>{part}</React.Fragment>
    )
  );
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
  const [showScrollBtn, setShowScrollBtn] = useState(false);
  const [emojiOpen, setEmojiOpen] = useState(false);
  const [emojiTab, setEmojiTab] = useState<EmojiCategoryId>('smiles');

  const scrollBoxRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const emojiPanelRef = useRef<HTMLDivElement | null>(null);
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
        emojiAria: 'Open emoji picker',
        emojiTitle: 'Emojis & reactions',
        closeEmoji: 'Close emojis',
        replyAria: 'Reply / mention',
        liveTag: 'Live',
        latestSuffix: 'latest',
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
        emojiAria: 'Abrir emojis',
        emojiTitle: 'Emojis y reacciones',
        closeEmoji: 'Cerrar emojis',
        replyAria: 'Responder / mencionar',
        liveTag: 'En directo',
        latestSuffix: 'últimas',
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
      emojiAria: 'Abrir emojis',
      emojiTitle: 'Emojis e reações',
      closeEmoji: 'Fechar emojis',
      replyAria: 'Responder / mencionar',
      liveTag: 'Em direto',
      latestSuffix: 'últimas',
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

  // Close emoji popover on outside click or Escape
  useEffect(() => {
    if (!emojiOpen) return;
    const onPointerDown = (e: PointerEvent) => {
      if (emojiPanelRef.current && !emojiPanelRef.current.contains(e.target as Node)) {
        setEmojiOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setEmojiOpen(false);
    };
    window.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [emojiOpen]);

  const handleInsertEmoji = (emoji: string) => {
    setDraft((prev) => {
      if (prev.length + emoji.length > CHAT_TEXT_MAX) return prev;
      return `${prev}${emoji}`;
    });
    if (errorMsg) setErrorMsg(null);
    requestAnimationFrame(() => inputRef.current?.focus());
  };

  const handleMentionAuthor = (authorName: string) => {
    const cleanTag = authorName.trim().replace(/\s+/g, '_').slice(0, 24);
    if (!cleanTag) return;
    setDraft((prev) => {
      const prefix = `@${cleanTag} `;
      if (prev.includes(prefix.trim())) return prev;
      const next = prev ? `${prev.trimEnd()} ${prefix}` : prefix;
      return next.slice(0, CHAT_TEXT_MAX);
    });
    setEmojiOpen(false);
    requestAnimationFrame(() => inputRef.current?.focus());
  };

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
      setEmojiOpen(false);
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
                {messages.length > 0
                  ? `${copy.liveTag} · ${messages.length} ${copy.latestSuffix} · ${copy.subtitle}`
                  : copy.subtitle}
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
        <div className="relative">
          <div
            ref={scrollBoxRef}
            onScroll={(e) => {
              const el = e.currentTarget;
              const dist = el.scrollHeight - el.scrollTop - el.clientHeight;
              setShowScrollBtn(dist > 140);
            }}
            className="chat-feed-mask h-[52dvh] min-h-[320px] max-h-[540px] overflow-y-auto px-3.5 sm:px-5 py-5 flex flex-col gap-2.5"
          >
            {loading ? (
              <div className="m-auto flex flex-col gap-2.5 w-full max-w-sm opacity-70">
                <div className="h-12 w-3/4 rounded-2xl bg-[var(--md-surface-container-low)] animate-pulse" />
                <div className="h-10 w-2/3 rounded-2xl bg-[var(--md-primary-container)]/50 self-end animate-pulse" />
                <div className="h-14 w-4/5 rounded-2xl bg-[var(--md-surface-container-low)] animate-pulse" />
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
              messages.map((msg, idx) => {
                const prev = idx > 0 ? messages[idx - 1] : null;
                const showDay =
                  !prev || getDayKey(prev.createdAtMs) !== getDayKey(msg.createdAtMs);
                const isMine = user !== null && msg.authorUid === user.uid;
                const canDelete = isMine || isAdmin;
                const isConfirming = confirmDeleteId === msg.id;

                return (
                  <React.Fragment key={msg.id}>
                    {showDay && (
                      <div className="my-2 flex items-center gap-3 text-[10.5px] font-medium text-[var(--md-on-surface-variant)]/80">
                        <span className="h-px flex-1 bg-[var(--md-outline-variant)]/35" />
                        <span className="whitespace-nowrap">
                          {formatDaySeparator(msg.createdAtMs, lang)}
                        </span>
                        <span className="h-px flex-1 bg-[var(--md-outline-variant)]/35" />
                      </div>
                    )}
                    <div
                      className={`msg-enter flex items-end gap-2 ${isMine ? 'justify-end' : 'justify-start'}`}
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
                    className={`group max-w-[82%] sm:max-w-[74%] rounded-2xl px-3.5 py-2.5 border shadow-[0_4px_14px_rgba(0,0,0,0.18)] ${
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

                    <p className="text-[13.5px] leading-[1.52] whitespace-pre-wrap break-words">
                      {renderMessageWithMentions(msg.text)}
                    </p>

                    {(canDelete || (!isMine && user !== null)) && (
                      <div className="mt-1 flex items-center justify-end gap-1.5">
                        {!isMine && user !== null && (
                          <button
                            type="button"
                            onClick={() => handleMentionAuthor(msg.authorName)}
                            title={`${copy.replyAria} @${msg.authorName}`}
                            aria-label={`${copy.replyAria} @${msg.authorName}`}
                            className="tap-snappy opacity-60 hover:opacity-100 hover:text-[var(--md-primary)] transition-opacity p-1 -m-0.5 rounded-lg cursor-pointer inline-flex items-center gap-1 text-[10.5px]"
                          >
                            <Reply className="w-3.5 h-3.5" />
                          </button>
                        )}
                        {canDelete && (
                          isConfirming ? (
                            <div className="flex items-center gap-2 text-[10.5px]">
                              <button
                                type="button"
                                onClick={() => void handleDelete(msg.id)}
                                className="tap-snappy font-bold text-rose-300 hover:text-rose-200 px-1.5 py-0.5 cursor-pointer"
                              >
                                {copy.confirmDelete}
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteId(null)}
                                className="tap-snappy opacity-70 hover:opacity-100 px-1.5 py-0.5 cursor-pointer"
                              >
                                {copy.cancel}
                              </button>
                            </div>
                          ) : (
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(msg.id)}
                              aria-label={copy.deleteAria}
                              className="tap-snappy opacity-55 hover:opacity-100 hover:text-rose-300 transition-opacity p-1 -m-0.5 rounded-lg cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )
                        )}
                      </div>
                    )}
                  </div>
                    </div>
                  </React.Fragment>
                );
              })
            )}
          </div>

          {showScrollBtn && (
            <button
              type="button"
              aria-label={
                lang === 'en'
                  ? 'Scroll to latest messages'
                  : lang === 'es'
                    ? 'Bajar a los mensajes recientes'
                    : 'Descer para as mensagens recentes'
              }
              onClick={() => {
                const el = scrollBoxRef.current;
                if (el) el.scrollTo({ top: el.scrollHeight, behavior: 'smooth' });
              }}
              className="tap-snappy absolute right-4 bottom-4 w-9 h-9 rounded-full bg-[var(--md-surface)] border border-[var(--md-outline-variant)] shadow-[0_6px_18px_rgba(0,0,0,0.42)] text-[var(--md-primary)] flex items-center justify-center cursor-pointer"
            >
              <ChevronDown className="w-4 h-4" />
            </button>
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
        <div
          ref={emojiPanelRef}
          className="relative p-3 sm:p-3.5 border-t border-[var(--md-outline-variant)]/55 bg-[var(--md-surface-container-low)]/80"
        >
          {user && emojiOpen && (
            <div
              role="dialog"
              aria-label={copy.emojiTitle}
              className="card-expand-enter absolute left-3 right-3 sm:right-auto sm:w-[340px] bottom-[calc(100%+8px)] z-20 rounded-2xl bg-[var(--md-surface)]/95 backdrop-blur-xl border border-[var(--md-outline-variant)] shadow-[0_18px_40px_rgba(0,0,0,0.48)] overflow-hidden"
            >
              <div className="px-3 py-2 border-b border-[var(--md-outline-variant)]/50 flex items-center justify-between gap-2 bg-[var(--md-surface-container-low)]/75">
                <div className="flex items-center gap-1 overflow-x-auto">
                  {EMOJI_GROUPS.map((group) => {
                    const active = emojiTab === group.id;
                    return (
                      <button
                        key={group.id}
                        type="button"
                        onClick={() => setEmojiTab(group.id)}
                        title={group.label[lang]}
                        aria-label={group.label[lang]}
                        className={`tap-snappy px-2 py-1 rounded-xl text-xs font-semibold inline-flex items-center gap-1 shrink-0 cursor-pointer transition-colors ${
                          active
                            ? 'bg-[var(--md-primary-container)] text-[var(--md-primary)] border border-[var(--md-primary)]/40'
                            : 'text-[var(--md-on-surface-variant)] hover:text-[var(--md-on-surface)] border border-transparent'
                        }`}
                      >
                        <span aria-hidden="true">{group.icon}</span>
                        <span className="hidden sm:inline text-[10.5px]">{group.label[lang]}</span>
                      </button>
                    );
                  })}
                </div>
                <button
                  type="button"
                  onClick={() => setEmojiOpen(false)}
                  aria-label={copy.closeEmoji}
                  className="tap-snappy p-1 rounded-lg text-[var(--md-on-surface-variant)] hover:text-[var(--md-on-surface)] cursor-pointer shrink-0"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
              <div className="p-2.5 grid grid-cols-8 gap-1 max-h-[190px] overflow-y-auto">
                {(EMOJI_GROUPS.find((g) => g.id === emojiTab) ?? EMOJI_GROUPS[0]).emojis.map(
                  (emoji) => (
                    <button
                      key={emoji}
                      type="button"
                      onClick={() => handleInsertEmoji(emoji)}
                      className="tap-snappy h-9 w-9 mx-auto rounded-xl text-lg flex items-center justify-center hover:bg-[var(--md-surface-container-high)] cursor-pointer transition-colors"
                    >
                      {emoji}
                    </button>
                  )
                )}
              </div>
            </div>
          )}

          {user ? (
            <form onSubmit={(e) => void handleSend(e)} className="flex items-end gap-2">
              <button
                type="button"
                onClick={() => setEmojiOpen((prev) => !prev)}
                aria-label={copy.emojiAria}
                aria-expanded={emojiOpen}
                title={copy.emojiTitle}
                className={`tap-snappy min-w-[44px] min-h-[44px] rounded-2xl border flex items-center justify-center shrink-0 cursor-pointer transition-colors ${
                  emojiOpen
                    ? 'bg-[var(--md-primary-container)] border-[var(--md-primary)]/50 text-[var(--md-primary)]'
                    : 'bg-[var(--md-surface)] border-[var(--md-outline-variant)]/80 text-[var(--md-on-surface-variant)] hover:text-[var(--md-on-surface)]'
                }`}
              >
                <Smile className="w-5 h-5" />
              </button>
              <div className="relative flex-1 min-w-0">
                <input
                  ref={inputRef}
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
