import type { ForceId, Rank, RankCategory } from '../types/ranks';
import { COUNTRY_META, FORCE_MAP } from '../data/forces';
import { RANKS } from '../data/ranks';
import type { AppLanguage } from '../i18n/translations';

export interface ShareComparePayload {
  forceIds: ForceId[];
  categoryFilter: 'all' | RankCategory;
  lang?: AppLanguage;
}

const COMPARE_COPY: Record<
  AppLanguage,
  {
    header: string;
    allBands: string;
    catOfficers: string;
    catNcos: string;
    catEnlisted: string;
    footerLine1: string;
    footerLine2: string;
    shareTitle: string;
    shareText: (vs: string) => string;
  }
> = {
  pt: {
    header: 'POSTOSPT · COMPARADOR',
    allBands: 'Todos os escalões hierárquicos',
    catOfficers: 'Categoria: Oficiais',
    catNcos: 'Categoria: Sargentos / Chefes',
    catEnlisted: 'Categoria: Praças / Base',
    footerLine1: 'Equivalências funcionais e códigos OTAN (OF/OR)',
    footerLine2: 'patentesapp.net · 11 PAÍSES · 41 FORÇAS',
    shareTitle: 'Comparação PostosPT',
    shareText: (vs) => `Comparação de patentes: ${vs} no PostosPT!`,
  },
  en: {
    header: 'POSTOSPT · COMPARATOR',
    allBands: 'All hierarchical tiers',
    catOfficers: 'Category: Officers',
    catNcos: 'Category: NCOs / Chiefs',
    catEnlisted: 'Category: Enlisted / Base',
    footerLine1: 'Functional equivalences & NATO codes (OF/OR)',
    footerLine2: 'patentesapp.net · 11 COUNTRIES · 41 FORCES',
    shareTitle: 'PostosPT Comparison',
    shareText: (vs) => `Rank comparison: ${vs} on PostosPT!`,
  },
  es: {
    header: 'POSTOSPT · COMPARADOR',
    allBands: 'Todos los escalones jerárquicos',
    catOfficers: 'Categoría: Oficiales',
    catNcos: 'Categoría: Suboficiales / Jefes',
    catEnlisted: 'Categoría: Tropa / Base',
    footerLine1: 'Equivalencias funcionales y códigos OTAN (OF/OR)',
    footerLine2: 'patentesapp.net · 11 PAÍSES · 41 FUERZAS',
    shareTitle: 'Comparación PostosPT',
    shareText: (vs) => `Comparación de rangos: ${vs} en PostosPT!`,
  },
};

const COMPARE_BANDS: Array<{
  labels: Record<AppLanguage, string>;
  category: RankCategory;
  min: number;
  max: number;
}> = [
  {
    labels: {
      pt: 'Oficiais Generais / Direção',
      en: 'General Officers / Leadership',
      es: 'Oficiales Generales / Dirección',
    },
    category: 'oficiais',
    min: 74,
    max: 100,
  },
  {
    labels: {
      pt: 'Oficiais Superiores / Comando',
      en: 'Senior Officers / Command',
      es: 'Oficiales Superiores / Mando',
    },
    category: 'oficiais',
    min: 56,
    max: 73,
  },
  {
    labels: {
      pt: 'Capitães / Intermédios',
      en: 'Captains / Mid-Grade',
      es: 'Capitanes / Intermedios',
    },
    category: 'oficiais',
    min: 48,
    max: 55,
  },
  {
    labels: {
      pt: 'Oficiais Subalternos',
      en: 'Junior Officers',
      es: 'Oficiales Subalternos',
    },
    category: 'oficiais',
    min: 37,
    max: 47,
  },
  {
    labels: {
      pt: 'Sargentos / Chefes',
      en: 'NCOs / Chiefs',
      es: 'Suboficiales / Jefes',
    },
    category: 'sargentos',
    min: 15,
    max: 36,
  },
  {
    labels: {
      pt: 'Praças / Agentes / Base',
      en: 'Enlisted / Agents / Base',
      es: 'Tropa / Agentes / Base',
    },
    category: 'pracas',
    min: 1,
    max: 14,
  },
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

function getTopRankLabel(forceId: ForceId, min: number, max: number): string {
  const list: Rank[] = RANKS.filter(
    (r) => r.forceId === forceId && r.tier >= min && r.tier <= max
  ).sort((a, b) => b.tier - a.tier);
  if (list.length === 0) return '—';
  if (list.length === 1) return list[0].shortName || list[0].name;
  const first = list[0].shortName || list[0].name;
  const last = list[list.length - 1].shortName || list[list.length - 1].name;
  return `${first} → ${last}`;
}

export async function generateCompareCardBlob(
  payload: ShareComparePayload
): Promise<Blob | null> {
  const lang: AppLanguage = payload.lang ?? 'pt';
  const copy = COMPARE_COPY[lang];

  const W = 1080;
  const H = 1920;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  // Azul-aço tático background gradient
  const bg = ctx.createLinearGradient(0, 0, 0, H);
  bg.addColorStop(0, '#1d3954');
  bg.addColorStop(0.5, '#26496b');
  bg.addColorStop(1, '#122230');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  // Outer gold frame
  ctx.strokeStyle = 'rgba(242, 204, 77, 0.45)';
  ctx.lineWidth = 4;
  drawRoundedRect(ctx, 48, 48, W - 96, H - 96, 44);
  ctx.stroke();

  // Header
  ctx.textAlign = 'center';
  ctx.fillStyle = '#f2cc4d';
  ctx.font = '700 44px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText(copy.header, W / 2, 155);

  const namesLine = payload.forceIds
    .map((id) => `${COUNTRY_META[FORCE_MAP[id].country].flag} ${FORCE_MAP[id].shortName}`)
    .join('  vs  ');
  ctx.fillStyle = '#f0f5fa';
  ctx.font = '700 38px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText(namesLine, W / 2, 232);

  const catText =
    payload.categoryFilter === 'all'
      ? copy.allBands
      : payload.categoryFilter === 'oficiais'
        ? copy.catOfficers
        : payload.categoryFilter === 'sargentos'
          ? copy.catNcos
          : copy.catEnlisted;
  ctx.fillStyle = '#c3d4e4';
  ctx.font = '500 26px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText(catText, W / 2, 286);

  const visibleBands =
    payload.categoryFilter === 'all'
      ? COMPARE_BANDS
      : COMPARE_BANDS.filter((b) => b.category === payload.categoryFilter);

  const colCount = payload.forceIds.length;
  const innerX = 88;
  const innerW = W - innerX * 2;
  const gap = 20;
  const colW = (innerW - gap * (colCount - 1)) / colCount;

  // Column header chips
  let y = 350;
  payload.forceIds.forEach((forceId, idx) => {
    const force = FORCE_MAP[forceId];
    const x = innerX + idx * (colW + gap);
    drawRoundedRect(ctx, x, y, colW, 92, 22);
    const cMeta = COUNTRY_META[force.country];
    ctx.fillStyle = cMeta.canvasBg;
    ctx.fill();
    ctx.strokeStyle = cMeta.canvasStroke;
    ctx.lineWidth = 2.5;
    ctx.stroke();

    ctx.textAlign = 'center';
    ctx.fillStyle = '#f0f5fa';
    ctx.font = '700 26px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillText(force.shortName, x + colW / 2, y + 40);

    ctx.fillStyle = cMeta.canvasAccent;
    ctx.font = '600 20px "JetBrains Mono", monospace';
    ctx.fillText(
      `${cMeta.flag} ${cMeta.code} · ${force.acronym}`,
      x + colW / 2,
      y + 72
    );
  });

  y += 126;

  // Band rows
  const bandHeight = visibleBands.length <= 2 ? 320 : 196;
  const bandGap = 22;

  for (const band of visibleBands) {
    // Band label bar
    ctx.textAlign = 'left';
    ctx.fillStyle = '#f2cc4d';
    ctx.font = '700 24px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillText(band.labels[lang].toUpperCase(), innerX + 6, y + 26);

    const cardY = y + 42;
    const cardH = bandHeight - 42;

    payload.forceIds.forEach((forceId, idx) => {
      const force = FORCE_MAP[forceId];
      const x = innerX + idx * (colW + gap);
      drawRoundedRect(ctx, x, cardY, colW, cardH, 20);
      ctx.fillStyle = 'rgba(20, 38, 54, 0.78)';
      ctx.fill();
      ctx.strokeStyle = 'rgba(91, 155, 213, 0.32)';
      ctx.lineWidth = 2;
      ctx.stroke();

      const summary = getTopRankLabel(forceId, band.min, band.max);
      const count = RANKS.filter(
        (r) => r.forceId === forceId && r.tier >= band.min && r.tier <= band.max
      ).length;

      ctx.textAlign = 'center';
      ctx.fillStyle = summary === '—' ? '#7d98b2' : '#f0f5fa';
      ctx.font = colCount === 3 ? '600 21px "Plus Jakarta Sans", system-ui, sans-serif' : '600 26px "Plus Jakarta Sans", system-ui, sans-serif';

      // Simple word wrap within column
      const words = summary.split(' ');
      const lines: string[] = [];
      let current = '';
      for (const word of words) {
        const test = current ? `${current} ${word}` : word;
        if (ctx.measureText(test).width > colW - 36 && current) {
          lines.push(current);
          current = word;
        } else {
          current = test;
        }
      }
      if (current) lines.push(current);
      const shownLines = lines.slice(0, 3);
      const lineStep = colCount === 3 ? 28 : 34;
      const startTextY =
        cardY + cardH / 2 - ((shownLines.length - 1) * lineStep) / 2 - (count > 0 ? 6 : 0);

      shownLines.forEach((line, li) => {
        ctx.fillText(line, x + colW / 2, startTextY + li * lineStep);
      });

      if (count > 0) {
        ctx.fillStyle = COUNTRY_META[force.country].canvasCount;
        ctx.font = '500 18px "JetBrains Mono", monospace';
        ctx.fillText(
          `${count} ${count === 1 ? 'posto' : 'postos'}`,
          x + colW / 2,
          cardY + cardH - 22
        );
      }
    });

    y += bandHeight + bandGap;
  }

  // Footer
  ctx.textAlign = 'center';
  ctx.fillStyle = '#c3d4e4';
  ctx.font = '500 24px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText(copy.footerLine1, W / 2, H - 155);

  ctx.fillStyle = '#f2cc4d';
  ctx.font = '700 24px "JetBrains Mono", monospace';
  ctx.fillText(copy.footerLine2, W / 2, H - 104);

  return new Promise((resolve) => {
    canvas.toBlob((blob) => resolve(blob), 'image/png', 0.94);
  });
}

export async function shareOrDownloadCompareCard(
  payload: ShareComparePayload
): Promise<'shared' | 'downloaded' | 'error'> {
  try {
    const blob = await generateCompareCardBlob(payload);
    if (!blob) return 'error';
    const fileName = `postospt-comparar-${payload.forceIds.join('-vs-')}.png`;
    const file = new File([blob], fileName, { type: 'image/png' });

    if (
      typeof navigator !== 'undefined' &&
      typeof navigator.canShare === 'function' &&
      navigator.canShare({ files: [file] })
    ) {
      const lang: AppLanguage = payload.lang ?? 'pt';
      const copy = COMPARE_COPY[lang];
      const vsText = payload.forceIds.map((id) => FORCE_MAP[id].shortName).join(' vs ');
      await navigator.share({
        title: copy.shareTitle,
        text: copy.shareText(vsText),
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
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    return 'downloaded';
  } catch (err) {
    if (err instanceof Error && err.name === 'AbortError') {
      return 'shared';
    }
    return 'error';
  }
}
