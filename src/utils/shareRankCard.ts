import type { Rank } from '../types/ranks';
import { FORCE_MAP } from '../data/forces';
import { getFormOfAddress } from '../data/protocol';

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

function wrapText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  maxLines: number
): string[] {
  const words = text.split(/\s+/);
  const lines: string[] = [];
  let current = '';

  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (ctx.measureText(candidate).width <= maxWidth) {
      current = candidate;
    } else {
      if (current) lines.push(current);
      current = word;
      if (lines.length === maxLines - 1) break;
    }
  }
  if (current && lines.length < maxLines) {
    lines.push(current);
  }
  if (lines.length === maxLines && words.join(' ').length > lines.join(' ').length) {
    lines[maxLines - 1] = `${lines[maxLines - 1].replace(/[.,;:\s]+$/, '')}...`;
  }
  return lines;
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

export async function generateRankCardBlob(
  rank: Rank,
  insigniaSvgEl: SVGSVGElement | null
): Promise<Blob | null> {
  const W = 1080;
  const H = 1920;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  const force = FORCE_MAP[rank.forceId];

  // Base background
  ctx.fillStyle = '#0e130e';
  ctx.fillRect(0, 0, W, H);

  // Subtle cover photo in background
  const cover = await loadImage('/assets/aistudio/photo_2026-12-26_18-30-23_00d8798b.jpg');
  if (cover) {
    ctx.save();
    ctx.globalAlpha = 0.28;
    const scale = Math.max(W / cover.width, H / cover.height);
    const dw = cover.width * scale;
    const dh = cover.height * scale;
    ctx.drawImage(cover, (W - dw) / 2, (H - dh) / 2 - 80, dw, dh);
    ctx.restore();
  }

  // Dark gradient veil
  const grad = ctx.createLinearGradient(0, 0, 0, H);
  grad.addColorStop(0, 'rgba(14,19,14,0.90)');
  grad.addColorStop(0.35, 'rgba(14,19,14,0.68)');
  grad.addColorStop(0.7, 'rgba(14,19,14,0.90)');
  grad.addColorStop(1, 'rgba(11,14,11,0.98)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W, H);

  // Gold accent border frame
  ctx.strokeStyle = 'rgba(212,175,90,0.45)';
  ctx.lineWidth = 4;
  drawRoundedRect(ctx, 58, 58, W - 116, H - 116, 48);
  ctx.stroke();

  // Header branding
  ctx.textAlign = 'center';
  ctx.fillStyle = '#D4AF5A';
  ctx.font = '700 42px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText('POSTOSPT', W / 2, 185);

  ctx.fillStyle = '#C9D0C4';
  ctx.font = '500 28px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText('Ficha de Patente · Guia das Forças Portuguesas', W / 2, 238);

  // Force label pill-frame
  const forceText = `${force.shortName.toUpperCase()} · ${force.categoryLabels[rank.category].toUpperCase()}`;
  ctx.font = '700 25px "JetBrains Mono", monospace';
  const badgeW = Math.min(W - 180, Math.max(380, ctx.measureText(forceText).width + 72));
  drawRoundedRect(ctx, (W - badgeW) / 2, 300, badgeW, 66, 33);
  ctx.fillStyle = 'rgba(54, 61, 38, 0.92)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(212,175,90,0.55)';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = '#EFE3B8';
  ctx.fillText(forceText, W / 2, 342);

  // Central card with insignia
  drawRoundedRect(ctx, 106, 415, W - 212, 1080, 48);
  ctx.fillStyle = 'rgba(23, 28, 22, 0.90)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.12)';
  ctx.lineWidth = 2;
  ctx.stroke();

  // Insignia frame
  drawRoundedRect(ctx, (W - 430) / 2, 475, 430, 500, 36);
  ctx.fillStyle = 'rgba(14, 18, 13, 0.92)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(212,175,90,0.22)';
  ctx.lineWidth = 2;
  ctx.stroke();

  if (insigniaSvgEl) {
    const svgImg = await svgElementToImage(insigniaSvgEl);
    if (svgImg) {
      ctx.drawImage(svgImg, (W - 320) / 2, 525, 320, 400);
    }
  }

  // Rank Name
  ctx.fillStyle = '#ECEEE8';
  const titleFontSize = rank.name.length > 26 ? 48 : rank.name.length > 18 ? 56 : 64;
  ctx.font = `700 ${titleFontSize}px "Plus Jakarta Sans", system-ui, sans-serif`;
  const titleLines = wrapText(ctx, rank.name, W - 290, 2);
  let y = 1055;
  for (const line of titleLines) {
    ctx.fillText(line, W / 2, y);
    y += titleFontSize + 10;
  }

  // NATO code & subcategory
  ctx.fillStyle = '#D4AF5A';
  ctx.font = '700 32px "JetBrains Mono", monospace';
  const metaLine = rank.natoCode
    ? `${rank.natoCode}  ·  ${rank.subCategory}`
    : `Civil / SCOS  ·  ${rank.subCategory}`;
  ctx.fillText(metaLine, W / 2, y + 18);

  // Divider
  const dividerY = y + 66;
  ctx.strokeStyle = 'rgba(255,255,255,0.12)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(190, dividerY);
  ctx.lineTo(W - 190, dividerY);
  ctx.stroke();

  // Form of Address
  ctx.fillStyle = '#AEB5A8';
  ctx.font = '500 24px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText('TRATAMENTO HABITUAL', W / 2, dividerY + 52);

  ctx.fillStyle = '#ECEEE8';
  ctx.font = '700 36px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText(getFormOfAddress(rank), W / 2, dividerY + 104);

  // Short description
  ctx.fillStyle = '#C9D0C4';
  ctx.font = '400 29px "Plus Jakarta Sans", system-ui, sans-serif';
  const descLines = wrapText(ctx, rank.roleSummary, W - 300, 3);
  let dy = dividerY + 170;
  for (const line of descLines) {
    ctx.fillText(line, W / 2, dy);
    dy += 42;
  }

  // Footer
  ctx.fillStyle = '#AEB5A8';
  ctx.font = '500 27px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText(force.name, W / 2, 1615);
  ctx.fillText('Projeto informativo e independente', W / 2, 1662);

  ctx.fillStyle = 'rgba(212,175,90,0.85)';
  ctx.font = '600 24px "JetBrains Mono", monospace';
  ctx.fillText('POSTOSPT · GUIA OFFLINE', W / 2, 1775);

  return new Promise((resolve) => {
    canvas.toBlob((blob) => resolve(blob), 'image/png', 0.94);
  });
}

export async function shareOrDownloadRankCard(
  rank: Rank,
  insigniaSvgEl: SVGSVGElement | null
): Promise<'shared' | 'downloaded' | 'error'> {
  try {
    const blob = await generateRankCardBlob(rank, insigniaSvgEl);
    if (!blob) return 'error';
    const fileName = `postospt-ficha-${rank.id}.png`;
    const file = new File([blob], fileName, { type: 'image/png' });

    if (
      typeof navigator !== 'undefined' &&
      typeof navigator.canShare === 'function' &&
      navigator.canShare({ files: [file] })
    ) {
      await navigator.share({
        title: `${rank.name} — PostosPT`,
        text: `${rank.name} (${FORCE_MAP[rank.forceId].shortName}${rank.natoCode ? ` · ${rank.natoCode}` : ''}) — PostosPT`,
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
