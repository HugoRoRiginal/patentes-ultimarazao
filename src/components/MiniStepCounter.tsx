import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Footprints, Pause, Play, RotateCcw, X } from 'lucide-react';
import { useI18n } from '../i18n/I18nContext';
import type { AppLanguage } from '../i18n/translations';

interface DeviceMotionEventConstructorWithiOS {
  requestPermission?: () => Promise<'granted' | 'denied'>;
}

interface StoredSteps {
  dateKey: string;
  steps: number;
}

const STORAGE_KEY = 'postospt:steps-v1';
const PAUSED_STORAGE_KEY = 'postospt:steps-paused-v1';

const STEPS_COPY: Record<
  AppLanguage,
  {
    title: string;
    ariaOpen: string;
    ariaClose: string;
    stepsToday: string;
    distLabel: string;
    kcalLabel: string;
    startBtn: string;
    pauseBtn: string;
    resetBtn: string;
    sensorActive: string;
    sensorPaused: string;
    noSensor: string;
    denied: string;
    manualHint: string;
    note: string;
  }
> = {
  pt: {
    title: 'Contador de Passos',
    ariaOpen: 'Abrir contador de passos',
    ariaClose: 'Fechar contador de passos',
    stepsToday: 'passos hoje',
    distLabel: 'Distância',
    kcalLabel: 'Energia',
    startBtn: 'Ativar',
    pauseBtn: 'Pausar',
    resetBtn: 'Repor',
    sensorActive: 'Sensor ativo',
    sensorPaused: 'Em pausa',
    noSensor: 'Sem sensor de movimento (usa os botões abaixo)',
    denied: 'Permissão de movimento recusada',
    manualHint: 'Adicionar manualmente:',
    note: 'No navegador, conta passos enquanto a app estiver aberta.',
  },
  en: {
    title: 'Step Counter',
    ariaOpen: 'Open step counter',
    ariaClose: 'Close step counter',
    stepsToday: 'steps today',
    distLabel: 'Distance',
    kcalLabel: 'Calories',
    startBtn: 'Start',
    pauseBtn: 'Pause',
    resetBtn: 'Reset',
    sensorActive: 'Sensor live',
    sensorPaused: 'Paused',
    noSensor: 'No motion sensor detected (use buttons below)',
    denied: 'Motion permission denied',
    manualHint: 'Add manually:',
    note: 'In the browser, counts steps while the app stays open.',
  },
  es: {
    title: 'Contador de Pasos',
    ariaOpen: 'Abrir contador de pasos',
    ariaClose: 'Cerrar contador de pasos',
    stepsToday: 'pasos hoy',
    distLabel: 'Distancia',
    kcalLabel: 'Calorías',
    startBtn: 'Activar',
    pauseBtn: 'Pausar',
    resetBtn: 'Reiniciar',
    sensorActive: 'Sensor activo',
    sensorPaused: 'En pausa',
    noSensor: 'Sin sensor de movimiento (usa los botones)',
    denied: 'Permiso de movimiento denegado',
    manualHint: 'Añadir manualmente:',
    note: 'En el navegador, cuenta pasos mientras la app esté abierta.',
  },
};

function getTodayKey(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function loadSteps(): number {
  if (typeof window === 'undefined') return 0;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return 0;
    const parsed = JSON.parse(raw) as Partial<StoredSteps>;
    if (
      parsed.dateKey === getTodayKey() &&
      typeof parsed.steps === 'number' &&
      Number.isFinite(parsed.steps) &&
      parsed.steps >= 0
    ) {
      return Math.floor(parsed.steps);
    }
  } catch {
    // Ignore storage errors
  }
  return 0;
}

function saveSteps(steps: number): void {
  if (typeof window === 'undefined') return;
  try {
    const payload: StoredSteps = { dateKey: getTodayKey(), steps: Math.max(0, Math.floor(steps)) };
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
  } catch {
    // Ignore storage quota errors
  }
}

function needsIOSMotionPermission(): boolean {
  if (typeof window === 'undefined') return false;
  const ctor = (window.DeviceMotionEvent as unknown) as
    | DeviceMotionEventConstructorWithiOS
    | undefined;
  return typeof ctor?.requestPermission === 'function';
}

export const MiniStepCounter: React.FC = () => {
  const { lang } = useI18n();
  const c = STEPS_COPY[lang];

  const [steps, setSteps] = useState<number>(loadSteps);
  const [open, setOpen] = useState(false);
  const [tracking, setTracking] = useState<boolean>(() => {
    if (typeof window === 'undefined' || !('DeviceMotionEvent' in window)) return false;
    if (needsIOSMotionPermission()) return false;
    try {
      return window.localStorage.getItem(PAUSED_STORAGE_KEY) !== '1';
    } catch {
      return true;
    }
  });
  const [sensorStatus, setSensorStatus] = useState<
    'idle' | 'active' | 'denied' | 'unsupported'
  >(() => {
    if (typeof window === 'undefined' || !('DeviceMotionEvent' in window)) {
      return 'unsupported';
    }
    return 'idle';
  });

  const wrapperRef = useRef<HTMLDivElement | null>(null);
  const lastStepTimeRef = useRef<number>(0);
  const baselineMagRef = useRef<number>(9.81);
  const peakArmedRef = useRef<boolean>(true);
  const receivedEventRef = useRef<boolean>(false);

  useEffect(() => {
    saveSteps(steps);
  }, [steps]);

  const handleMotion = useCallback((event: DeviceMotionEvent) => {
    const acc = event.accelerationIncludingGravity;
    if (!acc || acc.x === null || acc.y === null || acc.z === null) return;

    receivedEventRef.current = true;
    const x = acc.x ?? 0;
    const y = acc.y ?? 0;
    const z = acc.z ?? 0;
    const magnitude = Math.sqrt(x * x + y * y + z * z);

    // Low-pass baseline adapts to gravity & phone orientation
    baselineMagRef.current = baselineMagRef.current * 0.9 + magnitude * 0.1;
    const delta = magnitude - baselineMagRef.current;
    const now = Date.now();

    if (delta > 1.9 && peakArmedRef.current && now - lastStepTimeRef.current > 320) {
      peakArmedRef.current = false;
      lastStepTimeRef.current = now;
      setSteps((prev) => prev + 1);
    } else if (delta < 0.7) {
      peakArmedRef.current = true;
    }
  }, []);

  useEffect(() => {
    if (!tracking) return;
    if (typeof window === 'undefined' || !('DeviceMotionEvent' in window)) {
      setSensorStatus('unsupported');
      setTracking(false);
      return;
    }

    receivedEventRef.current = false;
    window.addEventListener('devicemotion', handleMotion);

    const timer = window.setTimeout(() => {
      if (!receivedEventRef.current) {
        setSensorStatus('unsupported');
        setTracking(false);
      } else {
        setSensorStatus('active');
      }
    }, 1500);

    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('devicemotion', handleMotion);
    };
  }, [handleMotion, tracking]);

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

  const toggleTracking = async () => {
    if (tracking) {
      setTracking(false);
      setSensorStatus('idle');
      try {
        window.localStorage.setItem(PAUSED_STORAGE_KEY, '1');
      } catch {
        // Ignore storage errors
      }
      return;
    }

    if (typeof window === 'undefined' || !('DeviceMotionEvent' in window)) {
      setSensorStatus('unsupported');
      return;
    }

    if (needsIOSMotionPermission()) {
      try {
        const ctor = (window.DeviceMotionEvent as unknown) as DeviceMotionEventConstructorWithiOS;
        const result = await ctor.requestPermission?.();
        if (result !== 'granted') {
          setSensorStatus('denied');
          return;
        }
      } catch {
        setSensorStatus('denied');
        return;
      }
    }

    try {
      window.localStorage.removeItem(PAUSED_STORAGE_KEY);
    } catch {
      // Ignore storage errors
    }
    setSensorStatus('active');
    setTracking(true);
  };

  const distanceKm = (steps * 0.00076).toFixed(2);
  const calories = Math.round(steps * 0.04);
  const formattedPill =
    steps >= 10000 ? `${(steps / 1000).toFixed(1)}k` : String(steps);

  return (
    <div ref={wrapperRef} className="flex flex-col items-center pointer-events-none">
      {/* Seamless compact step counter segment */}
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-label={open ? c.ariaClose : c.ariaOpen}
        aria-expanded={open}
        className="pointer-events-auto inline-flex items-center gap-1 px-2 h-[26px] hover:bg-[var(--md-surface-container-high)]/80 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[var(--md-primary)]"
      >
        <Footprints
          className={`w-3.5 h-3.5 shrink-0 ${
            tracking ? 'text-emerald-600 dark:text-emerald-300' : 'text-[var(--md-on-surface-variant)]'
          }`}
        />
        <span className="font-mono text-[11px] font-bold text-[var(--md-primary)] tabular-nums leading-none">
          {formattedPill}
        </span>
        {tracking && (
          <span
            aria-hidden="true"
            className="w-1.5 h-1.5 rounded-full bg-emerald-400 shrink-0"
          />
        )}
      </button>

      {/* Expandable step counter popover centered cleanly on screen */}
      {open && (
        <div className="pointer-events-auto absolute left-1/2 -translate-x-1/2 top-9 w-[268px] rounded-2xl bg-[var(--md-surface)] border border-[var(--md-outline-variant)] shadow-2xl backdrop-blur-xl p-4 flex flex-col gap-3 text-[var(--md-on-surface)] z-30">
          <div className="flex items-center justify-between gap-2">
            <div className="inline-flex items-center gap-1.5 text-xs font-bold text-[#f2cc4d]">
              <Footprints className="w-4 h-4" />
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

          {/* Big step total */}
          <div className="rounded-xl bg-[var(--md-surface-container-low)] border border-[var(--md-outline-variant)]/60 py-3 px-3 text-center">
            <div className="font-mono text-2xl font-bold text-[#f2cc4d] tabular-nums leading-tight">
              {steps.toLocaleString(lang === 'en' ? 'en-US' : lang === 'es' ? 'es-ES' : 'pt-PT')}
            </div>
            <div className="text-[10px] text-[var(--md-on-surface-variant)] uppercase tracking-wider mt-0.5">
              {c.stepsToday}
            </div>
          </div>

          {/* Distance & kcal */}
          <div className="grid grid-cols-2 gap-2 text-center">
            <div className="rounded-xl bg-[var(--md-surface-container-low)] border border-[var(--md-outline-variant)]/50 py-2 px-2">
              <div className="font-mono text-sm font-bold text-[var(--md-on-surface)] tabular-nums">
                {distanceKm} km
              </div>
              <div className="text-[10px] text-[var(--md-on-surface-variant)]">{c.distLabel}</div>
            </div>
            <div className="rounded-xl bg-[var(--md-surface-container-low)] border border-[var(--md-outline-variant)]/50 py-2 px-2">
              <div className="font-mono text-sm font-bold text-[var(--md-on-surface)] tabular-nums">
                {calories} kcal
              </div>
              <div className="text-[10px] text-[var(--md-on-surface-variant)]">{c.kcalLabel}</div>
            </div>
          </div>

          {/* Sensor start/pause & reset */}
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => void toggleTracking()}
              className={`inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl text-xs font-bold border transition-colors cursor-pointer ${
                tracking
                  ? 'bg-emerald-700/35 border-emerald-400/60 text-emerald-100'
                  : 'bg-[var(--md-surface-container-high)] hover:brightness-110 border-[#f2cc4d]/55 text-[#f2cc4d]'
              }`}
            >
              {tracking ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
              <span>{tracking ? c.pauseBtn : c.startBtn}</span>
            </button>

            <button
              type="button"
              onClick={() => setSteps(0)}
              className="inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl text-xs font-semibold bg-[var(--md-surface-container-low)] hover:bg-[var(--md-surface-container-high)] border border-[var(--md-outline-variant)]/60 text-[var(--md-on-surface-variant)] hover:text-white cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>{c.resetBtn}</span>
            </button>
          </div>

          {/* Sensor status feedback */}
          <p
            className={`text-[10.5px] text-center leading-snug ${
              sensorStatus === 'active'
                ? 'text-emerald-300'
                : sensorStatus === 'denied'
                  ? 'text-rose-300'
                  : 'text-[#c3d4e4]'
            }`}
          >
            {sensorStatus === 'active'
              ? c.sensorActive
              : sensorStatus === 'denied'
                ? c.denied
                : sensorStatus === 'unsupported'
                  ? c.noSensor
                  : c.sensorPaused}
          </p>

          {/* Quick manual add */}
          <div className="flex items-center justify-between gap-2 pt-1 border-t border-[#74b4ed]/20">
            <span className="text-[10px] text-[#c3d4e4] truncate">{c.manualHint}</span>
            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={() => setSteps((prev) => prev + 100)}
                className="px-2 py-1 rounded-lg bg-[var(--md-surface-container-low)] hover:bg-[var(--md-surface-container-high)] border border-[var(--md-outline-variant)]/60 font-mono text-[10.5px] font-bold text-[#f2cc4d] cursor-pointer"
              >
                +100
              </button>
              <button
                type="button"
                onClick={() => setSteps((prev) => prev + 500)}
                className="px-2 py-1 rounded-lg bg-[var(--md-surface-container-low)] hover:bg-[var(--md-surface-container-high)] border border-[var(--md-outline-variant)]/60 font-mono text-[10.5px] font-bold text-[#f2cc4d] cursor-pointer"
              >
                +500
              </button>
            </div>
          </div>

          <p className="text-[9.5px] text-[#9eb5cc] text-center leading-snug">{c.note}</p>
        </div>
      )}
    </div>
  );
};
