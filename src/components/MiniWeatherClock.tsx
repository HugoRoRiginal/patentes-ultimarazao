import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Cloud,
  CloudDrizzle,
  CloudFog,
  CloudLightning,
  CloudRain,
  CloudSnow,
  Droplets,
  LocateFixed,
  RefreshCw,
  Sun,
  Wind,
  X,
} from 'lucide-react';
import { useI18n } from '../i18n/I18nContext';
import type { AppLanguage } from '../i18n/translations';

interface WeatherData {
  tempC: number;
  humidity: number;
  windKmh: number;
  code: number;
  label: string;
  isGps: boolean;
  updatedAt: number;
}

const STORAGE_KEY = 'postospt:weather-v1';
const CACHE_TTL_MS = 15 * 60 * 1000;
const LISBON_LAT = 38.7223;
const LISBON_LON = -9.1393;

const WEATHER_COPY: Record<
  AppLanguage,
  {
    title: string;
    ariaOpen: string;
    ariaClose: string;
    gpsLabel: string;
    defaultLabel: string;
    humidity: string;
    wind: string;
    useGps: string;
    refresh: string;
    offline: string;
    clear: string;
    partlyCloudy: string;
    fog: string;
    drizzle: string;
    rain: string;
    snow: string;
    storm: string;
    locating: string;
  }
> = {
  pt: {
    title: 'Tempo & Hora Local',
    ariaOpen: 'Ver estado do tempo',
    ariaClose: 'Fechar estado do tempo',
    gpsLabel: 'Localização atual',
    defaultLabel: 'Lisboa (ref.)',
    humidity: 'Humidade',
    wind: 'Vento',
    useGps: 'Usar GPS',
    refresh: 'Atualizar',
    offline: 'Sem ligação — a mostrar último registo.',
    clear: 'Céu limpo',
    partlyCloudy: 'Nublado',
    fog: 'Nevoeiro',
    drizzle: 'Chuvisco',
    rain: 'Chuva',
    snow: 'Neve',
    storm: 'Trovoada',
    locating: 'A localizar...',
  },
  en: {
    title: 'Weather & Local Time',
    ariaOpen: 'View weather details',
    ariaClose: 'Close weather details',
    gpsLabel: 'Current location',
    defaultLabel: 'Lisbon (ref.)',
    humidity: 'Humidity',
    wind: 'Wind',
    useGps: 'Use GPS',
    refresh: 'Refresh',
    offline: 'Offline — showing last reading.',
    clear: 'Clear sky',
    partlyCloudy: 'Cloudy',
    fog: 'Fog',
    drizzle: 'Drizzle',
    rain: 'Rain',
    snow: 'Snow',
    storm: 'Thunderstorm',
    locating: 'Locating...',
  },
  es: {
    title: 'Clima y Hora Local',
    ariaOpen: 'Ver el tiempo',
    ariaClose: 'Cerrar el tiempo',
    gpsLabel: 'Ubicación actual',
    defaultLabel: 'Lisboa (ref.)',
    humidity: 'Humedad',
    wind: 'Viento',
    useGps: 'Usar GPS',
    refresh: 'Actualizar',
    offline: 'Sin conexión — mostrando último dato.',
    clear: 'Despejado',
    partlyCloudy: 'Nublado',
    fog: 'Niebla',
    drizzle: 'Llovizna',
    rain: 'Lluvia',
    snow: 'Nieve',
    storm: 'Tormenta',
    locating: 'Localizando...',
  },
};

function loadCachedWeather(): WeatherData | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<WeatherData>;
    if (
      typeof parsed.tempC === 'number' &&
      typeof parsed.code === 'number' &&
      typeof parsed.updatedAt === 'number'
    ) {
      return {
        tempC: parsed.tempC,
        humidity: typeof parsed.humidity === 'number' ? parsed.humidity : 0,
        windKmh: typeof parsed.windKmh === 'number' ? parsed.windKmh : 0,
        code: parsed.code,
        label: typeof parsed.label === 'string' ? parsed.label : '',
        isGps: Boolean(parsed.isGps),
        updatedAt: parsed.updatedAt,
      };
    }
  } catch {
    // Ignore cache errors
  }
  return null;
}

function saveWeather(data: WeatherData): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {
    // Ignore storage quota errors
  }
}

function describeCode(
  code: number,
  c: (typeof WEATHER_COPY)['pt']
): { label: string; Icon: React.ComponentType<{ className?: string }> } {
  if (code === 0) return { label: c.clear, Icon: Sun };
  if (code >= 1 && code <= 3) return { label: c.partlyCloudy, Icon: Cloud };
  if (code === 45 || code === 48) return { label: c.fog, Icon: CloudFog };
  if (code >= 51 && code <= 57) return { label: c.drizzle, Icon: CloudDrizzle };
  if ((code >= 61 && code <= 67) || (code >= 80 && code <= 82)) {
    return { label: c.rain, Icon: CloudRain };
  }
  if ((code >= 71 && code <= 77) || code === 85 || code === 86) {
    return { label: c.snow, Icon: CloudSnow };
  }
  if (code >= 95) return { label: c.storm, Icon: CloudLightning };
  return { label: c.partlyCloudy, Icon: Cloud };
}

function formatClock(date: Date): string {
  const hh = String(date.getHours()).padStart(2, '0');
  const mm = String(date.getMinutes()).padStart(2, '0');
  return `${hh}:${mm}`;
}

export const MiniWeatherClock: React.FC = () => {
  const { lang } = useI18n();
  const c = WEATHER_COPY[lang];

  const [timeStr, setTimeStr] = useState<string>(() => formatClock(new Date()));
  const [weather, setWeather] = useState<WeatherData | null>(() => loadCachedWeather());
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [offlineNote, setOfflineNote] = useState(false);

  const wrapperRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const id = window.setInterval(() => {
      setTimeStr(formatClock(new Date()));
    }, 15_000);
    return () => window.clearInterval(id);
  }, []);

  const fetchWeather = useCallback(
    async (lat: number, lon: number, isGps: boolean) => {
      if (typeof navigator !== 'undefined' && !navigator.onLine) {
        setOfflineNote(true);
        return;
      }
      setLoading(true);
      setOfflineNote(false);
      try {
        const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat.toFixed(
          4
        )}&longitude=${lon.toFixed(
          4
        )}&current=temperature_2m,relative_humidity_2m,wind_speed_10m,weather_code&timezone=auto`;
        const res = await fetch(url);
        if (!res.ok) throw new Error('weather fetch failed');
        const json = (await res.json()) as {
          current?: {
            temperature_2m?: number;
            relative_humidity_2m?: number;
            wind_speed_10m?: number;
            weather_code?: number;
          };
        };
        const cur = json.current;
        if (!cur || typeof cur.temperature_2m !== 'number') return;

        const next: WeatherData = {
          tempC: Math.round(cur.temperature_2m),
          humidity: Math.round(cur.relative_humidity_2m ?? 0),
          windKmh: Math.round(cur.wind_speed_10m ?? 0),
          code: cur.weather_code ?? 0,
          label: isGps ? c.gpsLabel : c.defaultLabel,
          isGps,
          updatedAt: Date.now(),
        };
        setWeather(next);
        saveWeather(next);
      } catch {
        setOfflineNote(true);
      } finally {
        setLoading(false);
      }
    },
    [c.defaultLabel, c.gpsLabel]
  );

  useEffect(() => {
    const cached = loadCachedWeather();
    if (!cached || Date.now() - cached.updatedAt > CACHE_TTL_MS) {
      void fetchWeather(LISBON_LAT, LISBON_LON, false);
    }
  }, [fetchWeather]);

  const handleUseGps = () => {
    if (typeof navigator === 'undefined' || !navigator.geolocation) return;
    setLoading(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        void fetchWeather(pos.coords.latitude, pos.coords.longitude, true);
      },
      () => {
        setLoading(false);
        void fetchWeather(LISBON_LAT, LISBON_LON, false);
      },
      { timeout: 6000, maximumAge: 300_000 }
    );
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

  const info = describeCode(weather?.code ?? 1, c);
  const WeatherIcon = info.Icon;

  return (
    <div ref={wrapperRef} className="flex items-center pointer-events-none">
      {/* Compact weather segment */}
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-label={open ? c.ariaClose : c.ariaOpen}
        aria-expanded={open}
        className="pointer-events-auto inline-flex items-center gap-1 px-2 h-[26px] hover:bg-[var(--md-surface-container-high)]/80 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[var(--md-primary)]"
      >
        <WeatherIcon className="w-3.5 h-3.5 text-[var(--md-on-surface-variant)] shrink-0" />
        <span className="font-mono text-[11px] font-bold text-[var(--md-on-surface)] tabular-nums leading-none">
          {weather ? `${weather.tempC}°` : '—°'}
        </span>
      </button>

      {/* Ultra-compact live clock segment */}
      <span
        aria-label={timeStr}
        className="pointer-events-auto inline-flex items-center px-2 h-[26px] border-l border-[var(--md-outline-variant)] font-mono text-[11px] font-bold text-[var(--md-primary)] tabular-nums leading-none select-none"
      >
        {timeStr}
      </span>

      {/* Expandable weather details popover */}
      {open && (
        <div className="pointer-events-auto absolute left-1/2 -translate-x-1/2 top-9 w-[256px] rounded-2xl bg-[var(--md-surface)] border border-[var(--md-outline-variant)] shadow-2xl backdrop-blur-xl p-4 flex flex-col gap-3 text-[var(--md-on-surface)] z-30">
          <div className="flex items-center justify-between gap-2">
            <div className="inline-flex items-center gap-1.5 text-xs font-bold text-[#f2cc4d]">
              <WeatherIcon className="w-4 h-4 text-[var(--md-on-surface-variant)]" />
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

          <div className="rounded-xl bg-[var(--md-surface-container-low)] border border-[var(--md-outline-variant)]/60 p-3 flex items-center justify-between gap-2">
            <div>
              <div className="font-mono text-2xl font-bold text-[#f2cc4d] tabular-nums leading-none">
                {weather ? `${weather.tempC}°C` : '—°C'}
              </div>
              <div className="text-[11px] text-[var(--md-on-surface)]/90 mt-1">{info.label}</div>
              <div className="text-[10px] text-[var(--md-on-surface-variant)]">
                {weather?.isGps ? c.gpsLabel : c.defaultLabel}
              </div>
            </div>
            <div className="text-right font-mono text-lg font-bold text-[var(--md-on-surface)] tabular-nums">
              {timeStr}
            </div>
          </div>

          {weather && (
            <div className="grid grid-cols-2 gap-2 text-center">
              <div className="rounded-xl bg-[var(--md-surface-container-low)] border border-[var(--md-outline-variant)]/50 py-2 px-2 flex flex-col items-center gap-0.5">
                <Droplets className="w-3.5 h-3.5 text-[#f2cc4d]" />
                <div className="font-mono text-xs font-bold text-[var(--md-on-surface)] tabular-nums">
                  {weather.humidity}%
                </div>
                <div className="text-[9.5px] text-[var(--md-on-surface-variant)]">{c.humidity}</div>
              </div>
              <div className="rounded-xl bg-[var(--md-surface-container-low)] border border-[var(--md-outline-variant)]/50 py-2 px-2 flex flex-col items-center gap-0.5">
                <Wind className="w-3.5 h-3.5 text-[#f2cc4d]" />
                <div className="font-mono text-xs font-bold text-[var(--md-on-surface)] tabular-nums">
                  {weather.windKmh} km/h
                </div>
                <div className="text-[9.5px] text-[var(--md-on-surface-variant)]">{c.wind}</div>
              </div>
            </div>
          )}

          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={handleUseGps}
              disabled={loading}
              className="inline-flex items-center justify-center gap-1.5 py-2 px-2.5 rounded-xl text-[11px] font-bold bg-[var(--md-surface-container-high)] hover:brightness-110 border border-[#f2cc4d]/50 text-[#f2cc4d] cursor-pointer disabled:opacity-60"
            >
              <LocateFixed className="w-3.5 h-3.5" />
              <span>{loading ? c.locating : c.useGps}</span>
            </button>
            <button
              type="button"
              onClick={() => void fetchWeather(LISBON_LAT, LISBON_LON, false)}
              disabled={loading}
              className="inline-flex items-center justify-center gap-1.5 py-2 px-2.5 rounded-xl text-[11px] font-semibold bg-[var(--md-surface-container-low)] hover:bg-[var(--md-surface-container-high)] border border-[var(--md-outline-variant)]/60 text-[var(--md-on-surface-variant)] hover:text-white cursor-pointer disabled:opacity-60"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
              <span>{c.refresh}</span>
            </button>
          </div>

          {offlineNote && (
            <p className="text-[10px] text-[#f2cc4d] text-center">{c.offline}</p>
          )}
        </div>
      )}
    </div>
  );
};
