import React, { useEffect, useState } from 'react';
import type { AppThemeMode } from '../utils/theme';
import { SkullBrandIcon } from './icons/TacticalSkullIcons';

export interface SkullPulseOrigin {
  x: number;
  y: number;
}

export type TabTransitionDirection = 'left' | 'right' | 'sub';

interface TabSkullPulseProps {
  /** Incrementing counter that fires a fresh transition effect on every tab click */
  pulseKey: number;
  /** Exact viewport coordinates where the user clicked/tapped (null falls back to center) */
  origin: SkullPulseOrigin | null;
  /** Active theme mode so sweep, bar, ring & sparks match the theme */
  themeMode?: AppThemeMode;
  /** Direction of the tab switch for the sweeping beam */
  direction?: TabTransitionDirection;
  /** Legacy prop kept for compatibility */
  isSkullTheme?: boolean;
}

interface ThemeFxPalette {
  bar: string;
  barGlow: string;
  sweep: string;
  ring: string;
  spark: string;
  skullClass: string;
  skullGlow: string;
}

function getFxPalette(mode: AppThemeMode): ThemeFxPalette {
  switch (mode) {
    case 'skull':
      return {
        bar: 'linear-gradient(90deg, transparent, #ef4444, #fb923c, #fde047, transparent)',
        barGlow: 'rgba(255, 110, 38, 0.85)',
        sweep: 'linear-gradient(108deg, transparent 20%, rgba(239, 68, 68, 0.16) 44%, rgba(255, 192, 68, 0.24) 50%, rgba(239, 68, 68, 0.10) 58%, transparent 80%)',
        ring: '#ff8a3d',
        spark: '#ffd36b',
        skullClass: 'text-[#fbbf24]',
        skullGlow: 'rgba(239, 82, 38, 0.85)',
      };
    case 'sniper':
      return {
        bar: 'linear-gradient(90deg, transparent, #22c55e, #e8c66a, #fff3c4, transparent)',
        barGlow: 'rgba(232, 198, 106, 0.78)',
        sweep: 'linear-gradient(108deg, transparent 24%, rgba(116, 198, 134, 0.13) 45%, rgba(232, 198, 106, 0.20) 50%, rgba(116, 198, 134, 0.08) 57%, transparent 78%)',
        ring: '#74c686',
        spark: '#e8c66a',
        skullClass: 'text-[#e8c66a]',
        skullGlow: 'rgba(116, 198, 134, 0.75)',
      };
    case 'newyear':
      return {
        bar: 'linear-gradient(90deg, transparent, #f59e0b, #fef08a, #ffffff, transparent)',
        barGlow: 'rgba(255, 212, 102, 0.85)',
        sweep: 'linear-gradient(108deg, transparent 22%, rgba(245, 196, 81, 0.15) 45%, rgba(255, 244, 196, 0.24) 50%, rgba(242, 95, 92, 0.10) 58%, transparent 80%)',
        ring: '#ffd466',
        spark: '#fff3c4',
        skullClass: 'text-[#ffd466]',
        skullGlow: 'rgba(245, 196, 81, 0.80)',
      };
    case 'nightops':
      return {
        bar: 'linear-gradient(90deg, transparent, #059669, #6ee7b7, #d1fae5, transparent)',
        barGlow: 'rgba(110, 231, 183, 0.80)',
        sweep: 'linear-gradient(108deg, transparent 24%, rgba(52, 211, 153, 0.12) 46%, rgba(167, 243, 208, 0.22) 50%, rgba(52, 211, 153, 0.08) 56%, transparent 78%)',
        ring: '#6ee7b7',
        spark: '#a7f3d0',
        skullClass: 'text-[#7ce2b2]',
        skullGlow: 'rgba(52, 211, 153, 0.75)',
      };
    case 'desert':
      return {
        bar: 'linear-gradient(90deg, transparent, #c2803c, #f0c86e, #fff1ce, transparent)',
        barGlow: 'rgba(240, 200, 110, 0.75)',
        sweep: 'linear-gradient(108deg, transparent 22%, rgba(218, 168, 96, 0.13) 45%, rgba(255, 224, 152, 0.20) 50%, transparent 78%)',
        ring: '#f0c86e',
        spark: '#ffe19e',
        skullClass: 'text-[#f0c86e]',
        skullGlow: 'rgba(218, 168, 96, 0.72)',
      };
    case 'camo':
      return {
        bar: 'linear-gradient(90deg, transparent, #5f8748, #e9c85e, #fff3c4, transparent)',
        barGlow: 'rgba(186, 214, 118, 0.72)',
        sweep: 'linear-gradient(108deg, transparent 22%, rgba(132, 178, 96, 0.13) 45%, rgba(233, 200, 94, 0.18) 50%, transparent 78%)',
        ring: '#a6c97a',
        spark: '#e9c85e',
        skullClass: 'text-[#e9c85e]',
        skullGlow: 'rgba(132, 178, 96, 0.72)',
      };
    case 'naval':
      return {
        bar: 'linear-gradient(90deg, transparent, #0284c7, #67e8f9, #e0f2fe, transparent)',
        barGlow: 'rgba(103, 232, 249, 0.78)',
        sweep: 'linear-gradient(108deg, transparent 22%, rgba(56, 189, 248, 0.14) 46%, rgba(186, 230, 253, 0.22) 50%, transparent 78%)',
        ring: '#67e8f9',
        spark: '#f2ca58',
        skullClass: 'text-[#f2ca58]',
        skullGlow: 'rgba(56, 189, 248, 0.72)',
      };
    case 'arctic':
      return {
        bar: 'linear-gradient(90deg, transparent, #38bdf8, #bae6fd, #ffffff, transparent)',
        barGlow: 'rgba(158, 212, 255, 0.85)',
        sweep: 'linear-gradient(108deg, transparent 22%, rgba(125, 211, 252, 0.15) 45%, rgba(224, 242, 254, 0.24) 50%, transparent 78%)',
        ring: '#9ed4ff',
        spark: '#e0f2fe',
        skullClass: 'text-[#bae6fd]',
        skullGlow: 'rgba(125, 211, 252, 0.82)',
      };
    case 'dark-glass':
      return {
        bar: 'linear-gradient(90deg, transparent, #2563eb, #74b4ed, #f5d04e, transparent)',
        barGlow: 'rgba(116, 180, 237, 0.82)',
        sweep: 'linear-gradient(108deg, transparent 22%, rgba(96, 165, 250, 0.14) 46%, rgba(219, 234, 254, 0.22) 50%, transparent 78%)',
        ring: '#74b4ed',
        spark: '#f5d04e',
        skullClass: 'text-[#f5d04e]',
        skullGlow: 'rgba(96, 165, 250, 0.78)',
      };
    case 'glass':
    case 'classic':
    default:
      return {
        bar: 'linear-gradient(90deg, transparent, #60a5fa, #f5d04e, #ffffff, transparent)',
        barGlow: 'rgba(245, 208, 78, 0.75)',
        sweep: 'linear-gradient(108deg, transparent 22%, rgba(148, 206, 255, 0.14) 45%, rgba(245, 208, 78, 0.18) 50%, transparent 78%)',
        ring: '#74b4ed',
        spark: '#f5d04e',
        skullClass: 'text-[var(--md-primary)]',
        skullGlow: 'rgba(245, 208, 78, 0.65)',
      };
  }
}

const SPARK_ANGLES = [0, 52, 105, 160, 215, 270, 320];

/**
 * Non-blocking GPU-composited tab transition FX:
 * - Razor-thin top luminous energy bar
 * - Directional theme-matched light / fire / NVG sweep
 * - Expanding shockwave ring + micro spark burst at the click point
 * - Tactical skull emblem pop
 */
export const TabSkullPulse: React.FC<TabSkullPulseProps> = ({
  pulseKey,
  origin,
  themeMode,
  direction = 'right',
  isSkullTheme = false,
}) => {
  const [burst, setBurst] = useState<{
    key: number;
    x: number;
    y: number;
    dir: TabTransitionDirection;
  } | null>(null);

  const effectiveMode: AppThemeMode = themeMode ?? (isSkullTheme ? 'skull' : 'sniper');
  const fx = getFxPalette(effectiveMode);

  useEffect(() => {
    if (pulseKey === 0) return;
    if (
      typeof window !== 'undefined' &&
      (document.documentElement.getAttribute('data-reduced-motion') === 'on' ||
        window.matchMedia?.('(prefers-reduced-motion: reduce)').matches)
    ) {
      return;
    }

    const vw = typeof window !== 'undefined' ? window.innerWidth : 390;
    const vh = typeof window !== 'undefined' ? window.innerHeight : 844;
    const rawX = origin ? origin.x : vw / 2;
    const rawY = origin ? origin.y : vh / 2;
    const x = Math.max(36, Math.min(vw - 36, rawX));
    const y = Math.max(36, Math.min(vh - 36, rawY));

    setBurst({ key: pulseKey, x, y, dir: direction });
    const id = window.setTimeout(() => {
      setBurst((prev) => (prev && prev.key === pulseKey ? null : prev));
    }, 480);
    return () => window.clearTimeout(id);
  }, [pulseKey, origin, direction]);

  if (!burst) return null;

  return (
    <div key={burst.key} aria-hidden="true" className="skull-pulse-overlay pointer-events-none fixed inset-0 z-50 overflow-hidden">
      {/* 1. Top luminous energy bar */}
      <div
        className="tab-fx-topbar absolute top-0 left-0 right-0 h-[2.5px]"
        style={{
          background: fx.bar,
          boxShadow: `0 0 14px ${fx.barGlow}`,
        }}
      />

      {/* 2. Directional screen sweep beam */}
      <div
        className={`absolute inset-y-0 w-[65vw] max-w-[680px] ${
          burst.dir === 'left' ? 'tab-fx-sweep-left' : 'tab-fx-sweep-right'
        }`}
        style={{
          background: fx.sweep,
        }}
      />

      {/* 3. Tap-anchored shockwave ring + spark burst + skull pop */}
      <div
        className="absolute w-0 h-0 flex items-center justify-center"
        style={{ left: `${burst.x}px`, top: `${burst.y}px` }}
      >
        <div
          className="tab-fx-ring absolute w-16 h-16 rounded-full border-2"
          style={{
            borderColor: fx.ring,
            boxShadow: `0 0 12px ${fx.ring}66`,
          }}
        />

        {SPARK_ANGLES.map((deg, idx) => (
          <span
            key={deg}
            className="tab-fx-spark absolute w-1.5 h-1.5 rounded-full"
            style={
              {
                backgroundColor: fx.spark,
                boxShadow: `0 0 8px ${fx.spark}`,
                '--spark-angle': `${deg}deg`,
                '--spark-dist': `${idx % 2 === 0 ? 44 : 32}px`,
              } as React.CSSProperties
            }
          />
        ))}

        <div
          className={`skull-pulse-icon flex items-center justify-center ${fx.skullClass}`}
          style={{
            filter: `drop-shadow(0 0 12px ${fx.skullGlow})`,
          }}
        >
          <SkullBrandIcon className="w-10 h-10 sm:w-11 sm:h-11" />
        </div>
      </div>
    </div>
  );
};
