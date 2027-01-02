import React, { useId } from 'react';
import type { InsigniaSpec } from '../types/ranks';

interface RankInsigniaProps {
  spec: InsigniaSpec;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
  svgRef?: React.Ref<SVGSVGElement>;
}

function clamp(n: number, min = 0, max = 255): number {
  return Math.max(min, Math.min(max, Math.round(n)));
}

function parseHex(hex: string): [number, number, number] {
  const clean = hex.replace('#', '').trim();
  if (clean.length === 3) {
    return [
      parseInt(clean[0] + clean[0], 16) || 128,
      parseInt(clean[1] + clean[1], 16) || 128,
      parseInt(clean[2] + clean[2], 16) || 128,
    ];
  }
  if (clean.length >= 6) {
    return [
      parseInt(clean.slice(0, 2), 16) || 128,
      parseInt(clean.slice(2, 4), 16) || 128,
      parseInt(clean.slice(4, 6), 16) || 128,
    ];
  }
  return [128, 128, 128];
}

function shadeHex(hex: string, amount: number): string {
  if (!hex.startsWith('#')) return hex;
  const [r, g, b] = parseHex(hex);
  if (amount >= 0) {
    return `rgb(${clamp(r + (255 - r) * amount)},${clamp(g + (255 - g) * amount)},${clamp(b + (255 - b) * amount)})`;
  }
  const f = 1 + amount;
  return `rgb(${clamp(r * f)},${clamp(g * f)},${clamp(b * f)})`;
}

/** 3D faceted 5-point stamped officer star with alternating bright/dark facets */
function Star3D({
  cx,
  cy,
  r,
  baseColor,
  hiColor,
  loColor,
  rimColor,
}: {
  cx: number;
  cy: number;
  r: number;
  baseColor: string;
  hiColor: string;
  loColor: string;
  rimColor: string;
}) {
  const outer: Array<[number, number]> = [];
  const inner: Array<[number, number]> = [];
  const innerR = r * 0.43;

  for (let i = 0; i < 5; i++) {
    const ao = (Math.PI * 2 * i) / 5 - Math.PI / 2;
    const ai = ao + Math.PI / 5;
    outer.push([cx + Math.cos(ao) * r, cy + Math.sin(ao) * r]);
    inner.push([cx + Math.cos(ai) * innerR, cy + Math.sin(ai) * innerR]);
  }

  const allPts = outer
    .flatMap((p, i) => [p, inner[i]])
    .map((p) => `${p[0].toFixed(2)},${p[1].toFixed(2)}`)
    .join(' ');

  const shadowPts = outer
    .flatMap((p, i) => [p, inner[i]])
    .map((p) => `${(p[0] + 0.5).toFixed(2)},${(p[1] + 1.45).toFixed(2)}`)
    .join(' ');

  const facets: React.ReactNode[] = [];
  for (let i = 0; i < 5; i++) {
    const o = outer[i];
    const inRight = inner[i];
    const inLeft = inner[(i + 4) % 5];

    // Left facet of each arm (lit from top-left)
    const leftLit = i === 0 || i === 4 || i === 3;
    const rightLit = i === 0 || i === 1;
    facets.push(
      <polygon
        key={`l-${i}`}
        points={`${cx},${cy} ${o[0].toFixed(2)},${o[1].toFixed(2)} ${inLeft[0].toFixed(2)},${inLeft[1].toFixed(2)}`}
        fill={leftLit ? hiColor : baseColor}
        opacity={leftLit ? 0.96 : 0.85}
      />,
      <polygon
        key={`r-${i}`}
        points={`${cx},${cy} ${o[0].toFixed(2)},${o[1].toFixed(2)} ${inRight[0].toFixed(2)},${inRight[1].toFixed(2)}`}
        fill={rightLit ? baseColor : loColor}
        opacity={rightLit ? 0.94 : 0.92}
      />
    );
  }

  return (
    <g>
      <polygon points={shadowPts} fill="rgba(0,0,0,0.5)" />
      <polygon points={allPts} fill={loColor} stroke={rimColor} strokeWidth="0.65" strokeLinejoin="round" />
      {facets}
      <circle cx={cx - r * 0.08} cy={cy - r * 0.08} r={Math.max(0.7, r * 0.14)} fill="rgba(255,255,255,0.7)" />
    </g>
  );
}

/** 3D beveled metallic bullion lace bar with specular ridge & shadow groove */
function BullionBar3D({
  x,
  y,
  width,
  height,
  metalGradId,
  hiColor,
  loColor,
  braid,
}: {
  x: number;
  y: number;
  width: number;
  height: number;
  metalGradId: string;
  hiColor: string;
  loColor: string;
  braid: boolean;
}) {
  const rx = Math.min(2.1, height * 0.28);
  return (
    <g>
      {/* Contact shadow */}
      <rect x={x + 0.35} y={y + 1.45} width={width} height={height} rx={rx} fill="rgba(0,0,0,0.5)" />
      {/* Base beveled metal slab */}
      <rect
        x={x}
        y={y}
        width={width}
        height={height}
        rx={rx}
        fill={`url(#${metalGradId})`}
        stroke={loColor}
        strokeWidth="0.55"
      />
      {/* Top specular chamfer */}
      <line
        x1={x + 1.5}
        y1={y + 0.95}
        x2={x + width - 1.5}
        y2={y + 0.95}
        stroke={hiColor}
        strokeWidth={height >= 8 ? '1.15' : '0.85'}
        strokeLinecap="round"
        opacity="0.88"
      />
      {/* Subtle woven gold-braid texture line on thick officer bars */}
      {braid && height >= 8 && (
        <>
          <line
            x1={x + 2}
            y1={y + height * 0.42}
            x2={x + width - 2}
            y2={y + height * 0.42}
            stroke="rgba(255,255,255,0.28)"
            strokeWidth="0.8"
            strokeDasharray="2.2 1.6"
          />
          <line
            x1={x + 2}
            y1={y + height * 0.62}
            x2={x + width - 2}
            y2={y + height * 0.62}
            stroke="rgba(0,0,0,0.18)"
            strokeWidth="0.7"
            strokeDasharray="2.2 1.6"
          />
        </>
      )}
      {/* Bottom shadow rim */}
      <line
        x1={x + 1.5}
        y1={y + height - 0.8}
        x2={x + width - 1.5}
        y2={y + height - 0.8}
        stroke="rgba(0,0,0,0.34)"
        strokeWidth="0.85"
        strokeLinecap="round"
      />
    </g>
  );
}

export const RankInsignia: React.FC<RankInsigniaProps> = React.memo(({
  spec,
  size = 'md',
  className = '',
  svgRef,
}) => {
  const rawUid = useId();
  const uid = rawUid.replace(/[^a-zA-Z0-9_-]/g, '');

  const dims =
    size === 'sm'
      ? 'w-12 h-14'
      : size === 'lg'
        ? 'w-28 h-36'
        : size === 'xl'
          ? 'w-56 h-72 sm:w-64 sm:h-80'
          : 'w-16 h-20';

  const detailed = size === 'lg' || size === 'xl';

  const metal = spec.metal;
  const secondary = spec.secondaryMetal || metal;

  const metalHi = shadeHex(metal, 0.56);
  const metalLo = shadeHex(metal, -0.44);
  const metalDeep = shadeHex(metal, -0.62);

  const secHi = shadeHex(secondary, 0.55);
  const secLo = shadeHex(secondary, -0.42);
  const secDeep = shadeHex(secondary, -0.6);

  const trimHi = shadeHex(spec.trim, 0.35);
  const trimLo = shadeHex(spec.trim, -0.42);

  const bgLit = shadeHex(spec.bg, 0.16);
  const bgDark = shadeHex(spec.bg, -0.34);

  const idBg = `bg-${uid}`;
  const idTrim = `tr-${uid}`;
  const idMetal = `mt-${uid}`;
  const idMetalVert = `mv-${uid}`;
  const idSec = `sc-${uid}`;
  const idBtn = `bt-${uid}`;
  const idSheen = `sh-${uid}`;
  const idWeave = `wv-${uid}`;
  const idClip = `cp-${uid}`;

  const boardPath = 'M 12 18 L 40 6 L 68 18 L 72 89 Q 72 95 66 95 L 14 95 Q 8 95 8 89 Z';
  const innerPath = 'M 16 21.5 L 40 11.5 L 64 21.5 L 67 87.5 Q 67 90 64 90 L 16 90 Q 13 90 13 87.5 Z';

  return (
    <svg
      ref={svgRef}
      viewBox="0 0 80 100"
      className={`${dims} shrink-0 drop-shadow-[0_4px_10px_rgba(0,0,0,0.45)] select-none ${className}`}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={idBg} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor={bgLit} />
          <stop offset="48%" stopColor={spec.bg} />
          <stop offset="100%" stopColor={bgDark} />
        </linearGradient>

        <linearGradient id={idTrim} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor={trimHi} />
          <stop offset="50%" stopColor={spec.trim} />
          <stop offset="100%" stopColor={trimLo} />
        </linearGradient>

        <linearGradient id={idMetal} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor={metalHi} />
          <stop offset="28%" stopColor={metal} />
          <stop offset="62%" stopColor={shadeHex(metal, 0.14)} />
          <stop offset="100%" stopColor={metalLo} />
        </linearGradient>

        <linearGradient id={idMetalVert} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor={metalHi} />
          <stop offset="45%" stopColor={metal} />
          <stop offset="100%" stopColor={metalLo} />
        </linearGradient>

        <linearGradient id={idSec} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor={secHi} />
          <stop offset="45%" stopColor={secondary} />
          <stop offset="100%" stopColor={secLo} />
        </linearGradient>

        <radialGradient id={idBtn} cx="35%" cy="32%" r="65%">
          <stop offset="0%" stopColor={secHi} />
          <stop offset="55%" stopColor={secondary} />
          <stop offset="100%" stopColor={secDeep} />
        </radialGradient>

        <linearGradient id={idSheen} x1="0%" y1="0%" x2="90%" y2="100%">
          <stop offset="0%" stopColor="rgba(255,255,255,0.20)" />
          <stop offset="36%" stopColor="rgba(255,255,255,0.04)" />
          <stop offset="68%" stopColor="rgba(0,0,0,0)" />
          <stop offset="100%" stopColor="rgba(0,0,0,0.26)" />
        </linearGradient>

        <pattern id={idWeave} width="4" height="4" patternUnits="userSpaceOnUse" patternTransform="rotate(35)">
          <line x1="0" y1="0" x2="0" y2="4" stroke="rgba(255,255,255,0.055)" strokeWidth="0.9" />
          <line x1="2" y1="0" x2="2" y2="4" stroke="rgba(0,0,0,0.09)" strokeWidth="0.9" />
        </pattern>

        <clipPath id={idClip}>
          <path d={boardPath} />
        </clipPath>
      </defs>

      {/* Outer grounded elevation thickness (gives real shoulder-board slab feel) */}
      <path d={boardPath} transform="translate(0, 2.2)" fill="rgba(0,0,0,0.52)" />
      <path d={boardPath} transform="translate(0, 1.0)" fill={trimLo} />

      {/* Shoulder board base */}
      <path d={boardPath} fill={`url(#${idBg})`} stroke={`url(#${idTrim})`} strokeWidth="3.2" strokeLinejoin="round" />

      {/* Fabric weave texture + directional studio lighting */}
      <g clipPath={`url(#${idClip})`}>
        {detailed && <rect x="0" y="0" width="80" height="100" fill={`url(#${idWeave})`} />}
        <rect x="0" y="0" width="80" height="100" fill={`url(#${idSheen})`} />
        {/* Crisp top-edge bevel gleam */}
        <path
          d="M 11 19 L 40 7 L 69 19"
          fill="none"
          stroke="rgba(255,255,255,0.26)"
          strokeWidth="1.2"
          strokeLinecap="round"
        />
      </g>

      {/* Recessed double-stitched inner thread frame */}
      <path
        d={innerPath}
        fill="none"
        stroke="rgba(0,0,0,0.34)"
        strokeWidth="1.15"
        strokeLinejoin="round"
      />
      <path
        d={innerPath}
        fill="none"
        stroke="rgba(255,255,255,0.18)"
        strokeWidth="0.7"
        strokeDasharray={detailed ? '2.4 1.6' : 'none'}
        strokeLinejoin="round"
      />

      {/* 3D Domed Top Button */}
      <g>
        <circle cx="40.3" cy="19.3" r="4.05" fill="rgba(0,0,0,0.48)" />
        <circle cx="40" cy="18" r="4.1" fill={secLo} />
        <circle cx="40" cy="18" r="3.6" fill={`url(#${idBtn})`} />
        <circle cx="40" cy="18" r="2.2" fill="none" stroke="rgba(255,255,255,0.26)" strokeWidth="0.45" />
        <circle cx="38.8" cy="16.7" r="0.95" fill="rgba(255,255,255,0.68)" />
      </g>

      {/* Sculpted 3D Emblem Accents */}
      {spec.hasTriangle && (
        <g>
          <polygon
            points="40,25.2 49.4,40.2 30.6,40.2"
            fill="none"
            stroke="rgba(0,0,0,0.48)"
            strokeWidth="2.6"
            strokeLinejoin="round"
          />
          <polygon
            points="40,24 49,39 31,39"
            fill="none"
            stroke={`url(#${idSec})`}
            strokeWidth="2.4"
            strokeLinejoin="round"
          />
          <polygon
            points="40,26 46.8,37.8 33.2,37.8"
            fill="none"
            stroke={secHi}
            strokeWidth="0.55"
            opacity="0.72"
            strokeLinejoin="round"
          />
        </g>
      )}

      {spec.hasAnchor && (
        <g transform="translate(40,30)">
          <g stroke="rgba(0,0,0,0.5)" strokeWidth="2.6" fill="none" strokeLinecap="round" transform="translate(0.3,1.2)">
            <line x1="0" y1="-5" x2="0" y2="7" />
            <line x1="-4.5" y1="-2" x2="4.5" y2="-2" />
            <path d="M -6.2 2.8 Q 0 10.2 6.2 2.8" />
          </g>
          <g stroke={`url(#${idSec})`} strokeWidth="2.2" fill="none" strokeLinecap="round">
            <circle cx="0" cy="-6" r="1.4" strokeWidth="1.2" />
            <line x1="0" y1="-4.6" x2="0" y2="7" />
            <line x1="-4.5" y1="-2" x2="4.5" y2="-2" />
            <path d="M -6.2 2.8 Q 0 10.2 6.2 2.8" />
          </g>
          <line x1="-0.3" y1="-4.2" x2="-0.3" y2="5.5" stroke={secHi} strokeWidth="0.6" strokeLinecap="round" opacity="0.8" />
        </g>
      )}

      {spec.hasWings && (
        <g transform="translate(40,30)">
          <g fill="rgba(0,0,0,0.5)" transform="translate(0.3,1.2)">
            <path d="M -19 -2.5 L -4 0.8 L -4 4.2 L -16 2.5 Z" />
            <path d="M 19 -2.5 L 4 0.8 L 4 4.2 L 16 2.5 Z" />
            <circle cx="0" cy="2" r="3.1" />
          </g>
          <path d="M -19 -2.5 L -4 0.8 L -4 4.2 L -15.5 2.4 Z" fill={`url(#${idSec})`} stroke={secLo} strokeWidth="0.4" />
          <path d="M 19 -2.5 L 4 0.8 L 4 4.2 L 15.5 2.4 Z" fill={`url(#${idSec})`} stroke={secLo} strokeWidth="0.4" />
          <path d="M -17 -1.6 L -5 1.1" stroke={secHi} strokeWidth="0.65" opacity="0.85" />
          <path d="M 17 -1.6 L 5 1.1" stroke={secHi} strokeWidth="0.65" opacity="0.85" />
          <path d="M -14 0.9 L -5.5 2.6" stroke={secLo} strokeWidth="0.55" opacity="0.7" />
          <path d="M 14 0.9 L 5.5 2.6" stroke={secLo} strokeWidth="0.55" opacity="0.7" />
          <circle cx="0" cy="2" r="3.1" fill={`url(#${idBtn})`} stroke={secLo} strokeWidth="0.45" />
          <circle cx="-0.9" cy="1.1" r="0.8" fill="rgba(255,255,255,0.65)" />
        </g>
      )}

      {spec.hasHelmet && (
        <g transform="translate(40,31)">
          <g fill="rgba(0,0,0,0.48)" transform="translate(0.3,1.25)">
            <path d="M -7 3 Q -7 -5.2 0 -6.4 Q 7 -5.2 7 3 L 9.5 5.2 L -9.5 5.2 Z" />
            <line x1="-10.2" y1="6" x2="10.2" y2="6" stroke="rgba(0,0,0,0.48)" strokeWidth="2.1" strokeLinecap="round" />
          </g>
          <path d="M -7 3 Q -7 -5.2 0 -6.4 Q 7 -5.2 7 3 L 9.5 5.2 L -9.5 5.2 Z" fill={`url(#${idSec})`} stroke={secLo} strokeWidth="0.45" />
          {/* Raised crest ridge */}
          <path d="M 0 -6.4 L 0 2.8" stroke={secHi} strokeWidth="1.25" strokeLinecap="round" opacity="0.8" />
          <path d="M -5 1 Q -4.5 -3.6 -1 -4.8" fill="none" stroke="rgba(255,255,255,0.42)" strokeWidth="0.8" strokeLinecap="round" />
          <line x1="-10.2" y1="6" x2="10.2" y2="6" stroke={`url(#${idSec})`} strokeWidth="2" strokeLinecap="round" />
        </g>
      )}

      {spec.hasCross && !spec.hasLeaf && (
        <g transform="translate(40,30)">
          <circle cx="0.3" cy="1.2" r="6.3" fill="none" stroke="rgba(0,0,0,0.48)" strokeWidth="2.1" />
          <circle cx="0" cy="0" r="6.2" fill={shadeHex(spec.bg, -0.22)} stroke={`url(#${idSec})`} strokeWidth="1.95" />
          <circle cx="0" cy="0" r="5.1" fill="none" stroke={secHi} strokeWidth="0.5" opacity="0.7" />
          {/* 4-point subtle Maltese rays */}
          <path d="M 0 -4.8 L 0.9 -1 L 4.8 0 L 0.9 1 L 0 4.8 L -0.9 1 L -4.8 0 L -0.9 -1 Z" fill={`url(#${idSec})`} opacity="0.95" />
          <circle cx="0" cy="0" r="1.9" fill={`url(#${idBtn})`} />
        </g>
      )}

      {spec.hasSkull && (
        <g transform="translate(40,31)">
          <path
            d="M -6 -1 A 6.1 6.1 0 1 1 6 -1 L 5.1 3.2 L 3.6 3.2 L 3.6 6.2 L -3.6 6.2 L -3.6 3.2 L -5.1 3.2 Z"
            transform="translate(0.3,1.25)"
            fill="rgba(0,0,0,0.52)"
          />
          <path
            d="M -6 -1 A 6.1 6.1 0 1 1 6 -1 L 5.1 3.2 L 3.6 3.2 L 3.6 6.2 L -3.6 6.2 L -3.6 3.2 L -5.1 3.2 Z"
            fill={`url(#${idSec})`}
            stroke={secDeep}
            strokeWidth="0.45"
          />
          <path d="M -3.8 -3.8 Q 0 -6.4 3.5 -3.8" fill="none" stroke="rgba(255,255,255,0.52)" strokeWidth="0.9" strokeLinecap="round" />
          <circle cx="-2.3" cy="-0.4" r="1.45" fill={shadeHex(spec.bg, -0.5)} />
          <circle cx="2.3" cy="-0.4" r="1.45" fill={shadeHex(spec.bg, -0.5)} />
          <polygon points="0,1.2 -0.9,2.8 0.9,2.8" fill={shadeHex(spec.bg, -0.45)} />
          <rect x="-1.6" y="3.5" width="0.75" height="2.1" rx="0.2" fill={shadeHex(spec.bg, -0.5)} />
          <rect x="-0.38" y="3.5" width="0.75" height="2.1" rx="0.2" fill={shadeHex(spec.bg, -0.5)} />
          <rect x="0.85" y="3.5" width="0.75" height="2.1" rx="0.2" fill={shadeHex(spec.bg, -0.5)} />
        </g>
      )}

      {/* Sculpted Laurel / Oak Spray helper */}
      {spec.hasLeaf && (spec.style === 'star' || spec.style === 'diamond') && (
        <g>
          <path
            d="M 18 82.8 Q 40 91 62 82.8"
            fill="none"
            stroke="rgba(0,0,0,0.46)"
            strokeWidth="3.8"
            strokeLinecap="round"
          />
          <path
            d="M 18 81.6 Q 40 89.6 62 81.6"
            fill="none"
            stroke={spec.style === 'diamond' ? `url(#${idMetalVert})` : `url(#${idSec})`}
            strokeWidth={spec.style === 'diamond' ? '2.6' : '3.2'}
            strokeLinecap="round"
          />
          <path
            d="M 21 82.2 Q 40 88.2 59 82.2"
            fill="none"
            stroke={spec.style === 'diamond' ? metalHi : secHi}
            strokeWidth="0.75"
            strokeLinecap="round"
            opacity="0.78"
          />
          {/* Small embossed leaf buds */}
          {[-14, -7, 0, 7, 14].map((dx) => {
            const lx = 40 + dx;
            const ly = 85.4 - (Math.abs(dx) * Math.abs(dx)) * 0.015;
            return (
              <ellipse
                key={dx}
                cx={lx}
                cy={ly}
                rx="2.3"
                ry="1.25"
                transform={`rotate(${dx < 0 ? -24 : dx > 0 ? 24 : 0} ${lx} ${ly})`}
                fill={spec.style === 'diamond' ? `url(#${idMetalVert})` : `url(#${idSec})`}
                stroke={spec.style === 'diamond' ? metalLo : secLo}
                strokeWidth="0.3"
              />
            );
          })}
        </g>
      )}

      {/* Main 3D Insignia Geometry */}
      {spec.style === 'star' && (() => {
        const count = spec.stars ?? 1;
        const startY = count === 4 ? 42 : count === 3 ? 46 : count === 2 ? 54 : 58;
        const step = count === 4 ? 12.5 : 14;
        return (
          <g>
            {Array.from({ length: count }).map((_, i) => (
              <Star3D
                key={i}
                cx={40}
                cy={startY + i * step}
                r={count >= 4 ? 5.8 : 7.1}
                baseColor={metal}
                hiColor={metalHi}
                loColor={metalLo}
                rimColor={metalDeep}
              />
            ))}
          </g>
        );
      })()}

      {spec.style === 'navy-curl' && (() => {
        const thick = spec.thickBars ?? 0;
        const thin = spec.bars ?? 0;
        const items: number[] = [];
        for (let i = 0; i < thin; i++) items.push(5);
        for (let i = 0; i < thick; i++) items.push(11);
        let y = 82;
        const curlY = y - items.reduce((a, b) => a + b + 4, 0) + 1;
        return (
          <g>
            {items.length > 0 && (
              <g>
                <circle cx="40.3" cy={curlY + 1.4} r="6.7" fill="none" stroke="rgba(0,0,0,0.5)" strokeWidth="3.5" />
                <circle cx="40" cy={curlY} r="6.7" fill="none" stroke={metalLo} strokeWidth="3.5" />
                <circle cx="40" cy={curlY} r="6.7" fill="none" stroke={`url(#${idMetalVert})`} strokeWidth="2.9" />
                <path
                  d={`M 35.1 ${curlY - 3.8} A 6.6 6.6 0 0 1 44.8 ${curlY - 3.8}`}
                  fill="none"
                  stroke={metalHi}
                  strokeWidth="0.95"
                  strokeLinecap="round"
                  opacity="0.88"
                />
              </g>
            )}
            {items.map((h, i) => {
              const rectY = y - h;
              y = rectY - 4;
              return (
                <BullionBar3D
                  key={i}
                  x={13}
                  y={rectY}
                  width={54}
                  height={h}
                  metalGradId={idMetal}
                  hiColor={metalHi}
                  loColor={metalLo}
                  braid={detailed}
                />
              );
            })}
          </g>
        );
      })()}

      {(spec.style === 'bar-gold' || spec.style === 'bar-silver' || spec.style === 'command') && (() => {
        const thick = spec.thickBars ?? 0;
        const thin = spec.bars ?? 1;
        const items: number[] = [];
        for (let i = 0; i < thin; i++) items.push(spec.style === 'command' ? 5.6 : 5);
        for (let i = 0; i < thick; i++) items.push(10);
        let y = 82;
        return (
          <g>
            {items.map((h, i) => {
              const rectY = y - h;
              y = rectY - 4.5;
              return (
                <BullionBar3D
                  key={i}
                  x={14}
                  y={rectY}
                  width={52}
                  height={h}
                  metalGradId={idMetal}
                  hiColor={metalHi}
                  loColor={metalLo}
                  braid={detailed}
                />
              );
            })}
          </g>
        );
      })()}

      {spec.style === 'diamond' && (() => {
        const bars = spec.bars ?? 1;
        let y = 82.5;
        return (
          <g>
            {Array.from({ length: bars }).map((_, i) => {
              const rectY = y - 5;
              y = rectY - 4;
              return (
                <BullionBar3D
                  key={i}
                  x={16}
                  y={rectY}
                  width={48}
                  height={4.8}
                  metalGradId={idMetal}
                  hiColor={metalHi}
                  loColor={metalLo}
                  braid={false}
                />
              );
            })}
            {/* 3D Faceted Diamond Pip */}
            <g>
              <polygon points="40,43.5 52.5,56.5 40,69.5 27.5,56.5" fill="rgba(0,0,0,0.5)" />
              <polygon points="40,41.6 52.4,55 40,68.4 27.6,55" fill={metalLo} stroke={metalDeep} strokeWidth="0.6" strokeLinejoin="round" />
              {/* Lit top-left facets */}
              <polygon points="40,41.6 27.6,55 40,55" fill={metalHi} opacity="0.96" />
              <polygon points="40,41.6 52.4,55 40,55" fill={metal} opacity="0.94" />
              <polygon points="40,68.4 27.6,55 40,55" fill={shadeHex(metal, -0.14)} />
              <polygon points="40,68.4 52.4,55 40,55" fill={metalLo} />
              {/* Recessed inner well */}
              <polygon points="40,47.8 46.2,55 40,62.2 33.8,55" fill={shadeHex(spec.bg, -0.3)} stroke={metalHi} strokeWidth="0.55" opacity="0.95" />
              {/* Raised center jewel stud */}
              <circle cx="40" cy="55" r="2.8" fill={`url(#${idBtn})`} stroke={metalDeep} strokeWidth="0.35" />
              <circle cx="39.2" cy="54.2" r="0.85" fill="rgba(255,255,255,0.72)" />
            </g>
          </g>
        );
      })()}

      {spec.style === 'chevron-up' && (() => {
        const count = spec.chevrons ?? 1;
        const startY = 82 - (count - 1) * 10;
        return (
          <g fill="none" strokeLinecap="round" strokeLinejoin="round">
            {Array.from({ length: count }).map((_, i) => {
              const y = startY + i * 10;
              const d = `M 20 ${y} L 40 ${y - 12} L 60 ${y}`;
              return (
                <g key={i}>
                  <path d={d} transform="translate(0, 1.5)" stroke="rgba(0,0,0,0.52)" strokeWidth="5.8" />
                  <path d={d} stroke={metalLo} strokeWidth="5.6" />
                  <path d={d} stroke={`url(#${idMetal})`} strokeWidth="4.4" />
                  {/* Crisp 3D spine ridge */}
                  <path d={`M 21.5 ${y - 1.1} L 40 ${y - 12.2} L 58.5 ${y - 1.1}`} stroke={metalHi} strokeWidth="0.95" opacity="0.86" />
                </g>
              );
            })}
          </g>
        );
      })()}

      {spec.style === 'chevron' && (() => {
        const count = spec.chevrons ?? 1;
        const startY = 74 - (count - 1) * 9.5;
        return (
          <g fill="none" strokeLinecap="round" strokeLinejoin="round">
            {Array.from({ length: count }).map((_, i) => {
              const y = startY + i * 9.5;
              const d = `M 20 ${y - 10} L 40 ${y + 3} L 60 ${y - 10}`;
              return (
                <g key={i}>
                  <path d={d} transform="translate(0, 1.5)" stroke="rgba(0,0,0,0.52)" strokeWidth="5.8" />
                  <path d={d} stroke={metalLo} strokeWidth="5.6" />
                  <path d={d} stroke={`url(#${idMetal})`} strokeWidth="4.4" />
                  <path d={`M 21.5 ${y - 10.9} L 40 ${y + 1.8} L 58.5 ${y - 10.9}`} stroke={metalHi} strokeWidth="0.95" opacity="0.86" />
                </g>
              );
            })}
          </g>
        );
      })()}
    </svg>
  );
});
