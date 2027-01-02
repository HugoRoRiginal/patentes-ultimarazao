const DEG2RAD = Math.PI / 180;
const RAD2DEG = 180 / Math.PI;
const DECLINATION_STORAGE_KEY = 'postospt:compass-declination';

export function normalizeHeading(deg: number): number {
  if (!Number.isFinite(deg)) return 0;
  const mod = deg % 360;
  return mod < 0 ? mod + 360 : mod;
}

export function backAzimuth(deg: number): number {
  return normalizeHeading(deg + 180);
}

/** Shortest signed angular delta from `fromDeg` to `toDeg` in [-180, 180]. */
export function shortestAngleDelta(fromDeg: number, toDeg: number): number {
  let diff = ((toDeg - fromDeg + 540) % 360) - 180;
  if (diff < -180) diff += 360;
  return diff;
}

/**
 * Circular exponential moving average filter that avoids wrap-around glitches at 0°/360°.
 */
export function smoothHeading(prevDeg: number | null, nextDeg: number, alpha = 0.2): number {
  const target = normalizeHeading(nextDeg);
  if (prevDeg === null || !Number.isFinite(prevDeg)) return target;
  const delta = shortestAngleDelta(prevDeg, target);
  return normalizeHeading(prevDeg + delta * alpha);
}

/**
 * Advances a continuous display angle by the shortest path toward `targetHeadingDeg`
 * so CSS rotate() never spins 358° backwards across North.
 */
export function unwrapAngle(currentDisplayDeg: number, targetHeadingDeg: number): number {
  const delta = shortestAngleDelta(currentDisplayDeg, normalizeHeading(targetHeadingDeg));
  return currentDisplayDeg + delta;
}

export function getScreenOrientationAngle(): number {
  if (typeof window === 'undefined') return 0;
  const apiAngle = window.screen?.orientation?.angle;
  if (typeof apiAngle === 'number' && Number.isFinite(apiAngle)) {
    return apiAngle;
  }
  const legacy = (window as unknown as { orientation?: number }).orientation;
  if (typeof legacy === 'number' && Number.isFinite(legacy)) {
    return legacy;
  }
  return 0;
}

/**
 * Computes tilt- and screen-orientation-compensated compass heading (0 = N, 90 = E, clockwise)
 * from W3C DeviceOrientation angles (alpha, beta, gamma) in an absolute Earth frame.
 */
export function computeTiltCompensatedHeading(
  alpha: number,
  beta: number,
  gamma: number,
  screenAngleDeg = 0
): number | null {
  if (!Number.isFinite(alpha) || !Number.isFinite(beta) || !Number.isFinite(gamma)) {
    return null;
  }

  const x = beta * DEG2RAD;
  const y = gamma * DEG2RAD;
  const z = alpha * DEG2RAD;

  const cX = Math.cos(x);
  const sX = Math.sin(x);
  const cY = Math.cos(y);
  const sY = Math.sin(y);
  const cZ = Math.cos(z);
  const sZ = Math.sin(z);

  // Rotation matrix R = Rz(alpha) * Rx(beta) * Ry(gamma) columns (device axes in ENU world frame)
  // Col 0 (+X right edge), Col 1 (+Y top edge), Col 2 (+Z out of screen)
  const r00 = cZ * cY - sZ * sX * sY;
  const r10 = sZ * cY + cZ * sX * sY;

  const r01 = -sZ * cX;
  const r11 = cZ * cX;
  const r21 = sX;

  const r02 = cZ * sY + sZ * sX * cY;
  const r12 = sZ * sY - cZ * sX * cY;

  // Screen-up unit vector in device XY plane, adjusted for screen rotation
  const sRad = screenAngleDeg * DEG2RAD;
  const uLocalX = Math.sin(sRad);
  const uLocalY = Math.cos(sRad);

  const upWorldE = r00 * uLocalX + r01 * uLocalY;
  const upWorldN = r10 * uLocalX + r11 * uLocalY;
  const upHorizMag = Math.hypot(upWorldE, upWorldN);

  // Back-of-device (-Z) vector in world ENU (where camera points when held upright)
  const backWorldE = -r02;
  const backWorldN = -r12;
  const backHorizMag = Math.hypot(backWorldE, backWorldN);

  // Use back vector when phone is held upright facing the user (prevents zenith singularity)
  let east = upWorldE;
  let north = upWorldN;
  if (r21 > 0 && backHorizMag > upHorizMag) {
    east = backWorldE;
    north = backWorldN;
  }

  if (Math.hypot(east, north) < 1e-3) {
    return null;
  }

  // Compass heading is clockwise from North (+Y) toward East (+X)
  return normalizeHeading(Math.atan2(east, north) * RAD2DEG);
}

export function getCardinalLabel(deg: number, labels: readonly string[]): string {
  const step = 360 / labels.length;
  const idx = Math.round(normalizeHeading(deg) / step) % labels.length;
  return labels[idx];
}

export function loadMagneticDeclination(): number {
  if (typeof window === 'undefined') return 0;
  try {
    const raw = window.localStorage.getItem(DECLINATION_STORAGE_KEY);
    if (!raw) return 0;
    const n = Number(raw);
    if (!Number.isFinite(n)) return 0;
    return Math.max(-30, Math.min(30, Math.round(n * 2) / 2));
  } catch {
    return 0;
  }
}

export function saveMagneticDeclination(deg: number): void {
  if (typeof window === 'undefined') return;
  try {
    const clamped = Math.max(-30, Math.min(30, Math.round(deg * 2) / 2));
    window.localStorage.setItem(DECLINATION_STORAGE_KEY, String(clamped));
  } catch {
    // ignore storage errors
  }
}

/**
 * Parses decimal ("38.7223, -9.1393") or simple DMS coordinates into { lat, lng }.
 */
export function parseCoordinateInput(raw: string): { lat: number; lng: number } | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;

  // Try decimal lat, lng (with comma, semicolon, or whitespace separator)
  const decMatch = trimmed.match(/^(-?\d{1,2}(?:\.\d+)?)\s*[,;\s]\s*(-?\d{1,3}(?:\.\d+)?)$/);
  if (decMatch) {
    const lat = Number(decMatch[1]);
    const lng = Number(decMatch[2]);
    if (Number.isFinite(lat) && Number.isFinite(lng) && Math.abs(lat) <= 90 && Math.abs(lng) <= 180) {
      return { lat, lng };
    }
  }

  // Try DMS: e.g. 38° 43' 20.3" N 9° 08' 21.5" W
  const dmsRegex =
    /(\d{1,3})\s*[°d]\s*(\d{1,2})\s*['′m]\s*(\d{1,2}(?:\.\d+)?)\s*["″s]?\s*([NSEWnsew])/g;
  const parts = Array.from(trimmed.matchAll(dmsRegex));
  if (parts.length === 2) {
    const toDec = (m: RegExpMatchArray) => {
      const d = Number(m[1]);
      const min = Number(m[2]);
      const sec = Number(m[3]);
      const dir = m[4].toUpperCase();
      if (!Number.isFinite(d) || !Number.isFinite(min) || !Number.isFinite(sec)) return null;
      const sign = dir === 'S' || dir === 'W' ? -1 : 1;
      return { value: sign * (d + min / 60 + sec / 3600), isLat: dir === 'N' || dir === 'S' };
    };
    const p1 = toDec(parts[0]);
    const p2 = toDec(parts[1]);
    if (p1 && p2 && p1.isLat !== p2.isLat) {
      const lat = p1.isLat ? p1.value : p2.value;
      const lng = p1.isLat ? p2.value : p1.value;
      if (Math.abs(lat) <= 90 && Math.abs(lng) <= 180) {
        return { lat, lng };
      }
    }
  }

  return null;
}
