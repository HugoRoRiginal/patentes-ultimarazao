const PREFS_KEY = 'postospt:feedback-prefs';

export interface FeedbackPrefs {
  soundEnabled: boolean;
  hapticsEnabled: boolean;
  gesturesEnabled: boolean;
}

const DEFAULT_PREFS: FeedbackPrefs = {
  soundEnabled: false,
  hapticsEnabled: true,
  gesturesEnabled: true,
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

export function loadFeedbackPrefs(): FeedbackPrefs {
  if (typeof window === 'undefined') return DEFAULT_PREFS;
  try {
    const raw = window.localStorage.getItem(PREFS_KEY);
    if (!raw) return DEFAULT_PREFS;
    const parsed = JSON.parse(raw) as Partial<FeedbackPrefs>;
    return {
      soundEnabled: typeof parsed.soundEnabled === 'boolean' ? parsed.soundEnabled : DEFAULT_PREFS.soundEnabled,
      hapticsEnabled:
        typeof parsed.hapticsEnabled === 'boolean' ? parsed.hapticsEnabled : DEFAULT_PREFS.hapticsEnabled,
      gesturesEnabled:
        typeof parsed.gesturesEnabled === 'boolean' ? parsed.gesturesEnabled : DEFAULT_PREFS.gesturesEnabled,
    };
  } catch {
    return DEFAULT_PREFS;
  }
}

export function saveFeedbackPrefs(prefs: FeedbackPrefs): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(PREFS_KEY, JSON.stringify(prefs));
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
