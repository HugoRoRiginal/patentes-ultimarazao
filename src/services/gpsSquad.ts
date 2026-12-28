import {
  GoogleAuthProvider,
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  type User,
} from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  writeBatch,
  type Timestamp,
  type Unsubscribe,
} from 'firebase/firestore';
import { auth, db, handleFirestoreError, OperationType } from './firebase';

export type GpsMemberStatus = 'ok' | 'moving' | 'hold' | 'sos' | 'paused';
export type GpsRoomStatus = 'open' | 'closed';

export interface GpsRoom {
  id: string;
  name: string;
  ownerId: string;
  status: GpsRoomStatus;
  createdAtMs: number;
  updatedAtMs: number;
}

export interface GpsMember {
  uid: string;
  callsign: string;
  roleLabel: string;
  status: GpsMemberStatus;
  sharing: boolean;
  lat: number;
  lng: number;
  accuracyM: number;
  headingDeg: number;
  speedMs: number;
  note: string;
  createdAtMs: number;
  updatedAtMs: number;
}

export interface RecentGpsRoom {
  id: string;
  name: string;
  callsign: string;
  roleLabel: string;
  lastUsedMs: number;
}

export const ROOM_CODE_LENGTH = 8;
export const ROOM_CODE_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
export const MAX_ROOM_NAME_LEN = 48;
export const MAX_CALLSIGN_LEN = 24;
export const MAX_ROLE_LEN = 24;
export const MAX_NOTE_LEN = 80;
export const MAX_ROOM_MEMBERS = 30;
export const GPS_WRITE_MIN_INTERVAL_MS = 5000;
export const GPS_WRITE_MIN_DISTANCE_M = 8;
export const MEMBER_STALE_MS = 120_000; // 2 min

const STORAGE_RECENT_ROOMS_KEY = 'postospt:gps-recent-rooms';
const STORAGE_LAST_PROFILE_KEY = 'postospt:gps-last-profile';

function toMillis(val: unknown): number {
  if (!val) return Date.now();
  if (typeof (val as Timestamp).toMillis === 'function') {
    return (val as Timestamp).toMillis();
  }
  if (typeof val === 'number' && Number.isFinite(val)) return val;
  return Date.now();
}

function clamp(n: number, min: number, max: number): number {
  if (!Number.isFinite(n)) return min;
  return Math.max(min, Math.min(max, n));
}

function sanitizeText(raw: string, maxLen: number): string {
  return raw.replace(/[\r\n\t]+/g, ' ').trim().slice(0, maxLen);
}

export function normalizeRoomCode(raw: string): string {
  return raw.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, ROOM_CODE_LENGTH);
}

export function isValidRoomCode(code: string): boolean {
  return /^[A-Z0-9]{8}$/.test(code);
}

export function generateRoomCode(): string {
  const bytes = new Uint8Array(ROOM_CODE_LENGTH);
  if (typeof crypto !== 'undefined' && typeof crypto.getRandomValues === 'function') {
    crypto.getRandomValues(bytes);
  } else {
    for (let i = 0; i < ROOM_CODE_LENGTH; i++) {
      bytes[i] = Math.floor(Math.random() * 256);
    }
  }
  let code = '';
  for (let i = 0; i < ROOM_CODE_LENGTH; i++) {
    code += ROOM_CODE_ALPHABET[bytes[i] % ROOM_CODE_ALPHABET.length];
  }
  return code;
}

export function haversineMeters(
  lat1: number,
  lng1: number,
  lat2: number,
  lng2: number
): number {
  const R = 6_371_000;
  const toRad = (d: number) => (d * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) *
      Math.cos(toRad(lat2)) *
      Math.sin(dLng / 2) *
      Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

export function bearingDeg(
  lat1: number,
  lng1: number,
  lat2: number,
  lng2: number
): number {
  const toRad = (d: number) => (d * Math.PI) / 180;
  const toDeg = (r: number) => (r * 180) / Math.PI;
  const phi1 = toRad(lat1);
  const phi2 = toRad(lat2);
  const dLambda = toRad(lng2 - lng1);
  const y = Math.sin(dLambda) * Math.cos(phi2);
  const x =
    Math.cos(phi1) * Math.sin(phi2) -
    Math.sin(phi1) * Math.cos(phi2) * Math.cos(dLambda);
  return (toDeg(Math.atan2(y, x)) + 360) % 360;
}

export function degToNatoMils(deg: number): number {
  const normalized = ((deg % 360) + 360) % 360;
  return Math.round((normalized * 6400) / 360) % 6400;
}

export function formatDistance(meters: number): string {
  if (!Number.isFinite(meters) || meters < 0) return '—';
  if (meters < 1000) return `${Math.round(meters)} m`;
  return `${(meters / 1000).toFixed(meters < 10_000 ? 2 : 1)} km`;
}

export function formatRelativeAge(updatedAtMs: number, nowMs: number, lang: string): string {
  const diffSec = Math.max(0, Math.floor((nowMs - updatedAtMs) / 1000));
  if (diffSec < 8) {
    return lang === 'en' ? 'now' : lang === 'es' ? 'ahora' : 'agora';
  }
  if (diffSec < 60) {
    return lang === 'en' ? `${diffSec}s ago` : lang === 'es' ? `hace ${diffSec}s` : `há ${diffSec}s`;
  }
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) {
    return lang === 'en'
      ? `${diffMin}m ago`
      : lang === 'es'
        ? `hace ${diffMin} min`
        : `há ${diffMin} min`;
  }
  const diffHr = Math.floor(diffMin / 60);
  return lang === 'en'
    ? `${diffHr}h ago`
    : lang === 'es'
      ? `hace ${diffHr}h`
      : `há ${diffHr}h`;
}

export function loadRecentGpsRooms(): RecentGpsRoom[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_RECENT_ROOMS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter(
        (r): r is RecentGpsRoom =>
          !!r &&
          typeof r === 'object' &&
          typeof (r as RecentGpsRoom).id === 'string' &&
          isValidRoomCode((r as RecentGpsRoom).id) &&
          typeof (r as RecentGpsRoom).name === 'string'
      )
      .slice(0, 6);
  } catch {
    return [];
  }
}

export function saveRecentGpsRoom(room: Omit<RecentGpsRoom, 'lastUsedMs'>): void {
  if (typeof window === 'undefined') return;
  try {
    const current = loadRecentGpsRooms().filter((r) => r.id !== room.id);
    const next: RecentGpsRoom[] = [
      { ...room, lastUsedMs: Date.now() },
      ...current,
    ].slice(0, 6);
    window.localStorage.setItem(STORAGE_RECENT_ROOMS_KEY, JSON.stringify(next));
  } catch {
    // ignore storage errors
  }
}

export function removeRecentGpsRoom(roomId: string): void {
  if (typeof window === 'undefined') return;
  try {
    const next = loadRecentGpsRooms().filter((r) => r.id !== roomId);
    window.localStorage.setItem(STORAGE_RECENT_ROOMS_KEY, JSON.stringify(next));
  } catch {
    // ignore storage errors
  }
}

export function loadLastGpsProfile(): { callsign: string; roleLabel: string } {
  if (typeof window === 'undefined') return { callsign: '', roleLabel: '' };
  try {
    const raw = window.localStorage.getItem(STORAGE_LAST_PROFILE_KEY);
    if (!raw) return { callsign: '', roleLabel: '' };
    const parsed = JSON.parse(raw) as { callsign?: unknown; roleLabel?: unknown };
    return {
      callsign: typeof parsed.callsign === 'string' ? parsed.callsign.slice(0, MAX_CALLSIGN_LEN) : '',
      roleLabel: typeof parsed.roleLabel === 'string' ? parsed.roleLabel.slice(0, MAX_ROLE_LEN) : '',
    };
  } catch {
    return { callsign: '', roleLabel: '' };
  }
}

export function saveLastGpsProfile(callsign: string, roleLabel: string): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(
      STORAGE_LAST_PROFILE_KEY,
      JSON.stringify({
        callsign: sanitizeText(callsign, MAX_CALLSIGN_LEN),
        roleLabel: sanitizeText(roleLabel, MAX_ROLE_LEN),
      })
    );
  } catch {
    // ignore storage errors
  }
}

export function subscribeGpsAuth(cb: (user: User | null) => void): Unsubscribe {
  return onAuthStateChanged(auth, cb);
}

export async function signInGpsUser(): Promise<User> {
  const provider = new GoogleAuthProvider();
  provider.setCustomParameters({ prompt: 'select_account' });
  const cred = await signInWithPopup(auth, provider);
  return cred.user;
}

export async function signOutGpsUser(): Promise<void> {
  await signOut(auth);
}

function mapRoomDoc(id: string, data: Record<string, unknown>): GpsRoom {
  return {
    id,
    name: typeof data.name === 'string' ? data.name : id,
    ownerId: typeof data.ownerId === 'string' ? data.ownerId : '',
    status: data.status === 'closed' ? 'closed' : 'open',
    createdAtMs: toMillis(data.createdAt),
    updatedAtMs: toMillis(data.updatedAt),
  };
}

function mapMemberDoc(id: string, data: Record<string, unknown>): GpsMember {
  const rawStatus = data.status;
  const status: GpsMemberStatus =
    rawStatus === 'ok' ||
    rawStatus === 'moving' ||
    rawStatus === 'hold' ||
    rawStatus === 'sos' ||
    rawStatus === 'paused'
      ? rawStatus
      : 'paused';
  return {
    uid: typeof data.uid === 'string' ? data.uid : id,
    callsign: typeof data.callsign === 'string' ? data.callsign : 'OPERADOR',
    roleLabel: typeof data.roleLabel === 'string' ? data.roleLabel : '',
    status,
    sharing: data.sharing === true,
    lat: typeof data.lat === 'number' && Number.isFinite(data.lat) ? data.lat : 0,
    lng: typeof data.lng === 'number' && Number.isFinite(data.lng) ? data.lng : 0,
    accuracyM: typeof data.accuracyM === 'number' && Number.isFinite(data.accuracyM) ? data.accuracyM : 0,
    headingDeg: typeof data.headingDeg === 'number' && Number.isFinite(data.headingDeg) ? data.headingDeg : -1,
    speedMs: typeof data.speedMs === 'number' && Number.isFinite(data.speedMs) ? data.speedMs : -1,
    note: typeof data.note === 'string' ? data.note : '',
    createdAtMs: toMillis(data.createdAt),
    updatedAtMs: toMillis(data.updatedAt),
  };
}

export async function getGpsRoom(roomIdRaw: string): Promise<GpsRoom | null> {
  const roomId = normalizeRoomCode(roomIdRaw);
  if (!isValidRoomCode(roomId)) return null;
  const path = `gpsRooms/${roomId}`;
  try {
    const snap = await getDoc(doc(db, 'gpsRooms', roomId));
    if (!snap.exists()) return null;
    return mapRoomDoc(snap.id, snap.data() as Record<string, unknown>);
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function createGpsRoom(params: {
  name: string;
  callsign: string;
  roleLabel?: string;
  note?: string;
}): Promise<GpsRoom> {
  const user = auth.currentUser;
  if (!user || !user.emailVerified) {
    throw new Error('Autenticação Google verificada necessária.');
  }
  const cleanName = sanitizeText(params.name, MAX_ROOM_NAME_LEN);
  const cleanCallsign = sanitizeText(params.callsign, MAX_CALLSIGN_LEN);
  const cleanRole = sanitizeText(params.roleLabel ?? '', MAX_ROLE_LEN);
  const cleanNote = sanitizeText(params.note ?? '', MAX_NOTE_LEN);

  if (cleanName.length < 2) {
    throw new Error('O nome da sala deve ter pelo menos 2 caracteres.');
  }
  if (cleanCallsign.length < 1) {
    throw new Error('Indica o teu indicativo / nome.');
  }

  let roomId = generateRoomCode();
  for (let attempt = 0; attempt < 3; attempt++) {
    const existing = await getDoc(doc(db, 'gpsRooms', roomId));
    if (!existing.exists()) break;
    roomId = generateRoomCode();
  }

  const roomPath = `gpsRooms/${roomId}`;
  try {
    await setDoc(doc(db, 'gpsRooms', roomId), {
      name: cleanName,
      ownerId: user.uid,
      status: 'open',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, roomPath);
  }

  const memberPath = `gpsRooms/${roomId}/members/${user.uid}`;
  try {
    await setDoc(doc(db, 'gpsRooms', roomId, 'members', user.uid), {
      uid: user.uid,
      callsign: cleanCallsign,
      roleLabel: cleanRole,
      status: 'paused',
      sharing: false,
      lat: 0,
      lng: 0,
      accuracyM: 0,
      headingDeg: -1,
      speedMs: -1,
      note: cleanNote,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, memberPath);
  }

  saveLastGpsProfile(cleanCallsign, cleanRole);
  saveRecentGpsRoom({
    id: roomId,
    name: cleanName,
    callsign: cleanCallsign,
    roleLabel: cleanRole,
  });

  const now = Date.now();
  return {
    id: roomId,
    name: cleanName,
    ownerId: user.uid,
    status: 'open',
    createdAtMs: now,
    updatedAtMs: now,
  };
}

export async function joinGpsRoom(params: {
  roomId: string;
  callsign: string;
  roleLabel?: string;
  note?: string;
}): Promise<GpsRoom> {
  const user = auth.currentUser;
  if (!user || !user.emailVerified) {
    throw new Error('Autenticação Google verificada necessária.');
  }
  const roomId = normalizeRoomCode(params.roomId);
  if (!isValidRoomCode(roomId)) {
    throw new Error('Código de sala inválido (usa 8 letras/números).');
  }
  const cleanCallsign = sanitizeText(params.callsign, MAX_CALLSIGN_LEN);
  const cleanRole = sanitizeText(params.roleLabel ?? '', MAX_ROLE_LEN);
  const cleanNote = sanitizeText(params.note ?? '', MAX_NOTE_LEN);
  if (cleanCallsign.length < 1) {
    throw new Error('Indica o teu indicativo / nome.');
  }

  const room = await getGpsRoom(roomId);
  if (!room) {
    throw new Error('Sala não encontrada. Verifica o código de 8 caracteres.');
  }

  const memberRef = doc(db, 'gpsRooms', roomId, 'members', user.uid);
  const memberPath = `gpsRooms/${roomId}/members/${user.uid}`;
  let alreadyMember = false;
  try {
    const existingMember = await getDoc(memberRef);
    alreadyMember = existingMember.exists();
  } catch {
    alreadyMember = false;
  }

  if (!alreadyMember && room.status !== 'open') {
    throw new Error('Esta sala está fechada para novos elementos.');
  }

  try {
    if (alreadyMember) {
      await updateDoc(memberRef, {
        callsign: cleanCallsign,
        roleLabel: cleanRole,
        note: cleanNote,
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(memberRef, {
        uid: user.uid,
        callsign: cleanCallsign,
        roleLabel: cleanRole,
        status: 'paused',
        sharing: false,
        lat: 0,
        lng: 0,
        accuracyM: 0,
        headingDeg: -1,
        speedMs: -1,
        note: cleanNote,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(
      error,
      alreadyMember ? OperationType.UPDATE : OperationType.CREATE,
      memberPath
    );
  }

  saveLastGpsProfile(cleanCallsign, cleanRole);
  saveRecentGpsRoom({
    id: room.id,
    name: room.name,
    callsign: cleanCallsign,
    roleLabel: cleanRole,
  });

  return room;
}

export async function updateMyGpsPosition(
  roomIdRaw: string,
  payload: {
    lat: number;
    lng: number;
    accuracyM?: number | null;
    headingDeg?: number | null;
    speedMs?: number | null;
    sharing: boolean;
    status?: GpsMemberStatus;
  }
): Promise<void> {
  const user = auth.currentUser;
  if (!user) return;
  const roomId = normalizeRoomCode(roomIdRaw);
  if (!isValidRoomCode(roomId)) return;
  const memberPath = `gpsRooms/${roomId}/members/${user.uid}`;
  const updateBody: Record<string, unknown> = {
    sharing: payload.sharing,
    lat: clamp(payload.lat, -90, 90),
    lng: clamp(payload.lng, -180, 180),
    accuracyM: clamp(payload.accuracyM ?? 0, 0, 100_000),
    headingDeg:
      typeof payload.headingDeg === 'number' && Number.isFinite(payload.headingDeg)
        ? clamp(payload.headingDeg, 0, 360)
        : -1,
    speedMs:
      typeof payload.speedMs === 'number' && Number.isFinite(payload.speedMs)
        ? clamp(payload.speedMs, 0, 200)
        : -1,
    updatedAt: serverTimestamp(),
  };
  if (payload.status) {
    updateBody.status = payload.status;
  }
  try {
    await updateDoc(doc(db, 'gpsRooms', roomId, 'members', user.uid), updateBody);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, memberPath);
  }
}

export async function updateMyGpsProfile(
  roomIdRaw: string,
  patch: {
    callsign?: string;
    roleLabel?: string;
    status?: GpsMemberStatus;
    sharing?: boolean;
    note?: string;
  }
): Promise<void> {
  const user = auth.currentUser;
  if (!user) return;
  const roomId = normalizeRoomCode(roomIdRaw);
  if (!isValidRoomCode(roomId)) return;
  const memberPath = `gpsRooms/${roomId}/members/${user.uid}`;
  const updateBody: Record<string, unknown> = {
    updatedAt: serverTimestamp(),
  };
  if (typeof patch.callsign === 'string') {
    const clean = sanitizeText(patch.callsign, MAX_CALLSIGN_LEN);
    if (clean.length >= 1) updateBody.callsign = clean;
  }
  if (typeof patch.roleLabel === 'string') {
    updateBody.roleLabel = sanitizeText(patch.roleLabel, MAX_ROLE_LEN);
  }
  if (typeof patch.note === 'string') {
    updateBody.note = sanitizeText(patch.note, MAX_NOTE_LEN);
  }
  if (patch.status) {
    updateBody.status = patch.status;
  }
  if (typeof patch.sharing === 'boolean') {
    updateBody.sharing = patch.sharing;
  }
  try {
    await updateDoc(doc(db, 'gpsRooms', roomId, 'members', user.uid), updateBody);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, memberPath);
  }
}

export async function setGpsRoomStatus(
  roomIdRaw: string,
  status: GpsRoomStatus
): Promise<void> {
  const roomId = normalizeRoomCode(roomIdRaw);
  if (!isValidRoomCode(roomId)) return;
  const path = `gpsRooms/${roomId}`;
  try {
    await updateDoc(doc(db, 'gpsRooms', roomId), {
      status,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function removeGpsMember(
  roomIdRaw: string,
  memberUid: string
): Promise<void> {
  const roomId = normalizeRoomCode(roomIdRaw);
  if (!isValidRoomCode(roomId) || !memberUid) return;
  const path = `gpsRooms/${roomId}/members/${memberUid}`;
  try {
    await deleteDoc(doc(db, 'gpsRooms', roomId, 'members', memberUid));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function leaveGpsRoom(roomIdRaw: string): Promise<void> {
  const user = auth.currentUser;
  if (!user) return;
  await removeGpsMember(roomIdRaw, user.uid);
}

export async function deleteGpsRoom(roomIdRaw: string): Promise<void> {
  const roomId = normalizeRoomCode(roomIdRaw);
  if (!isValidRoomCode(roomId)) return;
  const membersPath = `gpsRooms/${roomId}/members`;
  try {
    const snap = await getDocs(query(collection(db, 'gpsRooms', roomId, 'members'), limit(MAX_ROOM_MEMBERS)));
    const batch = writeBatch(db);
    snap.docs.forEach((d) => batch.delete(d.ref));
    batch.delete(doc(db, 'gpsRooms', roomId));
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, membersPath);
  }
  removeRecentGpsRoom(roomId);
}

export function subscribeGpsRoom(
  roomIdRaw: string,
  onRoom: (room: GpsRoom | null) => void,
  onError?: (err: unknown) => void
): Unsubscribe {
  const roomId = normalizeRoomCode(roomIdRaw);
  const path = `gpsRooms/${roomId}`;
  return onSnapshot(
    doc(db, 'gpsRooms', roomId),
    (snap) => {
      if (!snap.exists()) {
        onRoom(null);
        return;
      }
      onRoom(mapRoomDoc(snap.id, snap.data() as Record<string, unknown>));
    },
    (error) => {
      if (onError) onError(error);
      try {
        handleFirestoreError(error, OperationType.GET, path);
      } catch {
        // Already logged by handleFirestoreError
      }
    }
  );
}

export function subscribeGpsMembers(
  roomIdRaw: string,
  onMembers: (members: GpsMember[]) => void,
  onError?: (err: unknown) => void
): Unsubscribe {
  const roomId = normalizeRoomCode(roomIdRaw);
  const path = `gpsRooms/${roomId}/members`;
  const q = query(collection(db, 'gpsRooms', roomId, 'members'), limit(MAX_ROOM_MEMBERS));
  return onSnapshot(
    q,
    (snap) => {
      const list = snap.docs.map((d) =>
        mapMemberDoc(d.id, d.data() as Record<string, unknown>)
      );
      onMembers(list);
    },
    (error) => {
      if (onError) onError(error);
      try {
        handleFirestoreError(error, OperationType.LIST, path);
      } catch {
        // Already logged by handleFirestoreError
      }
    }
  );
}
