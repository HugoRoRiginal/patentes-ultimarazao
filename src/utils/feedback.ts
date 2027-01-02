const PREFS_KEY = 'postospt:feedback-prefs';

export type CoordFormatPref = 'wgs84' | 'dms' | 'utm';
export type SpeedUnitPref = 'kmh' | 'ms' | 'knots';

export interface FeedbackPrefs {
  soundEnabled: boolean;
  hapticsEnabled: boolean;
  gesturesEnabled: boolean;
  reducedMotion?: boolean;
  defaultCoordFormat?: CoordFormatPref;
  speedUnit?: SpeedUnitPref;
}

const DEFAULT_PREFS: Required<FeedbackPrefs> = {
  soundEnabled: false,
  hapticsEnabled: true,
  gesturesEnabled: true,
  reducedMotion: false,
  defaultCoordFormat: 'wgs84',
  speedUnit: 'kmh',
};

let audioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const Ctx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctx) return null;
  if (!audioCtx) {
    try {
      audioCtx = new Ctx();
    } catch {
      return null;
    }
  }
  if (audioCtx.state === 'suspended') {
    void audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

export function applyMotionPref(reducedMotion: boolean): void {
  if (typeof document === 'undefined') return;
  if (reducedMotion) {
    document.documentElement.setAttribute('data-reduced-motion', 'on');
  } else {
    document.documentElement.removeAttribute('data-reduced-motion');
  }
}

export function formatSpeedValue(speedMs: number, unit: SpeedUnitPref = 'kmh'): string {
  if (!Number.isFinite(speedMs) || speedMs < 0) return '—';
  if (unit === 'ms') return `${speedMs.toFixed(1)} m/s`;
  if (unit === 'knots') return `${(speedMs * 1.94384).toFixed(1)} kn`;
  return `${(speedMs * 3.6).toFixed(1)} km/h`;
}

export function loadFeedbackPrefs(): Required<FeedbackPrefs> {
  if (typeof window === 'undefined') return DEFAULT_PREFS;
  try {
    const raw = window.localStorage.getItem(PREFS_KEY);
    if (!raw) return DEFAULT_PREFS;
    const parsed = JSON.parse(raw) as Partial<FeedbackPrefs>;
    const coord =
      parsed.defaultCoordFormat === 'dms' || parsed.defaultCoordFormat === 'utm'
        ? parsed.defaultCoordFormat
        : 'wgs84';
    const speed =
      parsed.speedUnit === 'ms' || parsed.speedUnit === 'knots' ? parsed.speedUnit : 'kmh';
    return {
      soundEnabled:
        typeof parsed.soundEnabled === 'boolean' ? parsed.soundEnabled : DEFAULT_PREFS.soundEnabled,
      hapticsEnabled:
        typeof parsed.hapticsEnabled === 'boolean'
          ? parsed.hapticsEnabled
          : DEFAULT_PREFS.hapticsEnabled,
      gesturesEnabled:
        typeof parsed.gesturesEnabled === 'boolean'
          ? parsed.gesturesEnabled
          : DEFAULT_PREFS.gesturesEnabled,
      reducedMotion:
        typeof parsed.reducedMotion === 'boolean'
          ? parsed.reducedMotion
          : DEFAULT_PREFS.reducedMotion,
      defaultCoordFormat: coord,
      speedUnit: speed,
    };
  } catch {
    return DEFAULT_PREFS;
  }
}

export function saveFeedbackPrefs(prefs: FeedbackPrefs): void {
  if (typeof window === 'undefined') return;
  try {
    const normalized: Required<FeedbackPrefs> = {
      soundEnabled: prefs.soundEnabled,
      hapticsEnabled: prefs.hapticsEnabled,
      gesturesEnabled: prefs.gesturesEnabled,
      reducedMotion: !!prefs.reducedMotion,
      defaultCoordFormat:
        prefs.defaultCoordFormat === 'dms' || prefs.defaultCoordFormat === 'utm'
          ? prefs.defaultCoordFormat
          : 'wgs84',
      speedUnit: prefs.speedUnit === 'ms' || prefs.speedUnit === 'knots' ? prefs.speedUnit : 'kmh',
    };
    window.localStorage.setItem(PREFS_KEY, JSON.stringify(normalized));
    applyMotionPref(normalized.reducedMotion);
  } catch {
    // Ignore storage quota errors
  }
}

export function triggerGestureTick(hapticsEnabled: boolean): void {
  if (!hapticsEnabled || typeof navigator === 'undefined' || typeof navigator.vibrate !== 'function') {
    return;
  }
  try {
    navigator.vibrate(10);
  } catch {
    // Ignore vibration errors
  }
}

function playTone(
  ctx: AudioContext,
  freq: number,
  startOffset: number,
  duration: number,
  gainPeak: number,
  type: OscillatorType
) {
  const now = ctx.currentTime + startOffset;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, now);
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(gainPeak, now + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + duration + 0.02);
}

export function playAnswerFeedback(isCorrect: boolean, prefs: FeedbackPrefs): void {
  if (prefs.hapticsEnabled && typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
    try {
      navigator.vibrate(isCorrect ? 22 : [38, 35, 38]);
    } catch {
      // Ignore vibration errors
    }
  }

  if (!prefs.soundEnabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  try {
    if (isCorrect) {
      playTone(ctx, 587.33, 0, 0.14, 0.07, 'triangle'); // D5
      playTone(ctx, 880, 0.08, 0.18, 0.06, 'triangle'); // A5
    } else {
      playTone(ctx, 210, 0, 0.18, 0.07, 'sine');
      playTone(ctx, 165, 0.1, 0.22, 0.06, 'sine');
    }
  } catch {
    // Ignore Web Audio playback errors
  }
}
