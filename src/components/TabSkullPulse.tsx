import React, { useEffect, useState } from 'react';
import { SkullBrandIcon } from './icons/TacticalSkullIcons';

export interface SkullPulseOrigin {
  x: number;
  y: number;
}

interface TabSkullPulseProps {
  /** Incrementing counter that fires a fresh tactical skull pulse on every tab click */
  pulseKey: number;
  /** Exact viewport coordinates where the user clicked/tapped (null falls back to center) */
  origin: SkullPulseOrigin | null;
  /** Accent variant for skull theme */
  isSkullTheme?: boolean;
}

/**
 * Non-blocking GPU-composited tactical skull spawned directly at the click point.
 * Clean skull emblem only — no surrounding rings, flash, or crosshair.
 */
export const TabSkullPulse: React.FC<TabSkullPulseProps> = ({
  pulseKey,
  origin,
  isSkullTheme = false,
}) => {
  const [burst, setBurst] = useState<{ key: number; x: number; y: number } | null>(null);

  useEffect(() => {
    if (pulseKey === 0) return;
    const vw = typeof window !== 'undefined' ? window.innerWidth : 390;
    const vh = typeof window !== 'undefined' ? window.innerHeight : 844;
    const rawX = origin ? origin.x : vw / 2;
    const rawY = origin ? origin.y : vh / 2;
    const x = Math.max(36, Math.min(vw - 36, rawX));
    const y = Math.max(36, Math.min(vh - 36, rawY));

    setBurst({ key: pulseKey, x, y });
    const id = window.setTimeout(() => {
      setBurst((prev) => (prev && prev.key === pulseKey ? null : prev));
    }, 450);
    return () => window.clearTimeout(id);
  }, [pulseKey, origin]);

  if (!burst) return null;

  const accentGlow = isSkullTheme
    ? 'rgba(235, 92, 62, 0.55)'
    : 'rgba(245, 208, 78, 0.45)';
  const skullColor = isSkullTheme
    ? 'text-[#f5b942]'
    : 'text-[var(--md-primary)]';

  return (
    <div
      key={burst.key}
      aria-hidden="true"
      className="skull-pulse-overlay pointer-events-none fixed z-50 w-0 h-0 flex items-center justify-center"
      style={{ left: `${burst.x}px`, top: `${burst.y}px` }}
    >
      <div
        className={`skull-pulse-icon flex items-center justify-center ${skullColor}`}
        style={{
          filter: `drop-shadow(0 0 10px ${accentGlow})`,
        }}
      >
        <SkullBrandIcon className="w-11 h-11 sm:w-12 sm:h-12" />
      </div>
    </div>
  );
};
