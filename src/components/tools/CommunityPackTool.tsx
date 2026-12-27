import React, { useEffect, useRef, useState } from 'react';
import { Download, Gift, Image as ImageIcon, Lock, Share2, Sparkles } from 'lucide-react';
import { isRunningInstalled } from '../../services/installTracker';
import { PWAInstallButton } from '../PWAInstallButton';
import { useI18n } from '../../i18n/I18nContext';
import type { AppLanguage } from '../../i18n/translations';
import {
  drawStickerFrame,
  drawWallpaperCanvas,
  generateStickerGifBlob,
  generateStickerPngBlob,
  generateWallpaperBlob,
  PACK_STICKERS,
  PACK_WALLPAPERS,
  triggerBlobDownload,
  type PackStickerId,
  type PackWallpaperId,
} from '../../utils/packRenderer';

const PACK_COPY: Record<
  AppLanguage,
  {
    eyebrow: string;
    title: string;
    intro: string;
    lockedTitle: string;
    lockedDesc: string;
    unlockedBadge: string;
    stickersTitle: string;
    stickersHint: string;
    wallpapersTitle: string;
    wallpapersHint: string;
    gifBtn: string;
    pngBtn: string;
    shareBtn: string;
    downloadWp: string;
    generating: string;
    pollTip: string;
  }
> = {
  pt: {
    eyebrow: 'Exclusivo da App Instalada · 100% Original',
    title: 'Pack da Comunidade',
    intro:
      'GIFs animados, stickers PNG transparentes para WhatsApp e fundos de ecrã verticais criados localmente — zero peso extra no cache e 100% livres de direitos de autor.',
    lockedTitle: 'Prévia aberta — downloads exclusivos na app instalada',
    lockedDesc:
      'Instala a PostosPT no ecrã inicial para desbloquear gratuitamente a transferência e partilha de todos os GIFs, stickers e fundos de ecrã.',
    unlockedBadge: 'Pack desbloqueado · App instalada',
    stickersTitle: 'Reações & Humor de Serviço (GIF + Sticker PNG)',
    stickersHint: 'Pré-visualizações animadas leves. Cada ficheiro só é gerado ao transferir.',
    wallpapersTitle: 'Fundos de Ecrã Verticais (1080×1920)',
    wallpapersHint: 'Azul-aço tático e dourado, prontos para ecrã de bloqueio.',
    gifBtn: 'GIF',
    pngBtn: 'Sticker PNG',
    shareBtn: 'Partilhar',
    downloadWp: 'Transferir PNG',
    generating: 'A gerar...',
    pollTip: 'Queres novas frases no próximo pack? Vota ou sugere em Sondagens e Estatísticas!',
  },
  en: {
    eyebrow: 'Installed App Exclusive · 100% Original',
    title: 'Community Pack',
    intro:
      'Animated GIFs, transparent PNG stickers for WhatsApp and vertical wallpapers generated locally — zero cache bloat and 100% original artwork.',
    lockedTitle: 'Open preview — downloads unlocked in the installed app',
    lockedDesc:
      'Install PostosPT to your home screen to unlock free downloads and sharing of all GIFs, stickers and wallpapers.',
    unlockedBadge: 'Pack unlocked · App installed',
    stickersTitle: 'Quick Reactions & Duty Humor (GIF + PNG Sticker)',
    stickersHint: 'Lightweight live previews. Files are generated only when downloaded.',
    wallpapersTitle: 'Vertical Wallpapers (1080×1920)',
    wallpapersHint: 'Tactical steel blue and gold, sized for lock screens.',
    gifBtn: 'GIF',
    pngBtn: 'PNG Sticker',
    shareBtn: 'Share',
    downloadWp: 'Download PNG',
    generating: 'Generating...',
    pollTip: 'Want new phrases in the next pack? Vote in Polls & Stats!',
  },
  es: {
    eyebrow: 'Exclusivo de la App Instalada · 100% Original',
    title: 'Pack de la Comunidad',
    intro:
      'GIFs animados, stickers PNG transparentes para WhatsApp y fondos de pantalla verticales generados localmente — sin peso extra en caché.',
    lockedTitle: 'Vista previa abierta — descargas exclusivas en la app instalada',
    lockedDesc:
      'Instala PostosPT en la pantalla de inicio para desbloquear gratis todos los GIFs, stickers y fondos.',
    unlockedBadge: 'Pack desbloqueado · App instalada',
    stickersTitle: 'Reacciones y Humor de Servicio (GIF + Sticker PNG)',
    stickersHint: 'Vistas previas ligeras. Cada archivo solo se genera al descargarlo.',
    wallpapersTitle: 'Fondos de Pantalla Verticales (1080×1920)',
    wallpapersHint: 'Azul acero táctico y dorado, listos para pantalla de bloqueo.',
    gifBtn: 'GIF',
    pngBtn: 'Sticker PNG',
    shareBtn: 'Compartir',
    downloadWp: 'Descargar PNG',
    generating: 'Generando...',
    pollTip: '¿Quieres nuevas frases en el próximo pack? ¡Vota en Encuestas y Estadísticas!',
  },
};

const AnimatedStickerPreview: React.FC<{ id: PackStickerId }> = ({ id }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    const start = performance.now();

    const render = (now: number) => {
      const elapsed = (now - start) % 1400;
      const phase = elapsed / 1400;
      drawStickerFrame(ctx, id, 280, phase, false);
      rafId = window.requestAnimationFrame(render);
    };

    rafId = window.requestAnimationFrame(render);
    return () => window.cancelAnimationFrame(rafId);
  }, [id]);

  return (
    <canvas
      ref={canvasRef}
      width={280}
      height={280}
      className="w-full aspect-square rounded-2xl block bg-[#142636]"
    />
  );
};

const WallpaperPreview: React.FC<{ id: PackWallpaperId }> = ({ id }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    drawWallpaperCanvas(ctx, id, 270, 480);
  }, [id]);

  return (
    <canvas
      ref={canvasRef}
      width={270}
      height={480}
      className="w-full aspect-[9/16] rounded-2xl block bg-[#0f1e2c]"
    />
  );
};

export const CommunityPackTool: React.FC = () => {
  const { lang } = useI18n();
  const c = PACK_COPY[lang];

  const [installed, setInstalled] = useState<boolean>(() => isRunningInstalled());
  const [busyKey, setBusyKey] = useState<string | null>(null);

  useEffect(() => {
    const onInstalled = () => setInstalled(true);
    window.addEventListener('appinstalled', onInstalled);
    return () => window.removeEventListener('appinstalled', onInstalled);
  }, []);

  const handleDownloadGif = (id: PackStickerId) => {
    if (!installed) return;
    setBusyKey(`${id}-gif`);
    window.setTimeout(() => {
      try {
        const blob = generateStickerGifBlob(id);
        triggerBlobDownload(blob, `postospt-${id}.gif`);
      } finally {
        setBusyKey(null);
      }
    }, 20);
  };

  const handleDownloadPng = async (id: PackStickerId) => {
    if (!installed) return;
    setBusyKey(`${id}-png`);
    try {
      const blob = await generateStickerPngBlob(id);
      if (blob) triggerBlobDownload(blob, `postospt-sticker-${id}.png`);
    } finally {
      setBusyKey(null);
    }
  };

  const handleShareSticker = async (id: PackStickerId, title: string) => {
    if (!installed) return;
    setBusyKey(`${id}-share`);
    try {
      const blob = await generateStickerPngBlob(id);
      if (!blob) return;
      const file = new File([blob], `postospt-sticker-${id}.png`, { type: 'image/png' });
      if (
        typeof navigator !== 'undefined' &&
        typeof navigator.canShare === 'function' &&
        navigator.canShare({ files: [file] })
      ) {
        await navigator.share({
          title: `PostosPT · ${title}`,
          text: `${title} — Pack da Comunidade PostosPT · Última Razão`,
          files: [file],
        });
      } else {
        triggerBlobDownload(blob, `postospt-sticker-${id}.png`);
      }
    } catch {
      // Ignore cancel/abort
    } finally {
      setBusyKey(null);
    }
  };

  const handleDownloadWallpaper = async (id: PackWallpaperId) => {
    if (!installed) return;
    setBusyKey(id);
    try {
      const blob = await generateWallpaperBlob(id);
      if (blob) triggerBlobDownload(blob, `postospt-${id}-1080x1920.png`);
    } finally {
      setBusyKey(null);
    }
  };

  return (
    <div className="flex flex-col gap-5">
      {/* Intro & Install Gate Status */}
      <section className="rounded-3xl border border-[#d4af5a]/30 bg-[var(--md-surface-container)] p-5 sm:p-6 flex flex-col gap-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#f2cc4d]">
            <Gift className="w-4 h-4 shrink-0" />
            <span>{c.eyebrow}</span>
          </div>
          {installed && (
            <span className="inline-flex items-center gap-1.5 text-[11px] font-bold px-2.5 py-1 rounded-full bg-emerald-500/20 text-emerald-200 border border-emerald-400/40">
              <Sparkles className="w-3.5 h-3.5" />
              {c.unlockedBadge}
            </span>
          )}
        </div>

        <div>
          <h2 className="text-lg sm:text-xl font-bold text-[var(--md-on-surface)]">{c.title}</h2>
          <p className="text-xs sm:text-sm text-[var(--md-on-surface-variant)] mt-1 leading-relaxed">
            {c.intro}
          </p>
        </div>

        {!installed && (
          <div className="rounded-2xl bg-[#142636] border border-[#f2cc4d]/45 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-start gap-2.5 min-w-0">
              <Lock className="w-4 h-4 text-[#f2cc4d] shrink-0 mt-0.5" />
              <div className="min-w-0">
                <p className="text-xs font-bold text-[#f0f5fa]">{c.lockedTitle}</p>
                <p className="text-[11px] text-[#c3d4e4] mt-0.5 leading-snug">{c.lockedDesc}</p>
              </div>
            </div>
            <div className="shrink-0">
              <PWAInstallButton variant="compact" />
            </div>
          </div>
        )}
      </section>

      {/* Animated GIFs & Transparent PNG Stickers */}
      <section className="flex flex-col gap-3">
        <div className="px-1">
          <h3 className="text-sm font-bold text-[var(--md-on-surface)]">{c.stickersTitle}</h3>
          <p className="text-xs text-[var(--md-on-surface-variant)] mt-0.5">{c.stickersHint}</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
          {PACK_STICKERS.map((item) => {
            const gifBusy = busyKey === `${item.id}-gif`;
            const pngBusy = busyKey === `${item.id}-png`;
            const shareBusy = busyKey === `${item.id}-share`;

            return (
              <article
                key={item.id}
                className="rounded-2xl border border-[var(--md-outline-variant)] bg-[var(--md-surface-container)] p-3.5 flex flex-col gap-3"
              >
                <div className="relative">
                  <AnimatedStickerPreview id={item.id} />
                  {!installed && (
                    <span className="absolute top-2.5 right-2.5 inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-black/70 border border-[#f2cc4d]/50 text-[10px] font-bold text-[#f2cc4d]">
                      <Lock className="w-3 h-3" />
                      PWA
                    </span>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    disabled={!installed || gifBusy}
                    onClick={() => handleDownloadGif(item.id)}
                    className={`flex-1 min-h-[36px] px-2.5 rounded-xl text-[11px] font-bold inline-flex items-center justify-center gap-1 transition-colors ${
                      installed
                        ? 'bg-[#f2cc4d] hover:bg-[#f7d86e] text-[#142636] cursor-pointer'
                        : 'bg-[var(--md-surface-container-low)] text-[var(--md-on-surface-variant)]/60 border border-[var(--md-outline-variant)] cursor-not-allowed'
                    }`}
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>{gifBusy ? c.generating : c.gifBtn}</span>
                  </button>

                  <button
                    type="button"
                    disabled={!installed || pngBusy}
                    onClick={() => void handleDownloadPng(item.id)}
                    className={`flex-1 min-h-[36px] px-2.5 rounded-xl text-[11px] font-semibold inline-flex items-center justify-center gap-1 border transition-colors ${
                      installed
                        ? 'bg-[#27425b] hover:bg-[#315270] text-[#f0f5fa] border-[#5b9bd5]/50 cursor-pointer'
                        : 'bg-[var(--md-surface-container-low)] text-[var(--md-on-surface-variant)]/60 border-[var(--md-outline-variant)] cursor-not-allowed'
                    }`}
                  >
                    <ImageIcon className="w-3.5 h-3.5" />
                    <span>{pngBusy ? c.generating : c.pngBtn}</span>
                  </button>

                  <button
                    type="button"
                    disabled={!installed || shareBusy}
                    aria-label={c.shareBtn}
                    onClick={() => void handleShareSticker(item.id, item.title)}
                    className={`min-h-[36px] w-9 rounded-xl inline-flex items-center justify-center border transition-colors shrink-0 ${
                      installed
                        ? 'bg-[var(--md-surface-container-low)] hover:bg-[#27425b] text-[#f2cc4d] border-[#d4af5a]/45 cursor-pointer'
                        : 'bg-[var(--md-surface-container-low)] text-[var(--md-on-surface-variant)]/50 border-[var(--md-outline-variant)] cursor-not-allowed'
                    }`}
                  >
                    <Share2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* Vertical Phone Wallpapers */}
      <section className="flex flex-col gap-3">
        <div className="px-1">
          <h3 className="text-sm font-bold text-[var(--md-on-surface)]">{c.wallpapersTitle}</h3>
          <p className="text-xs text-[var(--md-on-surface-variant)] mt-0.5">{c.wallpapersHint}</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
          {PACK_WALLPAPERS.map((wp) => {
            const busy = busyKey === wp.id;
            return (
              <article
                key={wp.id}
                className="rounded-2xl border border-[var(--md-outline-variant)] bg-[var(--md-surface-container)] p-3.5 flex flex-col gap-3"
              >
                <div className="relative">
                  <WallpaperPreview id={wp.id} />
                  {!installed && (
                    <span className="absolute top-2.5 right-2.5 inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-black/70 border border-[#f2cc4d]/50 text-[10px] font-bold text-[#f2cc4d]">
                      <Lock className="w-3 h-3" />
                      PWA
                    </span>
                  )}
                </div>

                <div>
                  <div className="text-xs font-bold text-[var(--md-on-surface)]">{wp.title}</div>
                  <div className="text-[10.5px] font-mono text-[var(--md-on-surface-variant)]">
                    {wp.subtitle}
                  </div>
                </div>

                <button
                  type="button"
                  disabled={!installed || busy}
                  onClick={() => void handleDownloadWallpaper(wp.id)}
                  className={`w-full min-h-[38px] px-3 rounded-xl text-xs font-bold inline-flex items-center justify-center gap-1.5 transition-colors ${
                    installed
                      ? 'bg-[#27425b] hover:bg-[#315270] text-[#f2cc4d] border border-[#f2cc4d]/50 cursor-pointer'
                      : 'bg-[var(--md-surface-container-low)] text-[var(--md-on-surface-variant)]/60 border border-[var(--md-outline-variant)] cursor-not-allowed'
                  }`}
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>{busy ? c.generating : c.downloadWp}</span>
                </button>
              </article>
            );
          })}
        </div>
      </section>

      <p className="text-xs text-[var(--md-on-surface-variant)] text-center pt-1">
        {c.pollTip}
      </p>
    </div>
  );
};
