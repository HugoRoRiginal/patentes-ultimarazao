export const NATO_ALPHABET: Array<{ char: string; word: string; morse: string }> = [
  { char: 'A', word: 'Alpha', morse: '.-' },
  { char: 'B', word: 'Bravo', morse: '-...' },
  { char: 'C', word: 'Charlie', morse: '-.-.' },
  { char: 'D', word: 'Delta', morse: '-..' },
  { char: 'E', word: 'Echo', morse: '.' },
  { char: 'F', word: 'Foxtrot', morse: '..-.' },
  { char: 'G', word: 'Golf', morse: '--.' },
  { char: 'H', word: 'Hotel', morse: '....' },
  { char: 'I', word: 'India', morse: '..' },
  { char: 'J', word: 'Juliett', morse: '.---' },
  { char: 'K', word: 'Kilo', morse: '-.-' },
  { char: 'L', word: 'Lima', morse: '.-..' },
  { char: 'M', word: 'Mike', morse: '--' },
  { char: 'N', word: 'November', morse: '-.' },
  { char: 'O', word: 'Oscar', morse: '---' },
  { char: 'P', word: 'Papa', morse: '.--.' },
  { char: 'Q', word: 'Quebec', morse: '--.-' },
  { char: 'R', word: 'Romeo', morse: '.-.' },
  { char: 'S', word: 'Sierra', morse: '...' },
  { char: 'T', word: 'Tango', morse: '-' },
  { char: 'U', word: 'Uniform', morse: '..-' },
  { char: 'V', word: 'Victor', morse: '...-' },
  { char: 'W', word: 'Whiskey', morse: '.--' },
  { char: 'X', word: 'X-ray', morse: '-..-' },
  { char: 'Y', word: 'Yankee', morse: '-.--' },
  { char: 'Z', word: 'Zulu', morse: '--..' },
  { char: '0', word: 'Zero', morse: '-----' },
  { char: '1', word: 'One', morse: '.----' },
  { char: '2', word: 'Two', morse: '..---' },
  { char: '3', word: 'Three', morse: '...--' },
  { char: '4', word: 'Four', morse: '....-' },
  { char: '5', word: 'Five', morse: '.....' },
  { char: '6', word: 'Six', morse: '-....' },
  { char: '7', word: 'Seven', morse: '--...' },
  { char: '8', word: 'Eight', morse: '---..' },
  { char: '9', word: 'Nine', morse: '----.' },
];

const NATO_MAP = new Map(NATO_ALPHABET.map((item) => [item.char, item]));

export function textToNato(input: string): string[] {
  const clean = input
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toUpperCase();
  const out: string[] = [];
  for (const ch of clean) {
    if (ch === ' ') {
      out.push(' / ');
    } else {
      const hit = NATO_MAP.get(ch);
      if (hit) out.push(hit.word);
    }
  }
  return out;
}

export function textToMorse(input: string): string {
  const clean = input
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toUpperCase();
  const out: string[] = [];
  for (const ch of clean) {
    if (ch === ' ') {
      out.push('/');
    } else {
      const hit = NATO_MAP.get(ch);
      if (hit) out.push(hit.morse);
    }
  }
  return out.join(' ');
}

export interface DmsCoord {
  deg: number;
  min: number;
  sec: number;
  dir: 'N' | 'S' | 'E' | 'W';
}

export function decimalToDms(val: number, isLat: boolean): DmsCoord {
  const dir: DmsCoord['dir'] = isLat ? (val >= 0 ? 'N' : 'S') : val >= 0 ? 'E' : 'W';
  const abs = Math.abs(val);
  const deg = Math.floor(abs);
  const minFull = (abs - deg) * 60;
  const min = Math.floor(minFull);
  const sec = Math.round((minFull - min) * 600) / 10;
  return { deg, min, sec, dir };
}

export function formatDms(c: DmsCoord): string {
  return `${c.deg}° ${String(c.min).padStart(2, '0')}′ ${c.sec.toFixed(1).padStart(4, '0')}″ ${c.dir}`;
}

export interface UtmCoord {
  zone: number;
  band: string;
  easting: number;
  northing: number;
}

const UTM_BANDS = 'CDEFGHJKLMNPQRSTUVWX';

/** WGS84 Lat/Long decimal degrees -> UTM easting/northing/zone/band */
export function latLonToUtm(lat: number, lon: number): UtmCoord | null {
  if (!Number.isFinite(lat) || !Number.isFinite(lon) || lat < -80 || lat > 84 || lon < -180 || lon > 180) {
    return null;
  }
  const a = 6378137.0;
  const f = 1 / 298.257223563;
  const k0 = 0.9996;
  const e2 = 2 * f - f * f;
  const ep2 = e2 / (1 - e2);

  const zone = Math.floor((lon + 180) / 6) + 1;
  const lon0 = ((zone - 1) * 6 - 180 + 3) * (Math.PI / 180);
  const phi = lat * (Math.PI / 180);
  const lam = lon * (Math.PI / 180);

  const sinPhi = Math.sin(phi);
  const cosPhi = Math.cos(phi);
  const tanPhi = Math.tan(phi);

  const N = a / Math.sqrt(1 - e2 * sinPhi * sinPhi);
  const T = tanPhi * tanPhi;
  const C = ep2 * cosPhi * cosPhi;
  const A = cosPhi * (lam - lon0);

  const M =
    a *
    ((1 - e2 / 4 - (3 * e2 * e2) / 64 - (5 * e2 * e2 * e2) / 256) * phi -
      ((3 * e2) / 8 + (3 * e2 * e2) / 32 + (45 * e2 * e2 * e2) / 1024) * Math.sin(2 * phi) +
      ((15 * e2 * e2) / 256 + (45 * e2 * e2 * e2) / 1024) * Math.sin(4 * phi) -
      ((35 * e2 * e2 * e2) / 3072) * Math.sin(6 * phi));

  const easting =
    k0 *
      N *
      (A +
        ((1 - T + C) * A * A * A) / 6 +
        ((5 - 18 * T + T * T + 72 * C - 58 * ep2) * Math.pow(A, 5)) / 120) +
    500000;

  let northing =
    k0 *
    (M +
      N *
        tanPhi *
        ((A * A) / 2 +
          ((5 - T + 9 * C + 4 * C * C) * Math.pow(A, 4)) / 24 +
          ((61 - 58 * T + T * T + 600 * C - 330 * ep2) * Math.pow(A, 6)) / 720));

  if (lat < 0) northing += 10000000;

  const bandIdx = Math.max(0, Math.min(UTM_BANDS.length - 1, Math.floor((lat + 80) / 8)));
  return {
    zone,
    band: UTM_BANDS[bandIdx],
    easting: Math.round(easting),
    northing: Math.round(northing),
  };
}
