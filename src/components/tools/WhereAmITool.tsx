import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  APIProvider,
  AdvancedMarker,
  Map as GoogleMap,
  useMap,
  useMapsLibrary,
  type MapMouseEvent,
} from '@vis.gl/react-google-maps';
import {
  AlertTriangle,
  Bookmark,
  BookmarkPlus,
  Car,
  Check,
  Compass,
  Copy,
  CornerUpLeft,
  Crosshair,
  Download,
  Droplets,
  ExternalLink,
  FileText,
  Flag,
  Layers,
  LocateFixed,
  Lock,
  LockOpen,
  MapPin,
  Navigation,
  Pause,
  Play,
  Radio,
  Route,
  Search,
  Share2,
  Shield,
  Sun,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { useI18n } from '../../i18n/I18nContext';
import {
  bearingDeg,
  degToNatoMils,
  formatDistance,
  haversineMeters,
} from '../../services/gpsSquad';
import {
  backAzimuth,
  loadMagneticDeclination,
  normalizeHeading,
  parseCoordinateInput,
} from '../../utils/compassMath';
import { decimalToDms, formatDms, latLonToUtm } from '../../utils/geoConvert';
import {
  addWaypoint,
  buildGpxXml,
  buildTacticalReport,
  clearAllWaypoints,
  computeTrackStats,
  deleteWaypoint,
  downloadTextFile,
  formatDuration,
  formatWalkEta,
  loadSavedWaypoints,
  MAX_TRACK_POINTS,
  parseGpxXml,
  type SavedWaypoint,
  type TrackPoint,
  type WaypointCategory,
} from '../../utils/gpsStorage';
import { formatSpeedValue, loadFeedbackPrefs, type FeedbackPrefs } from '../../utils/feedback';

const GOOGLE_MAPS_API_KEY = (import.meta.env.VITE_GOOGLE_MAPS_API_KEY as string | undefined) ?? '';
const DEFAULT_CENTER = { lat: 39.5, lng: -8.0 };

type MapLayerId = 'hybrid' | 'roadmap' | 'terrain';
type PanelTabId = 'coords' | 'waypoints' | 'track' | 'goto';

interface GeoReading {
  lat: number;
  lng: number;
  accuracyM: number;
  altitudeM: number | null;
  headingDeg: number | null;
  speedMs: number | null;
  timestampMs: number;
}

interface TargetPoint {
  name: string;
  lat: number;
  lng: number;
  waypointId?: string;
}

const WAYPOINT_COLORS: Record<WaypointCategory, string> = {
  base: '#0ea5e9',
  rally: '#10b981',
  danger: '#ef4444',
  water: '#3b82f6',
  vehicle: '#f59e0b',
  other: '#8b5cf6',
};

const COPY = {
  pt: {
    title: 'Onde Estou? · GPS Tático',
    subtitle: 'Localização instantânea, pontos guardados, percurso GPX e navegação por azimute.',
    locating: 'A obter a tua localização GPS...',
    active: 'Sinal GPS ativo',
    liveOn: 'A seguir GPS em tempo real',
    locateNow: 'Localizar',
    follow: 'Seguir GPS',
    stopFollow: 'Parar',
    center: 'Centrar',
    camLocked: 'Câmara fixa',
    camFree: 'Câmara livre',
    satellite: 'Satélite',
    map: 'Mapa',
    terrain: 'Terreno',
    accuracy: 'Precisão',
    altitude: 'Altitude',
    speed: 'Velocidade',
    heading: 'Rumo',
    copy: 'Copiar',
    copied: 'Copiado',
    share: 'Partilhar',
    openMaps: 'Maps',
    openRadar: 'Radar Equipa',
    tabCoords: 'Coordenadas',
    tabWaypoints: 'Pontos',
    tabTrack: 'Percurso',
    tabGoto: 'Ir para',
    saveHere: 'Guardar posição atual',
    saveMapPin: 'Guardar ponto do mapa',
    wpNamePlaceholder: 'Nome do ponto (ex.: Base Norte, Viatura)',
    wpNotePlaceholder: 'Nota opcional...',
    wpSave: 'Guardar',
    wpEmpty: 'Sem pontos guardados. Toca no mapa ou guarda a tua posição atual.',
    wpNavigate: 'Navegar',
    wpCancelNav: 'Terminar navegação',
    wpDelete: 'Apagar',
    inspectedPin: 'Ponto tocado no mapa',
    tapTip: 'Toca em qualquer local do mapa para ler coordenadas ou guardar um ponto.',
    trackStart: 'Gravar percurso',
    trackPause: 'Pausar',
    trackResume: 'Retomar',
    trackClear: 'Limpar',
    trackExport: 'Exportar GPX',
    trackDistance: 'Distância',
    trackTime: 'Duração',
    trackAvg: 'Média',
    trackMax: 'Máx',
    trackGain: 'Subida',
    trackLoss: 'Descida',
    trackPoints: 'pontos',
    trackHint: 'Grava o teu deslocamento no terreno e exporta em formato GPX.',
    gotoPlaceholder: 'Colar WGS84 (ex.: 38.7223, -9.1393) ou DMS',
    gotoBtn: 'Definir alvo',
    gotoInvalid: 'Formato inválido. Usa ex.: 38.7223, -9.1393 ou 38°43\'20"N 9°08\'21"W.',
    navTitle: 'Navegação para',
    navDist: 'Distância',
    navBearing: 'Azimute',
    navBack: 'Contra-az.',
    navEta: 'ETA a pé',
    catLabels: {
      base: 'Base',
      rally: 'Encontro',
      danger: 'Perigo',
      water: 'Água',
      vehicle: 'Viatura',
      other: 'Outro',
    },
    noKey: 'A chave de mapa ainda não está configurada neste ambiente.',
    noGeo: 'Este dispositivo ou navegador não suporta geolocalização GPS.',
    errDenied: 'Permissão de localização recusada. Ativa o GPS no navegador/telemóvel e tenta novamente.',
    errUnavail: 'Sinal GPS indisponível. Tenta perto de uma janela ou ao ar livre.',
    errTimeout: 'Tempo esgotado ao obter localização. Tenta novamente.',
    notice: 'Os teus pontos e percursos ficam guardados apenas neste dispositivo (offline). Sujeito aos',
    terms: 'Termos do Google Maps',
    privacy: 'Privacidade Google',
    shareMsg: 'A minha localização atual:',
    emptyPrompt: 'Toca em «Localizar» ou toca diretamente no mapa para inspecionar coordenadas.',
    exported: 'Ficheiro GPX exportado.',
    importGpx: 'Importar GPX',
    importedGpx: 'GPX importado',
    importError: 'Ficheiro GPX inválido ou vazio.',
    reportBtn: 'Copiar relatório',
    reportCopied: 'Relatório copiado!',
    wakeOn: 'Ecrã ativo',
    wakeOff: 'Manter ecrã',
    backToStart: 'Regressar ao início',
    startPoint: 'Início do percurso',
    clearAllWp: 'Limpar tudo',
    confirmClearWp: 'Confirmar?',
    cancelLabel: 'Cancelar',
    useCurrentPos: 'Usar posição atual',
    sigExcellent: 'Excelente',
    sigGood: 'Boa',
    sigFair: 'Média',
    sigWeak: 'Fraca',
    magLabel: 'Mag.',
  },
  en: {
    title: 'Where Am I? · Tactical GPS',
    subtitle: 'Instant location, saved waypoints, GPX track recording and bearing navigation.',
    locating: 'Getting your GPS location...',
    active: 'GPS fix acquired',
    liveOn: 'Following GPS live',
    locateNow: 'Locate',
    follow: 'Follow GPS',
    stopFollow: 'Stop',
    center: 'Center',
    camLocked: 'Camera lock',
    camFree: 'Free pan',
    satellite: 'Satellite',
    map: 'Map',
    terrain: 'Terrain',
    accuracy: 'Accuracy',
    altitude: 'Altitude',
    speed: 'Speed',
    heading: 'Heading',
    copy: 'Copy',
    copied: 'Copied',
    share: 'Share',
    openMaps: 'Maps',
    openRadar: 'Team Radar',
    tabCoords: 'Coords',
    tabWaypoints: 'Points',
    tabTrack: 'Track',
    tabGoto: 'Go To',
    saveHere: 'Save current position',
    saveMapPin: 'Save tapped pin',
    wpNamePlaceholder: 'Point name (e.g. North Base, Car)',
    wpNotePlaceholder: 'Optional note...',
    wpSave: 'Save',
    wpEmpty: 'No saved points yet. Tap the map or save your current position.',
    wpNavigate: 'Navigate',
    wpCancelNav: 'Stop nav',
    wpDelete: 'Delete',
    inspectedPin: 'Tapped map point',
    tapTip: 'Tap anywhere on the map to inspect coordinates or save a waypoint.',
    trackStart: 'Record track',
    trackPause: 'Pause',
    trackResume: 'Resume',
    trackClear: 'Clear',
    trackExport: 'Export GPX',
    trackDistance: 'Distance',
    trackTime: 'Duration',
    trackAvg: 'Avg',
    trackMax: 'Max',
    trackGain: 'Gain',
    trackLoss: 'Loss',
    trackPoints: 'pts',
    trackHint: 'Record your route on the ground and export as a GPX file.',
    gotoPlaceholder: 'Paste WGS84 (e.g. 38.7223, -9.1393) or DMS',
    gotoBtn: 'Set target',
    gotoInvalid: 'Invalid format. Use e.g. 38.7223, -9.1393 or 38°43\'20"N 9°08\'21"W.',
    navTitle: 'Navigating to',
    navDist: 'Distance',
    navBearing: 'Bearing',
    navBack: 'Back az.',
    navEta: 'Walk ETA',
    catLabels: {
      base: 'Base',
      rally: 'Rally',
      danger: 'Hazard',
      water: 'Water',
      vehicle: 'Vehicle',
      other: 'Other',
    },
    noKey: 'The map key is not configured in this environment yet.',
    noGeo: 'This device or browser does not support GPS geolocation.',
    errDenied: 'Location permission denied. Enable GPS in your browser/device and try again.',
    errUnavail: 'GPS signal unavailable. Try outdoors or near a window.',
    errTimeout: 'Location request timed out. Please try again.',
    notice: 'Your waypoints and tracks stay local on this device (offline). Subject to',
    terms: 'Google Maps Terms',
    privacy: 'Google Privacy',
    shareMsg: 'My current location:',
    emptyPrompt: 'Tap "Locate" or tap anywhere on the map to inspect coordinates.',
    exported: 'GPX file exported.',
    importGpx: 'Import GPX',
    importedGpx: 'GPX imported',
    importError: 'Invalid or empty GPX file.',
    reportBtn: 'Copy report',
    reportCopied: 'Report copied!',
    wakeOn: 'Screen awake',
    wakeOff: 'Keep awake',
    backToStart: 'Return to start',
    startPoint: 'Track start',
    clearAllWp: 'Clear all',
    confirmClearWp: 'Confirm?',
    cancelLabel: 'Cancel',
    useCurrentPos: 'Use current pos.',
    sigExcellent: 'Excellent',
    sigGood: 'Good',
    sigFair: 'Fair',
    sigWeak: 'Weak',
    magLabel: 'Mag.',
  },
  es: {
    title: '¿Dónde Estoy? · GPS Táctico',
    subtitle: 'Ubicación instantánea, puntos guardados, ruta GPX y navegación por rumbo.',
    locating: 'Obteniendo tu ubicación GPS...',
    active: 'Señal GPS activa',
    liveOn: 'Siguiendo GPS en directo',
    locateNow: 'Localizar',
    follow: 'Seguir GPS',
    stopFollow: 'Parar',
    center: 'Centrar',
    camLocked: 'Cámara fija',
    camFree: 'Cámara libre',
    satellite: 'Satélite',
    map: 'Mapa',
    terrain: 'Terreno',
    accuracy: 'Precisión',
    altitude: 'Altitud',
    speed: 'Velocidad',
    heading: 'Rumbo',
    copy: 'Copiar',
    copied: 'Copiado',
    share: 'Compartir',
    openMaps: 'Maps',
    openRadar: 'Radar Equipo',
    tabCoords: 'Coords',
    tabWaypoints: 'Puntos',
    tabTrack: 'Ruta',
    tabGoto: 'Ir a',
    saveHere: 'Guardar posición actual',
    saveMapPin: 'Guardar punto del mapa',
    wpNamePlaceholder: 'Nombre del punto (ej.: Base Norte, Vehículo)',
    wpNotePlaceholder: 'Nota opcional...',
    wpSave: 'Guardar',
    wpEmpty: 'Sin puntos guardados. Toca el mapa o guarda tu posición actual.',
    wpNavigate: 'Navegar',
    wpCancelNav: 'Terminar',
    wpDelete: 'Borrar',
    inspectedPin: 'Punto tocado en el mapa',
    tapTip: 'Toca cualquier lugar del mapa para ver coordenadas o guardar un punto.',
    trackStart: 'Grabar ruta',
    trackPause: 'Pausar',
    trackResume: 'Reanudar',
    trackClear: 'Limpiar',
    trackExport: 'Exportar GPX',
    trackDistance: 'Distancia',
    trackTime: 'Duración',
    trackAvg: 'Media',
    trackMax: 'Máx',
    trackGain: 'Subida',
    trackLoss: 'Bajada',
    trackPoints: 'pts',
    trackHint: 'Graba tu recorrido sobre el terreno y expórtalo en formato GPX.',
    gotoPlaceholder: 'Pegar WGS84 (ej.: 38.7223, -9.1393) o DMS',
    gotoBtn: 'Fijar destino',
    gotoInvalid: 'Formato inválido. Usa ej.: 38.7223, -9.1393 o 38°43\'20"N 9°08\'21"W.',
    navTitle: 'Navegando hacia',
    navDist: 'Distancia',
    navBearing: 'Acimut',
    navBack: 'Contra-ac.',
    navEta: 'ETA a pie',
    catLabels: {
      base: 'Base',
      rally: 'Encuentro',
      danger: 'Peligro',
      water: 'Agua',
      vehicle: 'Vehículo',
      other: 'Otro',
    },
    noKey: 'La clave del mapa aún no está configurada en este entorno.',
    noGeo: 'Este dispositivo o navegador no soporta geolocalización GPS.',
    errDenied: 'Permiso de ubicación denegado. Activa el GPS e inténtalo de nuevo.',
    errUnavail: 'Señal GPS no disponible. Intenta al aire libre.',
    errTimeout: 'Tiempo agotado al obtener ubicación. Intenta de nuevo.',
    notice: 'Tus puntos y rutas se guardan localmente en este dispositivo (offline). Sujeto a',
    terms: 'Términos de Google Maps',
    privacy: 'Privacidad Google',
    shareMsg: 'Mi ubicación actual:',
    emptyPrompt: 'Toca «Localizar» o toca el mapa para inspeccionar coordenadas.',
    exported: 'Archivo GPX exportado.',
    importGpx: 'Importar GPX',
    importedGpx: 'GPX importado',
    importError: 'Archivo GPX inválido o vacío.',
    reportBtn: 'Copiar informe',
    reportCopied: '¡Informe copiado!',
    wakeOn: 'Pantalla activa',
    wakeOff: 'Mantener pantalla',
    backToStart: 'Volver al inicio',
    startPoint: 'Inicio de ruta',
    clearAllWp: 'Borrar todo',
    confirmClearWp: '¿Confirmar?',
    cancelLabel: 'Cancelar',
    useCurrentPos: 'Usar pos. actual',
    sigExcellent: 'Excelente',
    sigGood: 'Buena',
    sigFair: 'Media',
    sigWeak: 'Débil',
    magLabel: 'Mag.',
  },
} as const;

function CategoryIcon({ category, className }: { category: WaypointCategory; className?: string }) {
  switch (category) {
    case 'base':
      return <Shield className={className} />;
    case 'rally':
      return <Flag className={className} />;
    case 'danger':
      return <AlertTriangle className={className} />;
    case 'water':
      return <Droplets className={className} />;
    case 'vehicle':
      return <Car className={className} />;
    default:
      return <Bookmark className={className} />;
  }
}

interface CameraControllerProps {
  centerTarget: { lat: number; lng: number; zoom?: number; nonce: number } | null;
  onUserDrag: () => void;
}

const CameraController: React.FC<CameraControllerProps> = ({ centerTarget, onUserDrag }) => {
  const map = useMap();
  const onUserDragRef = useRef(onUserDrag);
  useEffect(() => {
    onUserDragRef.current = onUserDrag;
  }, [onUserDrag]);

  useEffect(() => {
    if (!map || !centerTarget) return;
    map.panTo({ lat: centerTarget.lat, lng: centerTarget.lng });
    if (centerTarget.zoom) {
      map.setZoom(centerTarget.zoom);
    }
  }, [map, centerTarget]);

  useEffect(() => {
    if (!map) return;
    const listener = map.addListener('dragstart', () => {
      onUserDragRef.current();
    });
    return () => {
      listener.remove();
    };
  }, [map]);

  return null;
};

interface MapOverlaysProps {
  lat: number | null;
  lng: number | null;
  accuracyM: number;
  trackPoints: TrackPoint[];
  targetLat: number | null;
  targetLng: number | null;
}

interface CircleInstance {
  setMap: (map: unknown) => void;
  setCenter: (pos: { lat: number; lng: number }) => void;
  setRadius: (r: number) => void;
}

interface PolylineInstance {
  setMap: (map: unknown) => void;
  setPath: (path: Array<{ lat: number; lng: number }>) => void;
}

/** Manages imperative Google Maps overlays (accuracy Circle & Polyline vectors) cleanly in refs. */
const MapOverlays: React.FC<MapOverlaysProps> = ({
  lat,
  lng,
  accuracyM,
  trackPoints,
  targetLat,
  targetLng,
}) => {
  const map = useMap();
  const mapsLib = useMapsLibrary('maps');
  const circleRef = useRef<CircleInstance | null>(null);
  const trackLineRef = useRef<PolylineInstance | null>(null);
  const bearingLineRef = useRef<PolylineInstance | null>(null);

  // Accuracy circle
  useEffect(() => {
    if (!map || !mapsLib) return;
    if (lat === null || lng === null || !Number.isFinite(accuracyM) || accuracyM <= 0) {
      circleRef.current?.setMap(null);
      return;
    }
    if (!circleRef.current) {
      const CircleCtor = (mapsLib as unknown as { Circle: new (opts: Record<string, unknown>) => CircleInstance }).Circle;
      circleRef.current = new CircleCtor({
        map,
        strokeColor: '#38bdf8',
        strokeOpacity: 0.7,
        strokeWeight: 1.5,
        fillColor: '#38bdf8',
        fillOpacity: 0.14,
        clickable: false,
      });
    }
    circleRef.current.setMap(map);
    circleRef.current.setCenter({ lat, lng });
    circleRef.current.setRadius(Math.min(accuracyM, 2000));
  }, [map, mapsLib, lat, lng, accuracyM]);

  // Recorded track polyline
  useEffect(() => {
    if (!map || !mapsLib) return;
    if (trackPoints.length < 2) {
      trackLineRef.current?.setMap(null);
      return;
    }
    if (!trackLineRef.current) {
      const PolylineCtor = (mapsLib as unknown as { Polyline: new (opts: Record<string, unknown>) => PolylineInstance }).Polyline;
      trackLineRef.current = new PolylineCtor({
        map,
        strokeColor: '#f59e0b',
        strokeOpacity: 0.92,
        strokeWeight: 4,
        geodesic: true,
        clickable: false,
      });
    }
    trackLineRef.current.setMap(map);
    trackLineRef.current.setPath(trackPoints.map((p) => ({ lat: p.lat, lng: p.lng })));
  }, [map, mapsLib, trackPoints]);

  // Dashed bearing line from current position to navigation target
  useEffect(() => {
    if (!map || !mapsLib) return;
    if (lat === null || lng === null || targetLat === null || targetLng === null) {
      bearingLineRef.current?.setMap(null);
      return;
    }
    if (!bearingLineRef.current) {
      const PolylineCtor = (mapsLib as unknown as { Polyline: new (opts: Record<string, unknown>) => PolylineInstance }).Polyline;
      bearingLineRef.current = new PolylineCtor({
        map,
        strokeColor: '#ef4444',
        strokeOpacity: 0,
        geodesic: true,
        clickable: false,
        icons: [
          {
            icon: {
              path: 'M 0,-1 0,1',
              strokeOpacity: 0.95,
              strokeColor: '#ef4444',
              scale: 3,
            },
            offset: '0',
            repeat: '12px',
          },
        ],
      });
    }
    bearingLineRef.current.setMap(map);
    bearingLineRef.current.setPath([
      { lat, lng },
      { lat: targetLat, lng: targetLng },
    ]);
  }, [map, mapsLib, lat, lng, targetLat, targetLng]);

  useEffect(() => {
    return () => {
      circleRef.current?.setMap(null);
      trackLineRef.current?.setMap(null);
      bearingLineRef.current?.setMap(null);
    };
  }, []);

  return null;
};

interface WhereAmIToolProps {
  compact?: boolean;
  onOpenRadar?: () => void;
}

export const WhereAmITool: React.FC<WhereAmIToolProps> = ({ compact = false, onOpenRadar }) => {
  const { lang } = useI18n();
  const c = COPY[lang];
  const [feedbackPrefs, setFeedbackPrefs] = useState<FeedbackPrefs>(() => loadFeedbackPrefs());

  useEffect(() => {
    const syncPrefs = () => setFeedbackPrefs(loadFeedbackPrefs());
    window.addEventListener('focus', syncPrefs);
    window.addEventListener('storage', syncPrefs);
    return () => {
      window.removeEventListener('focus', syncPrefs);
      window.removeEventListener('storage', syncPrefs);
    };
  }, []);

  const [reading, setReading] = useState<GeoReading | null>(null);
  const [locating, setLocating] = useState(false);
  const [following, setFollowing] = useState(false);
  const [lockCamera, setLockCamera] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [mapLayer, setMapLayer] = useState<MapLayerId>('hybrid');
  const [activeTab, setActiveTab] = useState<PanelTabId>('coords');
  const [cameraTarget, setCameraTarget] = useState<{
    lat: number;
    lng: number;
    zoom?: number;
    nonce: number;
  } | null>(null);

  // Waypoints & map-click inspector
  const [waypoints, setWaypoints] = useState<SavedWaypoint[]>(loadSavedWaypoints);
  const [inspectedPin, setInspectedPin] = useState<{ lat: number; lng: number } | null>(null);
  const [wpName, setWpName] = useState('');
  const [wpNote, setWpNote] = useState('');
  const [wpCategory, setWpCategory] = useState<WaypointCategory>('rally');
  const [navTarget, setNavTarget] = useState<TargetPoint | null>(null);

  // Track recorder
  const [isRecording, setIsRecording] = useState(false);
  const [trackPoints, setTrackPoints] = useState<TrackPoint[]>([]);
  const [trackNowMs, setTrackNowMs] = useState(() => Date.now());

  // Coordinate Jump input
  const [gotoInput, setGotoInput] = useState('');
  const [gotoError, setGotoError] = useState<string | null>(null);

  // New tactical GPS options
  const [confirmClearWp, setConfirmClearWp] = useState(false);
  const [wakeLockActive, setWakeLockActive] = useState(false);
  const [declinationDeg, setDeclinationDeg] = useState<number>(() => loadMagneticDeclination());
  const wakeLockSupported =
    typeof navigator !== 'undefined' && 'wakeLock' in navigator;

  const watchIdRef = useRef<number | null>(null);
  const hasCenteredRef = useRef(false);
  const lockCameraRef = useRef(true);
  const isRecordingRef = useRef(false);
  const gpxInputRef = useRef<HTMLInputElement | null>(null);
  const wakeLockRef = useRef<{ release: () => Promise<void> } | null>(null);

  useEffect(() => {
    const syncDecl = () => setDeclinationDeg(loadMagneticDeclination());
    window.addEventListener('focus', syncDecl);
    window.addEventListener('storage', syncDecl);
    return () => {
      window.removeEventListener('focus', syncDecl);
      window.removeEventListener('storage', syncDecl);
    };
  }, []);

  useEffect(() => {
    return () => {
      void wakeLockRef.current?.release().catch(() => {});
      wakeLockRef.current = null;
    };
  }, []);

  useEffect(() => {
    lockCameraRef.current = lockCamera;
  }, [lockCamera]);

  useEffect(() => {
    isRecordingRef.current = isRecording;
  }, [isRecording]);

  useEffect(() => {
    if (!isRecording) return;
    const id = window.setInterval(() => setTrackNowMs(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, [isRecording]);

  const showToast = useCallback((msg: string) => {
    setToastMsg(msg);
    window.setTimeout(() => setToastMsg((prev) => (prev === msg ? null : prev)), 2400);
  }, []);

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

  const applyPosition = useCallback((pos: GeolocationPosition, forceRecenter = false) => {
    const next: GeoReading = {
      lat: pos.coords.latitude,
      lng: pos.coords.longitude,
      accuracyM: pos.coords.accuracy,
      altitudeM: typeof pos.coords.altitude === 'number' ? pos.coords.altitude : null,
      headingDeg:
        typeof pos.coords.heading === 'number' && Number.isFinite(pos.coords.heading)
          ? pos.coords.heading
          : null,
      speedMs:
        typeof pos.coords.speed === 'number' && Number.isFinite(pos.coords.speed)
          ? pos.coords.speed
          : null,
      timestampMs: pos.timestamp || Date.now(),
    };
    setReading(next);
    setLocating(false);
    setErrorMsg(null);

    if (forceRecenter || !hasCenteredRef.current || lockCameraRef.current) {
      if (forceRecenter || !hasCenteredRef.current) {
        hasCenteredRef.current = true;
        setCameraTarget({ lat: next.lat, lng: next.lng, zoom: 17, nonce: Date.now() });
      } else if (lockCameraRef.current) {
        setCameraTarget({ lat: next.lat, lng: next.lng, nonce: Date.now() });
      }
    }

    if (isRecordingRef.current) {
      setTrackPoints((prev) => {
        if (prev.length >= MAX_TRACK_POINTS) return prev;
        const last = prev[prev.length - 1];
        if (last) {
          const moved = haversineMeters(last.lat, last.lng, next.lat, next.lng);
          if (moved < 3) return prev;
        }
        return [
          ...prev,
          {
            lat: next.lat,
            lng: next.lng,
            altitudeM: next.altitudeM,
            speedMs: next.speedMs,
            accuracyM: next.accuracyM,
            timestampMs: next.timestampMs,
          },
        ];
      });
    }
  }, []);

  const stopFollow = useCallback(() => {
    if (watchIdRef.current !== null && typeof navigator !== 'undefined' && navigator.geolocation) {
      navigator.geolocation.clearWatch(watchIdRef.current);
      watchIdRef.current = null;
    }
    setFollowing(false);
    setIsRecording(false);
  }, []);

  const locateOnce = useCallback(() => {
    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      setErrorMsg(c.noGeo);
      return;
    }
    setErrorMsg(null);
    setLocating(true);
    setLockCamera(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => applyPosition(pos, true),
      handleGeoError,
      { enableHighAccuracy: true, timeout: 12000, maximumAge: 5000 }
    );
  }, [applyPosition, c.noGeo, handleGeoError]);

  const startFollow = useCallback(
    (recenterNow = false) => {
      if (typeof navigator === 'undefined' || !navigator.geolocation) {
        setErrorMsg(c.noGeo);
        return false;
      }
      if (watchIdRef.current !== null) return true;
      setErrorMsg(null);
      setLocating(true);
      setFollowing(true);
      if (recenterNow) setLockCamera(true);
      watchIdRef.current = navigator.geolocation.watchPosition(
        (pos) => applyPosition(pos, false),
        (err) => {
          stopFollow();
          handleGeoError(err);
        },
        { enableHighAccuracy: true, timeout: 15000, maximumAge: 2500 }
      );
      return true;
    },
    [applyPosition, c.noGeo, handleGeoError, stopFollow]
  );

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

  const handleShare = async (targetLat?: number, targetLng?: number, label?: string) => {
    const lat = targetLat ?? reading?.lat;
    const lng = targetLng ?? reading?.lng;
    if (lat === undefined || lng === undefined) return;
    const url = `https://www.google.com/maps?q=${lat.toFixed(6)},${lng.toFixed(6)}`;
    const text = `${label ? `${label}: ` : `${c.shareMsg} `}${lat.toFixed(6)}, ${lng.toFixed(6)}\n${url}`;
    if (typeof navigator.share === 'function') {
      try {
        await navigator.share({ title: label ?? c.title, text, url });
        return;
      } catch {
        // fallback to clipboard
      }
    }
    await copyValue('share', url);
  };

  const handleMapClick = useCallback((ev: MapMouseEvent) => {
    const ll = ev.detail.latLng;
    if (!ll) return;
    setInspectedPin({ lat: ll.lat, lng: ll.lng });
  }, []);

  const handleSaveWaypoint = (source: 'current' | 'pin') => {
    const lat = source === 'pin' ? inspectedPin?.lat : reading?.lat;
    const lng = source === 'pin' ? inspectedPin?.lng : reading?.lng;
    if (lat === undefined || lng === undefined) return;
    const defaultName = `${c.catLabels[wpCategory]} ${waypoints.length + 1}`;
    const next = addWaypoint(waypoints, {
      name: wpName.trim() || defaultName,
      category: wpCategory,
      lat,
      lng,
      altitudeM: source === 'current' ? (reading?.altitudeM ?? null) : null,
      note: wpNote,
    });
    setWaypoints(next);
    setWpName('');
    setWpNote('');
    if (source === 'pin') setInspectedPin(null);
    setActiveTab('waypoints');
    showToast(`${c.wpSave}: ${next[0].name}`);
  };

  const handleDeleteWaypoint = (id: string) => {
    setWaypoints((prev) => deleteWaypoint(prev, id));
    setNavTarget((prev) => (prev?.waypointId === id ? null : prev));
  };

  const handleToggleTrack = () => {
    if (isRecording) {
      setIsRecording(false);
      return;
    }
    if (!following) {
      const ok = startFollow(false);
      if (!ok) return;
    }
    if (reading && trackPoints.length === 0) {
      setTrackPoints([
        {
          lat: reading.lat,
          lng: reading.lng,
          altitudeM: reading.altitudeM,
          speedMs: reading.speedMs,
          accuracyM: reading.accuracyM,
          timestampMs: Date.now(),
        },
      ]);
    }
    setIsRecording(true);
    setTrackNowMs(Date.now());
  };

  const handleExportGpx = () => {
    const stamp = new Date().toISOString().slice(0, 16).replace(/[:T]/g, '-');
    const xml = buildGpxXml(`PostosPT ${stamp}`, trackPoints, waypoints);
    downloadTextFile(`postospt-gps-${Date.now()}.gpx`, xml, 'application/gpx+xml;charset=utf-8');
    showToast(c.exported);
  };

  const handleImportGpxFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = parseGpxXml(text);
      if (parsed.waypoints.length === 0 && parsed.trackPoints.length === 0) {
        showToast(c.importError);
        return;
      }
      if (parsed.waypoints.length > 0) {
        setWaypoints((prev) => {
          let next = prev;
          for (const wp of parsed.waypoints.slice().reverse()) {
            next = addWaypoint(next, wp);
          }
          return next;
        });
      }
      if (parsed.trackPoints.length > 0) {
        setIsRecording(false);
        setTrackPoints(parsed.trackPoints);
        setLockCamera(false);
        setCameraTarget({
          lat: parsed.trackPoints[0].lat,
          lng: parsed.trackPoints[0].lng,
          zoom: 15,
          nonce: Date.now(),
        });
      } else if (parsed.waypoints.length > 0) {
        setLockCamera(false);
        setCameraTarget({
          lat: parsed.waypoints[0].lat,
          lng: parsed.waypoints[0].lng,
          zoom: 15,
          nonce: Date.now(),
        });
      }
      showToast(
        `${c.importedGpx}: ${parsed.waypoints.length} pts · ${parsed.trackPoints.length} trk`
      );
    } catch {
      showToast(c.importError);
    }
  };

  const handleToggleWakeLock = async () => {
    if (!wakeLockSupported) return;
    try {
      if (wakeLockRef.current) {
        await wakeLockRef.current.release();
        wakeLockRef.current = null;
        setWakeLockActive(false);
        return;
      }
      const wl = await (
        navigator as Navigator & {
          wakeLock: {
            request: (type: 'screen') => Promise<{
              release: () => Promise<void>;
              addEventListener: (ev: string, cb: () => void) => void;
            }>;
          };
        }
      ).wakeLock.request('screen');
      wakeLockRef.current = wl;
      setWakeLockActive(true);
      wl.addEventListener('release', () => {
        wakeLockRef.current = null;
        setWakeLockActive(false);
      });
    } catch {
      setWakeLockActive(false);
    }
  };

  const handleClearAllWaypoints = () => {
    setWaypoints(clearAllWaypoints());
    setNavTarget((prev) => (prev?.waypointId ? null : prev));
    setConfirmClearWp(false);
  };

  const handleNavigateTrackStart = () => {
    if (trackPoints.length === 0) return;
    const start = trackPoints[0];
    setLockCamera(false);
    setNavTarget({
      name: c.startPoint,
      lat: start.lat,
      lng: start.lng,
    });
    setCameraTarget({ lat: start.lat, lng: start.lng, zoom: 16, nonce: Date.now() });
  };

  const handleCopyReport = async () => {
    if (!reading || !mapsHref) return;
    const speedLabel =
      reading.speedMs !== null && reading.speedMs >= 0.3
        ? formatSpeedValue(reading.speedMs, feedbackPrefs.speedUnit)
        : null;
    const report = buildTacticalReport({
      decimal: decimalText,
      dms: dmsText,
      utm: utmText,
      accuracyM: reading.accuracyM,
      altitudeM: reading.altitudeM,
      speedLabel,
      headingDeg: reading.headingDeg !== null && reading.headingDeg >= 0 ? reading.headingDeg : null,
      headingMils:
        reading.headingDeg !== null && reading.headingDeg >= 0
          ? degToNatoMils(reading.headingDeg)
          : null,
      mapsUrl: mapsHref,
      declinationDeg,
    });
    await copyValue('report', report);
    showToast(c.reportCopied);
  };

  const handleGotoSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = parseCoordinateInput(gotoInput);
    if (!parsed) {
      setGotoError(c.gotoInvalid);
      return;
    }
    setGotoError(null);
    setLockCamera(false);
    setNavTarget({
      name: `${parsed.lat.toFixed(4)}, ${parsed.lng.toFixed(4)}`,
      lat: parsed.lat,
      lng: parsed.lng,
    });
    setCameraTarget({ lat: parsed.lat, lng: parsed.lng, zoom: 16, nonce: Date.now() });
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

  const trackStats = useMemo(() => {
    const fallbackElapsed =
      isRecording && trackPoints.length > 0 ? Math.max(0, trackNowMs - trackPoints[0].timestampMs) : 0;
    return computeTrackStats(trackPoints, fallbackElapsed);
  }, [trackPoints, isRecording, trackNowMs]);

  const navInfo = useMemo(() => {
    if (!navTarget || !reading) return null;
    const distM = haversineMeters(reading.lat, reading.lng, navTarget.lat, navTarget.lng);
    const brg = bearingDeg(reading.lat, reading.lng, navTarget.lat, navTarget.lng);
    return {
      distM,
      bearing: brg,
      magBearing: normalizeHeading(brg - declinationDeg),
      back: backAzimuth(brg),
      mils: degToNatoMils(brg),
      eta: formatWalkEta(distM),
    };
  }, [navTarget, reading, declinationDeg]);

  const signalQuality = useMemo(() => {
    if (!reading) return null;
    if (reading.accuracyM <= 10) return { label: c.sigExcellent, dot: 'bg-emerald-400' };
    if (reading.accuracyM <= 25) return { label: c.sigGood, dot: 'bg-sky-400' };
    if (reading.accuracyM <= 50) return { label: c.sigFair, dot: 'bg-amber-400' };
    return { label: c.sigWeak, dot: 'bg-rose-400' };
  }, [reading, c.sigExcellent, c.sigGood, c.sigFair, c.sigWeak]);

  const inspectedUtm = inspectedPin ? latLonToUtm(inspectedPin.lat, inspectedPin.lng) : null;
  const inspectedDist =
    inspectedPin && reading
      ? haversineMeters(reading.lat, reading.lng, inspectedPin.lat, inspectedPin.lng)
      : null;
  const inspectedBearing =
    inspectedPin && reading
      ? bearingDeg(reading.lat, reading.lng, inspectedPin.lat, inspectedPin.lng)
      : null;

  if (!GOOGLE_MAPS_API_KEY) {
    return (
      <section className="rounded-2xl bg-[var(--md-surface-container)] border border-[var(--md-outline-variant)] p-5 flex flex-col gap-2 text-xs text-[var(--md-on-surface)]">
        <div className="inline-flex items-center gap-2 font-bold text-amber-500">
          <AlertTriangle className="w-4 h-4" />
          <span>{c.noKey}</span>
        </div>
      </section>
    );
  }

  return (
    <div className={`flex flex-col ${compact ? 'gap-3' : 'gap-4'}`}>
      {/* Top feedback toast */}
      {toastMsg && (
        <div className="rounded-xl bg-emerald-500/15 border border-emerald-500/40 text-emerald-700 px-3 py-1.5 text-xs font-semibold flex items-center gap-2">
          <Check className="w-3.5 h-3.5 shrink-0" />
          <span>{toastMsg}</span>
        </div>
      )}

      {/* Top action bar */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-col gap-0.5 min-w-0">
          {!compact && (
            <h2 className="text-base sm:text-lg font-bold text-[var(--md-on-surface)] inline-flex items-center gap-2">
              <MapPin className="w-4 h-4 text-[var(--md-primary)]" />
              {c.title}
            </h2>
          )}
          <p className="text-[11px] text-[var(--md-on-surface-variant)] inline-flex flex-wrap items-center gap-1.5">
            {signalQuality && !locating && (
              <span className="inline-flex items-center gap-1 font-semibold text-[var(--md-on-surface)]">
                <span className={`w-2 h-2 rounded-full ${signalQuality.dot}`} />
                {signalQuality.label} (±{Math.round(reading!.accuracyM)} m) ·
              </span>
            )}
            <span>
              {locating
                ? c.locating
                : isRecording
                  ? `${c.liveOn} · ${formatDistance(trackStats.distanceM)} · ${formatDuration(trackStats.elapsedMs)}`
                  : following
                    ? c.liveOn
                    : reading
                      ? c.active
                      : c.subtitle}
            </span>
          </p>
        </div>

        <input
          ref={gpxInputRef}
          type="file"
          accept=".gpx,application/gpx+xml,text/xml"
          onChange={(e) => void handleImportGpxFile(e)}
          className="hidden"
          aria-hidden="true"
        />

        <div className="flex flex-wrap items-center gap-1.5">
          {wakeLockSupported && (
            <button
              type="button"
              onClick={() => void handleToggleWakeLock()}
              title={wakeLockActive ? c.wakeOn : c.wakeOff}
              className={`min-h-[34px] px-2.5 rounded-xl border text-xs font-semibold inline-flex items-center gap-1 cursor-pointer transition-colors ${
                wakeLockActive
                  ? 'bg-[#f2cc4d]/20 border-[#f2cc4d]/60 text-[#f2cc4d]'
                  : 'bg-[var(--md-surface-container-low)] border-[var(--md-outline-variant)] text-[var(--md-on-surface-variant)] hover:text-[var(--md-on-surface)]'
              }`}
            >
              <Sun className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">{wakeLockActive ? c.wakeOn : c.wakeOff}</span>
            </button>
          )}
          <button
            type="button"
            onClick={locateOnce}
            disabled={locating}
            className="min-h-[34px] px-3 rounded-xl bg-[var(--md-primary)] text-[var(--md-on-primary)] text-xs font-bold inline-flex items-center gap-1.5 disabled:opacity-60 cursor-pointer"
          >
            <LocateFixed className={`w-3.5 h-3.5 ${locating ? 'animate-spin' : ''}`} />
            {c.locateNow}
          </button>
          {following ? (
            <button
              type="button"
              onClick={stopFollow}
              className="min-h-[34px] px-3 rounded-xl bg-amber-500 text-slate-950 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Pause className="w-3.5 h-3.5" />
              {c.stopFollow}
            </button>
          ) : (
            <button
              type="button"
              onClick={() => void startFollow(true)}
              className="min-h-[34px] px-3 rounded-xl bg-[var(--md-surface-container-low)] border border-[var(--md-outline-variant)] text-[var(--md-on-surface)] text-xs font-semibold inline-flex items-center gap-1.5 hover:border-[var(--md-primary)] cursor-pointer"
            >
              <Play className="w-3.5 h-3.5 text-emerald-500" />
              {c.follow}
            </button>
          )}
        </div>
      </div>

      {errorMsg && (
        <div className="rounded-xl bg-red-500/15 border border-red-500/40 text-red-500 px-3 py-2 text-xs font-semibold flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Active Navigation Banner */}
      {navTarget && navInfo && (
        <div className="rounded-2xl bg-[var(--md-surface-container)] border border-red-500/50 px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2 shadow-sm">
          <div className="min-w-0 flex flex-col gap-0.5">
            <div className="text-[11px] font-bold text-red-500 inline-flex items-center gap-1.5 truncate">
              <Navigation className="w-3.5 h-3.5 shrink-0" />
              <span className="truncate">
                {c.navTitle}: {navTarget.name}
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-x-3 gap-y-0.5 text-[11px] text-[var(--md-on-surface)] font-mono">
              <span>
                <strong className="text-[var(--md-on-surface-variant)] font-sans">{c.navDist}:</strong>{' '}
                {formatDistance(navInfo.distM)}
              </span>
              <span>
                <strong className="text-[var(--md-on-surface-variant)] font-sans">{c.navBearing}:</strong>{' '}
                {Math.round(navInfo.bearing)}° / {navInfo.mils} mils
              </span>
              {declinationDeg !== 0 && (
                <span>
                  <strong className="text-[var(--md-on-surface-variant)] font-sans">{c.magLabel}:</strong>{' '}
                  {Math.round(navInfo.magBearing)}°
                </span>
              )}
              <span>
                <strong className="text-[var(--md-on-surface-variant)] font-sans">{c.navBack}:</strong>{' '}
                {Math.round(navInfo.back)}°
              </span>
              <span>
                <strong className="text-[var(--md-on-surface-variant)] font-sans">{c.navEta}:</strong>{' '}
                {navInfo.eta}
              </span>
            </div>
          </div>
          <div className="flex items-center gap-1.5">
            <a
              href={`https://www.google.com/maps/dir/?api=1&destination=${navTarget.lat},${navTarget.lng}&travelmode=walking`}
              target="_blank"
              rel="noopener noreferrer"
              className="px-2.5 py-1.5 rounded-lg bg-sky-600 text-white text-[11px] font-bold inline-flex items-center gap-1"
            >
              <ExternalLink className="w-3 h-3" />
              {c.openMaps}
            </a>
            <button
              type="button"
              onClick={() => setNavTarget(null)}
              className="p-1.5 rounded-lg bg-[var(--md-surface-container-low)] border border-[var(--md-outline-variant)] text-[var(--md-on-surface-variant)] hover:text-red-500 cursor-pointer"
              title={c.wpCancelNav}
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* Map container with explicit height */}
      <div className="rounded-2xl overflow-hidden border border-[var(--md-outline-variant)] bg-[#1d3954] relative">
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
          <div className="pointer-events-auto inline-flex items-center gap-1.5">
            {following && (
              <button
                type="button"
                onClick={() => setLockCamera((prev) => !prev)}
                className={`px-2 py-1.5 rounded-xl border text-[11px] font-bold inline-flex items-center gap-1 shadow-lg cursor-pointer backdrop-blur-md ${
                  lockCamera
                    ? 'bg-[#f2cc4d] text-[#26496b] border-[#f2cc4d]'
                    : 'bg-[#26496b]/92 text-white border-[#74b4ed]/40'
                }`}
                title={lockCamera ? c.camLocked : c.camFree}
              >
                {lockCamera ? <Lock className="w-3 h-3" /> : <LockOpen className="w-3 h-3" />}
                <span className="hidden sm:inline">{lockCamera ? c.camLocked : c.camFree}</span>
              </button>
            )}
            {reading && (
              <button
                type="button"
                onClick={() => {
                  setLockCamera(true);
                  setCameraTarget({ lat: reading.lat, lng: reading.lng, zoom: 17, nonce: Date.now() });
                }}
                className="px-2.5 py-1.5 rounded-xl bg-[#26496b]/92 border border-[#74b4ed]/40 text-white text-[11px] font-bold inline-flex items-center gap-1 shadow-lg cursor-pointer hover:border-[#f2cc4d]"
              >
                <Crosshair className="w-3.5 h-3.5 text-[#f2cc4d]" />
                {c.center}
              </button>
            )}
          </div>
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
              onClick={handleMapClick}
              internalUsageAttributionIds={['gmp_mcp_codeassist_v1_aistudio']}
            >
              <CameraController
                centerTarget={cameraTarget}
                onUserDrag={() => setLockCamera(false)}
              />
              <MapOverlays
                lat={reading?.lat ?? null}
                lng={reading?.lng ?? null}
                accuracyM={reading?.accuracyM ?? 0}
                trackPoints={trackPoints}
                targetLat={navTarget?.lat ?? null}
                targetLng={navTarget?.lng ?? null}
              />

              {/* Current user marker with heading arrow when moving */}
              {reading && (
                <AdvancedMarker
                  position={{ lat: reading.lat, lng: reading.lng }}
                  title={c.title}
                  zIndex={60}
                >
                  <div className="relative flex items-center justify-center">
                    <span className="absolute w-10 h-10 rounded-full bg-[#f2cc4d]/30 animate-ping" />
                    {reading.headingDeg !== null && reading.speedMs !== null && reading.speedMs >= 0.6 && (
                      <div
                        className="absolute w-9 h-9 flex items-start justify-center pointer-events-none"
                        style={{ transform: `rotate(${reading.headingDeg}deg)` }}
                      >
                        <div className="w-0 h-0 border-l-[5px] border-l-transparent border-r-[5px] border-r-transparent border-b-[9px] border-b-[#f2cc4d] -mt-1.5 drop-shadow" />
                      </div>
                    )}
                    <div className="relative w-5 h-5 rounded-full bg-[#f2cc4d] border-2 border-[#26496b] shadow-xl flex items-center justify-center">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#26496b]" />
                    </div>
                  </div>
                </AdvancedMarker>
              )}

              {/* Saved waypoint markers */}
              {waypoints.map((wp) => {
                const isTarget = navTarget?.waypointId === wp.id;
                return (
                  <AdvancedMarker
                    key={wp.id}
                    position={{ lat: wp.lat, lng: wp.lng }}
                    title={wp.name}
                    zIndex={isTarget ? 55 : 35}
                    onClick={() =>
                      setNavTarget({ name: wp.name, lat: wp.lat, lng: wp.lng, waypointId: wp.id })
                    }
                  >
                    <div className="flex flex-col items-center cursor-pointer select-none">
                      <div
                        className={`px-1.5 py-0.5 rounded-full text-[10px] font-bold text-white shadow-lg border whitespace-nowrap inline-flex items-center gap-1 ${
                          isTarget ? 'ring-2 ring-white scale-110' : ''
                        }`}
                        style={{
                          backgroundColor: WAYPOINT_COLORS[wp.category],
                          borderColor: isTarget ? '#fff' : 'rgba(15,23,42,0.55)',
                        }}
                      >
                        <CategoryIcon category={wp.category} className="w-2.5 h-2.5" />
                        <span>{wp.name}</span>
                      </div>
                      <div
                        className="w-0 h-0 border-l-[4px] border-r-[4px] border-t-[5px] border-l-transparent border-r-transparent -mt-[1px]"
                        style={{ borderTopColor: WAYPOINT_COLORS[wp.category] }}
                      />
                    </div>
                  </AdvancedMarker>
                );
              })}

              {/* Inspected tapped pin */}
              {inspectedPin && (
                <AdvancedMarker
                  position={{ lat: inspectedPin.lat, lng: inspectedPin.lng }}
                  title={c.inspectedPin}
                  zIndex={58}
                >
                  <div className="w-5 h-5 rounded-full bg-red-500 border-2 border-white shadow-lg flex items-center justify-center">
                    <span className="w-1.5 h-1.5 rounded-full bg-white" />
                  </div>
                </AdvancedMarker>
              )}
            </GoogleMap>
          </APIProvider>
        </div>

        {/* Floating inspected pin card when user taps anywhere on the map */}
        {inspectedPin && (
          <div className="absolute bottom-2.5 left-2.5 right-2.5 sm:left-auto sm:w-[320px] z-10 rounded-xl bg-[#102030]/92 border border-[#74b4ed]/45 backdrop-blur-md p-2.5 text-white shadow-xl flex flex-col gap-1.5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] font-bold text-[#f2cc4d] inline-flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5" />
                {c.inspectedPin}
              </span>
              <button
                type="button"
                onClick={() => setInspectedPin(null)}
                className="p-0.5 text-slate-300 hover:text-white cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
            <div className="font-mono text-[11px] text-slate-100">
              {inspectedPin.lat.toFixed(6)}, {inspectedPin.lng.toFixed(6)}
            </div>
            {inspectedUtm && (
              <div className="font-mono text-[10px] text-[#8cbeeb]">
                UTM {inspectedUtm.zone}{inspectedUtm.band} {inspectedUtm.easting} E {inspectedUtm.northing} N
              </div>
            )}
            {inspectedDist !== null && inspectedBearing !== null && (
              <div className="text-[10.5px] text-emerald-300 font-semibold">
                {formatDistance(inspectedDist)} · {Math.round(inspectedBearing)}° /{' '}
                {degToNatoMils(inspectedBearing)} mils
              </div>
            )}
            <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
              <button
                type="button"
                onClick={() => {
                  setNavTarget({
                    name: `${inspectedPin.lat.toFixed(4)}, ${inspectedPin.lng.toFixed(4)}`,
                    lat: inspectedPin.lat,
                    lng: inspectedPin.lng,
                  });
                }}
                className="px-2 py-1 rounded-lg bg-red-600 text-white text-[10.5px] font-bold inline-flex items-center gap-1 cursor-pointer"
              >
                <Navigation className="w-3 h-3" />
                {c.wpNavigate}
              </button>
              <button
                type="button"
                onClick={() => {
                  setActiveTab('waypoints');
                  handleSaveWaypoint('pin');
                }}
                className="px-2 py-1 rounded-lg bg-[#f2cc4d] text-[#102030] text-[10.5px] font-bold inline-flex items-center gap-1 cursor-pointer"
              >
                <BookmarkPlus className="w-3 h-3" />
                {c.wpSave}
              </button>
              <button
                type="button"
                onClick={() =>
                  void copyValue('pin', `${inspectedPin.lat.toFixed(6)}, ${inspectedPin.lng.toFixed(6)}`)
                }
                className="px-2 py-1 rounded-lg bg-[#26496b] text-white text-[10.5px] font-semibold cursor-pointer"
              >
                {copiedKey === 'pin' ? c.copied : c.copy}
              </button>
            </div>
          </div>
        )}

        {!reading && !locating && !inspectedPin && (
          <div className="absolute bottom-3 left-3 right-3 pointer-events-none">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-[#26496b]/92 border border-[#74b4ed]/40 text-xs text-slate-100 shadow-lg">
              <Compass className="w-4 h-4 text-[#f2cc4d] shrink-0" />
              <span>{c.emptyPrompt}</span>
            </div>
          </div>
        )}
      </div>

      {/* Mode tabs (Coords / Waypoints / Track / Go To) */}
      <div className="flex flex-wrap items-center gap-1 p-1 rounded-xl bg-[var(--md-surface-container-low)] border border-[var(--md-outline-variant)]">
        {(
          [
            { id: 'coords', label: c.tabCoords, icon: Crosshair },
            { id: 'waypoints', label: `${c.tabWaypoints} (${waypoints.length})`, icon: Bookmark },
            { id: 'track', label: c.tabTrack, icon: Route },
            { id: 'goto', label: c.tabGoto, icon: Search },
          ] as const
        ).map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`flex-1 min-w-[74px] min-h-[32px] px-2 rounded-lg text-[11px] font-bold inline-flex items-center justify-center gap-1 cursor-pointer transition-colors ${
                active
                  ? 'bg-[var(--md-primary)] text-[var(--md-on-primary)]'
                  : 'text-[var(--md-on-surface-variant)] hover:text-[var(--md-on-surface)]'
              }`}
            >
              <Icon className="w-3.5 h-3.5 shrink-0" />
              <span className="truncate">{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* TAB: Coordinates & Metrics */}
      {activeTab === 'coords' && (
        <div className="flex flex-col gap-2.5">
          {reading ? (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                {(() => {
                  const pref = feedbackPrefs.defaultCoordFormat ?? 'wgs84';
                  const cards: Array<{
                    id: 'wgs84' | 'dms' | 'utm';
                    label: string;
                    copyKey: string;
                    value: string;
                    monoClass: string;
                  }> = [
                    {
                      id: 'wgs84',
                      label: 'WGS84',
                      copyKey: 'dec',
                      value: decimalText,
                      monoClass: 'text-xs',
                    },
                    {
                      id: 'dms',
                      label: 'DMS',
                      copyKey: 'dms',
                      value: dmsText,
                      monoClass: 'text-[11px]',
                    },
                    ...(utm
                      ? [
                          {
                            id: 'utm' as const,
                            label: 'UTM',
                            copyKey: 'utm',
                            value: utmText,
                            monoClass: 'text-[11px]',
                          },
                        ]
                      : []),
                  ];
                  const ordered = [
                    ...cards.filter((item) => item.id === pref),
                    ...cards.filter((item) => item.id !== pref),
                  ];
                  return ordered.map((item) => {
                    const isPref = item.id === pref;
                    return (
                      <div
                        key={item.id}
                        className={`rounded-xl bg-[var(--md-surface-container-low)] border px-3 py-2 flex items-center justify-between gap-2 ${
                          isPref
                            ? 'border-[var(--md-primary)]/70 ring-1 ring-[var(--md-primary)]/30'
                            : 'border-[var(--md-outline-variant)]'
                        }`}
                      >
                        <div className="min-w-0">
                          <div className="text-[10px] uppercase tracking-wider text-[var(--md-on-surface-variant)] inline-flex items-center gap-1">
                            <span>{item.label}</span>
                            {isPref && (
                              <span className="text-[9px] font-bold text-[var(--md-primary)]">★</span>
                            )}
                          </div>
                          <div
                            className={`font-mono ${item.monoClass} font-bold truncate ${
                              isPref ? 'text-[var(--md-primary)]' : 'text-[var(--md-on-surface)]'
                            }`}
                          >
                            {item.value}
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => void copyValue(item.copyKey, item.value)}
                          className="p-1.5 rounded-lg bg-[var(--md-surface-container-high)] text-[var(--md-on-surface)] shrink-0 cursor-pointer"
                          title={c.copy}
                        >
                          {copiedKey === item.copyKey ? (
                            <Check className="w-3.5 h-3.5 text-emerald-500" />
                          ) : (
                            <Copy className="w-3.5 h-3.5" />
                          )}
                        </button>
                      </div>
                    );
                  });
                })()}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-[var(--md-on-surface-variant)]">
                <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
                  <span className="inline-flex items-center gap-1">
                    <Navigation className="w-3 h-3 text-emerald-500" />
                    <strong>{c.accuracy}:</strong> ±{Math.round(reading.accuracyM)} m
                  </span>
                  {reading.altitudeM !== null && (
                    <span>
                      <strong>{c.altitude}:</strong> {Math.round(reading.altitudeM)} m
                    </span>
                  )}
                  {reading.speedMs !== null && reading.speedMs >= 0.3 && (
                    <span>
                      <strong>{c.speed}:</strong>{' '}
                      {formatSpeedValue(reading.speedMs, feedbackPrefs.speedUnit)}
                    </span>
                  )}
                  {reading.headingDeg !== null && reading.headingDeg >= 0 && (
                    <span>
                      <strong>{c.heading}:</strong> {Math.round(reading.headingDeg)}° /{' '}
                      {degToNatoMils(reading.headingDeg)} mils
                    </span>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => void handleCopyReport()}
                  className="min-h-[30px] px-2.5 rounded-lg bg-[var(--md-surface-container-low)] border border-[var(--md-outline-variant)] hover:border-[var(--md-primary)] text-[11px] font-bold text-[var(--md-on-surface)] inline-flex items-center gap-1.5 cursor-pointer"
                >
                  {copiedKey === 'report' ? (
                    <Check className="w-3.5 h-3.5 text-emerald-400" />
                  ) : (
                    <FileText className="w-3.5 h-3.5 text-[var(--md-primary)]" />
                  )}
                  {copiedKey === 'report' ? c.copied : c.reportBtn}
                </button>
              </div>
            </>
          ) : (
            <p className="text-xs text-[var(--md-on-surface-variant)]">{c.tapTip}</p>
          )}
        </div>
      )}

      {/* TAB: Saved Waypoints */}
      {activeTab === 'waypoints' && (
        <div className="flex flex-col gap-2.5">
          <div className="rounded-xl bg-[var(--md-surface-container-low)] border border-[var(--md-outline-variant)] p-3 flex flex-col gap-2">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <input
                type="text"
                maxLength={48}
                value={wpName}
                onChange={(e) => setWpName(e.target.value)}
                placeholder={c.wpNamePlaceholder}
                className="min-h-[36px] px-2.5 rounded-lg bg-[var(--md-surface)] border border-[var(--md-outline-variant)] text-xs text-[var(--md-on-surface)] focus:outline-none focus:border-[var(--md-primary)]"
              />
              <input
                type="text"
                maxLength={120}
                value={wpNote}
                onChange={(e) => setWpNote(e.target.value)}
                placeholder={c.wpNotePlaceholder}
                className="min-h-[36px] px-2.5 rounded-lg bg-[var(--md-surface)] border border-[var(--md-outline-variant)] text-xs text-[var(--md-on-surface)] focus:outline-none focus:border-[var(--md-primary)]"
              />
            </div>
            <div className="flex flex-wrap items-center gap-1.5">
              {(['rally', 'base', 'vehicle', 'water', 'danger', 'other'] as const).map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setWpCategory(cat)}
                  className={`px-2 py-1 rounded-lg text-[10.5px] font-bold border inline-flex items-center gap-1 cursor-pointer ${
                    wpCategory === cat
                      ? 'text-white border-transparent'
                      : 'bg-[var(--md-surface)] border-[var(--md-outline-variant)] text-[var(--md-on-surface-variant)]'
                  }`}
                  style={wpCategory === cat ? { backgroundColor: WAYPOINT_COLORS[cat] } : undefined}
                >
                  <CategoryIcon category={cat} className="w-3 h-3" />
                  {c.catLabels[cat]}
                </button>
              ))}
            </div>
            <div className="flex flex-wrap items-center gap-2 pt-0.5">
              <button
                type="button"
                disabled={!reading}
                onClick={() => handleSaveWaypoint('current')}
                className="min-h-[34px] px-3 rounded-lg bg-[var(--md-primary)] text-[var(--md-on-primary)] text-xs font-bold inline-flex items-center gap-1.5 disabled:opacity-45 cursor-pointer"
              >
                <BookmarkPlus className="w-3.5 h-3.5" />
                {c.saveHere}
              </button>
              {inspectedPin && (
                <button
                  type="button"
                  onClick={() => handleSaveWaypoint('pin')}
                  className="min-h-[34px] px-3 rounded-lg bg-red-600 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <MapPin className="w-3.5 h-3.5" />
                  {c.saveMapPin}
                </button>
              )}
              <button
                type="button"
                onClick={() => gpxInputRef.current?.click()}
                className="min-h-[34px] px-2.5 rounded-lg bg-[var(--md-surface)] border border-[var(--md-outline-variant)] text-[var(--md-on-surface)] text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Upload className="w-3.5 h-3.5 text-[var(--md-primary)]" />
                {c.importGpx}
              </button>
              {waypoints.length > 0 && (
                <>
                  <button
                    type="button"
                    onClick={handleExportGpx}
                    className="min-h-[34px] px-2.5 rounded-lg bg-[var(--md-surface)] border border-[var(--md-outline-variant)] text-[var(--md-on-surface)] text-xs font-semibold inline-flex items-center gap-1.5 ml-auto cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" />
                    {c.trackExport}
                  </button>
                  {confirmClearWp ? (
                    <div className="inline-flex items-center gap-1">
                      <button
                        type="button"
                        onClick={handleClearAllWaypoints}
                        className="min-h-[34px] px-2.5 rounded-lg bg-rose-600 text-white text-xs font-bold cursor-pointer"
                      >
                        {c.confirmClearWp}
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmClearWp(false)}
                        className="min-h-[34px] px-2 rounded-lg bg-[var(--md-surface)] border border-[var(--md-outline-variant)] text-[var(--md-on-surface-variant)] text-xs font-semibold cursor-pointer"
                      >
                        {c.cancelLabel}
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmClearWp(true)}
                      className="min-h-[34px] px-2.5 rounded-lg bg-[var(--md-surface)] border border-[var(--md-outline-variant)] text-[var(--md-on-surface-variant)] hover:text-rose-400 text-xs font-semibold inline-flex items-center gap-1 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span className="hidden sm:inline">{c.clearAllWp}</span>
                    </button>
                  )}
                </>
              )}
            </div>
          </div>

          {waypoints.length === 0 ? (
            <p className="text-xs text-[var(--md-on-surface-variant)] px-1">{c.wpEmpty}</p>
          ) : (
            <div className="flex flex-col gap-1.5 max-h-[240px] overflow-y-auto pr-0.5">
              {waypoints.map((wp) => {
                const dist = reading ? haversineMeters(reading.lat, reading.lng, wp.lat, wp.lng) : null;
                const brg = reading ? bearingDeg(reading.lat, reading.lng, wp.lat, wp.lng) : null;
                const isTarget = navTarget?.waypointId === wp.id;
                return (
                  <div
                    key={wp.id}
                    className={`rounded-xl border px-3 py-2 flex items-center justify-between gap-2 ${
                      isTarget
                        ? 'bg-red-500/10 border-red-500/50'
                        : 'bg-[var(--md-surface-container-low)] border-[var(--md-outline-variant)]'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => {
                        setLockCamera(false);
                        setCameraTarget({ lat: wp.lat, lng: wp.lng, zoom: 17, nonce: Date.now() });
                      }}
                      className="flex-1 min-w-0 text-left flex items-start gap-2 cursor-pointer"
                    >
                      <span
                        className="mt-0.5 w-6 h-6 rounded-lg text-white flex items-center justify-center shrink-0"
                        style={{ backgroundColor: WAYPOINT_COLORS[wp.category] }}
                      >
                        <CategoryIcon category={wp.category} className="w-3.5 h-3.5" />
                      </span>
                      <div className="min-w-0">
                        <div className="text-xs font-bold text-[var(--md-on-surface)] truncate">
                          {wp.name}
                        </div>
                        <div className="text-[10.5px] text-[var(--md-on-surface-variant)] font-mono flex flex-wrap gap-x-2">
                          {dist !== null && brg !== null ? (
                            <span>
                              {formatDistance(dist)} · {Math.round(brg)}° / {degToNatoMils(brg)} mils
                            </span>
                          ) : (
                            <span>
                              {wp.lat.toFixed(5)}, {wp.lng.toFixed(5)}
                            </span>
                          )}
                        </div>
                        {wp.note && (
                          <div className="text-[10.5px] italic text-[var(--md-on-surface-variant)] truncate">
                            {wp.note}
                          </div>
                        )}
                      </div>
                    </button>
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() =>
                          setNavTarget((prev) =>
                            prev?.waypointId === wp.id
                              ? null
                              : { name: wp.name, lat: wp.lat, lng: wp.lng, waypointId: wp.id }
                          )
                        }
                        className={`p-1.5 rounded-lg border cursor-pointer ${
                          isTarget
                            ? 'bg-red-600 text-white border-red-600'
                            : 'bg-[var(--md-surface)] border-[var(--md-outline-variant)] text-[var(--md-on-surface)] hover:border-red-500'
                        }`}
                        title={isTarget ? c.wpCancelNav : c.wpNavigate}
                      >
                        <Navigation className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteWaypoint(wp.id)}
                        className="p-1.5 rounded-lg bg-[var(--md-surface)] border border-[var(--md-outline-variant)] text-[var(--md-on-surface-variant)] hover:text-red-500 cursor-pointer"
                        title={c.wpDelete}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* TAB: Track Recorder & GPX Export */}
      {activeTab === 'track' && (
        <div className="rounded-xl bg-[var(--md-surface-container-low)] border border-[var(--md-outline-variant)] p-3 flex flex-col gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleToggleTrack}
              className={`min-h-[36px] px-3.5 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer ${
                isRecording
                  ? 'bg-amber-500 text-slate-950'
                  : 'bg-emerald-600 text-white'
              }`}
            >
              {isRecording ? (
                <>
                  <Pause className="w-3.5 h-3.5" />
                  {c.trackPause}
                </>
              ) : (
                <>
                  <Play className="w-3.5 h-3.5" />
                  {trackPoints.length > 0 ? c.trackResume : c.trackStart}
                </>
              )}
            </button>
            <button
              type="button"
              onClick={() => gpxInputRef.current?.click()}
              className="min-h-[36px] px-3 rounded-xl bg-[var(--md-surface)] border border-[var(--md-outline-variant)] text-[var(--md-on-surface)] text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Upload className="w-3.5 h-3.5 text-[var(--md-primary)]" />
              {c.importGpx}
            </button>
            <button
              type="button"
              disabled={trackPoints.length === 0 && waypoints.length === 0}
              onClick={handleExportGpx}
              className="min-h-[36px] px-3 rounded-xl bg-[var(--md-surface)] border border-[var(--md-outline-variant)] text-[var(--md-on-surface)] text-xs font-bold inline-flex items-center gap-1.5 disabled:opacity-45 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              {c.trackExport}
            </button>
            {trackPoints.length > 0 && (
              <>
                <button
                  type="button"
                  onClick={handleNavigateTrackStart}
                  className="min-h-[36px] px-3 rounded-xl bg-sky-600/20 border border-sky-400/50 text-sky-200 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <CornerUpLeft className="w-3.5 h-3.5" />
                  {c.backToStart}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setIsRecording(false);
                    setTrackPoints([]);
                  }}
                  className="min-h-[36px] px-2.5 rounded-xl bg-[var(--md-surface)] border border-[var(--md-outline-variant)] text-[var(--md-on-surface-variant)] hover:text-red-500 text-xs font-semibold inline-flex items-center gap-1 ml-auto cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  {c.trackClear}
                </button>
              </>
            )}
          </div>

          <div className="grid grid-cols-3 sm:grid-cols-6 gap-2 text-center">
            {[
              { label: c.trackDistance, value: formatDistance(trackStats.distanceM) },
              { label: c.trackTime, value: formatDuration(trackStats.elapsedMs) },
              { label: c.trackAvg, value: `${trackStats.avgSpeedKmh.toFixed(1)} km/h` },
              { label: c.trackMax, value: `${trackStats.maxSpeedKmh.toFixed(1)} km/h` },
              { label: c.trackGain, value: `+${Math.round(trackStats.elevationGainM)} m` },
              { label: c.trackLoss, value: `-${Math.round(trackStats.elevationLossM)} m` },
            ].map((stat) => (
              <div
                key={stat.label}
                className="rounded-lg bg-[var(--md-surface)] border border-[var(--md-outline-variant)] py-1.5 px-1"
              >
                <div className="font-mono text-xs font-bold text-[var(--md-on-surface)] tabular-nums">
                  {stat.value}
                </div>
                <div className="text-[9.5px] text-[var(--md-on-surface-variant)] uppercase tracking-wider">
                  {stat.label}
                </div>
              </div>
            ))}
          </div>

          <p className="text-[10.5px] text-[var(--md-on-surface-variant)]">
            {trackPoints.length > 0
              ? `${trackPoints.length} ${c.trackPoints} · ${c.trackHint}`
              : c.trackHint}
          </p>
        </div>
      )}

      {/* TAB: Coordinate Jump / Go To */}
      {activeTab === 'goto' && (
        <form
          onSubmit={handleGotoSubmit}
          className="rounded-xl bg-[var(--md-surface-container-low)] border border-[var(--md-outline-variant)] p-3 flex flex-col gap-2"
        >
          <div className="flex flex-col sm:flex-row gap-2">
            <input
              type="text"
              value={gotoInput}
              onChange={(e) => {
                setGotoInput(e.target.value);
                if (gotoError) setGotoError(null);
              }}
              placeholder={c.gotoPlaceholder}
              className="flex-1 min-h-[38px] px-3 rounded-lg bg-[var(--md-surface)] border border-[var(--md-outline-variant)] font-mono text-xs text-[var(--md-on-surface)] focus:outline-none focus:border-[var(--md-primary)]"
            />
            <button
              type="submit"
              className="min-h-[38px] px-4 rounded-lg bg-[var(--md-primary)] text-[var(--md-on-primary)] text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Navigation className="w-3.5 h-3.5" />
              {c.gotoBtn}
            </button>
            {reading && (
              <button
                type="button"
                onClick={() => {
                  setGotoInput(decimalText);
                  setGotoError(null);
                }}
                className="min-h-[38px] px-3 rounded-lg bg-[var(--md-surface)] border border-[var(--md-outline-variant)] text-[var(--md-on-surface)] text-xs font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Crosshair className="w-3.5 h-3.5 text-[var(--md-primary)]" />
                {c.useCurrentPos}
              </button>
            )}
          </div>
          {gotoError && <p className="text-[11px] font-semibold text-red-500">{gotoError}</p>}
          <p className="text-[10.5px] text-[var(--md-on-surface-variant)]">{c.tapTip}</p>
        </form>
      )}

      {/* Action buttons */}
      <div className="flex flex-wrap items-center gap-2">
        {reading && (
          <>
            <button
              type="button"
              onClick={() => void handleShare()}
              className="min-h-[36px] px-3.5 rounded-xl bg-[var(--md-primary)] text-[var(--md-on-primary)] text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
            >
              {copiedKey === 'share' ? <Check className="w-3.5 h-3.5" /> : <Share2 className="w-3.5 h-3.5" />}
              {copiedKey === 'share' ? c.copied : c.share}
            </button>
            {mapsHref && (
              <a
                href={mapsHref}
                target="_blank"
                rel="noopener noreferrer"
                className="min-h-[36px] px-3.5 rounded-xl bg-[var(--md-surface-container-low)] border border-[var(--md-outline-variant)] text-[var(--md-on-surface)] text-xs font-semibold inline-flex items-center gap-1.5 hover:border-[var(--md-primary)]"
              >
                <ExternalLink className="w-3.5 h-3.5 text-[var(--md-primary)]" />
                {c.openMaps}
              </a>
            )}
          </>
        )}
        {onOpenRadar && (
          <button
            type="button"
            onClick={onOpenRadar}
            className="min-h-[36px] px-3.5 rounded-xl bg-[var(--md-surface-container-low)] border border-[var(--md-primary)]/50 text-[var(--md-primary)] text-xs font-bold inline-flex items-center gap-1.5 hover:bg-[var(--md-surface-container-high)] cursor-pointer ml-auto"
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
          className="underline text-[var(--md-primary)]"
        >
          {c.terms}
        </a>{' '}
        &{' '}
        <a
          href="https://policies.google.com/privacy?utm_campaign=gmp_mcp_codeassist_v1_aistudio"
          target="_blank"
          rel="noopener noreferrer"
          className="underline text-[var(--md-primary)]"
        >
          {c.privacy}
        </a>
        .
      </p>
    </div>
  );
};
