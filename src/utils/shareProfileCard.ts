import type { UserProgress } from '../types/ranks';
import { getUserRankStatus } from '../data/progression';
import { getAchievements } from '../data/achievements';
import type { AppLanguage } from '../i18n/translations';

function loadImage(src: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

async function svgElementToImage(svgEl: SVGSVGElement): Promise<HTMLImageElement | null> {
  try {
    const clone = svgEl.cloneNode(true) as SVGSVGElement;
    clone.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
    clone.setAttribute('width', '360');
    clone.setAttribute('height', '450');
    clone.removeAttribute('class');
    const serialized = new XMLSerializer().serializeToString(clone);
    const dataUrl = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(serialized)}`;
    return await loadImage(dataUrl);
  } catch {
    return null;
  }
}

export interface ProfileCardOptions {
  isFounderAdmin?: boolean;
  founderBadgeLabel?: string;
  lang?: AppLanguage;
}

const PROFILE_COPY: Record<
  AppLanguage,
  {
    subtitle: string;
    levelText: (idx: number, total: number) => string;
    correctSuffix: string;
    statAcc: string;
    statStreak: string;
    statSudden: string;
    statMedals: string;
    cta: string;
    footerStats: string;
    footerTag: string;
    shareTitle: (rank: string) => string;
    shareText: (rank: string, lvl: number, total: number) => string;
  }
> = {
  pt: {
    subtitle: 'Patente de Perfil · 11 Países · 41 Forças',
    levelText: (i, t) => `NÍVEL ${i} DE ${t}`,
    correctSuffix: 'acertos acumulados',
    statAcc: 'TAXA DE ACERTO',
    statStreak: 'SEQUÊNCIA DIÁRIA',
    statSudden: 'MELHOR MORTE SÚBITA',
    statMedals: 'MEDALHAS',
    cta: 'Qual é a tua patente no PostosPT?',
    footerStats: '61 Estruturas · 796 Postos e Insígnias',
    footerTag: 'patentesapp.net · POSTOSPT',
    shareTitle: (r) => `Patente ${r} — PostosPT`,
    shareText: (r, l, t) => `Cheguei a ${r} (Nível ${l}/${t}) no PostosPT!`,
  },
  en: {
    subtitle: 'Profile Rank · 11 Countries · 41 Forces',
    levelText: (i, t) => `LEVEL ${i} OF ${t}`,
    correctSuffix: 'total correct answers',
    statAcc: 'ACCURACY RATE',
    statStreak: 'DAILY STREAK',
    statSudden: 'BEST SUDDEN DEATH',
    statMedals: 'MEDALS',
    cta: 'What is your rank on PostosPT?',
    footerStats: '61 Structures · 796 Ranks & Insignias',
    footerTag: 'patentesapp.net · POSTOSPT',
    shareTitle: (r) => `Rank ${r} — PostosPT`,
    shareText: (r, l, t) => `I reached ${r} (Level ${l}/${t}) on PostosPT!`,
  },
  es: {
    subtitle: 'Rango de Perfil · 11 Países · 41 Fuerzas',
    levelText: (i, t) => `NIVEL ${i} DE ${t}`,
    correctSuffix: 'aciertos acumulados',
    statAcc: 'TASA DE ACIERTO',
    statStreak: 'RACHA DIARIA',
    statSudden: 'MEJOR MUERTE SÚBITA',
    statMedals: 'MEDALLAS',
    cta: '¿Cuál es tu rango en PostosPT?',
    footerStats: '61 Estructuras · 796 Rangos e Insignias',
    footerTag: 'patentesapp.net · POSTOSPT',
    shareTitle: (r) => `Rango ${r} — PostosPT`,
    shareText: (r, l, t) => `¡Llegué a ${r} (Nivel ${l}/${t}) en PostosPT!`,
  },
};

export async function generateProfileCardBlob(
  progress: UserProgress,
  insigniaSvgEl: SVGSVGElement | null,
  options?: ProfileCardOptions
): Promise<Blob | null> {
  const W = 1080;
  const H = 1920;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  const isFounder = Boolean(options?.isFounderAdmin);
  const founderLabel = (options?.founderBadgeLabel || 'Fundador · Admin').toUpperCase();

  const status = getUserRankStatus(progress.totalCorrect);
  const achievements = getAchievements(progress);
  const unlockedCount = achievements.filter((a) => a.unlocked).length;
  const accuracy =
    progress.totalAnswered > 0
      ? Math.round((progress.totalCorrect / progress.totalAnswered) * 100)
      : 0;

  // Background (Azul-aço tático)
  ctx.fillStyle = '#1d3954';
  ctx.fillRect(0, 0, W, H);

  const cover = await loadImage('/assets/aistudio/photo_2026-12-26_18-30-23_00d8798b.jpg');
  if (cover) {
    ctx.save();
    ctx.globalAlpha = 0.30;
    const scale = Math.max(W / cover.width, H / cover.height);
    const dw = cover.width * scale;
    const dh = cover.height * scale;
    ctx.drawImage(cover, (W - dw) / 2, (H - dh) / 2 - 100, dw, dh);
    ctx.restore();
  }

  const grad = ctx.createLinearGradient(0, 0, 0, H);
  grad.addColorStop(0, 'rgba(20,38,54,0.90)');
  grad.addColorStop(0.35, 'rgba(38, 73, 107,0.60)');
  grad.addColorStop(0.7, 'rgba(20,38,54,0.90)');
  grad.addColorStop(1, 'rgba(14,28,40,0.98)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W, H);

  // Gold frame
  ctx.strokeStyle = isFounder ? 'rgba(242,204,77,0.68)' : 'rgba(242,204,77,0.45)';
  ctx.lineWidth = isFounder ? 5 : 4;
  drawRoundedRect(ctx, 58, 58, W - 116, H - 116, 48);
  ctx.stroke();

  // Header
  ctx.textAlign = 'center';
  ctx.fillStyle = '#f2cc4d';
  ctx.font = '700 44px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText('POSTOSPT', W / 2, 185);

  const lang: AppLanguage = options?.lang ?? 'pt';
  const copy = PROFILE_COPY[lang];

  ctx.fillStyle = '#c3d4e4';
  ctx.font = '500 28px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText(copy.subtitle, W / 2, 238);

  // Level badge
  const levelText = copy.levelText(status.levelIndex, status.totalLevels);
  ctx.font = '700 26px "JetBrains Mono", monospace';
  const badgeW = Math.max(320, ctx.measureText(levelText).width + 72);
  drawRoundedRect(ctx, (W - badgeW) / 2, 290, badgeW, 64, 32);
  ctx.fillStyle = 'rgba(39, 66, 91, 0.94)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(242,204,77,0.6)';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = '#f7ebc0';
  ctx.fillText(levelText, W / 2, 331);

  // Optional verified Founder / Admin badge
  if (isFounder) {
    const fText = `★ ${founderLabel} ✓`;
    ctx.font = '700 23px "JetBrains Mono", monospace';
    const fw = Math.max(340, ctx.measureText(fText).width + 64);
    drawRoundedRect(ctx, (W - fw) / 2, 368, fw, 48, 24);
    ctx.fillStyle = 'rgba(242, 204, 77, 0.22)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(242, 204, 77, 0.85)';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = '#f2cc4d';
    ctx.fillText(fText, W / 2, 400);
  }

  // Main Card
  drawRoundedRect(ctx, 106, 442, W - 212, 1068, 48);
  ctx.fillStyle = 'rgba(20, 38, 54, 0.90)';
  ctx.fill();
  ctx.strokeStyle = isFounder ? 'rgba(242,204,77,0.40)' : 'rgba(91,155,213,0.32)';
  ctx.lineWidth = 2;
  ctx.stroke();

  // Insignia frame
  drawRoundedRect(ctx, (W - 390) / 2, 496, 390, 456, 36);
  ctx.fillStyle = 'rgba(14, 28, 40, 0.92)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(242,204,77,0.32)';
  ctx.lineWidth = 2;
  ctx.stroke();

  if (insigniaSvgEl) {
    const svgImg = await svgElementToImage(insigniaSvgEl);
    if (svgImg) {
      ctx.drawImage(svgImg, (W - 296) / 2, 540, 296, 368);
    }
  }

  // Rank title
  ctx.fillStyle = '#f0f5fa';
  ctx.font = '700 74px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText(status.current.title, W / 2, 1055);

  ctx.fillStyle = '#f2cc4d';
  ctx.font = '600 32px "JetBrains Mono", monospace';
  ctx.fillText(`${progress.totalCorrect} ${copy.correctSuffix}`, W / 2, 1112);

  // Progress bar
  const barW = W - 340;
  const barX = (W - barW) / 2;
  drawRoundedRect(ctx, barX, 1152, barW, 20, 10);
  ctx.fillStyle = 'rgba(255,255,255,0.12)';
  ctx.fill();
  const fillW = Math.max(20, (barW * status.progressPct) / 100);
  drawRoundedRect(ctx, barX, 1152, fillW, 20, 10);
  ctx.fillStyle = '#f2cc4d';
  ctx.fill();

  // Stats grid inside card (2x2)
  const stats = [
    { label: copy.statAcc, value: `${accuracy}%` },
    { label: copy.statStreak, value: `${Math.max(progress.dailyStreak, progress.dailyBestStreak)}d` },
    { label: copy.statSudden, value: String(progress.bestSuddenDeath) },
    { label: copy.statMedals, value: `${unlockedCount}/${achievements.length}` },
  ];

  const colW = (W - 316) / 2;
  stats.forEach((s, idx) => {
    const col = idx % 2;
    const row = Math.floor(idx / 2);
    const sx = 148 + col * (colW + 20);
    const sy = 1225 + row * 124;
    drawRoundedRect(ctx, sx, sy, colW, 104, 24);
    ctx.fillStyle = 'rgba(14, 28, 40, 0.78)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(91,155,213,0.18)';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.fillStyle = '#a8bed4';
    ctx.font = '600 21px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillText(s.label, sx + colW / 2, sy + 40);

    ctx.fillStyle = '#f0f5fa';
    ctx.font = '700 40px "JetBrains Mono", monospace';
    ctx.fillText(s.value, sx + colW / 2, sy + 86);
  });

  // Footer
  ctx.fillStyle = '#f2cc4d';
  ctx.font = '700 34px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText(copy.cta, W / 2, 1625);

  ctx.fillStyle = '#c3d4e4';
  ctx.font = '500 26px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText('PT · BR · ES · US · UK · FR · IT · DE · AO · CV · MZ', W / 2, 1682);
  ctx.fillText(copy.footerStats, W / 2, 1724);

  ctx.fillStyle = 'rgba(242,204,77,0.85)';
  ctx.font = '600 23px "JetBrains Mono", monospace';
  ctx.fillText(copy.footerTag, W / 2, 1805);

  return new Promise((resolve) => {
    canvas.toBlob((blob) => resolve(blob), 'image/png', 0.94);
  });
}

export async function shareOrDownloadProfileCard(
  progress: UserProgress,
  insigniaSvgEl: SVGSVGElement | null,
  options?: ProfileCardOptions
): Promise<'shared' | 'downloaded' | 'error'> {
  try {
    const status = getUserRankStatus(progress.totalCorrect);
    const blob = await generateProfileCardBlob(progress, insigniaSvgEl, options);
    if (!blob) return 'error';
    const fileName = `postospt-perfil-${status.current.id}.png`;
    const file = new File([blob], fileName, { type: 'image/png' });

    if (
      typeof navigator !== 'undefined' &&
      typeof navigator.canShare === 'function' &&
      navigator.canShare({ files: [file] })
    ) {
      const lang: AppLanguage = options?.lang ?? 'pt';
      const copy = PROFILE_COPY[lang];
      await navigator.share({
        title: copy.shareTitle(status.current.title),
        text: copy.shareText(status.current.title, status.levelIndex, status.totalLevels),
        files: [file],
      });
      return 'shared';
    }

    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = fileName;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    return 'downloaded';
  } catch (err) {
    if (err instanceof Error && err.name === 'AbortError') {
      return 'shared';
    }
    return 'error';
  }
}
