import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ExternalLink,
  Gamepad2,
  Megaphone,
  MessageCircle,
  Music2,
  Pin,
  RefreshCw,
  Shield,
  ShoppingBag,
  Users,
  WifiOff,
} from 'lucide-react';
import { AIRSOFT_EXTERNAL_LINK, COMMUNITY_LINKS } from '../data/community';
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
import fbHeroCover from '../assets/images/fb_postospt_hero_1798851039807.jpg';

interface FacebookFeedViewProps {
  onOpenAdmin?: () => void;
}

type FeedDisplayMode = 'card' | 'embed';

/**
 * Meta's page.php timeline widget aggressively hangs on a blank white spinner
 * inside iOS Safari, standalone PWAs, and many mobile WebViews due to ITP /
 * third-party cookie blocking. Default to the rich dark Official Card there
 * while keeping the live Meta widget one tap away.
 */
function shouldDefaultToCard(): boolean {
  if (typeof window === 'undefined') return true;
  const ua = window.navigator.userAgent || '';
  const isStandalone =
    window.matchMedia?.('(display-mode: standalone)').matches ||
    (window.navigator as { standalone?: boolean }).standalone === true;
  const isIOS = /iPhone|iPad|iPod/i.test(ua);
  const isMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(ua);
  return isStandalone || isIOS || isMobile;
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
  const [displayMode, setDisplayMode] = useState<FeedDisplayMode>(() =>
    shouldDefaultToCard() ? 'card' : 'embed'
  );
  const [embedKey, setEmbedKey] = useState(0);
  const [iframeLoaded, setIframeLoaded] = useState(false);
  const [embedStalled, setEmbedStalled] = useState(false);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [pluginWidth, setPluginWidth] = useState<number | null>(null);

  const groupLink = COMMUNITY_LINKS.find((item) => item.id === 'fbgrupo');
  const channelLink = COMMUNITY_LINKS.find((item) => item.id === 'quartel');
  const tiktokLink = COMMUNITY_LINKS.find((item) => item.id === 'tiktok');
  const discordLink = COMMUNITY_LINKS.find((item) => item.id === 'discord');

  const copy = useMemo(() => {
    if (lang === 'en') {
      return {
        eyebrow: 'Official Facebook community',
        title: 'G.O.E: Última Razão PT',
        subtitle: 'Latest posts from the public page and direct notices from the admin.',
        openFb: 'Open Facebook',
        reload: 'Reload',
        manageAdmin: 'Manage in Admin',
        noticesTitle: 'Community notices',
        pinned: 'Pinned',
        openLink: 'Open link',
        feedTitle: 'Official page & community',
        modeCard: 'Quick card',
        modeEmbed: 'Meta widget',
        cardHeadline: 'See the latest posts directly on Facebook',
        cardBody:
          'Mobile browsers and installed apps often block Meta’s embedded timeline (leaving a blank white box with a spinner). Open the page directly for instant, full-resolution posts, photos, and videos.',
        cardPrimaryCta: 'View posts on Facebook',
        tryEmbed: 'Try Meta widget anyway',
        backToCard: 'Switch to quick card',
        stalledTip:
          'If the Meta widget looks blank or stuck spinning, tap "Quick card" or "Open Facebook" to view all posts directly.',
        offlineTitle: 'You are offline',
        offlineBody:
          'The Facebook feed needs an internet connection. Saved notices above stay available offline.',
      };
    }
    if (lang === 'es') {
      return {
        eyebrow: 'Comunidad oficial de Facebook',
        title: 'G.O.E: Última Razão PT',
        subtitle: 'Últimas publicaciones de la página pública y avisos directos del administrador.',
        openFb: 'Abrir Facebook',
        reload: 'Recargar',
        manageAdmin: 'Gestionar en Admin',
        noticesTitle: 'Avisos de la comunidad',
        pinned: 'Fijado',
        openLink: 'Abrir enlace',
        feedTitle: 'Página oficial y comunidad',
        modeCard: 'Tarjeta rápida',
        modeEmbed: 'Widget Meta',
        cardHeadline: 'Ver las últimas publicaciones directamente en Facebook',
        cardBody:
          'Los navegadores móviles y la app instalada suelen bloquear el widget integrado de Meta (dejando un cuadro blanco cargando sin fin). Abre la página directamente para ver todas las publicaciones, fotos y vídeos al instante.',
        cardPrimaryCta: 'Ver publicaciones en Facebook',
        tryEmbed: 'Probar widget Meta igualmente',
        backToCard: 'Volver a tarjeta rápida',
        stalledTip:
          'Si el widget de Meta aparece en blanco o se queda cargando, pulsa «Tarjeta rápida» o «Abrir Facebook».',
        offlineTitle: 'Sin conexión',
        offlineBody:
          'El feed de Facebook necesita conexión a internet. Los avisos guardados arriba siguen disponibles offline.',
      };
    }
    return {
      eyebrow: 'Comunidade oficial no Facebook',
      title: 'G.O.E: Última Razão PT',
      subtitle: 'Publicações recentes da página pública e avisos diretos do administrador.',
      openFb: 'Abrir Facebook',
      reload: 'Atualizar',
      manageAdmin: 'Gerir no Admin',
      noticesTitle: 'Avisos da comunidade',
      pinned: 'Fixado',
      openLink: 'Abrir ligação',
      feedTitle: 'Página oficial e comunidade',
      modeCard: 'Cartão rápido',
      modeEmbed: 'Widget Meta',
      cardHeadline: 'Vê as últimas publicações diretamente no Facebook',
      cardBody:
        'Os telemóveis e a app instalada costumam bloquear o feed embutido da Meta (deixando o quadrado branco parado a carregar). Toca abaixo para abrir todas as publicações, fotos e vídeos sem bloqueios.',
      cardPrimaryCta: 'Ver publicações no Facebook',
      tryEmbed: 'Tentar widget Meta mesmo assim',
      backToCard: 'Voltar ao cartão rápido',
      stalledTip:
        'Se o widget da Meta ficar branco ou preso a carregar, toca em «Cartão rápido» ou em «Abrir Facebook».',
      offlineTitle: 'Sem ligação à internet',
      offlineBody:
        'O feed do Facebook precisa de internet. Os avisos guardados acima continuam disponíveis offline.',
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

  // Measure container width before mounting iframe so Meta never renders clipped at 500px
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const measure = () => {
      const w = Math.floor(el.getBoundingClientRect().width);
      if (w > 0) {
        setPluginWidth(Math.max(260, Math.min(500, w - 2)));
      }
    };
    measure();

    if (typeof ResizeObserver !== 'undefined') {
      const ro = new ResizeObserver(measure);
      ro.observe(el);
      return () => ro.disconnect();
    }
    window.addEventListener('resize', measure);
    return () => window.removeEventListener('resize', measure);
  }, [displayMode]);

  // Flag stalled iframe after 5.5s so the user always sees a crisp escape hatch
  useEffect(() => {
    if (displayMode !== 'embed' || !isOnline || !pluginWidth) return;
    setEmbedStalled(false);
    const id = window.setTimeout(() => {
      setEmbedStalled(true);
    }, 5500);
    return () => window.clearTimeout(id);
  }, [displayMode, isOnline, pluginWidth, embedKey]);

  const pluginSrc = useMemo(() => {
    const w = pluginWidth ?? 340;
    const params = new URLSearchParams({
      href: config.pageUrl,
      tabs: 'timeline',
      width: String(w),
      height: '500',
      small_header: 'false',
      adapt_container_width: 'true',
      hide_cover: 'false',
      show_facepile: 'false',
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
    setEmbedStalled(false);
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

      {/* Official Community Card (mobile/PWA reliable) + Optional Meta Page Plugin Embed */}
      <section className="rounded-2xl border border-[var(--md-outline-variant)] bg-[var(--md-surface-container)] p-4 sm:p-5 flex flex-col gap-3.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="min-w-0">
            <h2 className="text-sm font-bold text-[var(--md-on-surface)]">
              {copy.feedTitle}
            </h2>
            <span className="font-mono text-[10px] text-[var(--md-on-surface-variant)]">
              facebook.com/maybeagoe
            </span>
          </div>

          <div
            role="tablist"
            className="inline-flex p-0.5 rounded-xl bg-[var(--md-surface-container-low)] border border-[var(--md-outline-variant)]/70 gap-0.5"
          >
            <button
              type="button"
              role="tab"
              aria-selected={displayMode === 'card'}
              onClick={() => setDisplayMode('card')}
              className={`tap-snappy px-2.5 py-1.5 rounded-lg text-[11px] font-bold cursor-pointer transition-colors ${
                displayMode === 'card'
                  ? 'bg-[var(--md-primary)] text-[var(--md-on-primary)]'
                  : 'text-[var(--md-on-surface-variant)] hover:text-[var(--md-on-surface)]'
              }`}
            >
              {copy.modeCard}
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={displayMode === 'embed'}
              onClick={() => {
                setIframeLoaded(false);
                setEmbedStalled(false);
                setDisplayMode('embed');
              }}
              className={`tap-snappy px-2.5 py-1.5 rounded-lg text-[11px] font-bold cursor-pointer transition-colors ${
                displayMode === 'embed'
                  ? 'bg-[var(--md-primary)] text-[var(--md-on-primary)]'
                  : 'text-[var(--md-on-surface-variant)] hover:text-[var(--md-on-surface)]'
              }`}
            >
              {copy.modeEmbed}
            </button>
          </div>
        </div>

        {displayMode === 'card' ? (
          <div className="flex flex-col gap-3.5">
            {/* Dark Hero Showcase Card — zero white blank box, instant load */}
            <div className="relative overflow-hidden rounded-2xl border border-[var(--md-primary)]/40 bg-[#0b1320] min-h-[210px] sm:min-h-[240px] flex flex-col justify-end p-4 sm:p-5">
              <img
                src={fbHeroCover}
                alt="G.O.E: Última Razão PT"
                decoding="async"
                className="pointer-events-none select-none absolute inset-0 w-full h-full object-cover object-center opacity-75"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#070d16]/95 via-[#070d16]/68 to-[#070d16]/25"
              />

              <div className="relative z-10 flex flex-col gap-2.5">
                <div className="inline-flex items-center gap-1.5 text-[11px] font-mono font-bold text-[#f2cc4d] tabular-nums">
                  <Users className="w-3.5 h-3.5" />
                  <span>{formatFollowersCount(config.followersCount, lang)}</span>
                </div>
                <h3 className="text-base sm:text-lg font-extrabold text-white leading-snug">
                  {copy.cardHeadline}
                </h3>
                <p className="text-xs text-slate-200/90 leading-relaxed max-w-xl">
                  {copy.cardBody}
                </p>
                <div className="flex flex-wrap items-center gap-2 pt-1">
                  <a
                    href={config.pageUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => void recordCommunityLinkClick('goe')}
                    className="tap-snappy min-h-[42px] px-4 rounded-xl bg-gradient-to-r from-[#f5d04e] to-[#f59e0b] text-[#141124] text-xs font-extrabold inline-flex items-center gap-2 hover:brightness-105 shadow-[0_6px_20px_rgba(245,208,78,0.3)]"
                  >
                    <span>{copy.cardPrimaryCta}</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                  <button
                    type="button"
                    onClick={() => {
                      setIframeLoaded(false);
                      setEmbedStalled(false);
                      setDisplayMode('embed');
                    }}
                    className="tap-snappy min-h-[42px] px-3.5 rounded-xl bg-white/10 hover:bg-white/16 border border-white/20 text-xs font-semibold text-white inline-flex items-center gap-1.5 cursor-pointer backdrop-blur-md"
                  >
                    <span>{copy.tryEmbed}</span>
                  </button>
                </div>
              </div>
            </div>

            {/* Direct official channels grid */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              {groupLink?.url && (
                <a
                  href={groupLink.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => void recordCommunityLinkClick(groupLink.id)}
                  className="tap-snappy rounded-xl border border-[var(--md-outline-variant)]/75 bg-[var(--md-surface-container-low)] hover:border-[var(--md-primary)]/60 p-3 flex flex-col gap-1"
                >
                  <Users className="w-4 h-4 text-[#f5d04e]" />
                  <span className="text-xs font-bold text-[var(--md-on-surface)] truncate">
                    {groupLink.label}
                  </span>
                </a>
              )}
              {channelLink?.url && (
                <a
                  href={channelLink.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => void recordCommunityLinkClick(channelLink.id)}
                  className="tap-snappy rounded-xl border border-[var(--md-outline-variant)]/75 bg-[var(--md-surface-container-low)] hover:border-[var(--md-primary)]/60 p-3 flex flex-col gap-1"
                >
                  <MessageCircle className="w-4 h-4 text-[#74b4ed]" />
                  <span className="text-xs font-bold text-[var(--md-on-surface)] truncate">
                    Quartel-General
                  </span>
                </a>
              )}
              {tiktokLink?.url && (
                <a
                  href={tiktokLink.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => void recordCommunityLinkClick(tiktokLink.id)}
                  className="tap-snappy rounded-xl border border-[var(--md-outline-variant)]/75 bg-[var(--md-surface-container-low)] hover:border-[var(--md-primary)]/60 p-3 flex flex-col gap-1"
                >
                  <Music2 className="w-4 h-4 text-[#f5d04e]" />
                  <span className="text-xs font-bold text-[var(--md-on-surface)] truncate">
                    TikTok
                  </span>
                </a>
              )}
              {discordLink?.url && (
                <a
                  href={discordLink.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => void recordCommunityLinkClick(discordLink.id)}
                  className="tap-snappy rounded-xl border border-[var(--md-outline-variant)]/75 bg-[var(--md-surface-container-low)] hover:border-[var(--md-primary)]/60 p-3 flex flex-col gap-1"
                >
                  <Gamepad2 className="w-4 h-4 text-[#74b4ed]" />
                  <span className="text-xs font-bold text-[var(--md-on-surface)] truncate">
                    Discord
                  </span>
                </a>
              )}
            </div>
          </div>
        ) : (
          <div ref={containerRef} className="w-full flex flex-col items-center gap-3">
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
              <>
                <div className="w-full flex justify-center relative min-h-[500px]">
                  {(!iframeLoaded || !pluginWidth) && (
                    <div
                      aria-hidden="true"
                      className="absolute inset-0 max-w-[500px] mx-auto rounded-xl bg-[#0d1926] border border-[var(--md-outline-variant)]/40 animate-pulse"
                    />
                  )}
                  {pluginWidth && (
                    <iframe
                      key={`${pluginWidth}-${embedKey}`}
                      title={copy.title}
                      src={pluginSrc}
                      width={pluginWidth}
                      height={500}
                      style={{ width: pluginWidth, height: 500, border: 'none' }}
                      scrolling="no"
                      frameBorder="0"
                      referrerPolicy="no-referrer-when-downgrade"
                      onLoad={() => setIframeLoaded(true)}
                      className="relative rounded-xl border border-[var(--md-outline-variant)]/40 bg-[#0d1926] max-w-full overflow-hidden"
                      allow="autoplay; clipboard-write; encrypted-media; picture-in-picture; web-share"
                    />
                  )}
                </div>

                {embedStalled && (
                  <div className="w-full max-w-[500px] rounded-xl border border-amber-400/45 bg-amber-500/12 p-3 flex flex-wrap items-center justify-between gap-2 text-xs text-amber-100">
                    <span className="leading-snug flex-1 min-w-[180px]">
                      {copy.stalledTip}
                    </span>
                    <button
                      type="button"
                      onClick={() => setDisplayMode('card')}
                      className="tap-snappy px-3 py-1.5 rounded-lg bg-amber-400 text-slate-950 font-bold text-[11px] cursor-pointer shrink-0"
                    >
                      {copy.backToCard}
                    </button>
                  </div>
                )}
              </>
            )}
          </div>
        )}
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
