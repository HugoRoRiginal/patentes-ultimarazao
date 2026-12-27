import { encodeAnimatedGif } from './gifEncoder';

export type PackStickerId =
  | 'roger'
  | 'negativo'
  | 'apto'
  | 'cafe'
  | 'fim-turno'
  | 'boa-guarda';

export type PackWallpaperId = 'wp-shield' | 'wp-compass' | 'wp-chevrons';

export interface PackStickerMeta {
  id: PackStickerId;
  title: string;
  subtitle: string;
  accentHex: string;
}

export interface PackWallpaperMeta {
  id: PackWallpaperId;
  title: string;
  subtitle: string;
}

export const PACK_STICKERS: PackStickerMeta[] = [
  { id: 'roger', title: 'ROGER!', subtitle: 'Confirmado / Recebido', accentHex: '#10b981' },
  { id: 'negativo', title: 'NEGATIVO', subtitle: 'Sem autorização / Não', accentHex: '#ef4444' },
  { id: 'apto', title: 'APTO!', subtitle: 'Missão cumprida', accentHex: '#f2cc4d' },
  { id: 'cafe', title: 'CAFÉ OP.', subtitle: 'Combustível de serviço', accentHex: '#d97706' },
  { id: 'fim-turno', title: 'FIM DE TURNO', subtitle: 'Rendido e a descansar', accentHex: '#5b9bd5' },
  { id: 'boa-guarda', title: 'BOA GUARDA', subtitle: 'Bom serviço a todos', accentHex: '#f2cc4d' },
];

export const PACK_WALLPAPERS: PackWallpaperMeta[] = [
  { id: 'wp-shield', title: 'Escudo Tático', subtitle: '1080×1920 · Minimal Azul-aço' },
  { id: 'wp-compass', title: 'Rosa dos Ventos', subtitle: '1080×1920 · Azimute NATO' },
  { id: 'wp-chevrons', title: 'Divisas & Honra', subtitle: '1080×1920 · Dourado & Aço' },
];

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

/**
 * Renders one animation frame of a community reaction sticker (0 <= phase < 1).
 * When `transparent` is true, omits the outer rounded background for crisp PNG stickers.
 */
export function drawStickerFrame(
  ctx: CanvasRenderingContext2D,
  id: PackStickerId,
  size: number,
  phase: number,
  transparent = false
): void {
  const s = size;
  const cx = s / 2;
  const pulse = 0.5 + 0.5 * Math.sin(phase * Math.PI * 2);

  ctx.clearRect(0, 0, s, s);

  if (!transparent) {
    // Solid tactical background for GIF compatibility
    ctx.fillStyle = '#142636';
    ctx.fillRect(0, 0, s, s);

    drawRoundedRect(ctx, s * 0.04, s * 0.04, s * 0.92, s * 0.92, s * 0.12);
    ctx.fillStyle = '#1e3448';
    ctx.fill();

    // Animated border accent
    const borderColor =
      id === 'roger'
        ? pulse > 0.5 ? '#10b981' : '#057857'
        : id === 'negativo'
          ? pulse > 0.5 ? '#ef4444' : '#7f1d1d'
          : id === 'cafe'
            ? pulse > 0.5 ? '#f2cc4d' : '#d97706'
            : id === 'fim-turno'
              ? pulse > 0.5 ? '#8cbeeb' : '#5b9bd5'
              : pulse > 0.5 ? '#f2cc4d' : '#d4af5a';
    ctx.lineWidth = Math.max(3, s * 0.018);
    ctx.strokeStyle = borderColor;
    ctx.stroke();

    // Corner reticle marks
    ctx.strokeStyle = '#5b9bd5';
    ctx.lineWidth = Math.max(2, s * 0.008);
    const pad = s * 0.1;
    const len = s * 0.06;
    ctx.beginPath();
    ctx.moveTo(pad, pad + len); ctx.lineTo(pad, pad); ctx.lineTo(pad + len, pad);
    ctx.moveTo(s - pad - len, pad); ctx.lineTo(s - pad, pad); ctx.lineTo(s - pad, pad + len);
    ctx.moveTo(pad, s - pad - len); ctx.lineTo(pad, s - pad); ctx.lineTo(pad + len, s - pad);
    ctx.moveTo(s - pad - len, s - pad); ctx.lineTo(s - pad, s - pad); ctx.lineTo(s - pad, s - pad - len);
    ctx.stroke();
  } else {
    // Crisp die-cut badge shape for transparent WhatsApp PNG sticker
    drawRoundedRect(ctx, s * 0.08, s * 0.08, s * 0.84, s * 0.84, s * 0.14);
    ctx.fillStyle = '#1e3448';
    ctx.fill();
    ctx.lineWidth = Math.max(4, s * 0.025);
    ctx.strokeStyle =
      id === 'roger' ? '#10b981' : id === 'negativo' ? '#ef4444' : '#f2cc4d';
    ctx.stroke();
  }

  // Center icon animation per sticker
  const iconY = s * 0.39;
  const scale = 1 + 0.08 * Math.sin(phase * Math.PI * 2);

  ctx.save();
  ctx.translate(cx, iconY);
  ctx.scale(scale, scale);

  if (id === 'roger') {
    ctx.beginPath();
    ctx.arc(0, 0, s * 0.17, 0, Math.PI * 2);
    ctx.fillStyle = '#064e3b';
    ctx.fill();
    ctx.lineWidth = s * 0.022;
    ctx.strokeStyle = '#10b981';
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(-s * 0.075, 0);
    ctx.lineTo(-s * 0.015, s * 0.065);
    ctx.lineTo(s * 0.085, -s * 0.055);
    ctx.lineWidth = s * 0.032;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.strokeStyle = '#6ee7b7';
    ctx.stroke();
  } else if (id === 'negativo') {
    ctx.beginPath();
    ctx.arc(0, 0, s * 0.17, 0, Math.PI * 2);
    ctx.fillStyle = '#7f1d1d';
    ctx.fill();
    ctx.lineWidth = s * 0.022;
    ctx.strokeStyle = '#ef4444';
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(-s * 0.068, -s * 0.068);
    ctx.lineTo(s * 0.068, s * 0.068);
    ctx.moveTo(s * 0.068, -s * 0.068);
    ctx.lineTo(-s * 0.068, s * 0.068);
    ctx.lineWidth = s * 0.032;
    ctx.lineCap = 'round';
    ctx.strokeStyle = '#fca5a5';
    ctx.stroke();
  } else if (id === 'apto') {
    // 3 bold upward gold chevrons bouncing
    ctx.lineWidth = s * 0.03;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    for (let i = 0; i < 3; i++) {
      const yOff = (i - 1) * s * 0.075;
      const highlight = Math.floor(phase * 3) === 2 - i;
      ctx.strokeStyle = highlight ? '#fde047' : '#d4af5a';
      ctx.beginPath();
      ctx.moveTo(-s * 0.12, yOff + s * 0.035);
      ctx.lineTo(0, yOff - s * 0.045);
      ctx.lineTo(s * 0.12, yOff + s * 0.035);
      ctx.stroke();
    }
  } else if (id === 'cafe') {
    // Tactical coffee mug + animated steam
    ctx.fillStyle = '#27425b';
    ctx.strokeStyle = '#f2cc4d';
    ctx.lineWidth = s * 0.018;
    drawRoundedRect(ctx, -s * 0.11, -s * 0.04, s * 0.19, s * 0.19, s * 0.03);
    ctx.fill();
    ctx.stroke();
    // Handle
    ctx.beginPath();
    ctx.arc(s * 0.09, s * 0.055, s * 0.055, -Math.PI / 2, Math.PI / 2);
    ctx.stroke();
    // Coffee surface
    ctx.fillStyle = '#92400e';
    ctx.fillRect(-s * 0.09, -s * 0.015, s * 0.15, s * 0.03);
    // Animated steam lines
    ctx.strokeStyle = '#f0f5fa';
    ctx.lineWidth = s * 0.016;
    ctx.lineCap = 'round';
    for (let i = 0; i < 3; i++) {
      const x = -s * 0.06 + i * s * 0.05;
      const sway = Math.sin(phase * Math.PI * 2 + i * 1.4) * s * 0.022;
      ctx.beginPath();
      ctx.moveTo(x, -s * 0.075);
      ctx.quadraticCurveTo(x + sway, -s * 0.125, x - sway * 0.5, -s * 0.17);
      ctx.stroke();
    }
  } else if (id === 'fim-turno') {
    // Shield + crescent moon
    ctx.beginPath();
    ctx.moveTo(0, -s * 0.17);
    ctx.lineTo(s * 0.14, -s * 0.11);
    ctx.lineTo(s * 0.12, s * 0.05);
    ctx.quadraticCurveTo(0, s * 0.18, 0, s * 0.18);
    ctx.quadraticCurveTo(0, s * 0.18, -s * 0.12, s * 0.05);
    ctx.lineTo(-s * 0.14, -s * 0.11);
    ctx.closePath();
    ctx.fillStyle = '#142636';
    ctx.fill();
    ctx.lineWidth = s * 0.02;
    ctx.strokeStyle = '#5b9bd5';
    ctx.stroke();

    // Moon
    ctx.beginPath();
    ctx.arc(0, 0, s * 0.075, 0, Math.PI * 2);
    ctx.fillStyle = '#f2cc4d';
    ctx.fill();
    ctx.beginPath();
    ctx.arc(s * 0.032, -s * 0.02, s * 0.068, 0, Math.PI * 2);
    ctx.fillStyle = '#142636';
    ctx.fill();
  } else {
    // boa-guarda: tactical shield + pulsing beacon arc
    ctx.beginPath();
    ctx.moveTo(0, -s * 0.17);
    ctx.lineTo(s * 0.14, -s * 0.11);
    ctx.lineTo(s * 0.12, s * 0.05);
    ctx.quadraticCurveTo(0, s * 0.18, 0, s * 0.18);
    ctx.quadraticCurveTo(0, s * 0.18, -s * 0.12, s * 0.05);
    ctx.lineTo(-s * 0.14, -s * 0.11);
    ctx.closePath();
    ctx.fillStyle = '#27425b';
    ctx.fill();
    ctx.lineWidth = s * 0.022;
    ctx.strokeStyle = '#f2cc4d';
    ctx.stroke();

    // Radar dot
    ctx.beginPath();
    ctx.arc(0, -s * 0.01, s * (0.045 + pulse * 0.035), 0, Math.PI * 2);
    ctx.strokeStyle = '#8cbeeb';
    ctx.lineWidth = s * 0.014;
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, -s * 0.01, s * 0.028, 0, Math.PI * 2);
    ctx.fillStyle = '#f2cc4d';
    ctx.fill();
  }

  ctx.restore();

  // Headline text
  const meta = PACK_STICKERS.find((item) => item.id === id) ?? PACK_STICKERS[0];
  ctx.textAlign = 'center';
  ctx.fillStyle = '#f0f5fa';
  ctx.font = `800 ${Math.round(s * 0.105)}px "Plus Jakarta Sans", system-ui, sans-serif`;
  ctx.fillText(meta.title, cx, s * 0.72);

  ctx.fillStyle =
    id === 'roger'
      ? '#6ee7b7'
      : id === 'negativo'
        ? '#fca5a5'
        : '#f2cc4d';
  ctx.font = `600 ${Math.round(s * 0.048)}px "Plus Jakarta Sans", system-ui, sans-serif`;
  ctx.fillText(meta.subtitle.toUpperCase(), cx, s * 0.8);

  // Subtle watermark
  ctx.fillStyle = '#94a3b8';
  ctx.font = `600 ${Math.round(s * 0.032)}px "JetBrains Mono", monospace`;
  ctx.fillText('PostosPT · Última Razão', cx, s * 0.89);
}

export function generateStickerGifBlob(id: PackStickerId): Blob {
  const size = 280;
  const frameCount = 12;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Canvas 2D indisponível.');
  }

  const frames: ImageData[] = [];
  for (let i = 0; i < frameCount; i++) {
    drawStickerFrame(ctx, id, size, i / frameCount, false);
    frames.push(ctx.getImageData(0, 0, size, size));
  }

  return encodeAnimatedGif(frames, size, size, 9);
}

export async function generateStickerPngBlob(id: PackStickerId): Promise<Blob | null> {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  drawStickerFrame(ctx, id, size, 0.25, true);
  return new Promise((resolve) => canvas.toBlob(resolve, 'image/png'));
}

export function drawWallpaperCanvas(
  ctx: CanvasRenderingContext2D,
  id: PackWallpaperId,
  W: number,
  H: number
): void {
  // Deep Azul-aço tático gradient
  const grad = ctx.createLinearGradient(0, 0, 0, H);
  grad.addColorStop(0, '#0f1e2c');
  grad.addColorStop(0.5, '#1e3448');
  grad.addColorStop(1, '#0c1824');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W, H);

  // Subtle tactical grid
  ctx.strokeStyle = 'rgba(91,155,213,0.08)';
  ctx.lineWidth = Math.max(1, W * 0.002);
  const step = W / 9;
  for (let x = step; x < W; x += step) {
    ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke();
  }
  for (let y = step; y < H; y += step) {
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
  }

  // Outer frame
  ctx.strokeStyle = 'rgba(242,204,77,0.32)';
  ctx.lineWidth = Math.max(2, W * 0.0035);
  drawRoundedRect(ctx, W * 0.055, H * 0.032, W * 0.89, H * 0.936, W * 0.045);
  ctx.stroke();

  const cx = W / 2;
  const cy = H * 0.49;

  if (id === 'wp-shield') {
    ctx.beginPath();
    ctx.moveTo(cx, cy - H * 0.14);
    ctx.lineTo(cx + W * 0.24, cy - H * 0.08);
    ctx.lineTo(cx + W * 0.2, cy + H * 0.06);
    ctx.quadraticCurveTo(cx, cy + H * 0.16, cx, cy + H * 0.16);
    ctx.quadraticCurveTo(cx, cy + H * 0.16, cx - W * 0.2, cy + H * 0.06);
    ctx.lineTo(cx - W * 0.24, cy - H * 0.08);
    ctx.closePath();
    ctx.fillStyle = 'rgba(20,38,54,0.85)';
    ctx.fill();
    ctx.lineWidth = W * 0.009;
    ctx.strokeStyle = '#f2cc4d';
    ctx.stroke();

    ctx.textAlign = 'center';
    ctx.fillStyle = '#f2cc4d';
    ctx.font = `800 ${Math.round(W * 0.075)}px "Plus Jakarta Sans", system-ui, sans-serif`;
    ctx.fillText('POSTOSPT', cx, cy + H * 0.015);
  } else if (id === 'wp-compass') {
    const r = W * 0.29;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(91,155,213,0.55)';
    ctx.lineWidth = W * 0.006;
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(cx, cy, r * 0.82, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(242,204,77,0.45)';
    ctx.lineWidth = W * 0.003;
    ctx.stroke();

    for (let i = 0; i < 36; i++) {
      const ang = (i * 10 * Math.PI) / 180;
      const major = i % 9 === 0;
      const mid = i % 3 === 0;
      const inner = r * (major ? 0.72 : mid ? 0.82 : 0.9);
      ctx.beginPath();
      ctx.moveTo(cx + Math.sin(ang) * inner, cy - Math.cos(ang) * inner);
      ctx.lineTo(cx + Math.sin(ang) * r, cy - Math.cos(ang) * r);
      ctx.strokeStyle = major ? '#f2cc4d' : 'rgba(195,212,228,0.45)';
      ctx.lineWidth = major ? W * 0.008 : W * 0.003;
      ctx.stroke();
    }

    // Main compass needle
    ctx.beginPath();
    ctx.moveTo(cx, cy - r * 0.65);
    ctx.lineTo(cx + r * 0.14, cy);
    ctx.lineTo(cx - r * 0.14, cy);
    ctx.closePath();
    ctx.fillStyle = '#f2cc4d';
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(cx, cy + r * 0.65);
    ctx.lineTo(cx + r * 0.14, cy);
    ctx.lineTo(cx - r * 0.14, cy);
    ctx.closePath();
    ctx.fillStyle = '#5b9bd5';
    ctx.fill();

    ctx.beginPath();
    ctx.arc(cx, cy, r * 0.07, 0, Math.PI * 2);
    ctx.fillStyle = '#f0f5fa';
    ctx.fill();
  } else {
    // wp-chevrons
    ctx.lineWidth = W * 0.032;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    for (let i = 0; i < 3; i++) {
      const y = cy - H * 0.07 + i * H * 0.075;
      ctx.strokeStyle = i === 0 ? '#f2cc4d' : i === 1 ? '#d4af5a' : '#5b9bd5';
      ctx.beginPath();
      ctx.moveTo(cx - W * 0.24, y + H * 0.035);
      ctx.lineTo(cx, y - H * 0.045);
      ctx.lineTo(cx + W * 0.24, y + H * 0.035);
      ctx.stroke();
    }
  }

  // Bottom motto & subtle brand
  ctx.textAlign = 'center';
  ctx.fillStyle = '#f0f5fa';
  ctx.font = `700 ${Math.round(W * 0.046)}px "Plus Jakarta Sans", system-ui, sans-serif`;
  ctx.fillText('FORÇA · PRECISÃO · CORAGEM', cx, H * 0.84);

  ctx.fillStyle = '#f2cc4d';
  ctx.font = `600 ${Math.round(W * 0.03)}px "JetBrains Mono", monospace`;
  ctx.fillText('POSTOSPT · ÚLTIMA RAZÃO', cx, H * 0.88);
}

export async function generateWallpaperBlob(id: PackWallpaperId): Promise<Blob | null> {
  const W = 1080;
  const H = 1920;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  drawWallpaperCanvas(ctx, id, W, H);
  return new Promise((resolve) => canvas.toBlob(resolve, 'image/png'));
}

export function triggerBlobDownload(blob: Blob, fileName: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = fileName;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  window.setTimeout(() => URL.revokeObjectURL(url), 1500);
}
