import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Compass, Lock, LockOpen, RotateCcw, SlidersHorizontal, TriangleAlert, X } from 'lucide-react';
import { useI18n } from '../i18n/I18nContext';
import type { AppLanguage } from '../i18n/translations';
import {
  backAzimuth,
  computeTiltCompensatedHeading,
  getCardinalLabel,
  getScreenOrientationAngle,
  loadMagneticDeclination,
  normalizeHeading,
  saveMagneticDeclination,
  shortestAngleDelta,
  smoothHeading,
  unwrapAngle,
} from '../utils/compassMath';

interface DeviceOrientationEventWithiOS extends DeviceOrientationEvent {
  webkitCompassHeading?: number;
  webkitCompassAccuracy?: number;
}

interface DeviceOrientationEventConstructorWithiOS {
  requestPermission?: () => Promise<'granted' | 'denied'>;
}

type SensorSource = 'none' | 'absolute' | 'ios' | 'relative' | 'gps' | 'manual';

const COMPASS_COPY: Record<
  AppLanguage,
  {
    title: string;
    ariaOpen: string;
    ariaClose: string;
    liveAbsolute: string;
    liveIos: string;
    liveRelative: string;
    liveGps: string;
    tapToEnable: string;
    denied: string;
    noSensor: string;
    manualTest: string;
    azimuth: string;
    backAzimuth: string;
    milsLabel: string;
    enableBtn: string;
    lockBearing: string;
    unlockBearing: string;
    onCourse: string;
    turnLeft: string;
    turnRight: string;
    calibrateTitle: string;
    calibrateTip: string;
    declination: string;
    reset: string;
    cardinals: readonly string[];
    cardinals16: readonly string[];
  }
> = {
  pt: {
    title: 'Bússola Tática',
    ariaOpen: 'Abrir bússola tática',
    ariaClose: 'Fechar bússola tática',
    liveAbsolute: 'Norte magnético (compensada)',
    liveIos: 'Sensor iOS ativo',
    liveRelative: 'Aviso: sensor relativo (calibra)',
    liveGps: 'Rumo via GPS (em movimento)',
    tapToEnable: 'Toca para ativar os sensores',
    denied: 'Permissão de sensor recusada',
    noSensor: 'Sem bússola física (modo manual)',
    manualTest: 'Simular azimute',
    azimuth: 'Azimute',
    backAzimuth: 'Contra-az.',
    milsLabel: 'Mils NATO',
    enableBtn: 'Ativar sensor',
    lockBearing: 'Fixar rumo',
    unlockBearing: 'Soltar rumo',
    onCourse: 'NO RUMO',
    turnLeft: 'ESQ',
    turnRight: 'DIR',
    calibrateTitle: 'Calibração recomendada',
    calibrateTip: 'Move o telemóvel em forma de 8 e afasta de ímanes/metal.',
    declination: 'Declinação',
    reset: 'Repor',
    cardinals: ['N', 'NE', 'E', 'SE', 'S', 'SO', 'O', 'NO'],
    cardinals16: ['N', 'NNE', 'NE', 'ENE', 'E', 'ESE', 'SE', 'SSE', 'S', 'SSO', 'SO', 'OSO', 'O', 'ONO', 'NO', 'NNO'],
  },
  en: {
    title: 'Tactical Compass',
    ariaOpen: 'Open tactical compass',
    ariaClose: 'Close tactical compass',
    liveAbsolute: 'Magnetic North (tilt-comp.)',
    liveIos: 'iOS sensor active',
    liveRelative: 'Notice: relative sensor only',
    liveGps: 'GPS course (moving)',
    tapToEnable: 'Tap to enable sensors',
    denied: 'Sensor permission denied',
    noSensor: 'No physical compass (manual mode)',
    manualTest: 'Simulate heading',
    azimuth: 'Heading',
    backAzimuth: 'Back az.',
    milsLabel: 'NATO Mils',
    enableBtn: 'Enable sensor',
    lockBearing: 'Lock bearing',
    unlockBearing: 'Unlock',
    onCourse: 'ON BEARING',
    turnLeft: 'LEFT',
    turnRight: 'RIGHT',
    calibrateTitle: 'Calibration recommended',
    calibrateTip: 'Move your phone in a figure-8 away from magnets/metal.',
    declination: 'Declination',
    reset: 'Reset',
    cardinals: ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'],
    cardinals16: ['N', 'NNE', 'NE', 'ENE', 'E', 'ESE', 'SE', 'SSE', 'S', 'SSW', 'SW', 'WSW', 'W', 'WNW', 'NW', 'NNW'],
  },
  es: {
    title: 'Brújula Táctica',
    ariaOpen: 'Abrir brújula táctica',
    ariaClose: 'Cerrar brújula táctica',
    liveAbsolute: 'Norte magnético (compensada)',
    liveIos: 'Sensor iOS activo',
    liveRelative: 'Aviso: sensor relativo',
    liveGps: 'Rumbo vía GPS (movimiento)',
    tapToEnable: 'Toca para activar sensores',
    denied: 'Permiso de sensor denegado',
    noSensor: 'Sin brújula física (modo manual)',
    manualTest: 'Simular rumbo',
    azimuth: 'Acimut',
    backAzimuth: 'Contra-ac.',
    milsLabel: 'Mils OTAN',
    enableBtn: 'Activar sensor',
    lockBearing: 'Fijar rumbo',
    unlockBearing: 'Soltar',
    onCourse: 'EN RUMBO',
    turnLeft: 'IZQ',
    turnRight: 'DER',
    calibrateTitle: 'Calibración recomendada',
    calibrateTip: 'Mueve el móvil en forma de 8 lejos de imanes/metal.',
    declination: 'Declinación',
    reset: 'Reiniciar',
    cardinals: ['N', 'NE', 'E', 'SE', 'S', 'SO', 'O', 'NO'],
    cardinals16: ['N', 'NNE', 'NE', 'ENE', 'E', 'ESE', 'SE', 'SSE', 'S', 'SSO', 'SO', 'OSO', 'O', 'ONO', 'NO', 'NNO'],
  },
};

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
  const [displayAngle, setDisplayAngle] = useState<number>(0);
  const [declination, setDeclination] = useState<number>(loadMagneticDeclination);
  const [showSettings, setShowSettings] = useState(false);
  const [lockedBearing, setLockedBearing] = useState<number | null>(null);
  const [iosAccuracyDeg, setIosAccuracyDeg] = useState<number | null>(null);
  const [sensorSource, setSensorSource] = useState<SensorSource>('none');
  const [sensorStatus, setSensorStatus] = useState<
    'idle' | 'needs-permission' | 'active' | 'denied' | 'unsupported'
  >(() => {
    if (typeof window === 'undefined' || !('DeviceOrientationEvent' in window)) {
      return 'unsupported';
    }
    return needsIOSPermission() ? 'needs-permission' : 'idle';
  });
  const [open, setOpen] = useState(false);

  const hasAbsoluteRef = useRef(false);
  const hasAnyEventRef = useRef(false);
  const allowRelativeFallbackRef = useRef(false);
  const smoothedHeadingRef = useRef<number | null>(null);
  const displayAngleRef = useRef<number>(0);
  const lastUiUpdateRef = useRef<number>(0);
  const declinationRef = useRef<number>(declination);
  const wrapperRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    declinationRef.current = declination;
  }, [declination]);

  const applyNewHeading = useCallback(
    (rawDeg: number, source: SensorSource, forceImmediate = false) => {
      const corrected = normalizeHeading(rawDeg + declinationRef.current);
      const smoothed = forceImmediate
        ? corrected
        : smoothHeading(smoothedHeadingRef.current, corrected, 0.22);
      smoothedHeadingRef.current = smoothed;

      const nextUnwrapped = unwrapAngle(displayAngleRef.current, smoothed);
      displayAngleRef.current = nextUnwrapped;

      const now = performance.now();
      if (!forceImmediate && now - lastUiUpdateRef.current < 45) {
        return;
      }
      lastUiUpdateRef.current = now;
      setHeading(smoothed);
      setDisplayAngle(nextUnwrapped);
      setSensorSource(source);
      if (source !== 'manual') {
        setSensorStatus('active');
      }
    },
    []
  );

  const handleAbsoluteOrientation = useCallback(
    (event: DeviceOrientationEvent) => {
      if (typeof event.alpha !== 'number' || !Number.isFinite(event.alpha)) return;
      const beta = typeof event.beta === 'number' ? event.beta : 0;
      const gamma = typeof event.gamma === 'number' ? event.gamma : 0;
      const computed = computeTiltCompensatedHeading(
        event.alpha,
        beta,
        gamma,
        getScreenOrientationAngle()
      );
      if (computed === null) return;
      hasAbsoluteRef.current = true;
      hasAnyEventRef.current = true;
      applyNewHeading(computed, 'absolute');
    },
    [applyNewHeading]
  );

  const handleStandardOrientation = useCallback(
    (event: DeviceOrientationEvent) => {
      const ev = event as DeviceOrientationEventWithiOS;

      // Priority 1: iOS webkitCompassHeading (already clockwise from Magnetic North & tilt-compensated by OS)
      if (typeof ev.webkitCompassHeading === 'number' && Number.isFinite(ev.webkitCompassHeading)) {
        hasAbsoluteRef.current = true;
        hasAnyEventRef.current = true;
        if (typeof ev.webkitCompassAccuracy === 'number' && Number.isFinite(ev.webkitCompassAccuracy)) {
          setIosAccuracyDeg(ev.webkitCompassAccuracy);
        }
        applyNewHeading(ev.webkitCompassHeading, 'ios');
        return;
      }

      // If browser already fired absolute events, never let relative `deviceorientation` fight it!
      if (hasAbsoluteRef.current) return;

      // Priority 2: standard event explicitly marked absolute
      if (ev.absolute === true && typeof ev.alpha === 'number' && Number.isFinite(ev.alpha)) {
        const beta = typeof ev.beta === 'number' ? ev.beta : 0;
        const gamma = typeof ev.gamma === 'number' ? ev.gamma : 0;
        const computed = computeTiltCompensatedHeading(
          ev.alpha,
          beta,
          gamma,
          getScreenOrientationAngle()
        );
        if (computed !== null) {
          hasAbsoluteRef.current = true;
          hasAnyEventRef.current = true;
          applyNewHeading(computed, 'absolute');
        }
        return;
      }

      // Priority 3: only fall back to relative orientation if no absolute event fired after grace delay
      if (
        allowRelativeFallbackRef.current &&
        typeof ev.alpha === 'number' &&
        Number.isFinite(ev.alpha)
      ) {
        const beta = typeof ev.beta === 'number' ? ev.beta : 0;
        const gamma = typeof ev.gamma === 'number' ? ev.gamma : 0;
        const computed = computeTiltCompensatedHeading(
          ev.alpha,
          beta,
          gamma,
          getScreenOrientationAngle()
        );
        if (computed !== null) {
          hasAnyEventRef.current = true;
          applyNewHeading(computed, 'relative');
        }
      }
    },
    [applyNewHeading]
  );

  const attachListeners = useCallback(() => {
    if (typeof window === 'undefined') return () => {};
    allowRelativeFallbackRef.current = false;

    window.addEventListener(
      'deviceorientationabsolute',
      handleAbsoluteOrientation as EventListener,
      true
    );
    window.addEventListener('deviceorientation', handleStandardOrientation as EventListener, true);

    const fallbackTimer = window.setTimeout(() => {
      if (!hasAbsoluteRef.current) {
        allowRelativeFallbackRef.current = true;
      }
    }, 900);

    const unsupportedTimer = window.setTimeout(() => {
      if (!hasAnyEventRef.current) {
        setSensorStatus((prev) => (prev === 'active' ? prev : 'unsupported'));
      }
    }, 2200);

    return () => {
      window.clearTimeout(fallbackTimer);
      window.clearTimeout(unsupportedTimer);
      window.removeEventListener(
        'deviceorientationabsolute',
        handleAbsoluteOrientation as EventListener,
        true
      );
      window.removeEventListener(
        'deviceorientation',
        handleStandardOrientation as EventListener,
        true
      );
    };
  }, [handleAbsoluteOrientation, handleStandardOrientation]);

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
        hasAbsoluteRef.current = false;
        hasAnyEventRef.current = false;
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
  const cardinal = getCardinalLabel(roundedDeg, c.cardinals);
  const cardinal16 = getCardinalLabel(roundedDeg, c.cardinals16);
  const backDeg = Math.round(backAzimuth(roundedDeg)) % 360;
  const natoMils = Math.round((roundedDeg * 6400) / 360) % 6400;

  const needsCalibration =
    sensorSource === 'relative' ||
    (sensorSource === 'ios' && iosAccuracyDeg !== null && (iosAccuracyDeg < 0 || iosAccuracyDeg > 25));

  const bearingDelta =
    lockedBearing !== null ? Math.round(shortestAngleDelta(roundedDeg, lockedBearing)) : null;

  const handleChipClick = () => {
    if (sensorStatus === 'needs-permission') {
      void requestSensorPermission();
    }
    setOpen((prev) => !prev);
  };

  const handleDeclinationChange = (nextVal: number) => {
    const prevVal = declinationRef.current;
    setDeclination(nextVal);
    saveMagneticDeclination(nextVal);
    // Adjust currently shown heading smoothly when user tweaks declination in manual mode
    if (sensorSource === 'manual' || sensorSource === 'none') {
      const adjusted = normalizeHeading(heading - prevVal + nextVal);
      const nextUnwrapped = unwrapAngle(displayAngleRef.current, adjusted);
      displayAngleRef.current = nextUnwrapped;
      setHeading(adjusted);
      setDisplayAngle(nextUnwrapped);
    }
  };

  const handleManualHeading = (val: number) => {
    const nextUnwrapped = unwrapAngle(displayAngleRef.current, val);
    displayAngleRef.current = nextUnwrapped;
    smoothedHeadingRef.current = normalizeHeading(val);
    setHeading(normalizeHeading(val));
    setDisplayAngle(nextUnwrapped);
    setSensorSource('manual');
  };

  const statusText =
    sensorStatus === 'denied'
      ? c.denied
      : sensorSource === 'absolute'
        ? c.liveAbsolute
        : sensorSource === 'ios'
          ? `${c.liveIos}${iosAccuracyDeg !== null && iosAccuracyDeg > 0 ? ` (±${Math.round(iosAccuracyDeg)}°)` : ''}`
          : sensorSource === 'relative'
            ? c.liveRelative
            : sensorSource === 'gps'
              ? c.liveGps
              : sensorStatus === 'idle'
                ? c.tapToEnable
                : c.noSensor;

  const lockedRelativeAngle = lockedBearing !== null ? lockedBearing : null;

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
        <span className="relative w-5 h-5 rounded-full bg-[var(--md-surface-container-low)] border border-[var(--md-outline)]/70 flex items-center justify-center shrink-0">
          <svg
            viewBox="0 0 36 36"
            className="w-4 h-4 transition-transform duration-100 ease-out will-change-transform"
            style={{ transform: `rotate(${-displayAngle}deg)` }}
            aria-hidden="true"
          >
            <line x1="18" y1="2" x2="18" y2="6" stroke="currentColor" strokeWidth="2.2" className="text-[var(--md-primary)]" />
            <line x1="18" y1="30" x2="18" y2="34" stroke="currentColor" strokeWidth="1.4" className="text-[var(--md-outline)]" />
            <line x1="2" y1="18" x2="6" y2="18" stroke="currentColor" strokeWidth="1.4" className="text-[var(--md-outline)]" />
            <line x1="30" y1="18" x2="34" y2="18" stroke="currentColor" strokeWidth="1.4" className="text-[var(--md-outline)]" />
            <polygon points="18,6 21.5,18 14.5,18" fill="currentColor" className="text-[var(--md-primary)]" />
            <polygon points="18,30 21.5,18 14.5,18" fill="currentColor" opacity="0.85" className="text-[var(--md-outline)]" />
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
        <div className="pointer-events-auto absolute left-1/2 -translate-x-1/2 top-9 w-[288px] rounded-2xl bg-[var(--md-surface)] border border-[var(--md-outline-variant)] shadow-2xl backdrop-blur-xl p-4 flex flex-col items-center gap-3 text-[var(--md-on-surface)] z-30">
          {/* Header */}
          <div className="w-full flex items-center justify-between gap-2">
            <div className="inline-flex items-center gap-1.5 text-xs font-bold text-[var(--md-primary)]">
              <Compass className="w-4 h-4" />
              <span>{c.title}</span>
              {declination !== 0 && (
                <span className="font-mono text-[10px] px-1.5 py-0.5 rounded bg-[var(--md-surface-container-high)] text-[var(--md-on-surface-variant)]">
                  {declination > 0 ? `+${declination}°` : `${declination}°`}
                </span>
              )}
            </div>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => setShowSettings((prev) => !prev)}
                aria-label={c.declination}
                title={c.declination}
                className={`p-1 rounded-lg cursor-pointer transition-colors ${
                  showSettings
                    ? 'bg-[var(--md-surface-container-high)] text-[var(--md-primary)]'
                    : 'text-[var(--md-on-surface-variant)] hover:text-[var(--md-on-surface)] hover:bg-[var(--md-surface-container-high)]'
                }`}
              >
                <SlidersHorizontal className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label={c.ariaClose}
                className="p-1 rounded-lg text-[var(--md-on-surface-variant)] hover:text-[var(--md-on-surface)] hover:bg-[var(--md-surface-container-high)] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* High-precision tactical compass rose */}
          <div className="relative w-36 h-36 rounded-full bg-[var(--md-surface-container-low)] border-2 border-[var(--md-outline-variant)] flex items-center justify-center shadow-inner">
            {/* Fixed top lubber line */}
            <span
              aria-hidden="true"
              className="absolute -top-1.5 left-1/2 -translate-x-1/2 w-0 h-0 border-l-[6px] border-l-transparent border-r-[6px] border-r-transparent border-t-[10px] border-t-[var(--md-primary)] z-10"
            />

            <svg
              viewBox="0 0 140 140"
              className="w-32 h-32 transition-transform duration-100 ease-out will-change-transform"
              style={{ transform: `rotate(${-displayAngle}deg)` }}
              aria-hidden="true"
            >
              <circle
                cx="70"
                cy="70"
                r="62"
                fill="none"
                stroke="currentColor"
                strokeOpacity="0.22"
                strokeWidth="1.5"
                className="text-[var(--md-outline)]"
              />
              <circle
                cx="70"
                cy="70"
                r="42"
                fill="none"
                stroke="currentColor"
                strokeOpacity="0.14"
                strokeWidth="1"
                strokeDasharray="3 3"
                className="text-[var(--md-outline)]"
              />
              {/* 24 tick marks (every 15 deg) */}
              {Array.from({ length: 24 }).map((_, i) => {
                const angle = i * 15;
                const isCardinal = i % 6 === 0;
                const isIntercardinal = i % 3 === 0 && !isCardinal;
                return (
                  <line
                    key={angle}
                    x1="70"
                    y1={isCardinal ? 9 : isIntercardinal ? 11 : 13}
                    x2="70"
                    y2={isCardinal ? 21 : isIntercardinal ? 19 : 17}
                    stroke="currentColor"
                    strokeWidth={isCardinal ? 2.4 : isIntercardinal ? 1.5 : 1}
                    strokeOpacity={isCardinal ? 1 : isIntercardinal ? 0.75 : 0.4}
                    className={
                      angle === 0 ? 'text-[var(--md-primary)]' : 'text-[var(--md-on-surface-variant)]'
                    }
                    transform={`rotate(${angle} 70 70)`}
                  />
                );
              })}

              {/* Locked target bearing marker on the dial */}
              {lockedRelativeAngle !== null && (
                <g transform={`rotate(${lockedRelativeAngle} 70 70)`}>
                  <polygon points="70,4 75,14 65,14" fill="#ef4444" />
                  <line x1="70" y1="14" x2="70" y2="30" stroke="#ef4444" strokeWidth="1.5" strokeDasharray="2 2" />
                </g>
              )}

              {/* Cardinal letters */}
              <text x="70" y="34" textAnchor="middle" fill="currentColor" fontSize="12" fontWeight="800" className="text-[var(--md-primary)]">
                {c.cardinals[0]}
              </text>
              <text x="105" y="74" textAnchor="middle" fill="currentColor" fontSize="11" fontWeight="700" className="text-[var(--md-on-surface)]">
                {c.cardinals[2]}
              </text>
              <text x="70" y="114" textAnchor="middle" fill="currentColor" fontSize="11" fontWeight="700" className="text-[var(--md-on-surface)]">
                {c.cardinals[4]}
              </text>
              <text x="35" y="74" textAnchor="middle" fill="currentColor" fontSize="11" fontWeight="700" className="text-[var(--md-on-surface)]">
                {c.cardinals[6]}
              </text>

              {/* North / South needle */}
              <polygon points="70,38 77,70 63,70" fill="currentColor" className="text-[var(--md-primary)]" />
              <polygon points="70,102 77,70 63,70" fill="currentColor" fillOpacity="0.6" className="text-[var(--md-outline)]" />
              <circle cx="70" cy="70" r="4.5" fill="currentColor" className="text-[var(--md-on-surface)]" />
            </svg>
          </div>

          {/* Readouts: Azimuth, NATO Mils, Back-azimuth */}
          <div className="w-full grid grid-cols-3 gap-1.5 text-center">
            <div className="rounded-xl bg-[var(--md-surface-container-low)] border border-[var(--md-outline-variant)]/60 py-2 px-1">
              <div className="font-mono text-sm font-bold text-[var(--md-primary)] tabular-nums leading-tight">
                {formattedDeg}
              </div>
              <div className="text-[9.5px] font-bold text-[var(--md-on-surface)] leading-tight">
                {cardinal16}
              </div>
              <div className="text-[9px] text-[var(--md-on-surface-variant)] uppercase tracking-wider mt-0.5">
                {c.azimuth}
              </div>
            </div>
            <div className="rounded-xl bg-[var(--md-surface-container-low)] border border-[var(--md-outline-variant)]/60 py-2 px-1">
              <div className="font-mono text-sm font-bold text-[var(--md-on-surface)] tabular-nums leading-tight">
                {String(natoMils).padStart(4, '0')}
              </div>
              <div className="text-[9px] text-[var(--md-on-surface-variant)] uppercase tracking-wider mt-2.5">
                {c.milsLabel}
              </div>
            </div>
            <div className="rounded-xl bg-[var(--md-surface-container-low)] border border-[var(--md-outline-variant)]/60 py-2 px-1">
              <div className="font-mono text-sm font-bold text-[var(--md-on-surface)] tabular-nums leading-tight">
                {String(backDeg).padStart(3, '0')}°
              </div>
              <div className="text-[9px] text-[var(--md-on-surface-variant)] uppercase tracking-wider mt-2.5">
                {c.backAzimuth}
              </div>
            </div>
          </div>

          {/* Bearing lock action + live deviation */}
          <div className="w-full flex items-center gap-2">
            <button
              type="button"
              onClick={() => setLockedBearing((prev) => (prev === null ? roundedDeg : null))}
              className={`flex-1 min-h-[34px] px-2.5 rounded-xl border text-[11px] font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer transition-colors ${
                lockedBearing !== null
                  ? 'bg-red-500/15 border-red-500/50 text-red-500'
                  : 'bg-[var(--md-surface-container-low)] border-[var(--md-outline-variant)] text-[var(--md-on-surface)] hover:border-[var(--md-primary)]'
              }`}
            >
              {lockedBearing !== null ? (
                <>
                  <LockOpen className="w-3.5 h-3.5" />
                  {c.unlockBearing} ({String(lockedBearing).padStart(3, '0')}°)
                </>
              ) : (
                <>
                  <Lock className="w-3.5 h-3.5" />
                  {c.lockBearing}
                </>
              )}
            </button>
            {bearingDelta !== null && (
              <div
                className={`min-h-[34px] px-2.5 rounded-xl border text-[11px] font-mono font-bold inline-flex items-center justify-center tabular-nums shrink-0 ${
                  Math.abs(bearingDelta) <= 5
                    ? 'bg-emerald-500/15 border-emerald-500/50 text-emerald-600'
                    : 'bg-[var(--md-surface-container-low)] border-[var(--md-outline-variant)] text-[var(--md-on-surface)]'
                }`}
              >
                {Math.abs(bearingDelta) <= 5
                  ? c.onCourse
                  : bearingDelta > 0
                    ? `${c.turnRight} ${Math.abs(bearingDelta)}°`
                    : `${c.turnLeft} ${Math.abs(bearingDelta)}°`}
              </div>
            )}
          </div>

          {/* Magnetic declination offset panel */}
          {showSettings && (
            <div className="w-full rounded-xl bg-[var(--md-surface-container-low)] border border-[var(--md-outline-variant)]/70 p-2.5 flex flex-col gap-1.5">
              <div className="flex items-center justify-between text-[11px]">
                <span className="font-semibold text-[var(--md-on-surface)]">{c.declination}</span>
                <div className="inline-flex items-center gap-1.5">
                  <span className="font-mono font-bold text-[var(--md-primary)] tabular-nums">
                    {declination > 0 ? `+${declination.toFixed(1)}°` : `${declination.toFixed(1)}°`}
                  </span>
                  {declination !== 0 && (
                    <button
                      type="button"
                      onClick={() => handleDeclinationChange(0)}
                      className="text-[10px] underline text-[var(--md-on-surface-variant)] hover:text-[var(--md-on-surface)] inline-flex items-center gap-0.5 cursor-pointer"
                    >
                      <RotateCcw className="w-2.5 h-2.5" />
                      {c.reset}
                    </button>
                  )}
                </div>
              </div>
              <input
                type="range"
                min={-15}
                max={15}
                step={0.5}
                value={declination}
                onChange={(e) => handleDeclinationChange(Number(e.target.value))}
                className="w-full accent-[var(--md-primary)]"
              />
            </div>
          )}

          {/* Calibration warning */}
          {needsCalibration && (
            <div className="w-full rounded-xl bg-amber-500/15 border border-amber-500/40 px-2.5 py-2 flex items-start gap-2 text-[10.5px] leading-snug text-[var(--md-on-surface)]">
              <TriangleAlert className="w-3.5 h-3.5 text-amber-500 shrink-0 mt-0.5" />
              <div>
                <div className="font-bold">{c.calibrateTitle}</div>
                <div className="text-[var(--md-on-surface-variant)]">{c.calibrateTip}</div>
              </div>
            </div>
          )}

          {/* iOS permission button */}
          {sensorStatus === 'needs-permission' && (
            <button
              type="button"
              onClick={() => void requestSensorPermission()}
              className="w-full py-2 px-3 rounded-xl bg-[var(--md-surface-container-high)] hover:brightness-105 border border-[var(--md-primary)]/60 text-xs font-bold text-[var(--md-primary)] cursor-pointer"
            >
              {c.enableBtn}
            </button>
          )}

          {/* Sensor status line */}
          <p
            className={`text-[10.5px] font-medium text-center ${
              sensorStatus === 'denied'
                ? 'text-rose-500'
                : sensorSource === 'absolute' || sensorSource === 'ios'
                  ? 'text-emerald-600'
                  : 'text-[var(--md-on-surface-variant)]'
            }`}
          >
            {statusText}
          </p>

          {/* Manual test slider when no physical compass sensor is active */}
          {(sensorStatus === 'unsupported' || sensorStatus === 'idle' || sensorSource === 'manual') && (
            <label className="w-full flex flex-col gap-1 text-[10px] text-[var(--md-on-surface-variant)]">
              <span className="flex justify-between">
                <span>{c.manualTest}</span>
                <span className="font-mono font-bold text-[var(--md-primary)] tabular-nums">
                  {formattedDeg}
                </span>
              </span>
              <input
                type="range"
                min={0}
                max={359}
                value={roundedDeg}
                onChange={(e) => handleManualHeading(Number(e.target.value))}
                className="w-full accent-[var(--md-primary)]"
              />
            </label>
          )}
        </div>
      )}
    </div>
  );
};
