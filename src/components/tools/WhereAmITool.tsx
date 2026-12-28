import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  APIProvider,
  AdvancedMarker,
  Map as GoogleMap,
  useMap,
} from '@vis.gl/react-google-maps';
import {
  AlertTriangle,
  Check,
  Compass,
  Copy,
  Crosshair,
  ExternalLink,
  Layers,
  LocateFixed,
  MapPin,
  Navigation,
  Pause,
  Play,
  Radio,
  Share2,
} from 'lucide-react';
import { useI18n } from '../../i18n/I18nContext';
import { degToNatoMils } from '../../services/gpsSquad';
import { decimalToDms, formatDms, latLonToUtm } from '../../utils/geoConvert';

const GOOGLE_MAPS_API_KEY = (import.meta.env.VITE_GOOGLE_MAPS_API_KEY as string | undefined) ?? '';
const DEFAULT_CENTER = { lat: 39.5, lng: -8.0 };

type MapLayerId = 'hybrid' | 'roadmap' | 'terrain';

interface GeoReading {
  lat: number;
  lng: number;
  accuracyM: number;
  altitudeM: number | null;
  headingDeg: number | null;
  speedMs: number | null;
  timestampMs: number;
}

const COPY = {
  pt: {
    title: 'Onde Estou?',
    subtitle: 'Localização GPS instantânea — sem conta e sem criar sala.',
    locating: 'A obter a tua localização GPS...',
    active: 'Sinal GPS ativo',
    liveOn: 'A seguir GPS em tempo real',
    locateNow: 'Localizar agora',
    follow: 'Seguir em direto',
    stopFollow: 'Parar seguimento',
    center: 'Centrar',
    satellite: 'Satélite',
    map: 'Mapa',
    terrain: 'Terreno',
    accuracy: 'Precisão',
    altitude: 'Altitude',
    speed: 'Velocidade',
    heading: 'Rumo',
    copy: 'Copiar',
    copied: 'Copiado',
    share: 'Partilhar localização',
    openMaps: 'Abrir no Maps',
    openRadar: 'Radar GPS (Equipa)',
    noKey: 'A chave de mapa ainda não está configurada neste ambiente.',
    noGeo: 'Este dispositivo ou navegador não suporta geolocalização GPS.',
    errDenied: 'Permissão de localização recusada. Ativa o GPS no navegador/telemóvel e tenta novamente.',
    errUnavail: 'Sinal GPS indisponível. Tenta perto de uma janela ou ao ar livre.',
    errTimeout: 'Tempo esgotado ao obter localização. Tenta novamente.',
    notice:
      'A tua localização é processada localmente no teu dispositivo e nunca é enviada para nenhuma sala. Sujeito aos',
    terms: 'Termos do Google Maps',
    privacy: 'Privacidade Google',
    shareMsg: 'A minha localização atual:',
    emptyPrompt: 'Toca em «Localizar agora» para ver o teu ponto exato no mapa.',
  },
  en: {
    title: 'Where Am I?',
    subtitle: 'Instant GPS location — no account or room needed.',
    locating: 'Getting your GPS location...',
    active: 'GPS fix acquired',
    liveOn: 'Following GPS live',
    locateNow: 'Locate now',
    follow: 'Follow live',
    stopFollow: 'Stop following',
    center: 'Center',
    satellite: 'Satellite',
    map: 'Map',
    terrain: 'Terrain',
    accuracy: 'Accuracy',
    altitude: 'Altitude',
    speed: 'Speed',
    heading: 'Heading',
    copy: 'Copy',
    copied: 'Copied',
    share: 'Share location',
    openMaps: 'Open in Maps',
    openRadar: 'GPS Radar (Team)',
    noKey: 'The map key is not configured in this environment yet.',
    noGeo: 'This device or browser does not support GPS geolocation.',
    errDenied: 'Location permission denied. Enable GPS in your browser/device and try again.',
    errUnavail: 'GPS signal unavailable. Try outdoors or near a window.',
    errTimeout: 'Location request timed out. Please try again.',
    notice:
      'Your location stays local on your device and is never sent to any room. Subject to',
    terms: 'Google Maps Terms',
    privacy: 'Google Privacy',
    shareMsg: 'My current location:',
    emptyPrompt: 'Tap "Locate now" to see your exact position on the map.',
  },
  es: {
    title: '¿Dónde Estoy?',
    subtitle: 'Ubicación GPS instantánea — sin cuenta ni sala.',
    locating: 'Obteniendo tu ubicación GPS...',
    active: 'Señal GPS activa',
    liveOn: 'Siguiendo GPS en directo',
    locateNow: 'Localizar ahora',
    follow: 'Seguir en directo',
    stopFollow: 'Parar seguimiento',
    center: 'Centrar',
    satellite: 'Satélite',
    map: 'Mapa',
    terrain: 'Terreno',
    accuracy: 'Precisión',
    altitude: 'Altitud',
    speed: 'Velocidad',
    heading: 'Rumbo',
    copy: 'Copiar',
    copied: 'Copiado',
    share: 'Compartir ubicación',
    openMaps: 'Abrir en Maps',
    openRadar: 'Radar GPS (Equipo)',
    noKey: 'La clave del mapa aún no está configurada en este entorno.',
    noGeo: 'Este dispositivo o navegador no soporta geolocalización GPS.',
    errDenied: 'Permiso de ubicación denegado. Activa el GPS e inténtalo de nuevo.',
    errUnavail: 'Señal GPS no disponible. Intenta al aire libre.',
    errTimeout: 'Tiempo agotado al obtener ubicación. Intenta de nuevo.',
    notice:
      'Tu ubicación se procesa localmente en tu dispositivo y nunca se envía a ninguna sala. Sujeto a',
    terms: 'Términos de Google Maps',
    privacy: 'Privacidad Google',
    shareMsg: 'Mi ubicación actual:',
    emptyPrompt: 'Toca «Localizar ahora» para ver tu punto exacto en el mapa.',
  },
} as const;

interface CameraControllerProps {
  centerTarget: { lat: number; lng: number; zoom?: number; nonce: number } | null;
}

const CameraController: React.FC<CameraControllerProps> = ({ centerTarget }) => {
  const map = useMap();
  useEffect(() => {
    if (!map || !centerTarget) return;
    map.panTo({ lat: centerTarget.lat, lng: centerTarget.lng });
    if (centerTarget.zoom) {
      map.setZoom(centerTarget.zoom);
    }
  }, [map, centerTarget]);
  return null;
};

interface WhereAmIToolProps {
  compact?: boolean;
  onOpenRadar?: () => void;
}

export const WhereAmITool: React.FC<WhereAmIToolProps> = ({ compact = false, onOpenRadar }) => {
  const { lang } = useI18n();
  const c = COPY[lang];

  const [reading, setReading] = useState<GeoReading | null>(null);
  const [locating, setLocating] = useState(false);
  const [following, setFollowing] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [mapLayer, setMapLayer] = useState<MapLayerId>('hybrid');
  const [cameraTarget, setCameraTarget] = useState<{
    lat: number;
    lng: number;
    zoom?: number;
    nonce: number;
  } | null>(null);

  const watchIdRef = useRef<number | null>(null);
  const hasCenteredRef = useRef(false);

  const handleGeoError = useCallback(
    (err: GeolocationPositionError) => {
      setLocating(false);
      if (err.code === 1) {
        setErrorMsg(c.errDenied);
      } else if (err.code === 2) {
        setErrorMsg(c.errUnavail);
      } else {
        setErrorMsg(c.errTimeout);
      }
    },
    [c.errDenied, c.errTimeout, c.errUnavail]
  );

  const applyPosition = useCallback((pos: GeolocationPosition, recenter = false) => {
    const next: GeoReading = {
      lat: pos.coords.latitude,
      lng: pos.coords.longitude,
      accuracyM: pos.coords.accuracy,
      altitudeM: typeof pos.coords.altitude === 'number' ? pos.coords.altitude : null,
      headingDeg: typeof pos.coords.heading === 'number' && Number.isFinite(pos.coords.heading) ? pos.coords.heading : null,
      speedMs: typeof pos.coords.speed === 'number' && Number.isFinite(pos.coords.speed) ? pos.coords.speed : null,
      timestampMs: pos.timestamp || Date.now(),
    };
    setReading(next);
    setLocating(false);
    setErrorMsg(null);
    if (recenter || !hasCenteredRef.current) {
      hasCenteredRef.current = true;
      setCameraTarget({ lat: next.lat, lng: next.lng, zoom: 17, nonce: Date.now() });
    }
  }, []);

  const stopFollow = useCallback(() => {
    if (watchIdRef.current !== null && typeof navigator !== 'undefined' && navigator.geolocation) {
      navigator.geolocation.clearWatch(watchIdRef.current);
      watchIdRef.current = null;
    }
    setFollowing(false);
  }, []);

  const locateOnce = useCallback(() => {
    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      setErrorMsg(c.noGeo);
      return;
    }
    setErrorMsg(null);
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => applyPosition(pos, true),
      handleGeoError,
      { enableHighAccuracy: true, timeout: 12000, maximumAge: 5000 }
    );
  }, [applyPosition, c.noGeo, handleGeoError]);

  const startFollow = useCallback(() => {
    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      setErrorMsg(c.noGeo);
      return;
    }
    setErrorMsg(null);
    setLocating(true);
    setFollowing(true);
    watchIdRef.current = navigator.geolocation.watchPosition(
      (pos) => applyPosition(pos, true),
      (err) => {
        stopFollow();
        handleGeoError(err);
      },
      { enableHighAccuracy: true, timeout: 15000, maximumAge: 3000 }
    );
  }, [applyPosition, c.noGeo, handleGeoError, stopFollow]);

  // Auto-locate on mount so opening "Onde Estou?" immediately locates the user
  useEffect(() => {
    locateOnce();
    return () => {
      if (watchIdRef.current !== null && typeof navigator !== 'undefined' && navigator.geolocation) {
        navigator.geolocation.clearWatch(watchIdRef.current);
        watchIdRef.current = null;
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const copyValue = async (key: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      window.setTimeout(() => setCopiedKey((prev) => (prev === key ? null : prev)), 2000);
    } catch {
      // ignore clipboard errors
    }
  };

  const handleShare = async () => {
    if (!reading) return;
    const url = `https://www.google.com/maps?q=${reading.lat.toFixed(6)},${reading.lng.toFixed(6)}`;
    const text = `${c.shareMsg} ${reading.lat.toFixed(6)}, ${reading.lng.toFixed(6)}\n${url}`;
    if (typeof navigator.share === 'function') {
      try {
        await navigator.share({ title: c.title, text, url });
        return;
      } catch {
        // fallback to clipboard
      }
    }
    await copyValue('share', url);
  };

  const decimalText = reading ? `${reading.lat.toFixed(6)}, ${reading.lng.toFixed(6)}` : '';
  const dmsText = reading
    ? `${formatDms(decimalToDms(reading.lat, true))}  ${formatDms(decimalToDms(reading.lng, false))}`
    : '';
  const utm = reading ? latLonToUtm(reading.lat, reading.lng) : null;
  const utmText = utm ? `${utm.zone}${utm.band}  ${utm.easting} E  ${utm.northing} N` : '';
  const mapsHref = reading
    ? `https://www.google.com/maps?q=${reading.lat.toFixed(6)},${reading.lng.toFixed(6)}`
    : null;

  if (!GOOGLE_MAPS_API_KEY) {
    return (
      <section className="rounded-2xl bg-[var(--md-surface-container)] border border-[var(--md-outline-variant)] p-5 flex flex-col gap-2 text-xs text-amber-200">
        <div className="inline-flex items-center gap-2 font-bold">
          <AlertTriangle className="w-4 h-4" />
          <span>{c.noKey}</span>
        </div>
      </section>
    );
  }

  return (
    <div className={`flex flex-col ${compact ? 'gap-3' : 'gap-4'}`}>
      {/* Top action bar */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-col gap-0.5 min-w-0">
          {!compact && (
            <h2 className="text-base sm:text-lg font-bold text-[var(--md-on-surface)] inline-flex items-center gap-2">
              <MapPin className="w-4 h-4 text-[#f2cc4d]" />
              {c.title}
            </h2>
          )}
          <p className="text-[11px] text-[var(--md-on-surface-variant)]">
            {locating ? c.locating : following ? c.liveOn : reading ? c.active : c.subtitle}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={locateOnce}
            disabled={locating}
            className="min-h-[36px] px-3 rounded-xl bg-[#f2cc4d] text-[#26496b] text-xs font-bold inline-flex items-center gap-1.5 disabled:opacity-60 cursor-pointer"
          >
            <LocateFixed className={`w-3.5 h-3.5 ${locating ? 'animate-spin' : ''}`} />
            {c.locateNow}
          </button>
          {following ? (
            <button
              type="button"
              onClick={stopFollow}
              className="min-h-[36px] px-3 rounded-xl bg-amber-500 text-slate-950 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Pause className="w-3.5 h-3.5" />
              {c.stopFollow}
            </button>
          ) : (
            <button
              type="button"
              onClick={startFollow}
              className="min-h-[36px] px-3 rounded-xl bg-[#26496b] border border-[#74b4ed]/40 text-white text-xs font-semibold inline-flex items-center gap-1.5 hover:border-[#f2cc4d] cursor-pointer"
            >
              <Play className="w-3.5 h-3.5 text-emerald-400" />
              {c.follow}
            </button>
          )}
        </div>
      </div>

      {errorMsg && (
        <div className="rounded-xl bg-red-500/20 border border-red-400/40 text-red-100 px-3 py-2 text-xs font-semibold flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Map container with explicit height */}
      <div className="rounded-2xl overflow-hidden border border-[#74b4ed]/35 bg-[#1d3954] relative">
        <div className="absolute top-2.5 left-2.5 right-2.5 z-10 flex flex-wrap items-center justify-between gap-2 pointer-events-none">
          <div className="pointer-events-auto inline-flex items-center gap-1 p-1 rounded-xl bg-[#26496b]/92 border border-[#74b4ed]/40 backdrop-blur-md shadow-lg">
            <Layers className="w-3.5 h-3.5 text-[#f2cc4d] ml-1.5 mr-0.5" />
            {(
              [
                { id: 'hybrid', label: c.satellite },
                { id: 'roadmap', label: c.map },
                { id: 'terrain', label: c.terrain },
              ] as const
            ).map((layer) => (
              <button
                key={layer.id}
                type="button"
                onClick={() => setMapLayer(layer.id)}
                className={`px-2 py-1 rounded-lg text-[11px] font-bold cursor-pointer ${
                  mapLayer === layer.id
                    ? 'bg-[#f2cc4d] text-[#26496b]'
                    : 'text-slate-200 hover:bg-white/10'
                }`}
              >
                {layer.label}
              </button>
            ))}
          </div>
          {reading && (
            <button
              type="button"
              onClick={() =>
                setCameraTarget({ lat: reading.lat, lng: reading.lng, zoom: 17, nonce: Date.now() })
              }
              className="pointer-events-auto px-2.5 py-1.5 rounded-xl bg-[#26496b]/92 border border-[#74b4ed]/40 text-white text-[11px] font-bold inline-flex items-center gap-1 shadow-lg cursor-pointer hover:border-[#f2cc4d]"
            >
              <Crosshair className="w-3.5 h-3.5 text-[#f2cc4d]" />
              {c.center}
            </button>
          )}
        </div>

        <div className={compact ? 'w-full h-[270px] sm:h-[310px]' : 'w-full h-[380px] sm:h-[460px]'}>
          <APIProvider
            apiKey={GOOGLE_MAPS_API_KEY}
            language={lang}
            region={lang === 'en' ? 'GB' : lang === 'es' ? 'ES' : 'PT'}
          >
            <GoogleMap
              mapId="DEMO_MAP_ID"
              defaultCenter={reading ? { lat: reading.lat, lng: reading.lng } : DEFAULT_CENTER}
              defaultZoom={reading ? 17 : 6}
              mapTypeId={mapLayer}
              gestureHandling="greedy"
              disableDefaultUI={false}
              mapTypeControl={false}
              streetViewControl={false}
              fullscreenControl={!compact}
              internalUsageAttributionIds={['gmp_mcp_codeassist_v1_aistudio']}
            >
              <CameraController centerTarget={cameraTarget} />
              {reading && (
                <AdvancedMarker
                  position={{ lat: reading.lat, lng: reading.lng }}
                  title={c.title}
                  zIndex={50}
                >
                  <div className="relative flex items-center justify-center">
                    <span className="absolute w-10 h-10 rounded-full bg-[#f2cc4d]/30 animate-ping" />
                    <div className="relative w-5 h-5 rounded-full bg-[#f2cc4d] border-2 border-[#26496b] shadow-xl flex items-center justify-center">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#26496b]" />
                    </div>
                  </div>
                </AdvancedMarker>
              )}
            </GoogleMap>
          </APIProvider>
        </div>

        {!reading && !locating && (
          <div className="absolute bottom-3 left-3 right-3 pointer-events-none">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-[#26496b]/92 border border-[#74b4ed]/40 text-xs text-slate-100 shadow-lg">
              <Compass className="w-4 h-4 text-[#f2cc4d] shrink-0" />
              <span>{c.emptyPrompt}</span>
            </div>
          </div>
        )}
      </div>

      {/* Coordinates & metrics panel */}
      {reading && (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
          <div className="rounded-xl bg-[#1d3954] border border-[#74b4ed]/25 px-3 py-2 flex items-center justify-between gap-2">
            <div className="min-w-0">
              <div className="text-[10px] uppercase tracking-wider text-[#9eb5cc]">WGS84</div>
              <div className="font-mono text-xs font-bold text-[#f2cc4d] truncate">
                {decimalText}
              </div>
            </div>
            <button
              type="button"
              onClick={() => void copyValue('dec', decimalText)}
              className="p-1.5 rounded-lg bg-[#26496b] hover:bg-[#335f88] text-[#c3d4e4] hover:text-white shrink-0 cursor-pointer"
              title={c.copy}
            >
              {copiedKey === 'dec' ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
            </button>
          </div>

          <div className="rounded-xl bg-[#1d3954] border border-[#74b4ed]/25 px-3 py-2 flex items-center justify-between gap-2">
            <div className="min-w-0">
              <div className="text-[10px] uppercase tracking-wider text-[#9eb5cc]">DMS</div>
              <div className="font-mono text-[11px] font-bold text-white truncate">{dmsText}</div>
            </div>
            <button
              type="button"
              onClick={() => void copyValue('dms', dmsText)}
              className="p-1.5 rounded-lg bg-[#26496b] hover:bg-[#335f88] text-[#c3d4e4] hover:text-white shrink-0 cursor-pointer"
              title={c.copy}
            >
              {copiedKey === 'dms' ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
            </button>
          </div>

          {utm && (
            <div className="rounded-xl bg-[#1d3954] border border-[#74b4ed]/25 px-3 py-2 flex items-center justify-between gap-2">
              <div className="min-w-0">
                <div className="text-[10px] uppercase tracking-wider text-[#9eb5cc]">UTM</div>
                <div className="font-mono text-[11px] font-bold text-[#8cbeeb] truncate">
                  {utmText}
                </div>
              </div>
              <button
                type="button"
                onClick={() => void copyValue('utm', utmText)}
                className="p-1.5 rounded-lg bg-[#26496b] hover:bg-[#335f88] text-[#c3d4e4] hover:text-white shrink-0 cursor-pointer"
                title={c.copy}
              >
                {copiedKey === 'utm' ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
              </button>
            </div>
          )}
        </div>
      )}

      {reading && (
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] text-[var(--md-on-surface-variant)]">
          <span className="inline-flex items-center gap-1">
            <Navigation className="w-3 h-3 text-emerald-400" />
            <strong>{c.accuracy}:</strong> ±{Math.round(reading.accuracyM)} m
          </span>
          {reading.altitudeM !== null && (
            <span>
              <strong>{c.altitude}:</strong> {Math.round(reading.altitudeM)} m
            </span>
          )}
          {reading.speedMs !== null && reading.speedMs >= 0.3 && (
            <span>
              <strong>{c.speed}:</strong> {(reading.speedMs * 3.6).toFixed(1)} km/h
            </span>
          )}
          {reading.headingDeg !== null && reading.headingDeg >= 0 && (
            <span>
              <strong>{c.heading}:</strong> {Math.round(reading.headingDeg)}° /{' '}
              {degToNatoMils(reading.headingDeg)} mils
            </span>
          )}
        </div>
      )}

      {/* Action buttons */}
      <div className="flex flex-wrap items-center gap-2">
        {reading && (
          <>
            <button
              type="button"
              onClick={() => void handleShare()}
              className="min-h-[38px] px-3.5 rounded-xl bg-[#74b4ed] text-[#0e1e2c] text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
            >
              {copiedKey === 'share' ? <Check className="w-3.5 h-3.5" /> : <Share2 className="w-3.5 h-3.5" />}
              {copiedKey === 'share' ? c.copied : c.share}
            </button>
            {mapsHref && (
              <a
                href={mapsHref}
                target="_blank"
                rel="noopener noreferrer"
                className="min-h-[38px] px-3.5 rounded-xl bg-[#26496b] border border-[#74b4ed]/35 text-white text-xs font-semibold inline-flex items-center gap-1.5 hover:border-[#f2cc4d]"
              >
                <ExternalLink className="w-3.5 h-3.5 text-[#f2cc4d]" />
                {c.openMaps}
              </a>
            )}
          </>
        )}
        {onOpenRadar && (
          <button
            type="button"
            onClick={onOpenRadar}
            className="min-h-[38px] px-3.5 rounded-xl bg-[#26496b] border border-[#f2cc4d]/45 text-[#f2cc4d] text-xs font-bold inline-flex items-center gap-1.5 hover:bg-[#335f88] cursor-pointer ml-auto"
          >
            <Radio className="w-3.5 h-3.5" />
            {c.openRadar}
          </button>
        )}
      </div>

      {/* Concise privacy/terms notice */}
      <p className="text-[10.5px] leading-relaxed text-[var(--md-on-surface-variant)]">
        {c.notice}{' '}
        <a
          href="https://maps.google.com/help/terms_maps/?utm_campaign=gmp_mcp_codeassist_v1_aistudio"
          target="_blank"
          rel="noopener noreferrer"
          className="underline text-[#74b4ed] hover:text-white"
        >
          {c.terms}
        </a>{' '}
        &{' '}
        <a
          href="https://policies.google.com/privacy?utm_campaign=gmp_mcp_codeassist_v1_aistudio"
          target="_blank"
          rel="noopener noreferrer"
          className="underline text-[#74b4ed] hover:text-white"
        >
          {c.privacy}
        </a>
        .
      </p>
    </div>
  );
};
