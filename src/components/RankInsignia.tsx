import React from 'react';
import type { InsigniaSpec } from '../types/ranks';

interface RankInsigniaProps {
  spec: InsigniaSpec;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
  svgRef?: React.Ref<SVGSVGElement>;
}

function StarShape({ cx, cy, r, fill }: { cx: number; cy: number; r: number; fill: string }) {
  const points: string[] = [];
  for (let i = 0; i < 10; i++) {
    const angle = (Math.PI / 5) * i - Math.PI / 2;
    const rad = i % 2 === 0 ? r : r * 0.44;
    points.push(`${(cx + Math.cos(angle) * rad).toFixed(1)},${(cy + Math.sin(angle) * rad).toFixed(1)}`);
  }
  return <polygon points={points.join(' ')} fill={fill} />;
}

export const RankInsignia: React.FC<RankInsigniaProps> = React.memo(({
  spec,
  size = 'md',
  className = '',
  svgRef,
}) => {
  const dims =
    size === 'sm'
      ? 'w-12 h-14'
      : size === 'lg'
        ? 'w-28 h-36'
        : size === 'xl'
          ? 'w-56 h-72 sm:w-64 sm:h-80'
          : 'w-16 h-20';

  const metal = spec.metal;
  const secondary = spec.secondaryMetal || metal;

  return (
    <svg
      ref={svgRef}
      viewBox="0 0 80 100"
      className={`${dims} shrink-0 drop-shadow-sm select-none ${className}`}
      aria-hidden="true"
    >
      {/* Shoulder board base */}
      <path
        d="M 12 18 L 40 6 L 68 18 L 72 90 Q 72 95 67 95 L 13 95 Q 8 95 8 90 Z"
        fill={spec.bg}
        stroke={spec.trim}
        strokeWidth="3"
      />
      {/* Subtle inner stitched frame */}
      <path
        d="M 16 21 L 40 11 L 64 21 L 67 88 Q 67 90 64 90 L 16 90 Q 13 90 13 88 Z"
        fill="none"
        stroke="rgba(255,255,255,0.12)"
        strokeWidth="1"
      />

      {/* Top button */}
      <circle cx="40" cy="18" r="3.6" fill={secondary} opacity="0.95" />

      {/* Emblem accents */}
      {spec.hasTriangle && (
        <polygon
          points="40,24 49,39 31,39"
          fill="none"
          stroke={secondary}
          strokeWidth="2.2"
          strokeLinejoin="round"
        />
      )}

      {spec.hasAnchor && (
        <g stroke={secondary} strokeWidth="2" fill="none" strokeLinecap="round" transform="translate(40,30)">
          <line x1="0" y1="-5" x2="0" y2="7" />
          <line x1="-4" y1="-2" x2="4" y2="-2" />
          <path d="M -6 3 Q 0 10 6 3" />
        </g>
      )}

      {spec.hasWings && (
        <g fill={secondary} opacity="0.9" transform="translate(40,30)">
          <path d="M -18 -2 L -4 1 L -4 4 L -15 2 Z" />
          <path d="M 18 -2 L 4 1 L 4 4 L 15 2 Z" />
          <circle cx="0" cy="2" r="2.8" />
        </g>
      )}

      {spec.hasHelmet && (
        <g fill={secondary} opacity="0.92" transform="translate(40,31)">
          <path d="M -7 3 Q -7 -5 0 -6 Q 7 -5 7 3 L 9 5 L -9 5 Z" />
          <line x1="-10" y1="6" x2="10" y2="6" stroke={secondary} strokeWidth="1.8" />
        </g>
      )}

      {spec.hasCross && !spec.hasLeaf && (
        <g transform="translate(40,30)">
          <circle cx="0" cy="0" r="6" fill="none" stroke={secondary} strokeWidth="1.8" />
          <circle cx="0" cy="0" r="2" fill={secondary} />
        </g>
      )}

      {spec.hasSkull && (
        <g transform="translate(40,31)" fill={secondary} opacity="0.94">
          <path d="M -6 -1 A 6 6 0 1 1 6 -1 L 5 3 L 3.5 3 L 3.5 6 L -3.5 6 L -3.5 3 L -5 3 Z" />
          <circle cx="-2.3" cy="-0.5" r="1.4" fill={spec.bg} />
          <circle cx="2.3" cy="-0.5" r="1.4" fill={spec.bg} />
          <rect x="-1" y="3.2" width="0.8" height="2" fill={spec.bg} />
          <rect x="0.6" y="3.2" width="0.8" height="2" fill={spec.bg} />
        </g>
      )}

      {/* Main insignia geometry */}
      {spec.style === 'star' && (() => {
        const count = spec.stars ?? 1;
        const startY = count === 4 ? 42 : count === 3 ? 46 : count === 2 ? 54 : 58;
        const step = count === 4 ? 12.5 : 14;
        return (
          <g>
            {spec.hasLeaf && (
              <path
                d="M 18 82 Q 40 90 62 82"
                fill="none"
                stroke={secondary}
                strokeWidth="3.5"
                strokeLinecap="round"
                opacity="0.88"
              />
            )}
            {Array.from({ length: count }).map((_, i) => (
              <StarShape
                key={i}
                cx={40}
                cy={startY + i * step}
                r={count >= 4 ? 5.6 : 6.8}
                fill={metal}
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
        return (
          <g>
            {/* Executive curl on top bar */}
            {items.length > 0 && (
              <circle
                cx="40"
                cy={y - items.reduce((a, b) => a + b + 4, 0) + 1}
                r="6.5"
                fill="none"
                stroke={metal}
                strokeWidth="3.2"
              />
            )}
            {items.map((h, i) => {
              const rectY = y - h;
              y = rectY - 4;
              return (
                <rect
                  key={i}
                  x="13"
                  y={rectY}
                  width="54"
                  height={h}
                  rx="1"
                  fill={metal}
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
        for (let i = 0; i < thin; i++) items.push(spec.style === 'command' ? 5.5 : 5);
        for (let i = 0; i < thick; i++) items.push(10);
        let y = 82;
        return (
          <g>
            {items.map((h, i) => {
              const rectY = y - h;
              y = rectY - 4.5;
              return (
                <rect
                  key={i}
                  x="14"
                  y={rectY}
                  width="52"
                  height={h}
                  rx="1.2"
                  fill={metal}
                />
              );
            })}
          </g>
        );
      })()}

      {spec.style === 'diamond' && (() => {
        const bars = spec.bars ?? 1;
        let y = 83;
        return (
          <g>
            {spec.hasLeaf && (
              <path
                d="M 20 84 Q 40 90 60 84"
                fill="none"
                stroke={metal}
                strokeWidth="2.5"
                strokeLinecap="round"
              />
            )}
            {Array.from({ length: bars }).map((_, i) => {
              const rectY = y - 5;
              y = rectY - 4;
              return <rect key={i} x="16" y={rectY} width="48" height="4.8" rx="1" fill={metal} />;
            })}
            <polygon points="40,42 52,55 40,68 28,55" fill={metal} />
            <polygon points="40,48 46,55 40,62 34,55" fill={spec.bg} />
            <circle cx="40" cy="55" r="2.6" fill={metal} />
          </g>
        );
      })()}

      {spec.style === 'chevron-up' && (() => {
        const count = spec.chevrons ?? 1;
        const startY = 82 - (count - 1) * 10;
        return (
          <g fill="none" stroke={metal} strokeWidth="5.2" strokeLinecap="round" strokeLinejoin="round">
            {Array.from({ length: count }).map((_, i) => {
              const y = startY + i * 10;
              return <path key={i} d={`M 20 ${y} L 40 ${y - 12} L 60 ${y}`} />;
            })}
          </g>
        );
      })()}

      {spec.style === 'chevron' && (() => {
        const count = spec.chevrons ?? 1;
        const startY = 74 - (count - 1) * 9.5;
        return (
          <g fill="none" stroke={metal} strokeWidth="5.2" strokeLinecap="round" strokeLinejoin="round">
            {Array.from({ length: count }).map((_, i) => {
              const y = startY + i * 9.5;
              return <path key={i} d={`M 20 ${y - 10} L 40 ${y + 3} L 60 ${y - 10}`} />;
            })}
          </g>
        );
      })()}
    </svg>
  );
});
