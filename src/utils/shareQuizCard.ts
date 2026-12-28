import type { QuizMode } from '../types/ranks';

const MODE_LABELS: Record<QuizMode, string> = {
  insignia: 'Insígnia → Posto',
  equivalence: 'Equivalências entre Forças',
  superior: 'Qual é o superior?',
  'sudden-death': 'Morte Súbita',
  'time-attack': 'Contra-Relógio (60s)',
  'review-weak': 'Rever Pontos Fracos',
  favorites: 'Quiz dos Favoritos',
};

export interface ShareCardPayload {
  mode: QuizMode;
  score: number;
  total: number;
  maxStreak: number;
  userRankTitle: string;
  forceLabel: string;
  isFounderAdmin?: boolean;
  founderBadgeLabel?: string;
}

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

export async function generateQuizResultBlob(payload: ShareCardPayload): Promise<Blob | null> {
  const W = 1080;
  const H = 1920;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  // Base background
  ctx.fillStyle = '#1d3954';
  ctx.fillRect(0, 0, W, H);

  // Subtle cover image in background
  const cover = await loadImage('/assets/aistudio/photo_2026-12-26_18-30-23_00d8798b.jpg');
  if (cover) {
    ctx.save();
    ctx.globalAlpha = 0.32;
    const scale = Math.max(W / cover.width, H / cover.height);
    const dw = cover.width * scale;
    const dh = cover.height * scale;
    ctx.drawImage(cover, (W - dw) / 2, (H - dh) / 2 - 120, dw, dh);
    ctx.restore();
  }

  // Dark steel-blue gradient veil
  const grad = ctx.createLinearGradient(0, 0, 0, H);
  grad.addColorStop(0, 'rgba(20,38,54,0.88)');
  grad.addColorStop(0.35, 'rgba(38, 73, 107,0.58)');
  grad.addColorStop(0.7, 'rgba(20,38,54,0.88)');
  grad.addColorStop(1, 'rgba(14,28,40,0.98)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W, H);

  // Gold accent border frame
  ctx.strokeStyle = 'rgba(242,204,77,0.45)';
  ctx.lineWidth = 4;
  drawRoundedRect(ctx, 58, 58, W - 116, H - 116, 48);
  ctx.stroke();

  // Top Header
  ctx.textAlign = 'center';
  ctx.fillStyle = '#f2cc4d';
  ctx.font = '700 44px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText('POSTOSPT', W / 2, 220);

  ctx.fillStyle = '#c3d4e4';
  ctx.font = '500 28px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText('Patentes e Hierarquias · 11 Países · 41 Forças', W / 2, 276);

  // Mode badge
  const modeText = MODE_LABELS[payload.mode].toUpperCase();
  ctx.font = '700 28px "JetBrains Mono", monospace';
  const modeWidth = Math.max(360, ctx.measureText(modeText).width + 80);
  drawRoundedRect(ctx, (W - modeWidth) / 2, 430, modeWidth, 74, 37);
  ctx.fillStyle = 'rgba(39, 66, 91, 0.94)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(242,204,77,0.6)';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = '#f7ebc0';
  ctx.fillText(modeText, W / 2, 477);

  // Optional verified Founder / Admin badge
  if (payload.isFounderAdmin) {
    const fText = `★ ${(payload.founderBadgeLabel || 'Fundador · Admin').toUpperCase()} ✓`;
    ctx.font = '700 22px "JetBrains Mono", monospace';
    const fw = Math.max(330, ctx.measureText(fText).width + 64);
    drawRoundedRect(ctx, (W - fw) / 2, 516, fw, 46, 23);
    ctx.fillStyle = 'rgba(242, 204, 77, 0.22)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(242, 204, 77, 0.85)';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = '#f2cc4d';
    ctx.fillText(fText, W / 2, 547);
  }

  // Central score card
  drawRoundedRect(ctx, 110, 580, W - 220, 620, 44);
  ctx.fillStyle = 'rgba(20, 38, 54, 0.88)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(91,155,213,0.35)';
  ctx.lineWidth = 2;
  ctx.stroke();

  const scoreMain =
    payload.mode === 'sudden-death' || payload.mode === 'time-attack'
      ? String(payload.score)
      : `${payload.score}/${payload.total}`;

  ctx.fillStyle = '#ECEEE8';
  ctx.font = '700 210px "JetBrains Mono", monospace';
  ctx.fillText(scoreMain, W / 2, 855);

  const subScore =
    payload.mode === 'sudden-death'
      ? 'respostas certas seguidas'
      : payload.mode === 'time-attack'
        ? 'certas em 60 segundos'
        : `${payload.total > 0 ? Math.round((payload.score / payload.total) * 100) : 0}% de acerto`;

  ctx.fillStyle = '#D4AF5A';
  ctx.font = '600 40px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText(subScore, W / 2, 945);

  ctx.fillStyle = '#AEB5A8';
  ctx.font = '500 32px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText(payload.forceLabel, W / 2, 1020);

  // Divider inside card
  ctx.strokeStyle = 'rgba(255,255,255,0.12)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(190, 1075);
  ctx.lineTo(W - 190, 1075);
  ctx.stroke();

  // Bottom mini stats inside card
  ctx.fillStyle = '#AEB5A8';
  ctx.font = '500 24px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText('MELHOR SEQUÊNCIA', W / 2 - 200, 1125);
  ctx.fillText('PATENTE NO PERFIL', W / 2 + 200, 1125);

  ctx.fillStyle = '#ECEEE8';
  ctx.font = '700 38px "JetBrains Mono", monospace';
  ctx.fillText(String(payload.maxStreak), W / 2 - 200, 1175);
  ctx.font = '700 34px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText(payload.userRankTitle, W / 2 + 200, 1175);

  // Call to action footer
  ctx.fillStyle = '#D4AF5A';
  ctx.font = '700 36px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText('Consegues bater este resultado?', W / 2, 1520);

  ctx.fillStyle = '#c3d4e4';
  ctx.font = '500 28px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText('PT · BR · ES · US · UK · FR · IT · DE · AO · CV · MZ', W / 2, 1620);
  ctx.fillText('41 Estruturas · 599 Postos e Insígnias', W / 2, 1666);

  ctx.fillStyle = 'rgba(212,175,90,0.85)';
  ctx.font = '600 24px "JetBrains Mono", monospace';
  ctx.fillText('DESAFIO POSTOSPT', W / 2, 1790);

  return new Promise((resolve) => {
    canvas.toBlob((blob) => resolve(blob), 'image/png', 0.94);
  });
}

export async function shareOrDownloadQuizCard(
  payload: ShareCardPayload
): Promise<'shared' | 'downloaded' | 'error'> {
  try {
    const blob = await generateQuizResultBlob(payload);
    if (!blob) return 'error';
    const fileName = `postospt-quiz-${payload.mode}-${payload.score}.png`;
    const file = new File([blob], fileName, { type: 'image/png' });

    if (
      typeof navigator !== 'undefined' &&
      typeof navigator.canShare === 'function' &&
      navigator.canShare({ files: [file] })
    ) {
      await navigator.share({
        title: 'Resultado no Quiz PostosPT',
        text: `Fiz ${payload.score} no modo ${MODE_LABELS[payload.mode]} no PostosPT!`,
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
