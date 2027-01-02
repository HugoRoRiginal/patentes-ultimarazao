import { haversineMeters } from '../services/gpsSquad';

export type WaypointCategory = 'base' | 'rally' | 'danger' | 'water' | 'vehicle' | 'other';

export interface SavedWaypoint {
  id: string;
  name: string;
  category: WaypointCategory;
  lat: number;
  lng: number;
  altitudeM: number | null;
  note: string;
  createdAtMs: number;
}

export interface TrackPoint {
  lat: number;
  lng: number;
  altitudeM: number | null;
  speedMs: number | null;
  accuracyM: number;
  timestampMs: number;
}

export interface TrackStats {
  distanceM: number;
  elevationGainM: number;
  elevationLossM: number;
  maxSpeedKmh: number;
  avgSpeedKmh: number;
  elapsedMs: number;
}

const WAYPOINTS_STORAGE_KEY = 'postospt:gps-waypoints';
const MAX_WAYPOINTS = 50;
export const MAX_TRACK_POINTS = 1500;

const VALID_CATEGORIES = new Set<WaypointCategory>([
  'base',
  'rally',
  'danger',
  'water',
  'vehicle',
  'other',
]);

export function loadSavedWaypoints(): SavedWaypoint[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(WAYPOINTS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter((w): w is SavedWaypoint => {
        if (!w || typeof w !== 'object') return false;
        const item = w as Partial<SavedWaypoint>;
        return (
          typeof item.id === 'string' &&
          typeof item.name === 'string' &&
          typeof item.lat === 'number' &&
          Number.isFinite(item.lat) &&
          Math.abs(item.lat) <= 90 &&
          typeof item.lng === 'number' &&
          Number.isFinite(item.lng) &&
          Math.abs(item.lng) <= 180
        );
      })
      .map((w) => ({
        id: w.id,
        name: w.name.slice(0, 48),
        category: VALID_CATEGORIES.has(w.category) ? w.category : 'other',
        lat: w.lat,
        lng: w.lng,
        altitudeM: typeof w.altitudeM === 'number' && Number.isFinite(w.altitudeM) ? w.altitudeM : null,
        note: typeof w.note === 'string' ? w.note.slice(0, 120) : '',
        createdAtMs: typeof w.createdAtMs === 'number' ? w.createdAtMs : Date.now(),
      }))
      .slice(0, MAX_WAYPOINTS);
  } catch {
    return [];
  }
}

export function saveWaypoints(list: SavedWaypoint[]): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(
      WAYPOINTS_STORAGE_KEY,
      JSON.stringify(list.slice(0, MAX_WAYPOINTS))
    );
  } catch {
    // ignore storage quota errors
  }
}

export function addWaypoint(
  existing: SavedWaypoint[],
  input: Omit<SavedWaypoint, 'id' | 'createdAtMs'>
): SavedWaypoint[] {
  const id = `wp_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
  const nextItem: SavedWaypoint = {
    id,
    name: input.name.trim().slice(0, 48) || 'Ponto',
    category: VALID_CATEGORIES.has(input.category) ? input.category : 'other',
    lat: input.lat,
    lng: input.lng,
    altitudeM: input.altitudeM,
    note: input.note.trim().slice(0, 120),
    createdAtMs: Date.now(),
  };
  const next = [nextItem, ...existing].slice(0, MAX_WAYPOINTS);
  saveWaypoints(next);
  return next;
}

export function deleteWaypoint(existing: SavedWaypoint[], id: string): SavedWaypoint[] {
  const next = existing.filter((w) => w.id !== id);
  saveWaypoints(next);
  return next;
}

export function computeTrackStats(points: TrackPoint[], fallbackElapsedMs = 0): TrackStats {
  if (points.length === 0) {
    return {
      distanceM: 0,
      elevationGainM: 0,
      elevationLossM: 0,
      maxSpeedKmh: 0,
      avgSpeedKmh: 0,
      elapsedMs: fallbackElapsedMs,
    };
  }

  let distanceM = 0;
  let elevationGainM = 0;
  let elevationLossM = 0;
  let maxSpeedMs = 0;
  let lastAlt: number | null = points[0].altitudeM;

  for (let i = 0; i < points.length; i++) {
    const cur = points[i];
    if (cur.speedMs !== null && Number.isFinite(cur.speedMs) && cur.speedMs > maxSpeedMs) {
      maxSpeedMs = cur.speedMs;
    }
    if (i > 0) {
      const prev = points[i - 1];
      const seg = haversineMeters(prev.lat, prev.lng, cur.lat, cur.lng);
      // Ignore tiny sub-2m GPS jitter
      if (seg >= 2) {
        distanceM += seg;
      }
      if (cur.altitudeM !== null && Number.isFinite(cur.altitudeM)) {
        if (lastAlt === null) {
          lastAlt = cur.altitudeM;
        } else {
          const diff = cur.altitudeM - lastAlt;
          // 3m deadband avoids vertical GPS drift inflating gain/loss
          if (Math.abs(diff) >= 3) {
            if (diff > 0) elevationGainM += diff;
            else elevationLossM += Math.abs(diff);
            lastAlt = cur.altitudeM;
          }
        }
      }
    }
  }

  const elapsedMs =
    points.length >= 2
      ? Math.max(fallbackElapsedMs, points[points.length - 1].timestampMs - points[0].timestampMs)
      : fallbackElapsedMs;
  const elapsedHours = elapsedMs / 3_600_000;
  const avgSpeedKmh = elapsedHours > 0.002 ? distanceM / 1000 / elapsedHours : 0;

  return {
    distanceM,
    elevationGainM,
    elevationLossM,
    maxSpeedKmh: maxSpeedMs * 3.6,
    avgSpeedKmh,
    elapsedMs,
  };
}

export function formatDuration(ms: number): string {
  const totalSec = Math.max(0, Math.floor(ms / 1000));
  const h = Math.floor(totalSec / 3600);
  const m = Math.floor((totalSec % 3600) / 60);
  const s = totalSec % 60;
  if (h > 0) {
    return `${h}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  }
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export function formatWalkEta(distanceM: number, speedKmh = 4.5): string {
  if (!Number.isFinite(distanceM) || distanceM < 0) return '—';
  const totalMinutes = Math.round((distanceM / 1000 / speedKmh) * 60);
  if (totalMinutes < 1) return '< 1 min';
  if (totalMinutes < 60) return `${totalMinutes} min`;
  const h = Math.floor(totalMinutes / 60);
  const m = totalMinutes % 60;
  return m > 0 ? `${h}h ${m}m` : `${h}h`;
}

function escapeXml(raw: string): string {
  return raw
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

export function buildGpxXml(
  name: string,
  trackPoints: TrackPoint[],
  waypoints: SavedWaypoint[]
): string {
  const safeName = escapeXml(name || 'PostosPT GPS');
  const nowIso = new Date().toISOString();

  const wptXml = waypoints
    .map((w) => {
      const ele = w.altitudeM !== null ? `<ele>${w.altitudeM.toFixed(1)}</ele>` : '';
      const desc = w.note ? `<desc>${escapeXml(w.note)}</desc>` : '';
      return `  <wpt lat="${w.lat.toFixed(6)}" lon="${w.lng.toFixed(6)}">${ele}<name>${escapeXml(
        w.name
      )}</name><sym>${escapeXml(w.category)}</sym>${desc}</wpt>`;
    })
    .join('\n');

  const trkXml =
    trackPoints.length > 0
      ? [
          `  <trk>`,
          `    <name>${safeName}</name>`,
          `    <trkseg>`,
          ...trackPoints.map((p) => {
            const ele = p.altitudeM !== null ? `<ele>${p.altitudeM.toFixed(1)}</ele>` : '';
            const time = `<time>${new Date(p.timestampMs).toISOString()}</time>`;
            return `      <trkpt lat="${p.lat.toFixed(6)}" lon="${p.lng.toFixed(6)}">${ele}${time}</trkpt>`;
          }),
          `    </trkseg>`,
          `  </trk>`,
        ].join('\n')
      : '';

  return [
    `<?xml version="1.0" encoding="UTF-8"?>`,
    `<gpx version="1.1" creator="PostosPT" xmlns="http://www.topografix.com/GPX/1/1">`,
    `  <metadata><name>${safeName}</name><time>${nowIso}</time></metadata>`,
    wptXml,
    trkXml,
    `</gpx>`,
  ]
    .filter(Boolean)
    .join('\n');
}

export function downloadTextFile(filename: string, content: string, mimeType: string): void {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function clearAllWaypoints(): SavedWaypoint[] {
  saveWaypoints([]);
  return [];
}

/**
 * Safely parses a user-selected GPX XML file into bounded waypoints and track points.
 */
export function parseGpxXml(xmlText: string): {
  waypoints: Omit<SavedWaypoint, 'id' | 'createdAtMs'>[];
  trackPoints: TrackPoint[];
} {
  if (typeof DOMParser === 'undefined' || !xmlText.trim()) {
    return { waypoints: [], trackPoints: [] };
  }
  const doc = new DOMParser().parseFromString(xmlText, 'text/xml');
  if (doc.querySelector('parsererror')) {
    return { waypoints: [], trackPoints: [] };
  }

  const waypoints: Omit<SavedWaypoint, 'id' | 'createdAtMs'>[] = [];
  const wptNodes = Array.from(doc.querySelectorAll('wpt')).slice(0, MAX_WAYPOINTS);
  for (const node of wptNodes) {
    const lat = Number(node.getAttribute('lat'));
    const lng = Number(node.getAttribute('lon'));
    if (!Number.isFinite(lat) || !Number.isFinite(lng) || Math.abs(lat) > 90 || Math.abs(lng) > 180) {
      continue;
    }
    const rawName = node.querySelector('name')?.textContent?.trim() ?? 'Ponto GPX';
    const rawNote = node.querySelector('desc')?.textContent?.trim() ?? '';
    const rawSym = (node.querySelector('sym')?.textContent?.trim().toLowerCase() ?? 'other') as WaypointCategory;
    const rawEle = node.querySelector('ele')?.textContent;
    const ele = rawEle !== null && rawEle !== undefined ? Number(rawEle) : NaN;
    waypoints.push({
      name: rawName.slice(0, 48) || 'Ponto GPX',
      category: VALID_CATEGORIES.has(rawSym) ? rawSym : 'other',
      lat,
      lng,
      altitudeM: Number.isFinite(ele) ? ele : null,
      note: rawNote.slice(0, 120),
    });
  }

  const trackPoints: TrackPoint[] = [];
  const trkNodes = Array.from(doc.querySelectorAll('trkpt')).slice(0, MAX_TRACK_POINTS);
  const now = Date.now();
  trkNodes.forEach((node, idx) => {
    const lat = Number(node.getAttribute('lat'));
    const lng = Number(node.getAttribute('lon'));
    if (!Number.isFinite(lat) || !Number.isFinite(lng) || Math.abs(lat) > 90 || Math.abs(lng) > 180) {
      return;
    }
    const rawEle = node.querySelector('ele')?.textContent;
    const ele = rawEle !== null && rawEle !== undefined ? Number(rawEle) : NaN;
    const rawTime = node.querySelector('time')?.textContent;
    const parsedTime = rawTime ? Date.parse(rawTime) : NaN;
    trackPoints.push({
      lat,
      lng,
      altitudeM: Number.isFinite(ele) ? ele : null,
      speedMs: null,
      accuracyM: 0,
      timestampMs: Number.isFinite(parsedTime) ? parsedTime : now + idx * 1000,
    });
  });

  return { waypoints, trackPoints };
}

export function buildTacticalReport(params: {
  decimal: string;
  dms: string;
  utm: string;
  accuracyM: number;
  altitudeM: number | null;
  speedLabel: string | null;
  headingDeg: number | null;
  headingMils: number | null;
  mapsUrl: string;
  declinationDeg: number;
}): string {
  const utc = new Date().toISOString().replace('T', ' ').slice(0, 19) + ' UTC';
  const lines = [
    'POSTOSPT · RELATÓRIO GPS',
    `Data/Hora: ${utc}`,
    `WGS84: ${params.decimal}`,
    `DMS: ${params.dms}`,
  ];
  if (params.utm) lines.push(`UTM: ${params.utm}`);
  lines.push(`Precisão: ±${Math.round(params.accuracyM)} m`);
  if (params.altitudeM !== null) lines.push(`Altitude: ${Math.round(params.altitudeM)} m`);
  if (params.speedLabel) lines.push(`Velocidade: ${params.speedLabel}`);
  if (params.headingDeg !== null && params.headingMils !== null) {
    lines.push(`Rumo: ${Math.round(params.headingDeg)}° / ${params.headingMils} mils`);
  }
  if (params.declinationDeg !== 0) {
    const sign = params.declinationDeg > 0 ? '+' : '';
    lines.push(`Declinação magnética: ${sign}${params.declinationDeg}°`);
  }
  lines.push(`Mapa: ${params.mapsUrl}`);
  return lines.join('\n');
}
