import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ExternalLink,
  Megaphone,
  Pin,
  RefreshCw,
  Shield,
  ShoppingBag,
  Users,
  WifiOff,
} from 'lucide-react';
import { AIRSOFT_EXTERNAL_LINK } from '../data/community';
import {
  fetchCommunityNotices,
  fetchFacebookCommunityConfig,
  formatFollowersCount,
  getCachedCommunityNotices,
  getInitialFacebookConfig,
  subscribeFacebookConfig,
  type CommunityNotice,
  type FacebookCommunityConfig,
} from '../services/facebookCommunity';
import { recordCommunityLinkClick } from '../services/linkClickTracker';
import { useI18n } from '../i18n/I18nContext';

interface FacebookFeedViewProps {
  onOpenAdmin?: () => void;
}

export const FacebookFeedView: React.FC<FacebookFeedViewProps> = ({ onOpenAdmin }) => {
  const { lang, locale } = useI18n();
  const [config, setConfig] = useState<FacebookCommunityConfig>(getInitialFacebookConfig);
  const [notices, setNotices] = useState<CommunityNotice[]>(getCachedCommunityNotices);
  const [noticesStatus, setNoticesStatus] = useState<'loading' | 'ready' | 'offline' | 'error'>(
    () => (typeof navigator !== 'undefined' && !navigator.onLine ? 'offline' : 'loading')
  );
  const [isOnline, setIsOnline] = useState(
    () => (typeof navigator === 'undefined' ? true : navigator.onLine)
  );
  const [embedKey, setEmbedKey] = useState(0);
  const [iframeLoaded, setIframeLoaded] = useState(false);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [pluginWidth, setPluginWidth] = useState(500);

  const copy = useMemo(() => {
    if (lang === 'en') {
      return {
        eyebrow: 'Official Facebook community',
        title: 'G.O.E: Última Razão PT',
        subtitle: 'Latest posts from the public page and direct notices from the admin.',
        openFb: 'Open Facebook',
        reload: 'Reload feed',
        manageAdmin: 'Manage in Admin',
        noticesTitle: 'Community notices',
        pinned: 'Pinned',
        openLink: 'Open link',
        feedTitle: 'Facebook page feed',
        offlineTitle: 'You are offline',
        offlineBody:
          'The Facebook feed needs an internet connection. Saved notices above stay available offline.',
        embedTip:
          'If the Facebook feed looks blank, your browser (Safari, Brave or an ad blocker) may block Meta widgets. Tap "Open Facebook" to view all posts directly.',
      };
    }
    if (lang === 'es') {
      return {
        eyebrow: 'Comunidad oficial de Facebook',
        title: 'G.O.E: Última Razão PT',
        subtitle: 'Últimas publicaciones de la página pública y avisos directos del administrador.',
        openFb: 'Abrir Facebook',
        reload: 'Recargar feed',
        manageAdmin: 'Gestionar en Admin',
        noticesTitle: 'Avisos de la comunidad',
        pinned: 'Fijado',
        openLink: 'Abrir enlace',
        feedTitle: 'Feed de la página de Facebook',
        offlineTitle: 'Sin conexión',
        offlineBody:
          'El feed de Facebook necesita conexión a internet. Los avisos guardados arriba siguen disponibles offline.',
        embedTip:
          'Si el feed de Facebook aparece en blanco, tu navegador (Safari, Brave o bloqueador) puede bloquear los widgets de Meta. Pulsa «Abrir Facebook» para ver todas las publicaciones.',
      };
    }
    return {
      eyebrow: 'Comunidade oficial no Facebook',
      title: 'G.O.E: Última Razão PT',
      subtitle: 'Publicações recentes da página pública e avisos diretos do administrador.',
      openFb: 'Abrir Facebook',
      reload: 'Recarregar feed',
      manageAdmin: 'Gerir no Admin',
      noticesTitle: 'Avisos da comunidade',
      pinned: 'Fixado',
      openLink: 'Abrir ligação',
      feedTitle: 'Feed da página do Facebook',
      offlineTitle: 'Sem ligação à internet',
      offlineBody:
        'O feed do Facebook precisa de internet. Os avisos guardados acima continuam disponíveis offline.',
      embedTip:
        'Se o feed do Facebook aparecer em branco, o navegador (Safari, Brave ou bloqueador de anúncios) pode estar a bloquear os widgets da Meta. Toca em «Abrir Facebook» para ver todas as publicações.',
    };
  }, [lang]);

  useEffect(() => {
    const unsub = subscribeFacebookConfig(setConfig);
    void fetchFacebookCommunityConfig().then(setConfig);
    return unsub;
  }, []);

  const loadNotices = useCallback(async () => {
    if (typeof navigator !== 'undefined' && !navigator.onLine) {
      setNoticesStatus('offline');
      return;
    }
    setNoticesStatus('loading');
    const res = await fetchCommunityNotices();
    setNotices(res.notices);
    setNoticesStatus(res.status);
  }, []);

  useEffect(() => {
    void loadNotices();
  }, [loadNotices]);

  useEffect(() => {
    const goOnline = () => {
      setIsOnline(true);
      void loadNotices();
      void fetchFacebookCommunityConfig(true).then(setConfig);
    };
    const goOffline = () => setIsOnline(false);
    window.addEventListener('online', goOnline);
    window.addEventListener('offline', goOffline);
    return () => {
      window.removeEventListener('online', goOnline);
      window.removeEventListener('offline', goOffline);
    };
  }, [loadNotices]);

  useEffect(() => {
    const updateWidth = () => {
      const el = containerRef.current;
      if (!el) return;
      const w = Math.floor(el.getBoundingClientRect().width);
      // Meta Page Plugin accepts strictly 180px..500px
      setPluginWidth(Math.max(260, Math.min(500, w - 4)));
    };
    updateWidth();
    window.addEventListener('resize', updateWidth);
    return () => window.removeEventListener('resize', updateWidth);
  }, []);

  const pluginSrc = useMemo(() => {
    const params = new URLSearchParams({
      href: config.pageUrl,
      tabs: 'timeline',
      width: String(pluginWidth),
      height: '560',
      small_header: 'true',
      adapt_container_width: 'true',
      hide_cover: 'false',
      show_facepile: 'true',
    });
    return `https://www.facebook.com/plugins/page.php?${params.toString()}`;
  }, [config.pageUrl, pluginWidth]);

  const formatNoticeDate = (ms: number) => {
    if (!ms) return '';
    try {
      return new Intl.DateTimeFormat(locale, {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      }).format(new Date(ms));
    } catch {
      return '';
    }
  };

  const handleReload = () => {
    setIframeLoaded(false);
    setEmbedKey((k) => k + 1);
    void loadNotices();
    void fetchFacebookCommunityConfig(true).then(setConfig);
  };

  return (
    <div className="max-w-4xl mx-auto w-full flex flex-col gap-5">
      {/* Header card with live followers badge */}
      <section className="rounded-2xl border border-[var(--md-outline-variant)] bg-[var(--md-surface-container)] p-5 sm:p-6 flex flex-col gap-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex items-start gap-3 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-[#d4af5a]/16 border border-[#d4af5a]/45 text-[#f2cc4d] flex items-center justify-center shrink-0">
              <Shield className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <div className="text-[11px] font-semibold text-[#f5d04e]">
                {copy.eyebrow}
              </div>
              <h1 className="text-lg sm:text-xl font-bold text-[var(--md-on-surface)] leading-snug">
                {copy.title}
              </h1>
              <p className="text-xs text-[var(--md-on-surface-variant)] mt-0.5 leading-relaxed">
                {copy.subtitle}
              </p>
              <div className="mt-2 inline-flex items-center gap-1.5 font-mono text-[11px] font-bold text-[#f2cc4d] tabular-nums">
                <Users className="w-3.5 h-3.5 shrink-0" />
                <span>{formatFollowersCount(config.followersCount, lang)}</span>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <a
              href={config.pageUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => void recordCommunityLinkClick('goe')}
              className="tap-snappy min-h-[38px] px-3.5 rounded-xl bg-[var(--md-primary)] text-[var(--md-on-primary)] text-xs font-bold inline-flex items-center gap-1.5 hover:brightness-105 transition"
            >
              <span>{copy.openFb}</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
            <button
              type="button"
              onClick={handleReload}
              className="tap-snappy min-h-[38px] px-3 rounded-xl bg-[var(--md-surface-container-low)] border border-[var(--md-outline-variant)] text-xs font-semibold text-[var(--md-on-surface)] hover:bg-[var(--md-surface-container-high)] inline-flex items-center gap-1.5 cursor-pointer transition-colors"
            >
              <RefreshCw
                className={`w-3.5 h-3.5 text-[var(--md-primary)] ${noticesStatus === 'loading' ? 'animate-spin' : ''}`}
              />
              <span className="hidden sm:inline">{copy.reload}</span>
            </button>
            {onOpenAdmin && (
              <button
                type="button"
                onClick={onOpenAdmin}
                className="tap-snappy min-h-[38px] px-3 rounded-xl bg-[#f5d04e]/15 border border-[#f5d04e]/45 text-xs font-bold text-[#f5d04e] hover:bg-[#f5d04e]/25 inline-flex items-center gap-1.5 cursor-pointer transition-colors"
              >
                <Megaphone className="w-3.5 h-3.5" />
                <span>{copy.manageAdmin}</span>
              </button>
            )}
          </div>
        </div>
      </section>

      {/* Admin Community Notices (always visible, cached offline, immune to adblockers) */}
      {notices.length > 0 && (
        <section className="rounded-2xl border border-[var(--md-outline-variant)] bg-[var(--md-surface-container)] p-5 flex flex-col gap-3">
          <div className="flex items-center gap-2">
            <Megaphone className="w-4 h-4 text-[#f5d04e] shrink-0" />
            <h2 className="text-sm font-bold text-[var(--md-on-surface)]">
              {copy.noticesTitle}
            </h2>
          </div>

          <div className="flex flex-col gap-2.5">
            {notices.map((notice) => (
              <article
                key={notice.id}
                className={`rounded-xl border p-3.5 flex flex-col gap-1.5 ${
                  notice.pinned
                    ? 'border-[#f5d04e]/45 bg-[#f5d04e]/8'
                    : 'border-[var(--md-outline-variant)]/60 bg-[var(--md-surface-container-low)]'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-1.5 min-w-0">
                    {notice.pinned && (
                      <Pin className="w-3.5 h-3.5 text-[#f5d04e] shrink-0" />
                    )}
                    <h3 className="text-sm font-bold text-[var(--md-on-surface)] leading-snug">
                      {notice.title}
                    </h3>
                  </div>
                  {notice.createdAtMs > 0 && (
                    <span className="font-mono text-[10px] text-[var(--md-on-surface-variant)] shrink-0 tabular-nums">
                      {formatNoticeDate(notice.createdAtMs)}
                    </span>
                  )}
                </div>
                <p className="text-xs text-[var(--md-on-surface)]/90 leading-relaxed whitespace-pre-line">
                  {notice.body}
                </p>
                {notice.linkUrl && (
                  <a
                    href={notice.linkUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="self-start mt-1 text-[11px] font-bold text-[var(--md-primary)] hover:underline inline-flex items-center gap-1"
                  >
                    <span>{copy.openLink}</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                )}
              </article>
            ))}
          </div>
        </section>
      )}

      {/* Official Meta Facebook Page Plugin Embed */}
      <section className="rounded-2xl border border-[var(--md-outline-variant)] bg-[var(--md-surface-container)] p-4 sm:p-5 flex flex-col gap-3">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-sm font-bold text-[var(--md-on-surface)]">
            {copy.feedTitle}
          </h2>
          <span className="font-mono text-[10px] text-[var(--md-on-surface-variant)] truncate">
            facebook.com/maybeagoe
          </span>
        </div>

        <div ref={containerRef} className="w-full flex flex-col items-center">
          {!isOnline ? (
            <div className="w-full rounded-xl border border-[var(--md-outline-variant)]/60 bg-[var(--md-surface-container-low)] p-6 text-center flex flex-col items-center gap-2">
              <WifiOff className="w-6 h-6 text-[var(--md-on-surface-variant)]" />
              <p className="text-sm font-bold text-[var(--md-on-surface)]">
                {copy.offlineTitle}
              </p>
              <p className="text-xs text-[var(--md-on-surface-variant)] max-w-md leading-relaxed">
                {copy.offlineBody}
              </p>
            </div>
          ) : (
            <div className="w-full flex justify-center relative">
              {!iframeLoaded && (
                <div
                  aria-hidden="true"
                  className="absolute inset-0 max-w-[500px] mx-auto rounded-xl bg-[var(--md-surface-container-low)] border border-[var(--md-outline-variant)]/40 animate-pulse"
                />
              )}
              <iframe
                key={`${pluginWidth}-${embedKey}`}
                title={copy.title}
                src={pluginSrc}
                width={pluginWidth}
                height={560}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                onLoad={() => setIframeLoaded(true)}
                className="relative rounded-xl border border-[var(--md-outline-variant)]/40 bg-white max-w-full"
                allow="autoplay; clipboard-write; encrypted-media; picture-in-picture; web-share"
              />
            </div>
          )}
        </div>

        <p className="text-[11px] text-[var(--md-on-surface-variant)] leading-relaxed text-center max-w-lg mx-auto">
          {copy.embedTip}
        </p>
      </section>

      {/* External Community Partner: JogarAirsoft.pt */}
      <a
        href={AIRSOFT_EXTERNAL_LINK.url}
        target="_blank"
        rel="noopener noreferrer"
        onClick={() => void recordCommunityLinkClick('airsoft')}
        title={AIRSOFT_EXTERNAL_LINK.disclaimer[lang]}
        className="group rounded-2xl border border-[#74b4ed]/40 bg-[var(--md-surface-container)] hover:bg-[var(--md-surface-container-high)] hover:border-[#f2cc4d]/55 p-4 flex items-center gap-3.5 text-left transition-colors"
      >
        <div className="w-10 h-10 rounded-xl bg-[#74b4ed]/18 border border-[#74b4ed]/35 text-[#74b4ed] flex items-center justify-center shrink-0">
          <ShoppingBag className="w-5 h-5" />
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2 min-w-0">
            <span className="text-sm font-bold text-[var(--md-on-surface)] truncate">
              {AIRSOFT_EXTERNAL_LINK.name}
            </span>
            <span className="text-[10px] font-semibold text-[#74b4ed] shrink-0">
              · {AIRSOFT_EXTERNAL_LINK.tag[lang]}
            </span>
          </div>
          <p className="text-xs text-[var(--md-on-surface-variant)] mt-0.5 line-clamp-2">
            {AIRSOFT_EXTERNAL_LINK.shortDesc[lang]}
          </p>
        </div>
        <ExternalLink className="w-4 h-4 text-[#74b4ed] group-hover:text-[#f5d04e] shrink-0 transition-colors" />
      </a>
    </div>
  );
};
