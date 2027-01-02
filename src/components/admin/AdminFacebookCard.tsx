import React, { useCallback, useEffect, useState } from 'react';
import {
  CheckCircle2,
  ExternalLink,
  Megaphone,
  Pin,
  PinOff,
  Plus,
  RefreshCw,
  Save,
  Trash2,
  Users,
} from 'lucide-react';
import {
  createCommunityNotice,
  deleteCommunityNotice,
  fetchCommunityNotices,
  fetchFacebookCommunityConfig,
  formatFollowersCount,
  NOTICE_BODY_MAX,
  NOTICE_LINK_MAX,
  NOTICE_TITLE_MAX,
  sanitizeHttpsUrl,
  saveFacebookCommunityConfig,
  toggleCommunityNoticePin,
  type CommunityNotice,
} from '../../services/facebookCommunity';
import { FACEBOOK_PAGE_URL } from '../../data/community';
import { useI18n } from '../../i18n/I18nContext';

export const AdminFacebookCard: React.FC = () => {
  const { lang } = useI18n();

  const [followersInput, setFollowersInput] = useState('');
  const [pageUrl, setPageUrl] = useState(FACEBOOK_PAGE_URL);
  const [savingConfig, setSavingConfig] = useState(false);
  const [configMsg, setConfigMsg] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  const [notices, setNotices] = useState<CommunityNotice[]>([]);
  const [loadingNotices, setLoadingNotices] = useState(true);
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [linkUrl, setLinkUrl] = useState('');
  const [pinned, setPinned] = useState(false);
  const [creating, setCreating] = useState(false);
  const [noticeMsg, setNoticeMsg] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  const loadData = useCallback(async () => {
    setLoadingNotices(true);
    try {
      const [cfg, nRes] = await Promise.all([
        fetchFacebookCommunityConfig(true),
        fetchCommunityNotices(),
      ]);
      setFollowersInput(String(cfg.followersCount));
      setPageUrl(cfg.pageUrl);
      setNotices(nRes.notices);
    } finally {
      setLoadingNotices(false);
    }
  }, []);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const parsedFollowers = Math.round(Number(followersInput.replace(/[^\d]/g, '')));

  const handleSaveFollowers = async (e: React.FormEvent) => {
    e.preventDefault();
    setConfigMsg(null);
    if (!Number.isInteger(parsedFollowers) || parsedFollowers < 0 || parsedFollowers > 100_000_000) {
      setConfigMsg({
        type: 'err',
        text: lang === 'en' ? 'Enter a valid number.' : 'Introduz um número válido.',
      });
      return;
    }
    setSavingConfig(true);
    try {
      const saved = await saveFacebookCommunityConfig({
        followersCount: parsedFollowers,
        pageUrl,
      });
      setFollowersInput(String(saved.followersCount));
      setConfigMsg({
        type: 'ok',
        text:
          lang === 'en'
            ? `Updated live to ${formatFollowersCount(saved.followersCount, lang)}.`
            : `Atualizado ao vivo para ${formatFollowersCount(saved.followersCount, lang)}.`,
      });
    } catch {
      setConfigMsg({
        type: 'err',
        text:
          lang === 'en'
            ? 'Could not save followers count.'
            : 'Não foi possível guardar os seguidores.',
      });
    } finally {
      setSavingConfig(false);
    }
  };

  const handleCreateNotice = async (e: React.FormEvent) => {
    e.preventDefault();
    setNoticeMsg(null);
    const cleanTitle = title.trim();
    const cleanBody = body.trim();
    const rawLink = linkUrl.trim();
    if (cleanTitle.length < 2 || cleanBody.length < 2) {
      setNoticeMsg({
        type: 'err',
        text:
          lang === 'en'
            ? 'Title and message are required.'
            : 'Título e mensagem são obrigatórios.',
      });
      return;
    }
    if (rawLink && !sanitizeHttpsUrl(rawLink)) {
      setNoticeMsg({
        type: 'err',
        text:
          lang === 'en'
            ? 'Link must start with https://.'
            : 'A ligação tem de começar por https://.',
      });
      return;
    }
    setCreating(true);
    try {
      await createCommunityNotice({
        title: cleanTitle,
        body: cleanBody,
        linkUrl: rawLink,
        pinned,
      });
      setTitle('');
      setBody('');
      setLinkUrl('');
      setPinned(false);
      setNoticeMsg({
        type: 'ok',
        text: lang === 'en' ? 'Notice published!' : 'Aviso publicado!',
      });
      const res = await fetchCommunityNotices();
      setNotices(res.notices);
    } catch {
      setNoticeMsg({
        type: 'err',
        text:
          lang === 'en'
            ? 'Could not publish notice.'
            : 'Não foi possível publicar o aviso.',
      });
    } finally {
      setCreating(false);
    }
  };

  const handleTogglePin = async (n: CommunityNotice) => {
    setBusyId(n.id);
    try {
      await toggleCommunityNoticePin(n.id, !n.pinned);
      const res = await fetchCommunityNotices();
      setNotices(res.notices);
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (id: string) => {
    setBusyId(id);
    try {
      await deleteCommunityNotice(id);
      setNotices((prev) => prev.filter((item) => item.id !== id));
    } finally {
      setBusyId(null);
    }
  };

  return (
    <section className="rounded-2xl border border-[var(--md-outline-variant)] bg-[var(--md-surface-container)] p-5 flex flex-col gap-5">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-start gap-2.5">
          <Users className="w-5 h-5 text-[#f5d04e] shrink-0 mt-0.5" />
          <div>
            <h2 className="text-base font-bold text-[var(--md-on-surface)]">
              {lang === 'en'
                ? 'Facebook Page & Notices'
                : lang === 'es'
                  ? 'Página Facebook y Avisos'
                  : 'Página Facebook & Avisos'}
            </h2>
            <p className="text-xs text-[var(--md-on-surface-variant)] mt-0.5">
              {lang === 'en'
                ? 'Update the live follower count (About & Feed) and publish announcements without republishing the app.'
                : lang === 'es'
                  ? 'Actualiza el contador de seguidores en vivo y publica avisos sin volver a publicar la app.'
                  : 'Atualiza os seguidores ao vivo (em Sobre e no Feed) e publica avisos sem republicar a app.'}
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => void loadData()}
          className="min-h-[34px] px-2.5 rounded-lg bg-[var(--md-surface-container-low)] border border-[var(--md-outline-variant)] text-[var(--md-on-surface)] hover:bg-[var(--md-surface-container-high)] cursor-pointer"
          aria-label="Refresh"
        >
          <RefreshCw
            className={`w-3.5 h-3.5 text-[#f5d04e] ${loadingNotices ? 'animate-spin' : ''}`}
          />
        </button>
      </div>

      {/* Followers count quick editor */}
      <form
        onSubmit={(e) => void handleSaveFollowers(e)}
        className="rounded-xl border border-[var(--md-outline-variant)]/60 bg-[var(--md-surface-container-low)] p-3.5 flex flex-col gap-3"
      >
        <div className="flex flex-wrap items-end gap-2">
          <label className="flex-1 min-w-[160px] flex flex-col gap-1">
            <span className="text-[11px] font-bold text-[var(--md-on-surface)]">
              {lang === 'en' ? 'G.O.E Facebook followers' : 'Seguidores da página G.O.E'}
            </span>
            <input
              type="text"
              inputMode="numeric"
              value={followersInput}
              onChange={(e) => setFollowersInput(e.target.value.replace(/[^\d]/g, ''))}
              placeholder="23510"
              className="min-h-[38px] px-3 rounded-lg bg-[var(--md-surface-container)] border border-[var(--md-outline-variant)] text-sm font-mono font-bold text-[var(--md-on-surface)] tabular-nums"
            />
          </label>
          <div className="flex items-center gap-1.5">
            {[10, 50, 100].map((delta) => (
              <button
                key={delta}
                type="button"
                onClick={() =>
                  setFollowersInput(String((Number.isFinite(parsedFollowers) ? parsedFollowers : 0) + delta))
                }
                className="min-h-[38px] px-2.5 rounded-lg bg-[var(--md-surface-container-high)] border border-[var(--md-outline-variant)] text-[11px] font-mono font-bold text-[var(--md-on-surface)] hover:brightness-110 cursor-pointer"
              >
                +{delta}
              </button>
            ))}
          </div>
          <button
            type="submit"
            disabled={savingConfig}
            className="min-h-[38px] px-4 rounded-lg bg-[var(--md-primary)] text-[var(--md-on-primary)] text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
          >
            <Save className="w-3.5 h-3.5" />
            <span>{lang === 'en' ? 'Save' : 'Guardar'}</span>
          </button>
        </div>

        {configMsg && (
          <p
            className={`text-xs flex items-center gap-1.5 ${
              configMsg.type === 'ok' ? 'text-emerald-400' : 'text-red-400'
            }`}
          >
            {configMsg.type === 'ok' && <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />}
            <span>{configMsg.text}</span>
          </p>
        )}
      </form>

      {/* Publish short notice */}
      <form
        onSubmit={(e) => void handleCreateNotice(e)}
        className="rounded-xl border border-[var(--md-outline-variant)]/60 bg-[var(--md-surface-container-low)] p-3.5 flex flex-col gap-2.5"
      >
        <div className="flex items-center gap-1.5 text-xs font-bold text-[var(--md-on-surface)]">
          <Megaphone className="w-3.5 h-3.5 text-[#f5d04e]" />
          <span>{lang === 'en' ? 'Publish notice in Community → Facebook' : 'Publicar aviso em Comunidade → Facebook'}</span>
        </div>
        <input
          type="text"
          maxLength={NOTICE_TITLE_MAX}
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder={lang === 'en' ? 'Notice headline' : 'Título curto do aviso'}
          className="min-h-[38px] px-3 rounded-lg bg-[var(--md-surface-container)] border border-[var(--md-outline-variant)] text-xs text-[var(--md-on-surface)]"
        />
        <textarea
          maxLength={NOTICE_BODY_MAX}
          rows={3}
          value={body}
          onChange={(e) => setBody(e.target.value)}
          placeholder={lang === 'en' ? 'Message shown to all users (works offline too)' : 'Mensagem visível para todos (funciona mesmo offline)'}
          className="p-3 rounded-lg bg-[var(--md-surface-container)] border border-[var(--md-outline-variant)] text-xs text-[var(--md-on-surface)] resize-y"
        />
        <input
          type="url"
          maxLength={NOTICE_LINK_MAX}
          value={linkUrl}
          onChange={(e) => setLinkUrl(e.target.value)}
          placeholder={lang === 'en' ? 'Optional link (https://...)' : 'Ligação opcional (https://...)'}
          className="min-h-[36px] px-3 rounded-lg bg-[var(--md-surface-container)] border border-[var(--md-outline-variant)] text-xs font-mono text-[var(--md-on-surface)]"
        />
        <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
          <label className="inline-flex items-center gap-2 text-xs text-[var(--md-on-surface-variant)] cursor-pointer">
            <input
              type="checkbox"
              checked={pinned}
              onChange={(e) => setPinned(e.target.checked)}
              className="accent-[#f5d04e]"
            />
            <span>{lang === 'en' ? 'Pin to top' : 'Fixar no topo'}</span>
          </label>
          <button
            type="submit"
            disabled={creating}
            className="min-h-[38px] px-4 rounded-lg bg-[var(--md-primary)] text-[var(--md-on-primary)] text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>{lang === 'en' ? 'Publish notice' : 'Publicar aviso'}</span>
          </button>
        </div>
        {noticeMsg && (
          <p className={`text-xs ${noticeMsg.type === 'ok' ? 'text-emerald-400' : 'text-red-400'}`}>
            {noticeMsg.text}
          </p>
        )}
      </form>

      {/* Existing notices list */}
      {notices.length > 0 && (
        <div className="flex flex-col gap-2">
          {notices.map((n) => (
            <div
              key={n.id}
              className="rounded-xl border border-[var(--md-outline-variant)]/50 bg-[var(--md-surface-container-low)] p-3 flex items-start justify-between gap-3"
            >
              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  {n.pinned && <Pin className="w-3 h-3 text-[#f5d04e] shrink-0" />}
                  <p className="text-xs font-bold text-[var(--md-on-surface)] truncate">
                    {n.title}
                  </p>
                </div>
                <p className="text-[11px] text-[var(--md-on-surface-variant)] line-clamp-2 mt-0.5">
                  {n.body}
                </p>
                {n.linkUrl && (
                  <a
                    href={n.linkUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-[10px] font-mono text-[var(--md-primary)] hover:underline mt-1"
                  >
                    <ExternalLink className="w-2.5 h-2.5" />
                    <span>{n.linkUrl.slice(0, 44)}</span>
                  </a>
                )}
              </div>
              <div className="flex items-center gap-1 shrink-0">
                <button
                  type="button"
                  disabled={busyId === n.id}
                  onClick={() => void handleTogglePin(n)}
                  title={n.pinned ? 'Desafixar' : 'Fixar'}
                  className="w-8 h-8 rounded-lg bg-[var(--md-surface-container)] border border-[var(--md-outline-variant)]/60 flex items-center justify-center text-[var(--md-on-surface)] hover:text-[#f5d04e] cursor-pointer disabled:opacity-50"
                >
                  {n.pinned ? <PinOff className="w-3.5 h-3.5" /> : <Pin className="w-3.5 h-3.5" />}
                </button>
                <button
                  type="button"
                  disabled={busyId === n.id}
                  onClick={() => void handleDelete(n.id)}
                  title="Apagar"
                  className="w-8 h-8 rounded-lg bg-[var(--md-surface-container)] border border-[var(--md-outline-variant)]/60 flex items-center justify-center text-red-400 hover:bg-red-500/15 cursor-pointer disabled:opacity-50"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
};
