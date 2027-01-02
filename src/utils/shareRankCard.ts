import type { Rank } from '../types/ranks';
import { FORCE_MAP } from '../data/forces';
import { getFormOfAddress } from '../data/protocol';
import type { AppLanguage } from '../i18n/translations';
import { localizeForce, localizeSubCategory } from '../i18n/contentTranslations';

const RANK_CARD_COPY: Record<
  AppLanguage,
  {
    subtitle: string;
    formOfAddress: string;
    footerDisclaimer: string;
    footerTag: string;
  }
> = {
  pt: {
    subtitle: 'Ficha de Patente · 11 Países · 41 Estruturas',
    formOfAddress: 'TRATAMENTO HABITUAL',
    footerDisclaimer: 'Projeto informativo e independente',
    footerTag: 'patentesapp.net · POSTOSPT',
  },
  en: {
    subtitle: 'Rank Sheet · 11 Countries · 41 Structures',
    formOfAddress: 'FORM OF ADDRESS',
    footerDisclaimer: 'Independent educational project',
    footerTag: 'patentesapp.net · POSTOSPT',
  },
  es: {
    subtitle: 'Ficha de Rango · 11 Países · 41 Estructuras',
    formOfAddress: 'TRATO HABITUAL',
    footerDisclaimer: 'Proyecto informativo e independiente',
    footerTag: 'patentesapp.net · POSTOSPT',
  },
};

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
  insigniaSvgEl: SVGSVGElement | null,
  lang: AppLanguage = 'pt'
): Promise<Blob | null> {
  const copy = RANK_CARD_COPY[lang];
  const W = 1080;
  const H = 1920;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  const force = FORCE_MAP[rank.forceId];
  const locForce = localizeForce(force.id, lang, force);

  // Base background (steel-blue)
  ctx.fillStyle = '#1d3954';
  ctx.fillRect(0, 0, W, H);

  // Subtle cover photo in background
  const cover = await loadImage('/assets/aistudio/photo_2026-12-26_18-30-23_00d8798b.jpg');
  if (cover) {
    ctx.save();
    ctx.globalAlpha = 0.30;
    const scale = Math.max(W / cover.width, H / cover.height);
    const dw = cover.width * scale;
    const dh = cover.height * scale;
    ctx.drawImage(cover, (W - dw) / 2, (H - dh) / 2 - 80, dw, dh);
    ctx.restore();
  }

  // Steel-blue gradient veil
  const grad = ctx.createLinearGradient(0, 0, 0, H);
  grad.addColorStop(0, 'rgba(20,38,54,0.88)');
  grad.addColorStop(0.35, 'rgba(38,73,107,0.58)');
  grad.addColorStop(0.7, 'rgba(20,38,54,0.88)');
  grad.addColorStop(1, 'rgba(14,28,40,0.98)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W, H);

  // Gold accent border frame
  ctx.strokeStyle = 'rgba(245,208,78,0.48)';
  ctx.lineWidth = 4;
  drawRoundedRect(ctx, 58, 58, W - 116, H - 116, 48);
  ctx.stroke();

  // Header branding
  ctx.textAlign = 'center';
  ctx.fillStyle = '#f5d04e';
  ctx.font = '700 42px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText('POSTOSPT', W / 2, 185);

  ctx.fillStyle = '#d2e3f3';
  ctx.font = '500 28px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText(copy.subtitle, W / 2, 238);

  // Force label pill-frame
  const forceText = `${force.shortName.toUpperCase()} · ${locForce.categoryLabels[rank.category].toUpperCase()}`;
  ctx.font = '700 25px "JetBrains Mono", monospace';
  const badgeW = Math.min(W - 180, Math.max(380, ctx.measureText(forceText).width + 72));
  drawRoundedRect(ctx, (W - badgeW) / 2, 300, badgeW, 66, 33);
  ctx.fillStyle = 'rgba(39, 66, 91, 0.94)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(245,208,78,0.6)';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = '#fff3c4';
  ctx.fillText(forceText, W / 2, 342);

  // Central card with insignia
  drawRoundedRect(ctx, 106, 415, W - 212, 1080, 48);
  ctx.fillStyle = 'rgba(20, 38, 54, 0.90)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(116,180,237,0.32)';
  ctx.lineWidth = 2;
  ctx.stroke();

  // Insignia frame
  drawRoundedRect(ctx, (W - 430) / 2, 475, 430, 500, 36);
  ctx.fillStyle = 'rgba(14, 28, 40, 0.92)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(245,208,78,0.28)';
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
  ctx.fillStyle = '#f5d04e';
  ctx.font = '700 32px "JetBrains Mono", monospace';
  const subCat = localizeSubCategory(rank.subCategory, lang);
  const metaLine = rank.natoCode
    ? `${rank.natoCode}  ·  ${subCat}`
    : `Civil / SCOS  ·  ${subCat}`;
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
  ctx.fillStyle = '#b9d2ea';
  ctx.font = '500 24px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText(copy.formOfAddress, W / 2, dividerY + 52);

  ctx.fillStyle = '#f5f9fe';
  ctx.font = '700 36px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText(getFormOfAddress(rank), W / 2, dividerY + 104);

  // Short description
  ctx.fillStyle = '#d2e3f3';
  ctx.font = '400 29px "Plus Jakarta Sans", system-ui, sans-serif';
  const descLines = wrapText(ctx, rank.roleSummary, W - 300, 3);
  let dy = dividerY + 170;
  for (const line of descLines) {
    ctx.fillText(line, W / 2, dy);
    dy += 42;
  }

  // Footer
  ctx.fillStyle = '#b9d2ea';
  ctx.font = '500 27px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText(force.name, W / 2, 1615);
  ctx.fillText(copy.footerDisclaimer, W / 2, 1662);

  ctx.fillStyle = 'rgba(245,208,78,0.88)';
  ctx.font = '600 24px "JetBrains Mono", monospace';
  ctx.fillText(copy.footerTag, W / 2, 1775);

  return new Promise((resolve) => {
    canvas.toBlob((blob) => resolve(blob), 'image/png', 0.94);
  });
}

export async function shareOrDownloadRankCard(
  rank: Rank,
  insigniaSvgEl: SVGSVGElement | null,
  lang: AppLanguage = 'pt'
): Promise<'shared' | 'downloaded' | 'error'> {
  try {
    const blob = await generateRankCardBlob(rank, insigniaSvgEl, lang);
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
