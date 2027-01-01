import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Compass, X } from 'lucide-react';
import { useI18n } from '../i18n/I18nContext';
import type { AppLanguage } from '../i18n/translations';

interface DeviceOrientationEventWithiOS extends DeviceOrientationEvent {
  webkitCompassHeading?: number;
}

interface DeviceOrientationEventConstructorWithiOS {
  requestPermission?: () => Promise<'granted' | 'denied'>;
}

const COMPASS_COPY: Record<
  AppLanguage,
  {
    title: string;
    ariaOpen: string;
    ariaClose: string;
    live: string;
    tapToEnable: string;
    denied: string;
    noSensor: string;
    manualTest: string;
    milsLabel: string;
    enableBtn: string;
    cardinals: readonly [string, string, string, string, string, string, string, string];
  }
> = {
  pt: {
    title: 'Mini Bússola Tática',
    ariaOpen: 'Abrir mini bússola',
    ariaClose: 'Fechar mini bússola',
    live: 'Sensor ativo',
    tapToEnable: 'Toque para ativar a bússola',
    denied: 'Permissão de sensor recusada',
    noSensor: 'Sem bússola física neste dispositivo (modo manual)',
    manualTest: 'Simular azimute',
    milsLabel: 'Mils NATO',
    enableBtn: 'Ativar sensor',
    cardinals: ['N', 'NE', 'E', 'SE', 'S', 'SO', 'O', 'NO'],
  },
  en: {
    title: 'Mini Tactical Compass',
    ariaOpen: 'Open mini compass',
    ariaClose: 'Close mini compass',
    live: 'Sensor live',
    tapToEnable: 'Tap to enable compass',
    denied: 'Sensor permission denied',
    noSensor: 'No physical compass detected (manual mode)',
    manualTest: 'Simulate heading',
    milsLabel: 'NATO Mils',
    enableBtn: 'Enable sensor',
    cardinals: ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'],
  },
  es: {
    title: 'Mini Brújula Táctica',
    ariaOpen: 'Abrir mini brújula',
    ariaClose: 'Cerrar mini brújula',
    live: 'Sensor activo',
    tapToEnable: 'Toca para activar la brújula',
    denied: 'Permiso de sensor denegado',
    noSensor: 'Sin brújula física en este dispositivo (modo manual)',
    manualTest: 'Simular rumbo',
    milsLabel: 'Mils OTAN',
    enableBtn: 'Activar sensor',
    cardinals: ['N', 'NE', 'E', 'SE', 'S', 'SO', 'O', 'NO'],
  },
};

function normalizeHeading(deg: number): number {
  const mod = deg % 360;
  return mod < 0 ? mod + 360 : mod;
}

function getCardinal(deg: number, labels: readonly string[]): string {
  const idx = Math.round(normalizeHeading(deg) / 45) % 8;
  return labels[idx];
}

function needsIOSPermission(): boolean {
  if (typeof window === 'undefined') return false;
  const ctor = (window.DeviceOrientationEvent as unknown) as
    | DeviceOrientationEventConstructorWithiOS
    | undefined;
  return typeof ctor?.requestPermission === 'function';
}

export const MiniCompass: React.FC = () => {
  const { lang } = useI18n();
  const c = COMPASS_COPY[lang];

  const [heading, setHeading] = useState<number>(0);
  const [sensorStatus, setSensorStatus] = useState<
    'idle' | 'needs-permission' | 'active' | 'denied' | 'unsupported'
  >(() => {
    if (typeof window === 'undefined' || !('DeviceOrientationEvent' in window)) {
      return 'unsupported';
    }
    return needsIOSPermission() ? 'needs-permission' : 'idle';
  });
  const [open, setOpen] = useState(false);

  const hasEventRef = useRef(false);
  const wrapperRef = useRef<HTMLDivElement | null>(null);

  const handleOrientation = useCallback((event: DeviceOrientationEvent) => {
    const ev = event as DeviceOrientationEventWithiOS;
    let nextHeading: number | null = null;

    if (typeof ev.webkitCompassHeading === 'number' && Number.isFinite(ev.webkitCompassHeading)) {
      nextHeading = normalizeHeading(ev.webkitCompassHeading);
    } else if (typeof ev.alpha === 'number' && Number.isFinite(ev.alpha)) {
      // alpha rotates counter-clockwise on standard devices
      nextHeading = normalizeHeading(360 - ev.alpha);
    }

    if (nextHeading !== null) {
      hasEventRef.current = true;
      setHeading(nextHeading);
      setSensorStatus('active');
    }
  }, []);

  const attachListeners = useCallback(() => {
    if (typeof window === 'undefined') return () => {};
    window.addEventListener('deviceorientationabsolute', handleOrientation as EventListener, true);
    window.addEventListener('deviceorientation', handleOrientation as EventListener, true);

    const timer = window.setTimeout(() => {
      if (!hasEventRef.current) {
        setSensorStatus((prev) => (prev === 'active' ? prev : 'unsupported'));
      }
    }, 1800);

    return () => {
      window.clearTimeout(timer);
      window.removeEventListener(
        'deviceorientationabsolute',
        handleOrientation as EventListener,
        true
      );
      window.removeEventListener('deviceorientation', handleOrientation as EventListener, true);
    };
  }, [handleOrientation]);

  useEffect(() => {
    if (sensorStatus === 'needs-permission' || sensorStatus === 'denied') return;
    if (typeof window === 'undefined' || !('DeviceOrientationEvent' in window)) return;
    return attachListeners();
  }, [attachListeners, sensorStatus]);

  const requestSensorPermission = async () => {
    if (!needsIOSPermission()) return;
    try {
      const ctor = (window.DeviceOrientationEvent as unknown) as DeviceOrientationEventConstructorWithiOS;
      const result = await ctor.requestPermission?.();
      if (result === 'granted') {
        setSensorStatus('idle');
      } else {
        setSensorStatus('denied');
      }
    } catch {
      setSensorStatus('denied');
    }
  };

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    const onClickOutside = (e: MouseEvent) => {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    document.addEventListener('mousedown', onClickOutside);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('mousedown', onClickOutside);
    };
  }, [open]);

  const roundedDeg = Math.round(normalizeHeading(heading)) % 360;
  const formattedDeg = `${String(roundedDeg).padStart(3, '0')}°`;
  const cardinal = getCardinal(roundedDeg, c.cardinals);
  const natoMils = Math.round((roundedDeg * 6400) / 360);

  const handleChipClick = () => {
    if (sensorStatus === 'needs-permission') {
      void requestSensorPermission();
    }
    setOpen((prev) => !prev);
  };

  return (
    <div ref={wrapperRef} className="flex flex-col items-center pointer-events-none">
      {/* Seamless compact mini compass segment */}
      <button
        type="button"
        onClick={handleChipClick}
        aria-label={open ? c.ariaClose : c.ariaOpen}
        aria-expanded={open}
        className="pointer-events-auto inline-flex items-center gap-1 pl-1.5 pr-2 h-[26px] hover:bg-[var(--md-surface-container-high)]/80 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[var(--md-primary)]"
      >
        {/* Live rotating miniature compass dial */}
        <span className="relative w-5 h-5 rounded-full bg-[var(--md-surface-container-low)] border border-[var(--md-outline)]/70 flex items-center justify-center shrink-0">
          <svg
            viewBox="0 0 36 36"
            className="w-4 h-4 transition-transform duration-150 ease-out"
            style={{ transform: `rotate(${-roundedDeg}deg)` }}
            aria-hidden="true"
          >
            {/* Cardinal ticks */}
            <line x1="18" y1="2" x2="18" y2="6" stroke="currentColor" strokeWidth="2" className="text-[var(--md-primary)]" />
            <line x1="18" y1="30" x2="18" y2="34" stroke="currentColor" strokeWidth="1.4" className="text-[var(--md-outline)]" />
            <line x1="2" y1="18" x2="6" y2="18" stroke="currentColor" strokeWidth="1.4" className="text-[var(--md-outline)]" />
            <line x1="30" y1="18" x2="34" y2="18" stroke="currentColor" strokeWidth="1.4" className="text-[var(--md-outline)]" />
            {/* North needle */}
            <polygon points="18,6 21.5,18 14.5,18" fill="currentColor" className="text-[var(--md-primary)]" />
            {/* South needle */}
            <polygon points="18,30 21.5,18 14.5,18" fill="currentColor" opacity="0.85" className="text-[var(--md-outline)]" />
            {/* Center pivot */}
            <circle cx="18" cy="18" r="2.2" fill="currentColor" className="text-[var(--md-on-surface)]" />
          </svg>
        </span>

        <span className="font-mono text-[11px] font-bold text-[var(--md-primary)] tabular-nums leading-none">
          {formattedDeg}
        </span>
        <span className="text-[10px] font-bold text-[var(--md-on-surface)] leading-none min-w-[16px] text-left">
          {cardinal}
        </span>
      </button>

      {/* Expandable tactical compass card */}
      {open && (
        <div className="pointer-events-auto absolute left-1/2 -translate-x-1/2 top-9 w-[264px] rounded-2xl bg-[var(--md-surface)] border border-[var(--md-outline-variant)] shadow-2xl backdrop-blur-xl p-4 flex flex-col items-center gap-3 text-[var(--md-on-surface)] z-30">
          <div className="w-full flex items-center justify-between gap-2">
            <div className="inline-flex items-center gap-1.5 text-xs font-bold text-[#f2cc4d]">
              <Compass className="w-4 h-4" />
              <span>{c.title}</span>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label={c.ariaClose}
              className="p-1 rounded-lg text-[var(--md-on-surface-variant)] hover:text-white hover:bg-[var(--md-surface-container-high)] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Larger rotating compass rose */}
          <div className="relative w-32 h-32 rounded-full bg-[var(--md-surface-container-low)] border-2 border-[var(--md-outline-variant)] flex items-center justify-center shadow-inner">
            {/* Fixed top lubber line */}
            <span
              aria-hidden="true"
              className="absolute -top-1.5 left-1/2 -translate-x-1/2 w-0 h-0 border-l-[6px] border-l-transparent border-r-[6px] border-r-transparent border-t-[9px] border-t-[#f2cc4d]"
            />

            <svg
              viewBox="0 0 120 120"
              className="w-28 h-28 transition-transform duration-150 ease-out"
              style={{ transform: `rotate(${-roundedDeg}deg)` }}
              aria-hidden="true"
            >
              <circle cx="60" cy="60" r="52" fill="none" stroke="rgba(91,155,213,0.3)" strokeWidth="1.5" />
              {Array.from({ length: 12 }).map((_, i) => {
                const angle = i * 30;
                const isMajor = i % 3 === 0;
                return (
                  <line
                    key={angle}
                    x1="60"
                    y1={isMajor ? 10 : 13}
                    x2="60"
                    y2={isMajor ? 20 : 18}
                    stroke={isMajor ? '#f2cc4d' : 'rgba(195,212,228,0.5)'}
                    strokeWidth={isMajor ? 2 : 1.2}
                    transform={`rotate(${angle} 60 60)`}
                  />
                );
              })}
              <text x="60" y="31" textAnchor="middle" fill="#f2cc4d" fontSize="11" fontWeight="700">
                {c.cardinals[0]}
              </text>
              <text x="90" y="64" textAnchor="middle" fill="#c3d4e4" fontSize="10" fontWeight="600">
                {c.cardinals[2]}
              </text>
              <text x="60" y="97" textAnchor="middle" fill="#c3d4e4" fontSize="10" fontWeight="600">
                {c.cardinals[4]}
              </text>
              <text x="30" y="64" textAnchor="middle" fill="#c3d4e4" fontSize="10" fontWeight="600">
                {c.cardinals[6]}
              </text>
              {/* Needle */}
              <polygon points="60,36 66,60 54,60" fill="#f2cc4d" />
              <polygon points="60,84 66,60 54,60" fill="#74b4ed" opacity="0.85" />
              <circle cx="60" cy="60" r="4" fill="#f0f5fa" />
            </svg>
          </div>

          {/* Readouts */}
          <div className="w-full grid grid-cols-2 gap-2 text-center">
            <div className="rounded-xl bg-[var(--md-surface-container-low)] border border-[var(--md-outline-variant)]/60 py-2 px-2">
              <div className="font-mono text-lg font-bold text-[#f2cc4d] tabular-nums leading-tight">
                {formattedDeg} {cardinal}
              </div>
              <div className="text-[10px] text-[var(--md-on-surface-variant)] uppercase tracking-wider">Azimute</div>
            </div>
            <div className="rounded-xl bg-[var(--md-surface-container-low)] border border-[var(--md-outline-variant)]/60 py-2 px-2">
              <div className="font-mono text-lg font-bold text-[var(--md-on-surface)] tabular-nums leading-tight">
                {String(natoMils).padStart(4, '0')}
              </div>
              <div className="text-[10px] text-[var(--md-on-surface-variant)] uppercase tracking-wider">
                {c.milsLabel}
              </div>
            </div>
          </div>

          {/* Sensor state / iOS permission / manual test */}
          {sensorStatus === 'needs-permission' && (
            <button
              type="button"
              onClick={() => void requestSensorPermission()}
              className="w-full py-2 px-3 rounded-xl bg-[var(--md-surface-container-high)] hover:brightness-110 border border-[#f2cc4d]/60 text-xs font-bold text-[#f2cc4d] cursor-pointer"
            >
              {c.enableBtn}
            </button>
          )}

          {sensorStatus === 'active' && (
            <p className="text-[11px] font-medium text-emerald-300 text-center">{c.live}</p>
          )}

          {sensorStatus === 'denied' && (
            <p className="text-[11px] text-rose-300 text-center">{c.denied}</p>
          )}

          {(sensorStatus === 'unsupported' || sensorStatus === 'idle') && (
            <div className="w-full flex flex-col gap-1.5">
              <p className="text-[10px] text-[#c3d4e4] text-center leading-snug">
                {sensorStatus === 'idle' ? c.tapToEnable : c.noSensor}
              </p>
              <label className="flex flex-col gap-1 text-[10px] text-[#c3d4e4]">
                <span className="flex justify-between">
                  <span>{c.manualTest}</span>
                  <span className="font-mono text-[#f2cc4d] tabular-nums">{formattedDeg}</span>
                </span>
                <input
                  type="range"
                  min={0}
                  max={359}
                  value={roundedDeg}
                  onChange={(e) => setHeading(Number(e.target.value))}
                  className="w-full accent-[#f2cc4d]"
                />
              </label>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
