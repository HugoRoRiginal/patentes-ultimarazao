import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  APIProvider,
  AdvancedMarker,
  InfoWindow,
  Map as GoogleMap,
  useAdvancedMarkerRef,
  useMap,
  useMapsLibrary,
} from '@vis.gl/react-google-maps';
import type { User } from 'firebase/auth';
import {
  AlertTriangle,
  Check,
  Compass,
  Copy,
  Crosshair,
  ExternalLink,
  Layers,
  Lock,
  LogIn,
  LogOut,
  MapPin,
  Navigation,
  Pause,
  Play,
  Plus,
  Radio,
  ShieldAlert,
  Trash2,
  Unlock,
  UserMinus,
  Users,
} from 'lucide-react';
import { APP_OFFICIAL_URL } from '../../data/community';
import { useI18n } from '../../i18n/I18nContext';
import { backAzimuth } from '../../utils/compassMath';
import { addWaypoint, formatWalkEta, loadSavedWaypoints } from '../../utils/gpsStorage';
import { RadarGpsMiniGuide } from './RadarGpsMiniGuide';
import {
  bearingDeg,
  createGpsRoom,
  degToNatoMils,
  deleteGpsRoom,
  formatDistance,
  formatRelativeAge,
  GPS_WRITE_MIN_DISTANCE_M,
  GPS_WRITE_MIN_INTERVAL_MS,
  haversineMeters,
  isValidRoomCode,
  joinGpsRoom,
  leaveGpsRoom,
  loadLastGpsProfile,
  loadRecentGpsRooms,
  MAX_CALLSIGN_LEN,
  MAX_NOTE_LEN,
  MAX_ROLE_LEN,
  MAX_ROOM_NAME_LEN,
  MEMBER_STALE_MS,
  normalizeRoomCode,
  removeGpsMember,
  removeRecentGpsRoom,
  setGpsRoomStatus,
  signInGpsUser,
  signOutGpsUser,
  subscribeGpsAuth,
  subscribeGpsMembers,
  subscribeGpsRoom,
  updateMyGpsPosition,
  updateMyGpsProfile,
  type GpsMember,
  type GpsMemberStatus,
  type GpsRoom,
  type RecentGpsRoom,
} from '../../services/gpsSquad';

const GOOGLE_MAPS_API_KEY = (import.meta.env.VITE_GOOGLE_MAPS_API_KEY as string | undefined) ?? '';
const DEFAULT_CENTER = { lat: 39.5, lng: -8.0 }; // Portugal overview
const ACTIVE_ROOM_STORAGE_KEY = 'postospt:gps-active-room';

type MapLayerId = 'hybrid' | 'roadmap' | 'terrain';

const STATUS_META: Record<
  GpsMemberStatus,
  {
    label: string;
    short: string;
    dotClass: string;
    pillClass: string;
    markerBg: string;
    markerBorder: string;
  }
> = {
  ok: {
    label: 'OK / Operacional',
    short: 'OK',
    dotClass: 'bg-emerald-400',
    pillClass: 'bg-emerald-500/20 text-emerald-200 border-emerald-400/40',
    markerBg: '#064e3b',
    markerBorder: '#34d399',
  },
  moving: {
    label: 'Em movimento',
    short: 'Mover',
    dotClass: 'bg-sky-400',
    pillClass: 'bg-sky-500/20 text-sky-200 border-sky-400/40',
    markerBg: '#0c4a6e',
    markerBorder: '#38bdf8',
  },
  hold: {
    label: 'Aguardar / Posição',
    short: 'Hold',
    dotClass: 'bg-amber-400',
    pillClass: 'bg-amber-500/20 text-amber-200 border-amber-400/40',
    markerBg: '#78350f',
    markerBorder: '#fbbf24',
  },
  sos: {
    label: 'SOS / Apoio',
    short: 'SOS',
    dotClass: 'bg-red-500 animate-pulse',
    pillClass: 'bg-red-500/25 text-red-200 border-red-400/70',
    markerBg: '#7f1d1d',
    markerBorder: '#f87171',
  },
  paused: {
    label: 'Em pausa',
    short: 'Pausa',
    dotClass: 'bg-slate-400',
    pillClass: 'bg-slate-500/20 text-slate-300 border-slate-400/35',
    markerBg: '#1e293b',
    markerBorder: '#94a3b8',
  },
};

function hasValidCoords(m: GpsMember): boolean {
  if (!m.sharing && m.lat === 0 && m.lng === 0) return false;
  return (
    Number.isFinite(m.lat) &&
    Number.isFinite(m.lng) &&
    Math.abs(m.lat) <= 90 &&
    Math.abs(m.lng) <= 180 &&
    !(m.lat === 0 && m.lng === 0)
  );
}

interface MapCameraControllerProps {
  members: GpsMember[];
  myUid: string | null;
  focusRequest: { lat: number; lng: number; zoom?: number; nonce: number } | null;
  fitAllNonce: number;
}

const MapCameraController: React.FC<MapCameraControllerProps> = ({
  members,
  myUid,
  focusRequest,
  fitAllNonce,
}) => {
  const map = useMap();
  const initialFitDoneRef = useRef(false);

  useEffect(() => {
    if (!map || !focusRequest) return;
    map.panTo({ lat: focusRequest.lat, lng: focusRequest.lng });
    if (focusRequest.zoom) {
      map.setZoom(focusRequest.zoom);
    }
  }, [map, focusRequest]);

  useEffect(() => {
    if (!map) return;
    const valid = members.filter(hasValidCoords);
    if (valid.length === 0) return;
    if (fitAllNonce === 0 && initialFitDoneRef.current) return;
    initialFitDoneRef.current = true;

    if (valid.length === 1) {
      map.panTo({ lat: valid[0].lat, lng: valid[0].lng });
      map.setZoom(16);
      return;
    }

    let north = -90;
    let south = 90;
    let east = -180;
    let west = 180;
    valid.forEach((m) => {
      if (m.lat > north) north = m.lat;
      if (m.lat < south) south = m.lat;
      if (m.lng > east) east = m.lng;
      if (m.lng < west) west = m.lng;
    });
    map.fitBounds({ north, south, east, west }, { top: 64, right: 48, bottom: 64, left: 48 });
  }, [map, members, fitAllNonce, myUid]);

  return null;
};

interface SquadMapOverlaysProps {
  myCoords: { lat: number; lng: number } | null;
  selectedMember: GpsMember | null;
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

const SquadMapOverlays: React.FC<SquadMapOverlaysProps> = ({ myCoords, selectedMember }) => {
  const map = useMap();
  const mapsLib = useMapsLibrary('maps');
  const circleRef = useRef<CircleInstance | null>(null);
  const lineRef = useRef<PolylineInstance | null>(null);

  useEffect(() => {
    if (!map || !mapsLib) return;
    if (!selectedMember || !hasValidCoords(selectedMember) || selectedMember.accuracyM <= 0) {
      circleRef.current?.setMap(null);
    } else {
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
      circleRef.current.setCenter({ lat: selectedMember.lat, lng: selectedMember.lng });
      circleRef.current.setRadius(Math.min(selectedMember.accuracyM, 2000));
    }

    if (
      !myCoords ||
      !selectedMember ||
      !hasValidCoords(selectedMember) ||
      (myCoords.lat === selectedMember.lat && myCoords.lng === selectedMember.lng)
    ) {
      lineRef.current?.setMap(null);
    } else {
      if (!lineRef.current) {
        const PolylineCtor = (mapsLib as unknown as { Polyline: new (opts: Record<string, unknown>) => PolylineInstance }).Polyline;
        lineRef.current = new PolylineCtor({
          map,
          strokeColor: '#f2cc4d',
          strokeOpacity: 0,
          geodesic: true,
          clickable: false,
          icons: [
            {
              icon: {
                path: 'M 0,-1 0,1',
                strokeOpacity: 0.95,
                strokeColor: '#f2cc4d',
                scale: 3,
              },
              offset: '0',
              repeat: '12px',
            },
          ],
        });
      }
      lineRef.current.setMap(map);
      lineRef.current.setPath([
        { lat: myCoords.lat, lng: myCoords.lng },
        { lat: selectedMember.lat, lng: selectedMember.lng },
      ]);
    }
  }, [map, mapsLib, myCoords, selectedMember]);

  useEffect(() => {
    return () => {
      circleRef.current?.setMap(null);
      lineRef.current?.setMap(null);
    };
  }, []);

  return null;
};

interface SquadMarkerProps {
  member: GpsMember;
  isMe: boolean;
  isSelected: boolean;
  isStale: boolean;
  onSelect: (uid: string) => void;
  onClose: () => void;
  myCoords: { lat: number; lng: number } | null;
  nowMs: number;
  lang: string;
  onCopyCoords: (lat: number, lng: number) => void;
  onSaveWaypoint: (member: GpsMember) => void;
}

const SquadMarker: React.FC<SquadMarkerProps> = ({
  member,
  isMe,
  isSelected,
  isStale,
  onSelect,
  onClose,
  myCoords,
  nowMs,
  lang,
  onCopyCoords,
  onSaveWaypoint,
}) => {
  const [markerRef, marker] = useAdvancedMarkerRef();
  const meta = STATUS_META[member.status];

  const distanceM =
    !isMe && myCoords ? haversineMeters(myCoords.lat, myCoords.lng, member.lat, member.lng) : null;
  const bearing =
    !isMe && myCoords ? bearingDeg(myCoords.lat, myCoords.lng, member.lat, member.lng) : null;
  const speedKmh = member.speedMs >= 0 ? (member.speedMs * 3.6).toFixed(1) : null;

  return (
    <>
      <AdvancedMarker
        ref={markerRef}
        position={{ lat: member.lat, lng: member.lng }}
        onClick={() => onSelect(member.uid)}
        title={`${member.callsign} — ${meta.label}`}
        zIndex={member.status === 'sos' ? 100 : isMe ? 60 : isSelected ? 50 : 20}
      >
        <div
          className={`flex flex-col items-center cursor-pointer select-none transition-transform ${
            isSelected ? 'scale-110' : ''
          } ${isStale ? 'opacity-65' : ''}`}
        >
          <div
            className={`px-2 py-0.5 rounded-full text-[11px] font-bold text-white shadow-lg border whitespace-nowrap flex items-center gap-1.5 ${
              member.status === 'sos' ? 'animate-pulse ring-2 ring-red-400/80' : ''
            } ${isMe ? 'ring-2 ring-[#f2cc4d]/85' : ''}`}
            style={{
              backgroundColor: meta.markerBg,
              borderColor: isMe ? '#f2cc4d' : meta.markerBorder,
            }}
          >
            <span className={`w-2 h-2 rounded-full shrink-0 ${meta.dotClass}`} />
            <span>{member.callsign}</span>
            {isMe && <span className="text-[9px] text-[#f2cc4d] font-extrabold">TU</span>}
          </div>
          <div
            className="w-0 h-0 border-l-[5px] border-r-[5px] border-t-[6px] border-l-transparent border-r-transparent -mt-[1px]"
            style={{ borderTopColor: isMe ? '#f2cc4d' : meta.markerBorder }}
          />
        </div>
      </AdvancedMarker>

      {isSelected && marker && (
        <InfoWindow anchor={marker} onCloseClick={onClose} maxWidth={260}>
          <div className="text-slate-900 p-0.5 flex flex-col gap-1.5 text-xs leading-snug">
            <div className="flex items-center justify-between gap-2">
              <strong className="text-sm font-bold text-slate-900">{member.callsign}</strong>
              <span className="px-1.5 py-0.5 rounded bg-slate-100 text-[10px] font-semibold text-slate-700">
                {meta.short}
              </span>
            </div>
            {member.roleLabel && (
              <div className="text-[11px] font-medium text-slate-600">{member.roleLabel}</div>
            )}
            <div className="grid grid-cols-2 gap-1 text-[11px] text-slate-700 border-t border-slate-200 pt-1">
              <span>
                <strong>Prec.:</strong> ±{Math.round(member.accuracyM)} m
              </span>
              <span>
                <strong>At.:</strong> {formatRelativeAge(member.updatedAtMs, nowMs, lang)}
              </span>
              {distanceM !== null && bearing !== null && (
                <>
                  <span>
                    <strong>Dist.:</strong> {formatDistance(distanceM)}
                  </span>
                  <span>
                    <strong>Azim.:</strong> {Math.round(bearing)}° / {degToNatoMils(bearing)} mils
                  </span>
                  <span>
                    <strong>Contra:</strong> {Math.round(backAzimuth(bearing))}°
                  </span>
                  <span>
                    <strong>ETA a pé:</strong> {formatWalkEta(distanceM)}
                  </span>
                </>
              )}
              {speedKmh !== null && Number(speedKmh) >= 1 && (
                <span className="col-span-2">
                  <strong>Vel.:</strong> {speedKmh} km/h
                </span>
              )}
            </div>
            {member.note && (
              <div className="text-[11px] italic text-slate-700 bg-slate-100 rounded px-1.5 py-1">
                “{member.note}”
              </div>
            )}
            <div className="font-mono text-[10px] text-slate-500">
              {member.lat.toFixed(5)}, {member.lng.toFixed(5)}
            </div>
            <div className="flex flex-wrap items-center gap-1 pt-0.5">
              <button
                type="button"
                onClick={() => onCopyCoords(member.lat, member.lng)}
                className="flex-1 px-2 py-1 rounded bg-slate-800 text-white text-[10.5px] font-semibold cursor-pointer"
              >
                Copiar
              </button>
              <button
                type="button"
                onClick={() => onSaveWaypoint(member)}
                className="px-2 py-1 rounded bg-amber-500 text-slate-950 text-[10.5px] font-bold cursor-pointer"
              >
                Guardar
              </button>
              <a
                href={`https://www.google.com/maps/dir/?api=1&destination=${member.lat},${member.lng}&travelmode=walking`}
                target="_blank"
                rel="noopener noreferrer"
                className="px-2 py-1 rounded bg-sky-700 text-white text-[10.5px] font-semibold inline-flex items-center gap-1"
              >
                Rota
                <ExternalLink className="w-3 h-3" />
              </a>
            </div>
          </div>
        </InfoWindow>
      )}
    </>
  );
};

interface TeamGpsToolProps {
  initialRoomCode?: string | null;
}

export const TeamGpsTool: React.FC<TeamGpsToolProps> = ({ initialRoomCode }) => {
  const { lang } = useI18n();
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [busy, setBusy] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  // Lobby state
  const [recentRooms, setRecentRooms] = useState<RecentGpsRoom[]>(loadRecentGpsRooms);
  const [lobbyMode, setLobbyMode] = useState<'join' | 'create'>(() =>
    initialRoomCode ? 'join' : 'create'
  );
  const [createName, setCreateName] = useState('');
  const [joinCode, setJoinCode] = useState(() => normalizeRoomCode(initialRoomCode ?? ''));
  const [callsign, setCallsign] = useState(() => loadLastGpsProfile().callsign);
  const [roleLabel, setRoleLabel] = useState(() => loadLastGpsProfile().roleLabel);

  // Active room state
  const [activeRoom, setActiveRoom] = useState<GpsRoom | null>(null);
  const [members, setMembers] = useState<GpsMember[]>([]);
  const [selectedUid, setSelectedUid] = useState<string | null>(null);
  const [mapLayer, setMapLayer] = useState<MapLayerId>('hybrid');
  const [focusRequest, setFocusRequest] = useState<{
    lat: number;
    lng: number;
    zoom?: number;
    nonce: number;
  } | null>(null);
  const [fitAllNonce, setFitAllNonce] = useState(0);
  const [nowMs, setNowMs] = useState(() => Date.now());

  // GPS sharing state
  const [consentChecked, setConsentChecked] = useState(false);
  const [isTracking, setIsTracking] = useState(false);
  const [gpsStatusText, setGpsStatusText] = useState<string | null>(null);
  const [myCoords, setMyCoords] = useState<{ lat: number; lng: number } | null>(null);
  const [myStatus, setMyStatus] = useState<GpsMemberStatus>('ok');
  const [myNote, setMyNote] = useState('');
  const [editCallsign, setEditCallsign] = useState('');
  const [editRole, setEditRole] = useState('');
  const [confirmDeleteRoom, setConfirmDeleteRoom] = useState(false);
  const [confirmRemoveUid, setConfirmRemoveUid] = useState<string | null>(null);

  const watchIdRef = useRef<number | null>(null);
  const lastWriteRef = useRef<{ time: number; lat: number; lng: number }>({
    time: 0,
    lat: 0,
    lng: 0,
  });
  const activeRoomIdRef = useRef<string | null>(null);
  const myStatusRef = useRef<GpsMemberStatus>('ok');

  useEffect(() => {
    activeRoomIdRef.current = activeRoom?.id ?? null;
  }, [activeRoom]);

  useEffect(() => {
    myStatusRef.current = myStatus;
  }, [myStatus]);

  useEffect(() => {
    const timer = window.setInterval(() => setNowMs(Date.now()), 5000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    if (initialRoomCode) {
      const normalized = normalizeRoomCode(initialRoomCode);
      if (normalized) {
        setJoinCode(normalized);
        setLobbyMode('join');
      }
    }
  }, [initialRoomCode]);

  const showToast = useCallback((msg: string) => {
    setToastMsg(msg);
    window.setTimeout(() => {
      setToastMsg((prev) => (prev === msg ? null : prev));
    }, 2600);
  }, []);

  const stopGpsTracking = useCallback(async (updateServer = true) => {
    if (watchIdRef.current !== null && typeof navigator !== 'undefined' && navigator.geolocation) {
      navigator.geolocation.clearWatch(watchIdRef.current);
      watchIdRef.current = null;
    }
    setIsTracking(false);
    setGpsStatusText(null);
    const roomId = activeRoomIdRef.current;
    if (updateServer && roomId) {
      try {
        await updateMyGpsProfile(roomId, { sharing: false, status: 'paused' });
      } catch {
        // ignore if room was deleted or user logged out
      }
    }
  }, []);

  useEffect(() => {
    const unsub = subscribeGpsAuth((u) => {
      setUser(u);
      setAuthReady(true);
      if (u && !callsign) {
        const firstWord = (u.displayName ?? '').trim().split(/\s+/)[0] ?? '';
        if (firstWord) {
          setCallsign(firstWord.toUpperCase().slice(0, MAX_CALLSIGN_LEN));
        }
      }
    });
    return () => unsub();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Cleanup geolocation watcher on unmount
  useEffect(() => {
    return () => {
      if (watchIdRef.current !== null && typeof navigator !== 'undefined' && navigator.geolocation) {
        navigator.geolocation.clearWatch(watchIdRef.current);
        watchIdRef.current = null;
      }
    };
  }, []);

  // Subscribe to active room & members
  useEffect(() => {
    if (!activeRoom || !user) return;
    const roomId = activeRoom.id;
    try {
      window.localStorage.setItem(ACTIVE_ROOM_STORAGE_KEY, roomId);
    } catch {
      // ignore storage errors
    }

    const unsubRoom = subscribeGpsRoom(
      roomId,
      (nextRoom) => {
        if (!nextRoom) {
          void stopGpsTracking(false);
          setActiveRoom(null);
          setMembers([]);
          removeRecentGpsRoom(roomId);
          setRecentRooms(loadRecentGpsRooms());
          setErrorMsg('Esta sala foi encerrada/apagada pelo responsável.');
          return;
        }
        setActiveRoom(nextRoom);
      },
      () => {
        setErrorMsg('Sem ligação em tempo real à sala. Verifica a tua ligação.');
      }
    );

    const unsubMembers = subscribeGpsMembers(
      roomId,
      (list) => {
        setMembers(list);
        const me = list.find((m) => m.uid === user.uid);
        if (me) {
          setEditCallsign((prev) => (prev ? prev : me.callsign));
          setEditRole((prev) => (prev ? prev : me.roleLabel));
          setMyNote((prev) => (prev ? prev : me.note));
          if (me.status !== 'paused') {
            setMyStatus(me.status);
          }
          if (hasValidCoords(me)) {
            setMyCoords({ lat: me.lat, lng: me.lng });
          }
        }
      },
      () => {
        setErrorMsg('Não foi possível ler os elementos da sala (verifica se ainda pertences à sala).');
      }
    );

    return () => {
      unsubRoom();
      unsubMembers();
    };
  }, [activeRoom?.id, user, stopGpsTracking]);

  const handleSignIn = async () => {
    setErrorMsg(null);
    setBusy(true);
    try {
      await signInGpsUser();
    } catch (err) {
      const code =
        typeof err === 'object' && err !== null && 'code' in err
          ? String((err as { code?: unknown }).code)
          : err instanceof Error
            ? err.message
            : '';
      if (code.includes('popup-closed') || code.includes('cancelled-popup-request')) {
        setErrorMsg('Início de sessão cancelado.');
      } else if (code.includes('popup-blocked')) {
        setErrorMsg(
          'O navegador bloqueou a janela do Google. Permite pop-ups ou abre o link no Chrome/Safari e tenta novamente.'
        );
      } else if (code.includes('unauthorized-domain')) {
        setErrorMsg(
          'Este domínio ainda não está autorizado para login Google no Firebase.'
        );
      } else if (code.includes('operation-not-supported')) {
        setErrorMsg(
          'Este navegador interno não suporta login Google. Abre a app diretamente no Chrome ou Safari.'
        );
      } else if (code.includes('network-request-failed')) {
        setErrorMsg('Sem ligação à internet. Verifica a rede e tenta novamente.');
      } else {
        setErrorMsg('Não foi possível iniciar sessão com Google. Tenta novamente.');
      }
    } finally {
      setBusy(false);
    }
  };

  const handleCreateRoom = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setBusy(true);
    try {
      const room = await createGpsRoom({
        name: createName,
        callsign,
        roleLabel,
      });
      setEditCallsign(callsign.trim().toUpperCase().slice(0, MAX_CALLSIGN_LEN));
      setEditRole(roleLabel.trim().slice(0, MAX_ROLE_LEN));
      setMyNote('');
      setConsentChecked(false);
      setActiveRoom(room);
      setRecentRooms(loadRecentGpsRooms());
      setCreateName('');
      showToast(`Sala criada: ${room.id}`);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Erro ao criar a sala.');
    } finally {
      setBusy(false);
    }
  };

  const handleJoinRoom = async (codeOverride?: string, nameHint?: string) => {
    setErrorMsg(null);
    const code = normalizeRoomCode(codeOverride ?? joinCode);
    if (!isValidRoomCode(code)) {
      setErrorMsg('O código da sala tem de ter 8 letras ou números.');
      return;
    }
    const effectiveCallsign = (callsign || (user?.displayName ?? '').split(/\s+/)[0] || '').trim();
    if (!effectiveCallsign) {
      setErrorMsg('Indica o teu indicativo ou nome antes de entrar.');
      return;
    }
    setBusy(true);
    try {
      const room = await joinGpsRoom({
        roomId: code,
        callsign: effectiveCallsign,
        roleLabel,
      });
      setCallsign(effectiveCallsign);
      setEditCallsign(effectiveCallsign.slice(0, MAX_CALLSIGN_LEN));
      setEditRole(roleLabel.trim().slice(0, MAX_ROLE_LEN));
      setMyNote('');
      setConsentChecked(false);
      setActiveRoom(room);
      setRecentRooms(loadRecentGpsRooms());
      showToast(`Entraste em ${nameHint ?? room.name}`);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Erro ao entrar na sala.');
    } finally {
      setBusy(false);
    }
  };

  const startGpsTracking = async () => {
    if (!activeRoom || !user) return;
    setErrorMsg(null);
    if (!consentChecked) {
      setErrorMsg('Confirma primeiro a autorização de partilha GPS.');
      return;
    }
    if (activeRoom.status !== 'open') {
      setErrorMsg('A sala está fechada para novas atualizações de GPS.');
      return;
    }
    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      setErrorMsg('Este dispositivo ou navegador não suporta geolocalização GPS.');
      return;
    }

    setIsTracking(true);
    setGpsStatusText('A obter sinal GPS...');
    lastWriteRef.current = { time: 0, lat: 0, lng: 0 };

    watchIdRef.current = navigator.geolocation.watchPosition(
      (pos) => {
        const { latitude, longitude, accuracy, heading, speed } = pos.coords;
        setMyCoords({ lat: latitude, lng: longitude });
        setGpsStatusText(`GPS ativo (±${Math.round(accuracy)} m)`);

        const now = Date.now();
        const last = lastWriteRef.current;
        const movedM =
          last.time > 0 ? haversineMeters(last.lat, last.lng, latitude, longitude) : Infinity;

        if (
          last.time === 0 ||
          now - last.time >= GPS_WRITE_MIN_INTERVAL_MS ||
          movedM >= GPS_WRITE_MIN_DISTANCE_M
        ) {
          lastWriteRef.current = { time: now, lat: latitude, lng: longitude };
          const currentRoomId = activeRoomIdRef.current;
          if (!currentRoomId) return;
          void updateMyGpsPosition(currentRoomId, {
            lat: latitude,
            lng: longitude,
            accuracyM: accuracy,
            headingDeg: heading,
            speedMs: speed,
            sharing: true,
            status: myStatusRef.current === 'paused' ? 'ok' : myStatusRef.current,
          }).catch(() => {
            setGpsStatusText('Falha ao enviar posição — a tentar novamente...');
          });
        }
      },
      (geoErr) => {
        let msg = 'Erro ao ler o GPS.';
        if (geoErr.code === 1) {
          msg = 'Permissão de localização recusada no navegador/telemóvel.';
        } else if (geoErr.code === 2) {
          msg = 'Sinal GPS indisponível. Tenta ao ar livre.';
        } else if (geoErr.code === 3) {
          msg = 'Tempo esgotado a obter GPS.';
        }
        setErrorMsg(msg);
        void stopGpsTracking(true);
      },
      {
        enableHighAccuracy: true,
        maximumAge: 3000,
        timeout: 15000,
      }
    );
  };

  const handleStatusChange = async (nextStatus: GpsMemberStatus) => {
    setMyStatus(nextStatus);
    if (!activeRoom) return;
    if (nextStatus === 'paused') {
      await stopGpsTracking(true);
      return;
    }
    try {
      await updateMyGpsProfile(activeRoom.id, { status: nextStatus });
      showToast(`Estado: ${STATUS_META[nextStatus].short}`);
    } catch {
      setErrorMsg('Não foi possível atualizar o estado.');
    }
  };

  const handleSaveProfileNote = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeRoom) return;
    try {
      await updateMyGpsProfile(activeRoom.id, {
        callsign: editCallsign,
        roleLabel: editRole,
        note: myNote,
      });
      showToast('Indicativo e nota atualizados.');
    } catch {
      setErrorMsg('Não foi possível guardar os dados.');
    }
  };

  const handleCopyText = async (text: string, label: string) => {
    try {
      await navigator.clipboard.writeText(text);
      showToast(label);
    } catch {
      setErrorMsg('Não foi possível copiar automaticamente.');
    }
  };

  const handleShareInvite = async () => {
    if (!activeRoom) return;
    const url = new URL(APP_OFFICIAL_URL);
    url.searchParams.set('tab', 'tools');
    url.searchParams.set('tool', 'radar');
    url.searchParams.set('room', activeRoom.id);
    const shareText = `Sala GPS PostosPT: ${activeRoom.name}\nCódigo: ${activeRoom.id}\nLink: ${url.toString()}`;
    if (typeof navigator.share === 'function') {
      try {
        await navigator.share({
          title: `Radar GPS — ${activeRoom.name}`,
          text: shareText,
          url: url.toString(),
        });
        return;
      } catch {
        // Fallback to clipboard
      }
    }
    await handleCopyText(url.toString(), 'Link de convite copiado.');
  };

  const handleToggleRoomOpen = async () => {
    if (!activeRoom) return;
    const next = activeRoom.status === 'open' ? 'closed' : 'open';
    try {
      await setGpsRoomStatus(activeRoom.id, next);
      showToast(next === 'open' ? 'Sala reaberta.' : 'Sala fechada para novos elementos.');
    } catch {
      setErrorMsg('Não foi possível alterar o estado da sala.');
    }
  };

  const handleLeaveRoom = async () => {
    if (!activeRoom) return;
    const roomId = activeRoom.id;
    await stopGpsTracking(false);
    try {
      await leaveGpsRoom(roomId);
    } catch {
      // ignore
    }
    try {
      window.localStorage.removeItem(ACTIVE_ROOM_STORAGE_KEY);
    } catch {
      // ignore
    }
    setActiveRoom(null);
    setMembers([]);
    setSelectedUid(null);
    setConfirmDeleteRoom(false);
    showToast('Saíste da sala.');
  };

  const handleDeleteRoom = async () => {
    if (!activeRoom) return;
    const roomId = activeRoom.id;
    await stopGpsTracking(false);
    setBusy(true);
    try {
      await deleteGpsRoom(roomId);
      setActiveRoom(null);
      setMembers([]);
      setSelectedUid(null);
      setConfirmDeleteRoom(false);
      setRecentRooms(loadRecentGpsRooms());
      showToast('Sala apagada.');
    } catch {
      setErrorMsg('Não foi possível apagar a sala.');
    } finally {
      setBusy(false);
    }
  };

  const handleRemoveMember = async (uid: string) => {
    if (!activeRoom) return;
    try {
      await removeGpsMember(activeRoom.id, uid);
      setConfirmRemoveUid(null);
      showToast('Elemento removido da sala.');
    } catch {
      setErrorMsg('Não foi possível remover o elemento.');
    }
  };

  const isOwner = !!(activeRoom && user && activeRoom.ownerId === user.uid);

  const sortedMembers = useMemo(() => {
    return [...members].sort((a, b) => {
      if (a.status === 'sos' && b.status !== 'sos') return -1;
      if (b.status === 'sos' && a.status !== 'sos') return 1;
      if (a.sharing !== b.sharing) return a.sharing ? -1 : 1;
      return b.updatedAtMs - a.updatedAtMs;
    });
  }, [members]);

  const mapMembers = useMemo(() => sortedMembers.filter(hasValidCoords), [sortedMembers]);
  const activeCount = useMemo(
    () => members.filter((m) => m.sharing && nowMs - m.updatedAtMs <= MEMBER_STALE_MS).length,
    [members, nowMs]
  );

  const complianceNotice = (
    <div className="rounded-xl bg-[#26496b]/70 border border-[#74b4ed]/25 px-3.5 py-2.5 text-[11px] leading-relaxed text-[var(--md-on-surface-variant)]">
      <strong className="text-[#f2cc4d]">Aviso de segurança e privacidade:</strong> Destinado a
      uso educativo, recreativo e coordenação informal (airsoft, caminhadas, treino). Não substitui
      serviços oficiais de emergência nem sistemas militares operacionais. A localização só é
      partilhada após consentimento explícito e pode ser interrompida a qualquer momento. Sujeito
      aos{' '}
      <a
        href="https://maps.google.com/help/terms_maps/?utm_campaign=gmp_mcp_codeassist_v1_aistudio"
        target="_blank"
        rel="noopener noreferrer"
        className="underline text-[#74b4ed] hover:text-white"
      >
        Termos de Utilização do Google Maps
      </a>{' '}
      e à{' '}
      <a
        href="https://policies.google.com/privacy?utm_campaign=gmp_mcp_codeassist_v1_aistudio"
        target="_blank"
        rel="noopener noreferrer"
        className="underline text-[#74b4ed] hover:text-white"
      >
        Política de Privacidade Google
      </a>
      .
    </div>
  );

  if (!GOOGLE_MAPS_API_KEY) {
    return (
      <section className="rounded-2xl bg-[var(--md-surface-container)] border border-[var(--md-outline-variant)] p-5 flex flex-col gap-3">
        <div className="inline-flex items-center gap-2 text-amber-300 font-bold text-sm">
          <AlertTriangle className="w-4 h-4" />
          <span>Mapa GPS indisponível</span>
        </div>
        <p className="text-xs text-[var(--md-on-surface-variant)]">
          A chave de mapa ainda não está configurada neste ambiente. Tenta novamente mais tarde ou
          usa o Kit Terreno offline.
        </p>
      </section>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      {/* Feedback banner */}
      {toastMsg && (
        <div className="rounded-xl bg-emerald-500/20 border border-emerald-400/40 text-emerald-100 px-3.5 py-2 text-xs font-semibold flex items-center gap-2">
          <Check className="w-4 h-4 shrink-0" />
          <span>{toastMsg}</span>
        </div>
      )}
      {errorMsg && (
        <div className="rounded-xl bg-red-500/20 border border-red-400/40 text-red-100 px-3.5 py-2 text-xs font-semibold flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 shrink-0" />
            {errorMsg}
          </span>
          <button
            type="button"
            onClick={() => setErrorMsg(null)}
            className="text-[11px] underline shrink-0 cursor-pointer"
          >
            Fechar
          </button>
        </div>
      )}

      {/* Auth Gate */}
      {!authReady ? (
        <div className="rounded-2xl bg-[var(--md-surface-container)] border border-[var(--md-outline-variant)] p-8 text-center text-sm text-[var(--md-on-surface-variant)]">
          A carregar Radar GPS...
        </div>
      ) : !user ? (
        <section className="rounded-2xl bg-[var(--md-surface-container)] border border-[var(--md-outline-variant)] p-6 flex flex-col items-center text-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-[#26496b] border border-[#74b4ed]/40 flex items-center justify-center text-[#f2cc4d]">
            <Radio className="w-6 h-6" />
          </div>
          <div className="max-w-md flex flex-col gap-1.5">
            <h2 className="text-lg font-bold text-[var(--md-on-surface)]">
              Radar GPS — Equipa em Tempo Real
            </h2>
            <p className="text-xs leading-relaxed text-[var(--md-on-surface-variant)]">
              Vê a posição, distância e azimute (graus e mils OTAN) de cada elemento da tua equipa
              numa sala privada protegida por código de 8 caracteres. Apenas o teu indicativo é
              mostrado — nunca o teu email ou foto.
            </p>
          </div>
          <button
            type="button"
            onClick={() => void handleSignIn()}
            disabled={busy}
            className="min-h-[44px] px-5 rounded-xl bg-[#f2cc4d] text-[#26496b] font-bold text-sm inline-flex items-center gap-2 hover:brightness-105 disabled:opacity-60 cursor-pointer"
          >
            <LogIn className="w-4 h-4" />
            {busy ? 'A iniciar sessão...' : 'Entrar com Google'}
          </button>
          <div className="w-full max-w-xl text-left">{complianceNotice}</div>
        </section>
      ) : !activeRoom ? (
        /* Lobby: Create or Join a Room */
        <section className="rounded-2xl bg-[var(--md-surface-container)] border border-[var(--md-outline-variant)] p-5 flex flex-col gap-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Radio className="w-5 h-5 text-[#f2cc4d]" />
              <div>
                <h2 className="text-base font-bold text-[var(--md-on-surface)]">
                  Radar GPS — Salas Privadas
                </h2>
                <p className="text-[11px] text-[var(--md-on-surface-variant)]">
                  Cria uma sala ou entra com um código de convite de 8 caracteres.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => void signOutGpsUser()}
              className="text-[11px] font-semibold text-[var(--md-on-surface-variant)] hover:text-white underline cursor-pointer"
            >
              Terminar sessão
            </button>
          </div>

          <div className="grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-[#26496b]/70 border border-[#74b4ed]/20">
            <button
              type="button"
              onClick={() => setLobbyMode('create')}
              className={`min-h-[38px] rounded-lg text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer transition-colors ${
                lobbyMode === 'create'
                  ? 'bg-[#74b4ed] text-[#0e1e2c]'
                  : 'text-[var(--md-on-surface-variant)] hover:text-white'
              }`}
            >
              <Plus className="w-3.5 h-3.5" />
              Criar Sala
            </button>
            <button
              type="button"
              onClick={() => setLobbyMode('join')}
              className={`min-h-[38px] rounded-lg text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer transition-colors ${
                lobbyMode === 'join'
                  ? 'bg-[#74b4ed] text-[#0e1e2c]'
                  : 'text-[var(--md-on-surface-variant)] hover:text-white'
              }`}
            >
              <Users className="w-3.5 h-3.5" />
              Entrar com Código
            </button>
          </div>

          {lobbyMode === 'create' ? (
            <form onSubmit={(e) => void handleCreateRoom(e)} className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <label className="flex flex-col gap-1 text-xs sm:col-span-2">
                <span className="font-semibold text-[var(--md-on-surface)]">Nome da sala</span>
                <input
                  type="text"
                  required
                  minLength={2}
                  maxLength={MAX_ROOM_NAME_LEN}
                  value={createName}
                  onChange={(e) => setCreateName(e.target.value)}
                  placeholder="Ex.: Airsoft Serra, Caminhada Gerês, Treino Alfa"
                  className="min-h-[42px] px-3 rounded-xl bg-[#26496b] border border-[#74b4ed]/35 text-white text-sm placeholder:text-slate-400 focus:outline-none focus:border-[#f2cc4d]"
                />
              </label>
              <label className="flex flex-col gap-1 text-xs">
                <span className="font-semibold text-[var(--md-on-surface)]">O teu indicativo</span>
                <input
                  type="text"
                  required
                  maxLength={MAX_CALLSIGN_LEN}
                  value={callsign}
                  onChange={(e) => setCallsign(e.target.value)}
                  placeholder="Ex.: ALFA-1, FRED"
                  className="min-h-[42px] px-3 rounded-xl bg-[#26496b] border border-[#74b4ed]/35 text-white text-sm placeholder:text-slate-400 focus:outline-none focus:border-[#f2cc4d]"
                />
              </label>
              <label className="flex flex-col gap-1 text-xs">
                <span className="font-semibold text-[var(--md-on-surface)]">Função (opcional)</span>
                <input
                  type="text"
                  maxLength={MAX_ROLE_LEN}
                  value={roleLabel}
                  onChange={(e) => setRoleLabel(e.target.value)}
                  placeholder="Ex.: Líder, Batedor, Médico"
                  className="min-h-[42px] px-3 rounded-xl bg-[#26496b] border border-[#74b4ed]/35 text-white text-sm placeholder:text-slate-400 focus:outline-none focus:border-[#f2cc4d]"
                />
              </label>
              <button
                type="submit"
                disabled={busy}
                className="sm:col-span-2 min-h-[44px] rounded-xl bg-[#f2cc4d] text-[#26496b] font-bold text-sm hover:brightness-105 disabled:opacity-60 cursor-pointer"
              >
                {busy ? 'A criar sala...' : 'Criar Sala GPS Privada'}
              </button>
            </form>
          ) : (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                void handleJoinRoom();
              }}
              className="grid grid-cols-1 sm:grid-cols-2 gap-3"
            >
              <label className="flex flex-col gap-1 text-xs sm:col-span-2">
                <span className="font-semibold text-[var(--md-on-surface)]">
                  Código da sala (8 caracteres)
                </span>
                <input
                  type="text"
                  required
                  value={joinCode}
                  onChange={(e) => setJoinCode(normalizeRoomCode(e.target.value))}
                  placeholder="Ex.: K7M2P9QX"
                  className="min-h-[44px] px-3 rounded-xl bg-[#26496b] border border-[#74b4ed]/35 text-[#f2cc4d] font-mono text-base tracking-[0.2em] uppercase placeholder:text-slate-400 placeholder:tracking-normal focus:outline-none focus:border-[#f2cc4d]"
                />
              </label>
              <label className="flex flex-col gap-1 text-xs">
                <span className="font-semibold text-[var(--md-on-surface)]">O teu indicativo</span>
                <input
                  type="text"
                  required
                  maxLength={MAX_CALLSIGN_LEN}
                  value={callsign}
                  onChange={(e) => setCallsign(e.target.value)}
                  placeholder="Ex.: BRAVO-2"
                  className="min-h-[42px] px-3 rounded-xl bg-[#26496b] border border-[#74b4ed]/35 text-white text-sm placeholder:text-slate-400 focus:outline-none focus:border-[#f2cc4d]"
                />
              </label>
              <label className="flex flex-col gap-1 text-xs">
                <span className="font-semibold text-[var(--md-on-surface)]">Função (opcional)</span>
                <input
                  type="text"
                  maxLength={MAX_ROLE_LEN}
                  value={roleLabel}
                  onChange={(e) => setRoleLabel(e.target.value)}
                  placeholder="Ex.: Flanco, Apoio"
                  className="min-h-[42px] px-3 rounded-xl bg-[#26496b] border border-[#74b4ed]/35 text-white text-sm placeholder:text-slate-400 focus:outline-none focus:border-[#f2cc4d]"
                />
              </label>
              <button
                type="submit"
                disabled={busy}
                className="sm:col-span-2 min-h-[44px] rounded-xl bg-[#f2cc4d] text-[#26496b] font-bold text-sm hover:brightness-105 disabled:opacity-60 cursor-pointer"
              >
                {busy ? 'A entrar...' : 'Entrar na Sala'}
              </button>
            </form>
          )}

          {recentRooms.length > 0 && (
            <div className="border-t border-[var(--md-outline-variant)] pt-3 flex flex-col gap-2">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-[var(--md-on-surface-variant)]">
                Salas recentes neste dispositivo
              </span>
              <div className="flex flex-wrap gap-2">
                {recentRooms.map((r) => (
                  <button
                    key={r.id}
                    type="button"
                    disabled={busy}
                    onClick={() => {
                      setCallsign(r.callsign || callsign);
                      setRoleLabel(r.roleLabel || roleLabel);
                      void handleJoinRoom(r.id, r.name);
                    }}
                    className="px-3 py-2 rounded-xl bg-[#26496b] border border-[#74b4ed]/30 hover:border-[#f2cc4d]/60 text-left flex items-center gap-2 cursor-pointer"
                  >
                    <MapPin className="w-3.5 h-3.5 text-[#f2cc4d] shrink-0" />
                    <div className="flex flex-col">
                      <span className="text-xs font-bold text-white leading-tight">{r.name}</span>
                      <span className="font-mono text-[10px] text-[#74b4ed]">{r.id}</span>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}

          {complianceNotice}
        </section>
      ) : (
        /* Active Room View */
        <div className="flex flex-col gap-4">
          {/* Room Header */}
          <section className="rounded-2xl bg-[var(--md-surface-container)] border border-[var(--md-outline-variant)] p-4 flex flex-col gap-3">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="flex flex-col gap-1 min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <Radio
                    className={`w-4 h-4 shrink-0 ${
                      isTracking ? 'text-emerald-400 animate-pulse' : 'text-[#f2cc4d]'
                    }`}
                  />
                  <h2 className="text-base sm:text-lg font-bold text-[var(--md-on-surface)] truncate">
                    {activeRoom.name}
                  </h2>
                  <span
                    className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                      activeRoom.status === 'open'
                        ? 'bg-emerald-500/15 text-emerald-200 border-emerald-400/35'
                        : 'bg-amber-500/15 text-amber-200 border-amber-400/35'
                    }`}
                  >
                    {activeRoom.status === 'open' ? 'Aberta' : 'Fechada'}
                  </span>
                </div>
                <div className="flex flex-wrap items-center gap-3 text-xs text-[var(--md-on-surface-variant)]">
                  <button
                    type="button"
                    onClick={() => void handleCopyText(activeRoom.id, 'Código copiado.')}
                    className="inline-flex items-center gap-1.5 font-mono font-bold text-[#f2cc4d] hover:underline cursor-pointer"
                  >
                    <span>{activeRoom.id}</span>
                    <Copy className="w-3.5 h-3.5" />
                  </button>
                  <span className="inline-flex items-center gap-1">
                    <Users className="w-3.5 h-3.5" />
                    {activeCount}/{members.length} ativos
                  </span>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => void handleShareInvite()}
                  className="min-h-[36px] px-3 rounded-xl bg-[#74b4ed] text-[#0e1e2c] text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Copy className="w-3.5 h-3.5" />
                  Convidar
                </button>
                {isOwner && (
                  <>
                    <button
                      type="button"
                      onClick={() => void handleToggleRoomOpen()}
                      className="min-h-[36px] px-2.5 rounded-xl bg-[#26496b] border border-[#74b4ed]/35 text-xs font-semibold text-white inline-flex items-center gap-1 cursor-pointer"
                      title={activeRoom.status === 'open' ? 'Fechar sala' : 'Reabrir sala'}
                    >
                      {activeRoom.status === 'open' ? (
                        <Lock className="w-3.5 h-3.5" />
                      ) : (
                        <Unlock className="w-3.5 h-3.5" />
                      )}
                      {activeRoom.status === 'open' ? 'Fechar' : 'Reabrir'}
                    </button>
                    {!confirmDeleteRoom ? (
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteRoom(true)}
                        className="min-h-[36px] px-2.5 rounded-xl bg-red-500/15 border border-red-400/35 text-red-200 text-xs font-semibold inline-flex items-center gap-1 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        Apagar
                      </button>
                    ) : (
                      <div className="inline-flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => void handleDeleteRoom()}
                          className="min-h-[36px] px-2.5 rounded-xl bg-red-600 text-white text-xs font-bold cursor-pointer"
                        >
                          Confirmar
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteRoom(false)}
                          className="min-h-[36px] px-2 rounded-xl bg-slate-700 text-white text-xs cursor-pointer"
                        >
                          Não
                        </button>
                      </div>
                    )}
                  </>
                )}
                <button
                  type="button"
                  onClick={() => void handleLeaveRoom()}
                  className="min-h-[36px] px-2.5 rounded-xl bg-[#26496b] border border-[var(--md-outline-variant)] text-xs font-semibold text-[var(--md-on-surface-variant)] hover:text-white inline-flex items-center gap-1 cursor-pointer"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  Sair
                </button>
              </div>
            </div>

            {/* Consent + GPS Start/Stop */}
            <div className="rounded-xl bg-[#26496b]/80 border border-[#74b4ed]/30 p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <label className="flex items-start gap-2.5 text-xs text-[var(--md-on-surface)] cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={consentChecked}
                  disabled={isTracking}
                  onChange={(e) => setConsentChecked(e.target.checked)}
                  className="mt-0.5 w-4 h-4 accent-[#f2cc4d] shrink-0"
                />
                <span>
                  Autorizo partilhar a minha localização GPS em tempo real apenas nesta sala (posso
                  desativar a qualquer momento).
                </span>
              </label>
              {isTracking ? (
                <button
                  type="button"
                  onClick={() => void stopGpsTracking(true)}
                  className="min-h-[42px] px-4 rounded-xl bg-amber-500 text-slate-950 font-bold text-xs inline-flex items-center justify-center gap-1.5 shrink-0 cursor-pointer"
                >
                  <Pause className="w-4 h-4" />
                  Parar GPS
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => void startGpsTracking()}
                  disabled={!consentChecked || activeRoom.status !== 'open'}
                  className="min-h-[42px] px-4 rounded-xl bg-emerald-500 text-slate-950 font-bold text-xs inline-flex items-center justify-center gap-1.5 shrink-0 disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer"
                >
                  <Play className="w-4 h-4" />
                  Iniciar GPS
                </button>
              )}
            </div>
            {gpsStatusText && (
              <div className="text-[11px] font-semibold text-emerald-300 inline-flex items-center gap-1.5">
                <Navigation className="w-3.5 h-3.5" />
                {gpsStatusText}
              </div>
            )}
          </section>

          {/* Interactive Google Map */}
          <section className="rounded-2xl overflow-hidden border border-[var(--md-outline-variant)] bg-[#1d3954] relative">
            {/* Map Controls Overlay */}
            <div className="absolute top-2.5 left-2.5 right-2.5 z-10 flex flex-wrap items-center justify-between gap-2 pointer-events-none">
              <div className="pointer-events-auto inline-flex items-center gap-1 p-1 rounded-xl bg-[#26496b]/92 border border-[#74b4ed]/40 backdrop-blur-md shadow-lg">
                <Layers className="w-3.5 h-3.5 text-[#f2cc4d] ml-1.5 mr-0.5" />
                {(
                  [
                    { id: 'hybrid', label: 'Satélite' },
                    { id: 'roadmap', label: 'Mapa' },
                    { id: 'terrain', label: 'Terreno' },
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
                {myCoords && (
                  <button
                    type="button"
                    onClick={() =>
                      setFocusRequest({
                        lat: myCoords.lat,
                        lng: myCoords.lng,
                        zoom: 17,
                        nonce: Date.now(),
                      })
                    }
                    className="px-2.5 py-1.5 rounded-xl bg-[#26496b]/92 border border-[#74b4ed]/40 text-white text-[11px] font-bold inline-flex items-center gap-1 shadow-lg cursor-pointer hover:border-[#f2cc4d]"
                  >
                    <Crosshair className="w-3.5 h-3.5 text-[#f2cc4d]" />
                    Mim
                  </button>
                )}
                {mapMembers.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setFitAllNonce((n) => n + 1)}
                    className="px-2.5 py-1.5 rounded-xl bg-[#26496b]/92 border border-[#74b4ed]/40 text-white text-[11px] font-bold inline-flex items-center gap-1 shadow-lg cursor-pointer hover:border-[#f2cc4d]"
                  >
                    <Users className="w-3.5 h-3.5 text-[#74b4ed]" />
                    Equipa
                  </button>
                )}
              </div>
            </div>

            {/* Explicit height container so Google Map never collapses to 0x0 */}
            <div className="w-full h-[420px] sm:h-[500px]">
              <APIProvider
                apiKey={GOOGLE_MAPS_API_KEY}
                language={lang}
                region={lang === 'en' ? 'GB' : lang === 'es' ? 'ES' : 'PT'}
              >
                <GoogleMap
                  mapId="DEMO_MAP_ID"
                  defaultCenter={DEFAULT_CENTER}
                  defaultZoom={6}
                  mapTypeId={mapLayer}
                  gestureHandling="greedy"
                  disableDefaultUI={false}
                  mapTypeControl={false}
                  streetViewControl={false}
                  fullscreenControl={true}
                  internalUsageAttributionIds={['gmp_mcp_codeassist_v1_aistudio']}
                >
                  <MapCameraController
                    members={mapMembers}
                    myUid={user.uid}
                    focusRequest={focusRequest}
                    fitAllNonce={fitAllNonce}
                  />
                  <SquadMapOverlays
                    myCoords={myCoords}
                    selectedMember={
                      selectedUid
                        ? mapMembers.find((m) => m.uid === selectedUid) ?? null
                        : mapMembers.find((m) => m.uid === user.uid) ?? null
                    }
                  />
                  {mapMembers.map((m) => (
                    <SquadMarker
                      key={m.uid}
                      member={m}
                      isMe={m.uid === user.uid}
                      isSelected={selectedUid === m.uid}
                      isStale={nowMs - m.updatedAtMs > MEMBER_STALE_MS}
                      onSelect={setSelectedUid}
                      onClose={() => setSelectedUid(null)}
                      myCoords={myCoords}
                      nowMs={nowMs}
                      lang={lang}
                      onCopyCoords={(lat, lng) =>
                        void handleCopyText(
                          `${lat.toFixed(6)}, ${lng.toFixed(6)}`,
                          'Coordenadas copiadas.'
                        )
                      }
                      onSaveWaypoint={(member) => {
                        const existing = loadSavedWaypoints();
                        addWaypoint(existing, {
                          name: member.callsign,
                          category: member.status === 'sos' ? 'danger' : 'rally',
                          lat: member.lat,
                          lng: member.lng,
                          altitudeM: null,
                          note: member.note || member.roleLabel || 'Radar Equipa',
                        });
                        showToast(`Ponto «${member.callsign}» guardado em Onde Estou?.`);
                      }}
                    />
                  ))}
                </GoogleMap>
              </APIProvider>
            </div>

            {mapMembers.length === 0 && (
              <div className="absolute bottom-3 left-3 right-3 pointer-events-none">
                <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-[#26496b]/92 border border-[#74b4ed]/40 text-xs text-slate-100 shadow-lg">
                  <Compass className="w-4 h-4 text-[#f2cc4d]" />
                  <span>Ainda sem posições ativas — aceita o consentimento e ativa o GPS.</span>
                </div>
              </div>
            )}
          </section>

          {/* Status & Callsign Quick Controls */}
          <section className="rounded-2xl bg-[var(--md-surface-container)] border border-[var(--md-outline-variant)] p-4 flex flex-col gap-3">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-xs font-semibold text-[var(--md-on-surface-variant)] mr-1">
                O teu estado:
              </span>
              {(['ok', 'moving', 'hold', 'sos', 'paused'] as const).map((st) => {
                const meta = STATUS_META[st];
                const active = myStatus === st || (st === 'paused' && !isTracking);
                return (
                  <button
                    key={st}
                    type="button"
                    onClick={() => void handleStatusChange(st)}
                    className={`min-h-[34px] px-3 rounded-xl text-xs font-bold border inline-flex items-center gap-1.5 cursor-pointer transition-colors ${
                      active
                        ? meta.pillClass
                        : 'bg-[#26496b]/60 border-transparent text-[var(--md-on-surface-variant)] hover:text-white'
                    }`}
                  >
                    <span className={`w-2 h-2 rounded-full ${meta.dotClass}`} />
                    {st === 'sos' && <ShieldAlert className="w-3 h-3" />}
                    {meta.short}
                  </button>
                );
              })}
            </div>

            <form
              onSubmit={(e) => void handleSaveProfileNote(e)}
              className="grid grid-cols-1 sm:grid-cols-4 gap-2"
            >
              <input
                type="text"
                maxLength={MAX_CALLSIGN_LEN}
                value={editCallsign}
                onChange={(e) => setEditCallsign(e.target.value)}
                placeholder="Indicativo"
                className="min-h-[38px] px-3 rounded-xl bg-[#26496b] border border-[#74b4ed]/30 text-white text-xs focus:outline-none focus:border-[#f2cc4d]"
              />
              <input
                type="text"
                maxLength={MAX_ROLE_LEN}
                value={editRole}
                onChange={(e) => setEditRole(e.target.value)}
                placeholder="Função"
                className="min-h-[38px] px-3 rounded-xl bg-[#26496b] border border-[#74b4ed]/30 text-white text-xs focus:outline-none focus:border-[#f2cc4d]"
              />
              <input
                type="text"
                maxLength={MAX_NOTE_LEN}
                value={myNote}
                onChange={(e) => setMyNote(e.target.value)}
                placeholder="Nota curta (ex.: A subir trilho norte)"
                className="min-h-[38px] px-3 rounded-xl bg-[#26496b] border border-[#74b4ed]/30 text-white text-xs focus:outline-none focus:border-[#f2cc4d]"
              />
              <button
                type="submit"
                className="min-h-[38px] px-3 rounded-xl bg-[#74b4ed]/25 border border-[#74b4ed]/50 text-white text-xs font-bold hover:bg-[#74b4ed]/35 cursor-pointer"
              >
                Atualizar
              </button>
            </form>
          </section>

          {/* Squad Roster */}
          <section className="rounded-2xl bg-[var(--md-surface-container)] border border-[var(--md-outline-variant)] p-4 flex flex-col gap-2.5">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-[var(--md-on-surface)] inline-flex items-center gap-2">
                <Users className="w-4 h-4 text-[#f2cc4d]" />
                Elementos na sala ({members.length})
              </h3>
              <span className="text-[11px] text-[var(--md-on-surface-variant)]">
                Toca num elemento para focar no mapa
              </span>
            </div>

            <div className="flex flex-col divide-y divide-[var(--md-outline-variant)]/60">
              {sortedMembers.map((m) => {
                const isMe = m.uid === user.uid;
                const valid = hasValidCoords(m);
                const isStale = nowMs - m.updatedAtMs > MEMBER_STALE_MS;
                const meta = STATUS_META[m.status];
                const dist =
                  !isMe && myCoords && valid
                    ? haversineMeters(myCoords.lat, myCoords.lng, m.lat, m.lng)
                    : null;
                const brg =
                  !isMe && myCoords && valid
                    ? bearingDeg(myCoords.lat, myCoords.lng, m.lat, m.lng)
                    : null;

                return (
                  <div
                    key={m.uid}
                    className={`py-2.5 flex items-center justify-between gap-2 ${
                      m.status === 'sos' ? 'bg-red-500/10 -mx-2 px-2 rounded-xl' : ''
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => {
                        if (!valid) return;
                        setSelectedUid(m.uid);
                        setFocusRequest({
                          lat: m.lat,
                          lng: m.lng,
                          zoom: 17,
                          nonce: Date.now(),
                        });
                      }}
                      className="flex-1 min-w-0 flex items-start gap-2.5 text-left cursor-pointer disabled:cursor-default"
                      disabled={!valid}
                    >
                      <span className={`mt-1.5 w-2.5 h-2.5 rounded-full shrink-0 ${meta.dotClass}`} />
                      <div className="min-w-0 flex flex-col gap-0.5">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="text-sm font-bold text-[var(--md-on-surface)] truncate">
                            {m.callsign}
                          </span>
                          {isMe && (
                            <span className="px-1.5 py-0.5 rounded bg-[#f2cc4d]/20 text-[#f2cc4d] text-[10px] font-bold">
                              TU
                            </span>
                          )}
                          {m.roleLabel && (
                            <span className="text-[11px] text-[var(--md-on-surface-variant)]">
                              · {m.roleLabel}
                            </span>
                          )}
                          <span className={`px-1.5 py-0.5 rounded border text-[10px] font-semibold ${meta.pillClass}`}>
                            {meta.short}
                          </span>
                          {isStale && m.sharing && (
                            <span className="text-[10px] text-amber-300 font-semibold">
                              (sem sinal)
                            </span>
                          )}
                        </div>
                        <div className="text-[11px] text-[var(--md-on-surface-variant)] flex flex-wrap gap-x-2 gap-y-0.5">
                          <span>{formatRelativeAge(m.updatedAtMs, nowMs, lang)}</span>
                          {valid && <span>±{Math.round(m.accuracyM)} m</span>}
                          {dist !== null && brg !== null && (
                            <span className="text-[#74b4ed] font-semibold">
                              {formatDistance(dist)} · {Math.round(brg)}° / {degToNatoMils(brg)} mils
                            </span>
                          )}
                          {!valid && <span>Sem GPS ativo</span>}
                        </div>
                        {m.note && (
                          <div className="text-[11px] italic text-slate-300 truncate">
                            “{m.note}”
                          </div>
                        )}
                      </div>
                    </button>

                    {isOwner && !isMe && (
                      <div className="shrink-0">
                        {confirmRemoveUid === m.uid ? (
                          <div className="inline-flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => void handleRemoveMember(m.uid)}
                              className="px-2 py-1 rounded bg-red-600 text-white text-[10px] font-bold cursor-pointer"
                            >
                              Remover
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmRemoveUid(null)}
                              className="px-2 py-1 rounded bg-slate-700 text-white text-[10px] cursor-pointer"
                            >
                              Não
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setConfirmRemoveUid(m.uid)}
                            className="p-2 rounded-lg text-slate-400 hover:text-red-300 hover:bg-red-500/10 cursor-pointer"
                            title="Remover elemento"
                          >
                            <UserMinus className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </section>

          {complianceNotice}
        </div>
      )}
      <RadarGpsMiniGuide />
    </div>
  );
};
