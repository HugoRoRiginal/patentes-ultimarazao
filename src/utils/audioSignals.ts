export interface BugleCallSpec {
  id: 'sentido' | 'alvorada' | 'continencia' | 'rancho' | 'silencio';
  name: string;
  usage: string;
  notes: Array<{ freq: number; dur: number; gap?: number }>;
}

/**
 * Offline synthesized bugle/clarim calls using Web Audio API (no external audio files).
 * Frequencies correspond to natural B♭/C bugle harmonics (C4, G4, C5, E5, G5).
 */
export const BUGLE_CALLS: BugleCallSpec[] = [
  {
    id: 'sentido',
    name: 'Toque de Sentido',
    usage: 'Prepara a força para posição de sentido antes de ordens, inspeções ou continência.',
    notes: [
      { freq: 392, dur: 0.22, gap: 0.06 },
      { freq: 523.25, dur: 0.22, gap: 0.06 },
      { freq: 659.25, dur: 0.45, gap: 0.14 },
      { freq: 523.25, dur: 0.18, gap: 0.05 },
      { freq: 659.25, dur: 0.65 },
    ],
  },
  {
    id: 'alvorada',
    name: 'Toque de Alvorada',
    usage: 'Sinal matinal de despertar no quartel e início das atividades diárias.',
    notes: [
      { freq: 392, dur: 0.16, gap: 0.04 },
      { freq: 523.25, dur: 0.16, gap: 0.04 },
      { freq: 659.25, dur: 0.16, gap: 0.04 },
      { freq: 523.25, dur: 0.14, gap: 0.04 },
      { freq: 783.99, dur: 0.34, gap: 0.12 },
      { freq: 659.25, dur: 0.16, gap: 0.04 },
      { freq: 523.25, dur: 0.16, gap: 0.04 },
      { freq: 659.25, dur: 0.16, gap: 0.04 },
      { freq: 783.99, dur: 0.55 },
    ],
  },
  {
    id: 'continencia',
    name: 'Continência / Apresentar Armas',
    usage: 'Homenagem solene a bandeira nacional, altas entidades ou cerimónias oficiais.',
    notes: [
      { freq: 523.25, dur: 0.28, gap: 0.08 },
      { freq: 659.25, dur: 0.28, gap: 0.08 },
      { freq: 783.99, dur: 0.55, gap: 0.18 },
      { freq: 783.99, dur: 0.22, gap: 0.05 },
      { freq: 659.25, dur: 0.22, gap: 0.05 },
      { freq: 523.25, dur: 0.65 },
    ],
  },
  {
    id: 'rancho',
    name: 'Toque de Rancho',
    usage: 'Anuncia a hora da refeição na unidade militar.',
    notes: [
      { freq: 523.25, dur: 0.14, gap: 0.04 },
      { freq: 392, dur: 0.14, gap: 0.04 },
      { freq: 523.25, dur: 0.14, gap: 0.04 },
      { freq: 659.25, dur: 0.26, gap: 0.08 },
      { freq: 523.25, dur: 0.14, gap: 0.04 },
      { freq: 659.25, dur: 0.14, gap: 0.04 },
      { freq: 392, dur: 0.36, gap: 0.1 },
      { freq: 523.25, dur: 0.42 },
    ],
  },
  {
    id: 'silencio',
    name: 'Toque de Silêncio',
    usage: 'Encerra o dia militar ou presta homenagem solene em cerimónias fúnebres e tributos.',
    notes: [
      { freq: 392, dur: 0.55, gap: 0.14 },
      { freq: 392, dur: 0.35, gap: 0.08 },
      { freq: 523.25, dur: 1.05, gap: 0.22 },
      { freq: 392, dur: 0.4, gap: 0.1 },
      { freq: 523.25, dur: 0.4, gap: 0.1 },
      { freq: 659.25, dur: 1.25 },
    ],
  },
];

let activeAudioCtx: AudioContext | null = null;
let stopTimer: number | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const Ctx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctx) return null;
  if (!activeAudioCtx || activeAudioCtx.state === 'closed') {
    activeAudioCtx = new Ctx();
  }
  if (activeAudioCtx.state === 'suspended') {
    void activeAudioCtx.resume();
  }
  return activeAudioCtx;
}

export function stopSignalPlayback(): void {
  if (stopTimer !== null) {
    window.clearTimeout(stopTimer);
    stopTimer = null;
  }
  if (activeAudioCtx && activeAudioCtx.state !== 'closed') {
    void activeAudioCtx.close().catch(() => {});
    activeAudioCtx = null;
  }
}

export function playBugleCall(
  call: BugleCallSpec,
  onEnded?: () => void
): () => void {
  stopSignalPlayback();
  const ctx = getAudioContext();
  if (!ctx) {
    onEnded?.();
    return () => {};
  }

  let t = ctx.currentTime + 0.04;
  for (const note of call.notes) {
    const osc = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();

    // Warm brass-like blend (triangle + slight sawtooth through low-pass)
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(note.freq, t);
    osc2.type = 'sawtooth';
    osc2.frequency.setValueAtTime(note.freq, t);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(Math.min(2200, note.freq * 3.1), t);

    const osc2Gain = ctx.createGain();
    osc2Gain.gain.setValueAtTime(0.22, t);

    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.exponentialRampToValueAtTime(0.22, t + 0.035);
    gain.gain.setValueAtTime(0.19, Math.max(t + 0.04, t + note.dur - 0.05));
    gain.gain.exponentialRampToValueAtTime(0.0001, t + note.dur);

    osc.connect(filter);
    osc2.connect(osc2Gain);
    osc2Gain.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);

    osc.start(t);
    osc2.start(t);
    osc.stop(t + note.dur + 0.02);
    osc2.stop(t + note.dur + 0.02);

    t += note.dur + (note.gap ?? 0.04);
  }

  const totalMs = Math.max(200, (t - ctx.currentTime) * 1000 + 80);
  stopTimer = window.setTimeout(() => {
    stopTimer = null;
    onEnded?.();
  }, totalMs);

  return () => {
    stopSignalPlayback();
  };
}

export function playMorseSequence(code: string, onEnded?: () => void): () => void {
  stopSignalPlayback();
  const ctx = getAudioContext();
  if (!ctx) {
    onEnded?.();
    return () => {};
  }

  const unit = 0.075;
  let t = ctx.currentTime + 0.04;

  for (const ch of code) {
    if (ch === '.' || ch === '-') {
      const dur = ch === '.' ? unit : unit * 3;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(680, t);
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.exponentialRampToValueAtTime(0.18, t + 0.01);
      gain.gain.setValueAtTime(0.18, Math.max(t + 0.012, t + dur - 0.01));
      gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + dur + 0.01);
      t += dur + unit;
    } else if (ch === ' ') {
      t += unit * 2;
    } else if (ch === '/') {
      t += unit * 4;
    }
  }

  const totalMs = Math.max(150, (t - ctx.currentTime) * 1000 + 80);
  stopTimer = window.setTimeout(() => {
    stopTimer = null;
    onEnded?.();
  }, totalMs);

  return () => stopSignalPlayback();
}
