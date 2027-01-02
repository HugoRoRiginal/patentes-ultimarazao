import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ChevronLeft, Flame, Play, RotateCcw, Rocket, Trophy } from 'lucide-react';
import type { FeedbackPrefs } from '../../utils/feedback';
import { useI18n } from '../../i18n/I18nContext';
import { readMiniGameBest, saveMiniGameBest } from './miniGameStorage';
import { GameTop10Panel } from './GameTop10Panel';

interface PinballTaticoGameProps {
  feedbackPrefs: FeedbackPrefs;
  onBack: () => void;
}

const W = 340;
const H = 540;
const BALL_R = 9;
const GRAVITY = 690;
const MAX_SPEED = 1080;

// Playfield geometry
const PLAY_LEFT = 20;
const PLAY_RIGHT = 290;
const LANE_RIGHT = 322;
const ARCH_CX = 171;
const ARCH_CY = 165;
const ARCH_R = 151;

interface Vec {
  x: number;
  y: number;
}

interface WallSeg {
  ax: number;
  ay: number;
  bx: number;
  by: number;
  bounce: number;
  isSlingshot?: boolean;
  side?: 'left' | 'right';
}

interface Bumper {
  x: number;
  y: number;
  r: number;
  points: number;
  color: string;
  core: string;
  flash: number;
}

interface RolloverTarget {
  x: number;
  y: number;
  r: number;
  lit: boolean;
  flash: number;
}

interface Flipper {
  px: number;
  py: number;
  len: number;
  r: number;
  restAngle: number;
  activeAngle: number;
  angle: number;
  angVel: number;
  side: 'left' | 'right';
  flare: number;
}

interface FloatingText {
  x: number;
  y: number;
  text: string;
  color: string;
  life: number;
  maxLife: number;
  scale?: number;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  life: number;
  maxLife: number;
  color: string;
  kind: 'spark' | 'flame' | 'smoke';
}

interface Shockwave {
  x: number;
  y: number;
  r: number;
  maxR: number;
  color: string;
  life: number;
  maxLife: number;
  lineWidth: number;
}

interface AmbientEmber {
  x: number;
  y: number;
  vy: number;
  drift: number;
  phase: number;
  size: number;
  alpha: number;
  hue: 'amber' | 'orange' | 'cyan';
}

const WALLS: WallSeg[] = [
  // Left outer wall
  { ax: PLAY_LEFT, ay: ARCH_CY, bx: PLAY_LEFT, by: 410, bounce: 0.55 },
  // Left lower drain guide -> left flipper pivot (88, 466)
  { ax: PLAY_LEFT, ay: 410, bx: 88, by: 466, bounce: 0.45 },
  // Right outer shooter lane wall
  { ax: LANE_RIGHT, ay: ARCH_CY, bx: LANE_RIGHT, by: 518, bounce: 0.5 },
  // Shooter lane divider (stops below top dome so ball exits into playfield)
  { ax: PLAY_RIGHT, ay: 185, bx: PLAY_RIGHT, by: 518, bounce: 0.55 },
  // Right lower drain guide -> right flipper pivot (222, 466)
  { ax: PLAY_RIGHT, ay: 410, bx: 222, by: 466, bounce: 0.45 },
  // Left slingshot triangle
  { ax: 54, ay: 342, bx: 88, by: 414, bounce: 1.18, isSlingshot: true, side: 'left' },
  { ax: 54, ay: 342, bx: 54, by: 394, bounce: 0.5 },
  { ax: 54, ay: 394, bx: 88, by: 414, bounce: 0.5 },
  // Right slingshot triangle
  { ax: 256, ay: 342, bx: 222, by: 414, bounce: 1.18, isSlingshot: true, side: 'right' },
  { ax: 256, ay: 342, bx: 256, by: 394, bounce: 0.5 },
  { ax: 256, ay: 394, bx: 222, by: 414, bounce: 0.5 },
  // Small top inner deflector fins
  { ax: 50, ay: 112, bx: 78, by: 138, bounce: 0.72 },
  { ax: 260, ay: 112, bx: 232, by: 138, bounce: 0.72 },
];

let sharedAudioCtx: AudioContext | null = null;

function getSharedAudioCtx(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const AudioCtx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AudioCtx) return null;
  if (!sharedAudioCtx) {
    try {
      sharedAudioCtx = new AudioCtx();
    } catch {
      return null;
    }
  }
  if (sharedAudioCtx.state === 'suspended') {
    void sharedAudioCtx.resume().catch(() => {});
  }
  return sharedAudioCtx;
}

function playBeep(
  prefs: FeedbackPrefs,
  freq: number,
  durMs: number,
  type: OscillatorType = 'triangle',
  gainVal = 0.055,
  vibrateMs = 0
): void {
  if (prefs.hapticsEnabled && vibrateMs > 0 && typeof navigator !== 'undefined' && navigator.vibrate) {
    try {
      navigator.vibrate(vibrateMs);
    } catch {
      // ignore
    }
  }
  if (!prefs.soundEnabled) return;
  try {
    const ctx = getSharedAudioCtx();
    if (!ctx) return;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, ctx.currentTime);
    gain.gain.setValueAtTime(gainVal, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + durMs / 1000);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + durMs / 1000);
  } catch {
    // ignore
  }
}

function playBumperHitSfx(prefs: FeedbackPrefs, points: number, combo: number): void {
  if (prefs.hapticsEnabled && typeof navigator !== 'undefined' && navigator.vibrate) {
    try {
      navigator.vibrate(combo >= 3 ? [14, 12, 18] : 16);
    } catch {
      // ignore
    }
  }
  if (!prefs.soundEnabled) return;
  try {
    const ctx = getSharedAudioCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    // Low punchy thump
    const sub = ctx.createOscillator();
    const subG = ctx.createGain();
    sub.type = 'sine';
    sub.frequency.setValueAtTime(190, now);
    sub.frequency.exponentialRampToValueAtTime(52, now + 0.11);
    subG.gain.setValueAtTime(0.11, now);
    subG.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
    sub.connect(subG);
    subG.connect(ctx.destination);
    sub.start(now);
    sub.stop(now + 0.13);

    // Metallic harmonic ping
    const ping = ctx.createOscillator();
    const pingG = ctx.createGain();
    const baseFreq = 520 + points + Math.min(380, combo * 42);
    ping.type = 'triangle';
    ping.frequency.setValueAtTime(baseFreq, now);
    ping.frequency.exponentialRampToValueAtTime(baseFreq * 1.25, now + 0.09);
    pingG.gain.setValueAtTime(0.075, now);
    pingG.gain.exponentialRampToValueAtTime(0.001, now + 0.13);
    ping.connect(pingG);
    pingG.connect(ctx.destination);
    ping.start(now);
    ping.stop(now + 0.14);
  } catch {
    // ignore
  }
}

function playFlipperSfx(prefs: FeedbackPrefs, isRight: boolean): void {
  if (prefs.hapticsEnabled && typeof navigator !== 'undefined' && navigator.vibrate) {
    try {
      navigator.vibrate(6);
    } catch {
      // ignore
    }
  }
  if (!prefs.soundEnabled) return;
  try {
    const ctx = getSharedAudioCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'square';
    osc.frequency.setValueAtTime(isRight ? 210 : 185, now);
    osc.frequency.exponentialRampToValueAtTime(95, now + 0.042);
    gain.gain.setValueAtTime(0.032, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.048);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.05);
  } catch {
    // ignore
  }
}

function playPlungerLaunchSfx(prefs: FeedbackPrefs, power: number): void {
  if (prefs.hapticsEnabled && typeof navigator !== 'undefined' && navigator.vibrate) {
    try {
      navigator.vibrate([22, 14, 16]);
    } catch {
      // ignore
    }
  }
  if (!prefs.soundEnabled) return;
  try {
    const ctx = getSharedAudioCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(110, now);
    osc.frequency.exponentialRampToValueAtTime(420 + power * 280, now + 0.16);
    gain.gain.setValueAtTime(0.065, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.19);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.2);

    const boom = ctx.createOscillator();
    const bg = ctx.createGain();
    boom.type = 'sine';
    boom.frequency.setValueAtTime(160, now);
    boom.frequency.exponentialRampToValueAtTime(46, now + 0.18);
    bg.gain.setValueAtTime(0.11, now);
    bg.gain.exponentialRampToValueAtTime(0.001, now + 0.19);
    boom.connect(bg);
    bg.connect(ctx.destination);
    boom.start(now);
    boom.stop(now + 0.2);
  } catch {
    // ignore
  }
}

function playMultiplierUpSfx(prefs: FeedbackPrefs, mult: number): void {
  if (prefs.hapticsEnabled && typeof navigator !== 'undefined' && navigator.vibrate) {
    try {
      navigator.vibrate([20, 18, 28, 18, 36]);
    } catch {
      // ignore
    }
  }
  if (!prefs.soundEnabled) return;
  try {
    const ctx = getSharedAudioCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      const t0 = now + idx * 0.055;
      osc.frequency.setValueAtTime(n * (1 + (mult - 2) * 0.08), t0);
      gain.gain.setValueAtTime(0.075, t0);
      gain.gain.exponentialRampToValueAtTime(0.001, t0 + 0.22);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t0);
      osc.stop(t0 + 0.24);
    });
  } catch {
    // ignore
  }
}

function closestPointOnSeg(px: number, py: number, ax: number, ay: number, bx: number, by: number): Vec {
  const abx = bx - ax;
  const aby = by - ay;
  const lenSq = abx * abx + aby * aby;
  if (lenSq < 1e-6) return { x: ax, y: ay };
  const t = Math.max(0, Math.min(1, ((px - ax) * abx + (py - ay) * aby) / lenSq));
  return { x: ax + abx * t, y: ay + aby * t };
}

function createInitialBumpers(): Bumper[] {
  return [
    { x: 112, y: 185, r: 22, points: 100, color: '#f5d04e', core: '#fef08a', flash: 0 },
    { x: 198, y: 185, r: 22, points: 100, color: '#f97316', core: '#fed7aa', flash: 0 },
    { x: 155, y: 256, r: 24, points: 150, color: '#38bdf8', core: '#bae6fd', flash: 0 },
  ];
}

function createInitialTargets(): RolloverTarget[] {
  return [
    { x: 108, y: 88, r: 10, lit: false, flash: 0 },
    { x: 155, y: 76, r: 10, lit: false, flash: 0 },
    { x: 202, y: 88, r: 10, lit: false, flash: 0 },
  ];
}

function createInitialFlippers(): Flipper[] {
  return [
    {
      px: 88,
      py: 466,
      len: 58,
      r: 7.5,
      restAngle: 0.44,
      activeAngle: -0.46,
      angle: 0.44,
      angVel: 0,
      side: 'left',
      flare: 0,
    },
    {
      px: 222,
      py: 466,
      len: 58,
      r: 7.5,
      restAngle: Math.PI - 0.44,
      activeAngle: Math.PI + 0.46,
      angle: Math.PI - 0.44,
      angVel: 0,
      side: 'right',
      flare: 0,
    },
  ];
}

function createAmbientEmbers(count: number): AmbientEmber[] {
  const arr: AmbientEmber[] = [];
  for (let i = 0; i < count; i += 1) {
    arr.push({
      x: PLAY_LEFT + 8 + Math.random() * (PLAY_RIGHT - PLAY_LEFT - 16),
      y: Math.random() * H,
      vy: 16 + Math.random() * 34,
      drift: 6 + Math.random() * 14,
      phase: Math.random() * Math.PI * 2,
      size: 1 + Math.random() * 1.9,
      alpha: 0.25 + Math.random() * 0.45,
      hue: i % 5 === 0 ? 'cyan' : i % 2 === 0 ? 'amber' : 'orange',
    });
  }
  return arr;
}

function drawTaperedFlipper(
  ctx: CanvasRenderingContext2D,
  f: Flipper,
  onFire: boolean
): void {
  const ex = f.px + Math.cos(f.angle) * f.len;
  const ey = f.py + Math.sin(f.angle) * f.len;
  const nx = -Math.sin(f.angle);
  const ny = Math.cos(f.angle);
  const baseR = f.r + 2.2;
  const tipR = f.r - 2.3;

  // Cast drop shadow
  ctx.save();
  ctx.translate(3, 5);
  ctx.fillStyle = 'rgba(0, 0, 0, 0.55)';
  ctx.beginPath();
  ctx.arc(f.px, f.py, baseR, f.angle + Math.PI / 2, f.angle - Math.PI / 2, false);
  ctx.arc(ex, ey, tipR, f.angle - Math.PI / 2, f.angle + Math.PI / 2, false);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // Active swing flare arc
  if (f.flare > 0.01) {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.strokeStyle = onFire
      ? `rgba(251, 146, 60, ${f.flare * 0.7})`
      : `rgba(245, 208, 78, ${f.flare * 0.55})`;
    ctx.lineWidth = tipR * 1.6;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(f.px + Math.cos(f.angle) * 14, f.py + Math.sin(f.angle) * 14);
    ctx.lineTo(ex, ey);
    ctx.stroke();
    ctx.restore();
  }

  // Outer rubber rim (glowing gold/amber)
  ctx.save();
  const rimGrad = ctx.createLinearGradient(
    f.px + nx * baseR,
    f.py + ny * baseR,
    f.px - nx * baseR,
    f.py - ny * baseR
  );
  if (onFire) {
    rimGrad.addColorStop(0, '#fef08a');
    rimGrad.addColorStop(0.5, '#f97316');
    rimGrad.addColorStop(1, '#9a3412');
  } else {
    rimGrad.addColorStop(0, '#fff7cc');
    rimGrad.addColorStop(0.5, '#f5d04e');
    rimGrad.addColorStop(1, '#92400e');
  }
  ctx.shadowColor = onFire ? '#f97316' : '#f5d04e';
  ctx.shadowBlur = f.flare > 0 ? 18 : 8;
  ctx.fillStyle = rimGrad;
  ctx.beginPath();
  ctx.arc(f.px, f.py, baseR, f.angle + Math.PI / 2, f.angle - Math.PI / 2, false);
  ctx.arc(ex, ey, tipR, f.angle - Math.PI / 2, f.angle + Math.PI / 2, false);
  ctx.closePath();
  ctx.fill();

  // Anodized dark metallic inner bevel core
  ctx.shadowBlur = 0;
  const innerGrad = ctx.createLinearGradient(f.px, f.py, ex, ey);
  innerGrad.addColorStop(0, '#334155');
  innerGrad.addColorStop(0.5, '#0f172a');
  innerGrad.addColorStop(1, '#1e293b');
  ctx.fillStyle = innerGrad;
  const ib = baseR * 0.56;
  const it = tipR * 0.52;
  ctx.beginPath();
  ctx.arc(f.px, f.py, ib, f.angle + Math.PI / 2, f.angle - Math.PI / 2, false);
  ctx.arc(ex, ey, it, f.angle - Math.PI / 2, f.angle + Math.PI / 2, false);
  ctx.closePath();
  ctx.fill();

  // Specular metallic highlight streak along top edge
  ctx.strokeStyle = 'rgba(255,255,255,0.55)';
  ctx.lineWidth = 1.4;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(f.px + Math.cos(f.angle) * 6 + nx * 1.5, f.py + Math.sin(f.angle) * 6 + ny * 1.5);
  ctx.lineTo(ex - Math.cos(f.angle) * 4 + nx * 0.6, ey - Math.sin(f.angle) * 4 + ny * 0.6);
  ctx.stroke();

  // Recessed steel pivot bolt
  const boltGrad = ctx.createRadialGradient(f.px - 1.5, f.py - 1.5, 0.5, f.px, f.py, 5);
  boltGrad.addColorStop(0, '#f8fafc');
  boltGrad.addColorStop(0.6, '#64748b');
  boltGrad.addColorStop(1, '#0f172a');
  ctx.fillStyle = boltGrad;
  ctx.beginPath();
  ctx.arc(f.px, f.py, 4.6, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export const PinballTaticoGame: React.FC<PinballTaticoGameProps> = ({
  feedbackPrefs,
  onBack,
}) => {
  const { lang } = useI18n();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const prefsRef = useRef(feedbackPrefs);
  prefsRef.current = feedbackPrefs;

  const [score, setScore] = useState(0);
  const [best, setBest] = useState<number>(() => readMiniGameBest('pinball') ?? 0);
  const [ballsLeft, setBallsLeft] = useState(3);
  const [multiplier, setMultiplier] = useState(1);
  const [combo, setCombo] = useState(0);
  const [started, setStarted] = useState(false);
  const [gameOver, setGameOver] = useState(false);
  const [runId, setRunId] = useState(0);
  const [inLane, setInLane] = useState(true);
  const [ballSaveActive, setBallSaveActive] = useState(false);
  const [nudgeReady, setNudgeReady] = useState(true);

  const stateRef = useRef({
    bx: 306,
    by: 468,
    vx: 0,
    vy: 0,
    trail: [] as Vec[],
    inShooterLane: true,
    charging: false,
    charge: 0,
    leftPressed: false,
    rightPressed: false,
    flippers: createInitialFlippers(),
    bumpers: createInitialBumpers(),
    targets: createInitialTargets(),
    particles: [] as Particle[],
    shockwaves: [] as Shockwave[],
    embers: createAmbientEmbers(28),
    texts: [] as FloatingText[],
    score: 0,
    ballsLeft: 3,
    multiplier: 1,
    comboCount: 0,
    comboTimer: 0,
    shakeTime: 0,
    shakeMag: 0,
    hitstop: 0,
    nudgeCooldown: 0,
    ballSaveTimer: 0,
    started: false,
    gameOver: false,
    lastTime: 0,
    elapsed: 0,
    slingshotFlashL: 0,
    slingshotFlashR: 0,
    reactorPulse: 0,
    flashOverlay: 0,
    flashColor: '#f97316',
  });

  const copy = {
    title: lang === 'en' ? 'Tactical Pinball 3D' : lang === 'es' ? 'Pinball Táctico 3D' : 'Pinball Tático 3D',
    subtitle:
      lang === 'en'
        ? 'Ignite bumpers, chain combos & light 3 stars for 2×–4×!'
        : lang === 'es'
          ? '¡Enciende bumpers, encadena combos y 3 estrellas para 2×–4×!'
          : 'Incendeia bumpers, faz combos e acende 3 estrelas para 2×–4×!',
    back: lang === 'en' ? 'Back' : lang === 'es' ? 'Volver' : 'Voltar',
    start: lang === 'en' ? 'Play' : lang === 'es' ? 'Jugar' : 'Jogar',
    retry: lang === 'en' ? 'Play again' : lang === 'es' ? 'Jugar de nuevo' : 'Jogar novamente',
    score: lang === 'en' ? 'Score' : lang === 'es' ? 'Puntos' : 'Pontos',
    balls: lang === 'en' ? 'Balls' : lang === 'es' ? 'Bolas' : 'Bolas',
    launch: lang === 'en' ? 'LAUNCH' : lang === 'es' ? 'LANZAR' : 'LANÇAR',
    left: lang === 'en' ? 'LEFT' : lang === 'es' ? 'IZQ' : 'ESQ',
    right: lang === 'en' ? 'RIGHT' : lang === 'es' ? 'DER' : 'DIR',
    over: lang === 'en' ? 'Game Over' : lang === 'es' ? 'Fin de la partida' : 'Fim de jogo',
    ballSave: lang === 'en' ? 'BALL SAVE' : lang === 'es' ? 'SALVA' : 'ESCUDO ATIVO',
    nudge: lang === 'en' ? 'NUDGE' : lang === 'es' ? 'EMPUJAR' : 'ABANAR',
    hint:
      lang === 'en'
        ? 'Hold Space/Launch to shoot · ←/→ flippers · ↑ Nudge'
        : lang === 'es'
          ? 'Mantén Espacio/Lanzar · ←/→ palas · ↑ Empujar'
          : 'Mantém Espaço/Lançar · ←/→ botões Esq/Dir · ↑ Abanar',
  };

  const resetBallToLane = useCallback(() => {
    const s = stateRef.current;
    s.bx = 306;
    s.by = 468;
    s.vx = 0;
    s.vy = 0;
    s.trail = [];
    s.comboCount = 0;
    s.comboTimer = 0;
    s.inShooterLane = true;
    s.charging = false;
    s.charge = 0;
    setInLane(true);
    setCombo(0);
  }, []);

  const addScore = useCallback((pts: number, x: number, y: number, color = '#f5d04e', scale = 1) => {
    const s = stateRef.current;
    const total = pts * s.multiplier;
    s.score += total;
    setScore(s.score);
    const saved = saveMiniGameBest('pinball', s.score);
    setBest(saved);
    s.texts.push({ x, y, text: `+${total}`, color, life: 0.78, maxLife: 0.78, scale });
  }, []);

  const spawnBurst = useCallback(
    (x: number, y: number, color: string, count = 10, fireBoost = false) => {
      const s = stateRef.current;
      const firePalette = ['#fff7ed', '#fde047', '#fb923c', '#ef4444'];
      for (let i = 0; i < count; i += 1) {
        const a = Math.random() * Math.PI * 2;
        const spd = 75 + Math.random() * (fireBoost ? 220 : 165);
        s.particles.push({
          x,
          y,
          vx: Math.cos(a) * spd,
          vy: Math.sin(a) * spd,
          size: 2 + Math.random() * (fireBoost ? 3.5 : 2.2),
          life: 0.28 + Math.random() * 0.28,
          maxLife: 0.56,
          color: fireBoost && i % 2 === 0 ? firePalette[i % firePalette.length] : color,
          kind: fireBoost && i % 3 === 0 ? 'flame' : 'spark',
        });
      }
      if (fireBoost) {
        for (let i = 0; i < 4; i += 1) {
          const a = Math.random() * Math.PI * 2;
          s.particles.push({
            x,
            y,
            vx: Math.cos(a) * (25 + Math.random() * 45),
            vy: -30 - Math.random() * 55,
            size: 5 + Math.random() * 6,
            life: 0.45 + Math.random() * 0.25,
            maxLife: 0.7,
            color: '#fb923c',
            kind: 'smoke',
          });
        }
      }
    },
    []
  );

  const spawnShockwave = useCallback(
    (x: number, y: number, maxR: number, color: string, lineWidth = 4) => {
      stateRef.current.shockwaves.push({
        x,
        y,
        r: 8,
        maxR,
        color,
        life: 0.34,
        maxLife: 0.34,
        lineWidth,
      });
    },
    []
  );

  const startGame = useCallback(() => {
    const s = stateRef.current;
    s.score = 0;
    s.ballsLeft = 3;
    s.multiplier = 1;
    s.bumpers = createInitialBumpers();
    s.targets = createInitialTargets();
    s.flippers = createInitialFlippers();
    s.particles = [];
    s.shockwaves = [];
    s.texts = [];
    s.trail = [];
    s.comboCount = 0;
    s.comboTimer = 0;
    s.shakeTime = 0;
    s.shakeMag = 0;
    s.hitstop = 0;
    s.nudgeCooldown = 0;
    s.ballSaveTimer = 0;
    s.slingshotFlashL = 0;
    s.slingshotFlashR = 0;
    s.reactorPulse = 0;
    s.flashOverlay = 0;
    s.started = true;
    s.gameOver = false;
    s.lastTime = 0;
    setScore(0);
    setBallsLeft(3);
    setMultiplier(1);
    setCombo(0);
    setBallSaveActive(false);
    setNudgeReady(true);
    setStarted(true);
    setGameOver(false);
    setRunId((n) => n + 1);
    resetBallToLane();
  }, [resetBallToLane]);

  const nudgeTable = useCallback(() => {
    const s = stateRef.current;
    if (!s.started || s.gameOver || s.inShooterLane || s.nudgeCooldown > 0) return;
    s.vx += (Math.random() < 0.5 ? -1 : 1) * 145;
    s.vy -= 100;
    s.nudgeCooldown = 1.4;
    setNudgeReady(false);
    if (!prefsRef.current.reducedMotion) {
      s.shakeTime = 0.2;
      s.shakeMag = 5.5;
    }
    spawnShockwave(s.bx, s.by, 44, '#f5d04e', 3);
    s.texts.push({ x: s.bx, y: s.by - 18, text: `${copy.nudge}!`, color: '#fde047', life: 0.7, maxLife: 0.7, scale: 1.15 });
    playBeep(prefsRef.current, 130, 95, 'sawtooth', 0.055, 22);
  }, [copy.nudge, spawnShockwave]);

  const releasePlunger = useCallback(() => {
    const s = stateRef.current;
    if (!s.started || s.gameOver || !s.inShooterLane) {
      s.charging = false;
      s.charge = 0;
      return;
    }
    const power = Math.max(0.58, s.charge);
    s.vy = -(760 + power * 290) + (Math.random() - 0.5) * 35;
    s.vx = -6 - Math.random() * 18;
    s.charging = false;
    s.charge = 0;
    s.inShooterLane = false;
    s.ballSaveTimer = 3.5;
    setInLane(false);
    setBallSaveActive(true);
    spawnBurst(306, 476, '#fb923c', 18, true);
    spawnShockwave(306, 476, 52, '#fb923c', 4);
    if (!prefsRef.current.reducedMotion) {
      s.shakeTime = 0.14;
      s.shakeMag = 4 * power;
    }
    playPlungerLaunchSfx(prefsRef.current, power);
  }, [spawnBurst, spawnShockwave]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const s = stateRef.current;
      if (!s.started && (e.key === 'Enter' || e.key === ' ')) {
        e.preventDefault();
        startGame();
        return;
      }
      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A' || e.key === 'z' || e.key === 'Z') {
        e.preventDefault();
        if (!s.leftPressed) {
          playFlipperSfx(prefsRef.current, false);
        }
        s.leftPressed = true;
      } else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D' || e.key === '/') {
        e.preventDefault();
        if (!s.rightPressed) {
          playFlipperSfx(prefsRef.current, true);
        }
        s.rightPressed = true;
      } else if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') {
        e.preventDefault();
        nudgeTable();
      } else if (e.key === ' ' || e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') {
        e.preventDefault();
        if (s.inShooterLane && s.started && !s.gameOver) {
          s.charging = true;
        }
      }
    };
    const onKeyUp = (e: KeyboardEvent) => {
      const s = stateRef.current;
      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A' || e.key === 'z' || e.key === 'Z') {
        s.leftPressed = false;
      } else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D' || e.key === '/') {
        s.rightPressed = false;
      } else if (e.key === ' ' || e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') {
        if (s.charging) releasePlunger();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, [nudgeTable, releasePlunger, startGame]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = W * dpr;
    canvas.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    let rafId = 0;

    const stepPhysics = (dt: number) => {
      const s = stateRef.current;
      s.elapsed += dt;
      if (!s.started || s.gameOver) return;

      if (s.hitstop > 0) {
        s.hitstop = Math.max(0, s.hitstop - dt);
        return;
      }

      if (s.charging && s.inShooterLane) {
        s.charge = Math.min(1, s.charge + dt * 1.45);
        // Plunger charge embers
        if (s.charge > 0.65 && Math.random() < 0.45 && !prefsRef.current.reducedMotion) {
          s.particles.push({
            x: 306 + (Math.random() - 0.5) * 16,
            y: 478 + s.charge * 34,
            vx: (Math.random() - 0.5) * 24,
            vy: -30 - Math.random() * 65,
            size: 2.5 + Math.random() * 2.5,
            life: 0.24,
            maxLife: 0.24,
            color: s.charge > 0.88 ? '#fde047' : '#f97316',
            kind: 'flame',
          });
        }
      }

      if (s.ballSaveTimer > 0) {
        s.ballSaveTimer = Math.max(0, s.ballSaveTimer - dt);
        if (s.ballSaveTimer === 0) setBallSaveActive(false);
      }
      if (s.comboTimer > 0) {
        s.comboTimer = Math.max(0, s.comboTimer - dt);
        if (s.comboTimer === 0 && s.comboCount !== 0) {
          s.comboCount = 0;
          setCombo(0);
        }
      }
      if (s.nudgeCooldown > 0) {
        s.nudgeCooldown = Math.max(0, s.nudgeCooldown - dt);
        if (s.nudgeCooldown === 0) setNudgeReady(true);
      }
      if (s.shakeTime > 0) s.shakeTime = Math.max(0, s.shakeTime - dt);
      if (s.reactorPulse > 0) s.reactorPulse = Math.max(0, s.reactorPulse - dt * 2.5);
      if (s.flashOverlay > 0) s.flashOverlay = Math.max(0, s.flashOverlay - dt * 3.4);

      // Flipper angular motion
      for (const f of s.flippers) {
        const pressed = f.side === 'left' ? s.leftPressed : s.rightPressed;
        const target = pressed ? f.activeAngle : f.restAngle;
        const speed = pressed ? 18 : 11;
        const prev = f.angle;
        const diff = target - f.angle;
        const step = Math.sign(diff) * Math.min(Math.abs(diff), speed * dt);
        f.angle += step;
        f.angVel = dt > 1e-6 ? (f.angle - prev) / dt : 0;
        if (Math.abs(f.angVel) > 6 && pressed) {
          f.flare = Math.min(1, f.flare + dt * 12);
        } else {
          f.flare = Math.max(0, f.flare - dt * 5.5);
        }
      }

      // Sub-stepped ball integration prevents tunneling
      if (!s.inShooterLane) {
        const substeps = 6;
        const h = dt / substeps;

        for (let step = 0; step < substeps; step += 1) {
          s.vy += GRAVITY * h;
          const spd = Math.hypot(s.vx, s.vy);
          if (spd > MAX_SPEED) {
            const k = MAX_SPEED / spd;
            s.vx *= k;
            s.vy *= k;
          }
          s.bx += s.vx * h;
          s.by += s.vy * h;

          // Curved top dome arch collision
          if (s.by < ARCH_CY) {
            const dx = s.bx - ARCH_CX;
            const dy = s.by - ARCH_CY;
            const dist = Math.hypot(dx, dy);
            const maxR = ARCH_R - BALL_R;
            if (dist > maxR && dist > 1e-5) {
              const nx = dx / dist;
              const ny = dy / dist;
              s.bx = ARCH_CX + nx * maxR;
              s.by = ARCH_CY + ny * maxR;
              const vn = s.vx * nx + s.vy * ny;
              if (vn > 0) {
                s.vx -= (1 + 0.52) * vn * nx;
                s.vy -= (1 + 0.52) * vn * ny;
                if (vn > 240) {
                  spawnBurst(s.bx + nx * BALL_R, s.by + ny * BALL_R, '#fde047', 4, false);
                }
              }
            }
          }

          // One-way gate keeping launched ball out of shooter lane
          if (s.bx > PLAY_RIGHT - BALL_R && s.bx < PLAY_RIGHT + 14 && s.by > 140 && s.by < 195 && s.vx > 0 && s.by < 185) {
            if (s.vy > -120) {
              s.bx = PLAY_RIGHT - BALL_R;
              s.vx = -Math.abs(s.vx) * 0.6;
            }
          }

          // Walls & Slingshots
          for (const w of WALLS) {
            const cp = closestPointOnSeg(s.bx, s.by, w.ax, w.ay, w.bx, w.by);
            const dx = s.bx - cp.x;
            const dy = s.by - cp.y;
            const dist = Math.hypot(dx, dy);
            if (dist < BALL_R && dist > 1e-5) {
              const nx = dx / dist;
              const ny = dy / dist;
              s.bx = cp.x + nx * BALL_R;
              s.by = cp.y + ny * BALL_R;
              const vn = s.vx * nx + s.vy * ny;
              if (vn < 0) {
                s.vx -= (1 + w.bounce) * vn * nx;
                s.vy -= (1 + w.bounce) * vn * ny;
                if (w.isSlingshot && -vn > 40) {
                  s.vx += nx * 165;
                  s.vy += ny * 165;
                  if (w.side === 'left') s.slingshotFlashL = 0.24;
                  if (w.side === 'right') s.slingshotFlashR = 0.24;
                  if (!prefsRef.current.reducedMotion) {
                    s.shakeTime = Math.max(s.shakeTime, 0.11);
                    s.shakeMag = Math.max(s.shakeMag, 3.2);
                  }
                  addScore(50, cp.x, cp.y - 10, '#7dd3fc', 1.05);
                  spawnBurst(cp.x, cp.y, '#38bdf8', 11, false);
                  spawnShockwave(cp.x, cp.y, 44, '#38bdf8', 3.5);
                  playBeep(prefsRef.current, 460, 62, 'triangle', 0.055, 12);
                }
              }
            }
          }

          // Circular bumpers
          for (const b of s.bumpers) {
            const dx = s.bx - b.x;
            const dy = s.by - b.y;
            const dist = Math.hypot(dx, dy);
            const minD = b.r + BALL_R;
            if (dist < minD && dist > 1e-5) {
              const nx = dx / dist;
              const ny = dy / dist;
              s.bx = b.x + nx * minD;
              s.by = b.y + ny * minD;
              const push = Math.max(460, Math.hypot(s.vx, s.vy) * 1.12);
              s.vx = nx * push;
              s.vy = ny * push;
              b.flash = 0.24;
              s.reactorPulse = 1;
              s.comboCount = s.comboTimer > 0 ? s.comboCount + 1 : 1;
              s.comboTimer = 2.6;
              setCombo(s.comboCount);
              const bonus = s.comboCount >= 2 ? (s.comboCount - 1) * 25 : 0;
              const isFireHit = s.comboCount >= 2 || s.multiplier >= 2;
              addScore(b.points + bonus, b.x, b.y - b.r, b.core, isFireHit ? 1.25 : 1.08);
              if (s.comboCount >= 3) {
                s.texts.push({
                  x: b.x,
                  y: b.y - b.r - 18,
                  text: `🔥 COMBO ×${s.comboCount}!`,
                  color: '#fb923c',
                  life: 0.92,
                  maxLife: 0.92,
                  scale: 1.32,
                });
                s.flashOverlay = 0.16;
                s.flashColor = '#f97316';
              }
              if (!prefsRef.current.reducedMotion) {
                s.shakeTime = Math.max(s.shakeTime, 0.14);
                s.shakeMag = Math.max(s.shakeMag, isFireHit ? 4.8 : 3.4);
                s.hitstop = s.comboCount >= 3 ? 0.022 : 0.012;
              }
              spawnShockwave(b.x, b.y, b.r + 36, isFireHit ? '#fb923c' : b.color, isFireHit ? 5 : 3.8);
              if (isFireHit) {
                spawnShockwave(b.x, b.y, b.r + 56, '#fde047', 2.4);
              }
              spawnBurst(b.x + nx * b.r, b.y + ny * b.r, b.color, isFireHit ? 16 : 11, isFireHit);
              playBumperHitSfx(prefsRef.current, b.points, s.comboCount);
            }
          }

          // Flippers
          for (const f of s.flippers) {
            const ex = f.px + Math.cos(f.angle) * f.len;
            const ey = f.py + Math.sin(f.angle) * f.len;
            const cp = closestPointOnSeg(s.bx, s.by, f.px, f.py, ex, ey);
            const dx = s.bx - cp.x;
            const dy = s.by - cp.y;
            const dist = Math.hypot(dx, dy);
            const minD = f.r + BALL_R;
            if (dist < minD && dist > 1e-5) {
              const nx = dx / dist;
              const ny = dy / dist;
              s.bx = cp.x + nx * minD;
              s.by = cp.y + ny * minD;

              const rx = cp.x - f.px;
              const ry = cp.y - f.py;
              const fvx = -f.angVel * ry;
              const fvy = f.angVel * rx;
              const relVx = s.vx - fvx;
              const relVy = s.vy - fvy;
              const vn = relVx * nx + relVy * ny;
              if (vn < 0) {
                const rest = 0.56;
                s.vx -= (1 + rest) * vn * nx;
                s.vy -= (1 + rest) * vn * ny;
                if (Math.abs(f.angVel) > 2) {
                  s.vx += fvx * 0.42;
                  s.vy += fvy * 0.42 - 90;
                  f.flare = 1;
                  spawnBurst(cp.x, cp.y, '#fde047', 6, s.comboCount >= 2);
                }
              }
            }
          }
        }

        // Rollover top star targets
        let litCount = 0;
        for (const t of s.targets) {
          if (Math.hypot(s.bx - t.x, s.by - t.y) < t.r + BALL_R && !t.lit) {
            t.lit = true;
            t.flash = 0.35;
            addScore(150, t.x, t.y - 12, '#fde047', 1.15);
            spawnBurst(t.x, t.y, '#fde047', 12, true);
            spawnShockwave(t.x, t.y, 34, '#fde047', 3.5);
            playBeep(prefsRef.current, 680, 95, 'sine', 0.065, 12);
          }
          if (t.lit) litCount += 1;
        }
        if (litCount === s.targets.length) {
          s.multiplier = Math.min(4, s.multiplier + 1);
          setMultiplier(s.multiplier);
          for (const t of s.targets) {
            t.lit = false;
            t.flash = 0.45;
          }
          s.reactorPulse = 1.4;
          s.flashOverlay = 0.24;
          s.flashColor = '#34d399';
          if (!prefsRef.current.reducedMotion) {
            s.shakeTime = Math.max(s.shakeTime, 0.22);
            s.shakeMag = Math.max(s.shakeMag, 5.5);
            s.hitstop = 0.03;
          }
          addScore(400, 155, 102, '#34d399', 1.38);
          s.texts.push({
            x: 155,
            y: 122,
            text: `⚡ ${s.multiplier}× MULTI!`,
            color: '#fde047',
            life: 1.05,
            maxLife: 1.05,
            scale: 1.35,
          });
          spawnShockwave(155, 86, 92, '#34d399', 5.5);
          spawnShockwave(155, 86, 120, '#fde047', 3);
          spawnBurst(155, 86, '#34d399', 26, true);
          playMultiplierUpSfx(prefsRef.current, s.multiplier);
        }

        // Fireball comet embers when moving fast or on combo
        const ballSpd = Math.hypot(s.vx, s.vy);
        const onFire = s.comboCount >= 2 || s.multiplier >= 2 || ballSpd > 640;
        if (onFire && !prefsRef.current.reducedMotion && Math.random() < (s.comboCount >= 2 ? 0.72 : 0.42)) {
          s.particles.push({
            x: s.bx + (Math.random() - 0.5) * 6,
            y: s.by + (Math.random() - 0.5) * 6,
            vx: -s.vx * 0.06 + (Math.random() - 0.5) * 35,
            vy: -s.vy * 0.06 - 18 - Math.random() * 25,
            size: 2.5 + Math.random() * 3.5,
            life: 0.22 + Math.random() * 0.16,
            maxLife: 0.38,
            color: Math.random() < 0.45 ? '#fde047' : '#f97316',
            kind: 'flame',
          });
        }

        // Bottom drain check
        if (s.by > H + 18) {
          if (s.ballSaveTimer > 0) {
            s.ballSaveTimer = 0;
            setBallSaveActive(false);
            resetBallToLane();
            s.texts.push({ x: 155, y: 420, text: `${copy.ballSave}!`, color: '#34d399', life: 1.05, maxLife: 1.05, scale: 1.25 });
            spawnShockwave(155, 492, 84, '#34d399', 4.5);
            playBeep(prefsRef.current, 620, 160, 'triangle', 0.07, 22);
          } else {
            s.ballsLeft -= 1;
            setBallsLeft(s.ballsLeft);
            if (s.ballsLeft <= 0) {
              s.gameOver = true;
              setGameOver(true);
              const saved = saveMiniGameBest('pinball', s.score);
              setBest(saved);
              s.flashOverlay = 0.25;
              s.flashColor = '#ef4444';
              playBeep(prefsRef.current, 150, 340, 'sawtooth', 0.065, 50);
            } else {
              s.multiplier = 1;
              setMultiplier(1);
              resetBallToLane();
              playBeep(prefsRef.current, 210, 170, 'sawtooth', 0.048, 24);
            }
          }
        }
      }
    };

    const draw = (dt: number) => {
      const s = stateRef.current;
      const ballSpd = Math.hypot(s.vx, s.vy);
      const onFire = s.comboCount >= 2 || s.multiplier >= 2 || ballSpd > 640;
      const rm = prefsRef.current.reducedMotion;

      // Update flashes & particles
      for (const b of s.bumpers) {
        if (b.flash > 0) b.flash = Math.max(0, b.flash - dt);
      }
      for (const t of s.targets) {
        if (t.flash > 0) t.flash = Math.max(0, t.flash - dt);
      }
      if (s.slingshotFlashL > 0) s.slingshotFlashL = Math.max(0, s.slingshotFlashL - dt);
      if (s.slingshotFlashR > 0) s.slingshotFlashR = Math.max(0, s.slingshotFlashR - dt);

      for (let i = s.particles.length - 1; i >= 0; i -= 1) {
        const p = s.particles[i];
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        if (p.kind === 'spark') p.vy += 290 * dt;
        if (p.kind === 'flame') {
          p.vy -= 55 * dt;
          p.size *= 0.96;
        }
        if (p.kind === 'smoke') {
          p.size += 18 * dt;
          p.vx *= 0.96;
        }
        p.life -= dt;
        if (p.life <= 0) s.particles.splice(i, 1);
      }

      for (let i = s.shockwaves.length - 1; i >= 0; i -= 1) {
        const sw = s.shockwaves[i];
        sw.life -= dt;
        const p = 1 - Math.max(0, sw.life / sw.maxLife);
        sw.r = 8 + (sw.maxR - 8) * (1 - Math.pow(1 - p, 2.2));
        if (sw.life <= 0) s.shockwaves.splice(i, 1);
      }

      for (let i = s.texts.length - 1; i >= 0; i -= 1) {
        const ft = s.texts[i];
        ft.y -= 38 * dt;
        ft.life -= dt;
        if (ft.life <= 0) s.texts.splice(i, 1);
      }

      for (const e of s.embers) {
        e.y -= e.vy * dt * (onFire ? 1.5 : 1);
        e.x += Math.sin(s.elapsed * 2 + e.phase) * e.drift * dt;
        if (e.y < 14) {
          e.y = H - 8;
          e.x = PLAY_LEFT + 8 + Math.random() * (PLAY_RIGHT - PLAY_LEFT - 16);
        }
      }

      if (!s.inShooterLane && s.started && !s.gameOver) {
        s.trail.push({ x: s.bx, y: s.by });
        const maxLen = onFire ? 13 : 9;
        while (s.trail.length > maxLen) s.trail.shift();
      } else if (s.trail.length > 0) {
        s.trail.length = 0;
      }

      ctx.save();
      if (s.shakeTime > 0 && !rm) {
        ctx.translate(
          (Math.random() - 0.5) * 2 * s.shakeMag,
          (Math.random() - 0.5) * 2 * s.shakeMag
        );
      }

      // 1) Lacquered 3D Obsidian Table Background
      const bg = ctx.createLinearGradient(0, 0, 0, H);
      bg.addColorStop(0, '#070a14');
      bg.addColorStop(0.45, '#10172a');
      bg.addColorStop(0.85, '#131628');
      bg.addColorStop(1, '#080b12');
      ctx.fillStyle = bg;
      ctx.fillRect(-10, -10, W + 20, H + 20);

      // Recessed metallic deck subtle grid
      ctx.save();
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.05)';
      ctx.lineWidth = 1;
      for (let gx = PLAY_LEFT + 20; gx < PLAY_RIGHT; gx += 28) {
        ctx.beginPath();
        ctx.moveTo(gx, 24);
        ctx.lineTo(gx, H);
        ctx.stroke();
      }
      for (let gy = 56; gy < H; gy += 28) {
        ctx.beginPath();
        ctx.moveTo(PLAY_LEFT, gy);
        ctx.lineTo(PLAY_RIGHT, gy);
        ctx.stroke();
      }
      ctx.restore();

      // Bottom molten furnace glow (intensifies with combo/multiplier)
      const heatAlpha = Math.min(0.46, 0.14 + (s.multiplier - 1) * 0.08 + Math.min(0.18, s.comboCount * 0.04));
      const furnace = ctx.createRadialGradient(155, H + 10, 12, 155, H - 10, 170);
      furnace.addColorStop(0, `rgba(249, 115, 22, ${heatAlpha})`);
      furnace.addColorStop(0.45, `rgba(220, 38, 38, ${heatAlpha * 0.4})`);
      furnace.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = furnace;
      ctx.fillRect(PLAY_LEFT, 320, PLAY_RIGHT - PLAY_LEFT, 230);

      // Dynamic floor light pool beneath the ball
      if (!s.inShooterLane && s.started && !s.gameOver) {
        const pool = ctx.createRadialGradient(s.bx, s.by, 2, s.bx, s.by, onFire ? 68 : 48);
        if (onFire) {
          pool.addColorStop(0, 'rgba(251, 146, 60, 0.28)');
          pool.addColorStop(0.5, 'rgba(245, 158, 11, 0.12)');
          pool.addColorStop(1, 'rgba(0,0,0,0)');
        } else {
          pool.addColorStop(0, 'rgba(56, 189, 248, 0.22)');
          pool.addColorStop(0.6, 'rgba(56, 189, 248, 0.06)');
          pool.addColorStop(1, 'rgba(0,0,0,0)');
        }
        ctx.fillStyle = pool;
        ctx.beginPath();
        ctx.arc(s.bx, s.by, onFire ? 68 : 48, 0, Math.PI * 2);
        ctx.fill();
      }

      // Recessed shooter lane channel
      const laneGrad = ctx.createLinearGradient(PLAY_RIGHT, 0, LANE_RIGHT, 0);
      laneGrad.addColorStop(0, '#05080f');
      laneGrad.addColorStop(0.5, '#0f172a');
      laneGrad.addColorStop(1, '#04070d');
      ctx.fillStyle = laneGrad;
      ctx.fillRect(PLAY_RIGHT, ARCH_CY, LANE_RIGHT - PLAY_RIGHT, 355);

      // Animated shooter lane chase chevrons
      if (s.started && !s.gameOver) {
        for (let i = 0; i < 6; i += 1) {
          const cy = 445 - i * 38;
          const wave = (Math.sin(s.elapsed * 7 - i * 0.85) + 1) / 2;
          const lit = s.inShooterLane ? 0.22 + wave * 0.72 : 0.09 + wave * 0.18;
          ctx.strokeStyle = s.charging
            ? `rgba(251, 146, 60, ${lit})`
            : `rgba(245, 208, 78, ${lit})`;
          ctx.lineWidth = 2.2;
          ctx.beginPath();
          ctx.moveTo(PLAY_RIGHT + 9, cy + 6);
          ctx.lineTo(PLAY_RIGHT + 16, cy - 3);
          ctx.lineTo(PLAY_RIGHT + 23, cy + 6);
          ctx.stroke();
        }
      }

      // Ambient rising embers
      if (!rm) {
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        for (const e of s.embers) {
          ctx.globalAlpha = e.alpha * (onFire ? 1 : 0.55);
          ctx.fillStyle =
            e.hue === 'cyan' ? '#38bdf8' : e.hue === 'amber' ? '#fde047' : '#fb923c';
          ctx.beginPath();
          ctx.arc(e.x, e.y, e.size, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }

      // 2) Holographic Rotating Multiplier Reactor Ring in center
      ctx.save();
      ctx.translate(155, 318);
      const rScale = 1 + s.reactorPulse * 0.09;
      ctx.scale(rScale, rScale);
      const reactorColor =
        s.multiplier >= 4 ? '#f97316' : s.multiplier >= 3 ? '#fbbf24' : s.multiplier >= 2 ? '#34d399' : '#f5d04e';
      const glow = ctx.createRadialGradient(0, 0, 8, 0, 0, 70);
      glow.addColorStop(0, s.multiplier > 1 ? `${reactorColor}33` : 'rgba(245,208,78,0.08)');
      glow.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(0, 0, 70, 0, Math.PI * 2);
      ctx.fill();

      ctx.rotate(s.elapsed * (0.45 + s.multiplier * 0.35));
      ctx.strokeStyle = s.multiplier > 1 ? `${reactorColor}88` : 'rgba(245, 208, 78, 0.16)';
      ctx.lineWidth = 2.5;
      for (let i = 0; i < 4; i += 1) {
        ctx.beginPath();
        ctx.arc(0, 0, 56, i * (Math.PI / 2) + 0.18, (i + 1) * (Math.PI / 2) - 0.18);
        ctx.stroke();
      }
      ctx.rotate(-s.elapsed * (0.9 + s.multiplier * 0.7));
      ctx.strokeStyle = s.multiplier > 1 ? `${reactorColor}55` : 'rgba(56, 189, 248, 0.14)';
      ctx.lineWidth = 1.5;
      ctx.setLineDash([6, 8]);
      ctx.beginPath();
      ctx.arc(0, 0, 42, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();

      // Multiplier numeric badge inside reactor
      ctx.save();
      ctx.font = 'bold 28px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.shadowColor = reactorColor;
      ctx.shadowBlur = s.multiplier > 1 ? 16 : 6;
      ctx.fillStyle = s.multiplier > 1 ? reactorColor : 'rgba(245, 208, 78, 0.3)';
      ctx.fillText(`${s.multiplier}×`, 155, 319);
      ctx.restore();

      // 3) 3D Beveled Slingshot Housings
      const drawSlingshotHouse = (pts: [Vec, Vec, Vec], flash: number) => {
        ctx.save();
        // Drop shadow
        ctx.fillStyle = 'rgba(0,0,0,0.55)';
        ctx.beginPath();
        ctx.moveTo(pts[0].x + 3, pts[0].y + 5);
        ctx.lineTo(pts[1].x + 3, pts[1].y + 5);
        ctx.lineTo(pts[2].x + 3, pts[2].y + 5);
        ctx.closePath();
        ctx.fill();

        const g = ctx.createLinearGradient(pts[0].x, pts[0].y, pts[1].x, pts[1].y);
        if (flash > 0) {
          g.addColorStop(0, '#7dd3fc');
          g.addColorStop(1, '#0284c7');
        } else {
          g.addColorStop(0, '#1e293b');
          g.addColorStop(1, '#0f172a');
        }
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.moveTo(pts[0].x, pts[0].y);
        ctx.lineTo(pts[1].x, pts[1].y);
        ctx.lineTo(pts[2].x, pts[2].y);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = flash > 0 ? '#e0f2fe' : 'rgba(56, 189, 248, 0.45)';
        ctx.lineWidth = 1.6;
        ctx.stroke();
        ctx.restore();
      };
      drawSlingshotHouse(
        [{ x: 54, y: 342 }, { x: 88, y: 414 }, { x: 54, y: 394 }],
        s.slingshotFlashL
      );
      drawSlingshotHouse(
        [{ x: 256, y: 342 }, { x: 222, y: 414 }, { x: 256, y: 394 }],
        s.slingshotFlashR
      );

      // 4) Brushed Chrome 3D Dome Arch
      ctx.save();
      ctx.shadowColor = 'rgba(0,0,0,0.75)';
      ctx.shadowBlur = 8;
      ctx.strokeStyle = '#64748b';
      ctx.lineWidth = 7;
      ctx.beginPath();
      ctx.arc(ARCH_CX, ARCH_CY, ARCH_R + 2, Math.PI, 0, false);
      ctx.stroke();

      ctx.shadowColor = '#f5d04e';
      ctx.shadowBlur = 12;
      ctx.strokeStyle = '#f5d04e';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(ARCH_CX, ARCH_CY, ARCH_R, Math.PI, 0, false);
      ctx.stroke();

      ctx.shadowBlur = 0;
      ctx.strokeStyle = 'rgba(255,255,255,0.65)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(ARCH_CX, ARCH_CY, ARCH_R - 1, Math.PI * 1.15, Math.PI * 1.75, false);
      ctx.stroke();
      ctx.restore();

      // 5) 3D Metallic Walls & Neon Slingshot Rails
      for (const w of WALLS) {
        ctx.save();
        ctx.lineCap = 'round';
        if (w.isSlingshot) {
          const isLit = (w.side === 'left' ? s.slingshotFlashL : s.slingshotFlashR) > 0;
          ctx.shadowColor = isLit ? '#e0f2fe' : '#38bdf8';
          ctx.shadowBlur = isLit ? 20 : 10;
          ctx.strokeStyle = isLit ? '#ffffff' : '#38bdf8';
          ctx.lineWidth = isLit ? 5.8 : 4.5;
          ctx.beginPath();
          ctx.moveTo(w.ax, w.ay);
          ctx.lineTo(w.bx, w.by);
          ctx.stroke();
        } else {
          // Dark metal outer edge
          ctx.strokeStyle = '#475569';
          ctx.lineWidth = 5;
          ctx.beginPath();
          ctx.moveTo(w.ax, w.ay);
          ctx.lineTo(w.bx, w.by);
          ctx.stroke();
          // Gold inlaid rail
          ctx.strokeStyle = '#eab308';
          ctx.lineWidth = 2.4;
          ctx.beginPath();
          ctx.moveTo(w.ax, w.ay);
          ctx.lineTo(w.bx, w.by);
          ctx.stroke();
          // White specular strip
          ctx.strokeStyle = 'rgba(255,255,255,0.45)';
          ctx.lineWidth = 0.8;
          ctx.beginPath();
          ctx.moveTo(w.ax - 0.8, w.ay);
          ctx.lineTo(w.bx - 0.8, w.by);
          ctx.stroke();
        }
        ctx.restore();
      }

      // 6) 3D Spring-Loaded Coil Plunger + Ignition Charge Gauge
      const plungerTop = 478 + s.charge * 34;
      const baseBot = 520;
      const coils = 7;
      ctx.save();
      ctx.strokeStyle = s.charge > 0.7 ? '#f97316' : '#94a3b8';
      ctx.lineWidth = 2.4;
      ctx.lineJoin = 'round';
      ctx.beginPath();
      ctx.moveTo(306, baseBot);
      for (let i = 1; i <= coils; i += 1) {
        const y = baseBot - ((baseBot - (plungerTop + 2)) * i) / coils;
        const x = i % 2 === 0 ? 299 : 313;
        ctx.lineTo(x, y);
      }
      ctx.lineTo(306, plungerTop + 2);
      ctx.stroke();

      // Plunger cap with 3D metallic shading
      const capGrad = ctx.createLinearGradient(296, plungerTop - 5, 316, plungerTop + 3);
      if (s.charging) {
        capGrad.addColorStop(0, '#fef08a');
        capGrad.addColorStop(0.5, s.charge > 0.82 ? '#ef4444' : '#f97316');
        capGrad.addColorStop(1, '#7c2d12');
      } else {
        capGrad.addColorStop(0, '#fca5a5');
        capGrad.addColorStop(0.5, '#ef4444');
        capGrad.addColorStop(1, '#7f1d1d');
      }
      ctx.shadowColor = s.charging ? '#f97316' : '#ef4444';
      ctx.shadowBlur = s.charging ? 14 + s.charge * 12 : 4;
      ctx.fillStyle = capGrad;
      ctx.fillRect(295, plungerTop - 5, 22, 8);
      ctx.strokeStyle = 'rgba(255,255,255,0.5)';
      ctx.lineWidth = 0.8;
      ctx.strokeRect(295, plungerTop - 5, 22, 8);
      ctx.restore();

      if (s.inShooterLane && s.started && !s.gameOver) {
        const gH = 78;
        const gTop = 378;
        ctx.fillStyle = 'rgba(15, 23, 42, 0.9)';
        ctx.fillRect(326, gTop, 7, gH);
        const fillH = gH * s.charge;
        const gGrad = ctx.createLinearGradient(0, gTop + gH, 0, gTop);
        gGrad.addColorStop(0, '#34d399');
        gGrad.addColorStop(0.5, '#f5d04e');
        gGrad.addColorStop(0.82, '#f97316');
        gGrad.addColorStop(1, '#ef4444');
        ctx.save();
        ctx.shadowColor = s.charge > 0.8 ? '#ef4444' : '#f5d04e';
        ctx.shadowBlur = s.charge > 0.2 ? 10 : 0;
        ctx.fillStyle = gGrad;
        ctx.fillRect(326, gTop + (gH - fillH), 7, fillH);
        ctx.restore();
        ctx.strokeStyle = 'rgba(245, 208, 78, 0.55)';
        ctx.lineWidth = 1;
        ctx.strokeRect(326, gTop, 7, gH);
      }

      // 7) 3D Rollover Star Targets
      for (const t of s.targets) {
        ctx.save();
        const scale = 1 + t.flash * 0.6;
        ctx.translate(t.x, t.y);
        ctx.scale(scale, scale);

        if (t.lit || t.flash > 0) {
          ctx.shadowColor = '#fde047';
          ctx.shadowBlur = t.flash > 0 ? 24 : 14;
        }
        const tGrad = ctx.createRadialGradient(-2.5, -2.5, 1, 0, 0, t.r);
        if (t.lit) {
          tGrad.addColorStop(0, '#ffffff');
          tGrad.addColorStop(0.45, '#fde047');
          tGrad.addColorStop(1, '#ca8a04');
        } else {
          tGrad.addColorStop(0, '#334155');
          tGrad.addColorStop(1, '#0f172a');
        }
        ctx.fillStyle = tGrad;
        ctx.beginPath();
        ctx.arc(0, 0, t.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = t.lit ? '#fef9c3' : 'rgba(245, 208, 78, 0.55)';
        ctx.lineWidth = 2;
        ctx.stroke();

        ctx.shadowBlur = 0;
        ctx.fillStyle = t.lit ? '#422006' : 'rgba(245, 208, 78, 0.65)';
        ctx.font = 'bold 11px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('★', 0, 0.5);
        ctx.restore();
      }

      // 8) 3D Domed Chrome Bumpers
      for (const b of s.bumpers) {
        const isFlashing = b.flash > 0;
        const scale = isFlashing ? 1.18 : 1;
        ctx.save();
        ctx.translate(b.x, b.y);
        ctx.scale(scale, scale);

        // Directional cast shadow
        ctx.fillStyle = 'rgba(0, 0, 0, 0.65)';
        ctx.beginPath();
        ctx.arc(4, 6, b.r + 1.5, 0, Math.PI * 2);
        ctx.fill();

        // Outer neon halo
        ctx.shadowColor = isFlashing ? '#ffffff' : b.color;
        ctx.shadowBlur = isFlashing ? 30 : 14;

        // Metallic outer skirt
        const outerGrad = ctx.createRadialGradient(-b.r * 0.3, -b.r * 0.3, 2, 0, 0, b.r);
        if (isFlashing) {
          outerGrad.addColorStop(0, '#ffffff');
          outerGrad.addColorStop(0.65, b.core);
          outerGrad.addColorStop(1, b.color);
        } else {
          outerGrad.addColorStop(0, '#334155');
          outerGrad.addColorStop(0.7, '#111827');
          outerGrad.addColorStop(1, '#020617');
        }
        ctx.fillStyle = outerGrad;
        ctx.beginPath();
        ctx.arc(0, 0, b.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.lineWidth = 4;
        ctx.strokeStyle = isFlashing ? '#ffffff' : b.color;
        ctx.stroke();

        // Concentric inner chrome ring
        ctx.shadowBlur = 0;
        ctx.strokeStyle = 'rgba(255,255,255,0.45)';
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.arc(0, 0, b.r * 0.72, 0, Math.PI * 2);
        ctx.stroke();

        // 3D Domed cap center
        const capGrad = ctx.createRadialGradient(-b.r * 0.2, -b.r * 0.22, 1, 0, 0, b.r * 0.56);
        capGrad.addColorStop(0, '#ffffff');
        capGrad.addColorStop(0.4, b.core);
        capGrad.addColorStop(1, b.color);
        ctx.fillStyle = capGrad;
        ctx.beginPath();
        ctx.arc(0, 0, b.r * 0.54, 0, Math.PI * 2);
        ctx.fill();

        // Specular crescent glint
        ctx.fillStyle = 'rgba(255,255,255,0.72)';
        ctx.beginPath();
        ctx.ellipse(-b.r * 0.16, -b.r * 0.22, b.r * 0.22, b.r * 0.11, -0.55, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // 9) Laser Ball Save Shield between flippers
      if (s.ballSaveTimer > 0) {
        const pulse = 0.55 + Math.sin(s.elapsed * 22) * 0.45;
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        ctx.strokeStyle = `rgba(52, 211, 153, ${0.45 + pulse * 0.55})`;
        ctx.lineWidth = 4;
        ctx.shadowColor = '#34d399';
        ctx.shadowBlur = 16;
        ctx.beginPath();
        ctx.moveTo(96, 496);
        ctx.lineTo(214, 496);
        ctx.stroke();

        ctx.fillStyle = '#a7f3d0';
        ctx.beginPath();
        ctx.arc(155, 496, 4 + pulse * 2.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // 10) 3D Tapered Chrome & Gold Flippers
      for (const f of s.flippers) {
        drawTaperedFlipper(ctx, f, onFire);
      }

      // 11) Expanding Additive Energy Shockwaves
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      for (const sw of s.shockwaves) {
        const alpha = Math.max(0, sw.life / sw.maxLife);
        ctx.strokeStyle = sw.color;
        ctx.globalAlpha = alpha * 0.85;
        ctx.lineWidth = sw.lineWidth * alpha;
        ctx.beginPath();
        ctx.arc(sw.x, sw.y, sw.r, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();

      // 12) Fireball / Plasma Comet Trail
      if (s.trail.length > 0) {
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        for (let i = 0; i < s.trail.length; i += 1) {
          const pt = s.trail[i];
          const t = (i + 1) / (s.trail.length + 1);
          ctx.globalAlpha = t * (onFire ? 0.55 : 0.34);
          if (onFire) {
            const g = ctx.createRadialGradient(pt.x, pt.y, 1, pt.x, pt.y, BALL_R * (0.6 + 0.75 * t));
            g.addColorStop(0, '#fef08a');
            g.addColorStop(0.5, '#f97316');
            g.addColorStop(1, 'rgba(239,68,68,0)');
            ctx.fillStyle = g;
            ctx.beginPath();
            ctx.arc(pt.x, pt.y, BALL_R * (0.6 + 0.75 * t), 0, Math.PI * 2);
            ctx.fill();
          } else {
            ctx.fillStyle = '#38bdf8';
            ctx.beginPath();
            ctx.arc(pt.x, pt.y, BALL_R * (0.35 + 0.55 * t), 0, Math.PI * 2);
            ctx.fill();
          }
        }
        ctx.restore();
      }

      // 13) 3D Chrome Sphere (with cast shadow & dynamic rim tint)
      ctx.save();
      ctx.fillStyle = 'rgba(0, 0, 0, 0.55)';
      ctx.beginPath();
      ctx.arc(s.bx + 3.5, s.by + 5, BALL_R, 0, Math.PI * 2);
      ctx.fill();

      ctx.shadowColor = onFire ? '#fb923c' : 'rgba(186, 230, 253, 0.65)';
      ctx.shadowBlur = onFire ? 18 : 10;
      const ballGrad = ctx.createRadialGradient(
        s.bx - 3.2,
        s.by - 3.2,
        1.2,
        s.bx,
        s.by,
        BALL_R
      );
      if (onFire) {
        ballGrad.addColorStop(0, '#ffffff');
        ballGrad.addColorStop(0.38, '#fef08a');
        ballGrad.addColorStop(0.75, '#fb923c');
        ballGrad.addColorStop(1, '#7c2d12');
      } else {
        ballGrad.addColorStop(0, '#ffffff');
        ballGrad.addColorStop(0.42, '#e2e8f0');
        ballGrad.addColorStop(0.78, '#64748b');
        ballGrad.addColorStop(1, '#1e293b');
      }
      ctx.fillStyle = ballGrad;
      ctx.beginPath();
      ctx.arc(s.bx, s.by, BALL_R, 0, Math.PI * 2);
      ctx.fill();

      // Tiny crisp specular dot
      ctx.shadowBlur = 0;
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(s.bx - 2.8, s.by - 3.1, 1.8, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // 14) Particles (flame plumes, sparks, smoke)
      for (const p of s.particles) {
        const alpha = Math.max(0, p.life / p.maxLife);
        ctx.save();
        if (p.kind === 'flame') {
          ctx.globalCompositeOperation = 'lighter';
          ctx.globalAlpha = alpha * 0.9;
          const fg = ctx.createRadialGradient(p.x, p.y, 0.4, p.x, p.y, p.size * 1.4);
          fg.addColorStop(0, '#fef9c3');
          fg.addColorStop(0.45, p.color);
          fg.addColorStop(1, 'rgba(239,68,68,0)');
          ctx.fillStyle = fg;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size * 1.4, 0, Math.PI * 2);
          ctx.fill();
        } else if (p.kind === 'smoke') {
          ctx.globalAlpha = alpha * 0.22;
          ctx.fillStyle = '#94a3b8';
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.globalCompositeOperation = 'lighter';
          ctx.globalAlpha = alpha;
          ctx.fillStyle = p.color;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size * 0.72, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }

      // 15) Diagonal Arcade Glass Cabinet Sheen Reflection
      ctx.save();
      const glassGrad = ctx.createLinearGradient(0, 0, W * 0.85, H * 0.55);
      glassGrad.addColorStop(0, 'rgba(255, 255, 255, 0.055)');
      glassGrad.addColorStop(0.28, 'rgba(255, 255, 255, 0.015)');
      glassGrad.addColorStop(0.55, 'rgba(255, 255, 255, 0)');
      glassGrad.addColorStop(0.75, 'rgba(255, 255, 255, 0.025)');
      glassGrad.addColorStop(1, 'rgba(255, 255, 255, 0)');
      ctx.fillStyle = glassGrad;
      ctx.fillRect(0, 0, W, H);
      ctx.restore();

      // 16) Screen Impact Flash Overlay
      if (s.flashOverlay > 0.01 && !rm) {
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        ctx.globalAlpha = s.flashOverlay;
        ctx.fillStyle = s.flashColor;
        ctx.fillRect(0, 0, W, H);
        ctx.restore();
      }

      // 17) Pop-Scaled Floating Score Texts
      for (const ft of s.texts) {
        const lifeRatio = Math.max(0, ft.life / ft.maxLife);
        const pop = lifeRatio > 0.75 ? 1 + (1 - lifeRatio) * 1.4 : 1;
        ctx.save();
        ctx.translate(ft.x, ft.y);
        ctx.scale((ft.scale ?? 1) * pop, (ft.scale ?? 1) * pop);
        ctx.globalAlpha = Math.min(1, lifeRatio * 1.7);
        ctx.font = 'bold 13px "JetBrains Mono", monospace';
        ctx.textAlign = 'center';
        ctx.shadowColor = ft.color;
        ctx.shadowBlur = 10;
        ctx.strokeStyle = 'rgba(0,0,0,0.8)';
        ctx.lineWidth = 3;
        ctx.strokeText(ft.text, 0, 0);
        ctx.fillStyle = ft.color;
        ctx.fillText(ft.text, 0, 0);
        ctx.restore();
      }

      ctx.restore();
    };

    const tick = (time: number) => {
      const s = stateRef.current;
      if (s.lastTime === 0) s.lastTime = time;
      const dt = Math.min(0.032, (time - s.lastTime) / 1000);
      s.lastTime = time;
      stepPhysics(dt);
      draw(dt);
      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [addScore, copy.ballSave, resetBallToLane, spawnBurst, spawnShockwave]);

  const isFireMode = combo >= 2 || multiplier >= 2;

  return (
    <div className="max-w-md mx-auto w-full flex flex-col gap-3">
      {/* Header */}
      <div className="flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={onBack}
          className="min-h-[38px] px-3 rounded-xl bg-[var(--md-surface-container)] border border-[var(--md-outline-variant)] text-xs font-bold text-[var(--md-on-surface)] inline-flex items-center gap-1 hover:bg-[var(--md-surface-container-high)] cursor-pointer"
        >
          <ChevronLeft className="w-4 h-4" />
          {copy.back}
        </button>

        <div className="flex items-center gap-1.5">
          {combo >= 2 && started && !gameOver && (
            <span className="font-mono text-[11px] font-extrabold text-amber-200 inline-flex items-center gap-1 px-2 py-1 rounded-xl bg-gradient-to-r from-orange-600/80 to-red-600/80 border border-amber-300/60 shadow-[0_0_16px_rgba(249,115,22,0.55)] animate-pulse">
              <Flame className="w-3.5 h-3.5 text-yellow-300" />
              ON FIRE ×{combo}
            </span>
          )}
          <span className="font-mono text-xs font-bold text-[var(--md-primary)] inline-flex items-center gap-1 tabular-nums px-2.5 py-1 rounded-xl bg-[var(--md-surface-container)] border border-[var(--md-outline-variant)]">
            <Trophy className="w-3.5 h-3.5" />
            {best}
          </span>
        </div>
      </div>

      {/* Main Card */}
      <section className="rounded-3xl bg-[var(--md-surface-container)] border border-[var(--md-outline-variant)] p-3.5 sm:p-4 flex flex-col gap-3">
        <div className="flex items-center justify-between gap-2">
          <div className="min-w-0">
            <h2 className="text-base sm:text-lg font-bold text-[var(--md-on-surface)] leading-tight truncate flex items-center gap-1.5">
              <Flame className={`w-4 h-4 shrink-0 ${isFireMode ? 'text-orange-400 animate-pulse' : 'text-[var(--md-primary)]'}`} />
              <span className="truncate">{copy.title}</span>
            </h2>
            <p className="text-[11px] text-[var(--md-on-surface-variant)] leading-snug">
              {copy.subtitle}
            </p>
          </div>
          <div className="text-right font-mono tabular-nums shrink-0">
            <div className="text-[10px] text-[var(--md-on-surface-variant)]">
              {copy.balls}: {ballsLeft} ·{' '}
              <span className={multiplier >= 2 ? 'text-amber-300 font-bold' : ''}>
                {multiplier}×
              </span>
            </div>
            <div className="text-lg font-extrabold text-[var(--md-primary)] leading-none">
              {score}
            </div>
          </div>
        </div>

        {/* Table Canvas */}
        <div
          className={`relative mx-auto rounded-2xl overflow-hidden border-2 bg-[#070a14] transition-shadow duration-300 ${
            isFireMode
              ? 'border-orange-400/80 shadow-[0_0_32px_rgba(249,115,22,0.45),0_12px_32px_rgba(0,0,0,0.65)]'
              : 'border-[var(--md-primary)]/55 shadow-[0_12px_32px_rgba(0,0,0,0.6)]'
          }`}
        >
          <canvas
            ref={canvasRef}
            className="block touch-none select-none w-[296px] h-[470px] sm:w-[340px] sm:h-[540px]"
          />

          {ballSaveActive && started && !gameOver && (
            <span className="absolute bottom-2 left-1/2 -translate-x-1/2 text-[10px] font-mono font-bold tracking-wider px-2.5 py-0.5 rounded-full bg-emerald-500/25 border border-emerald-400/60 text-emerald-200 shadow-[0_0_12px_rgba(52,211,153,0.45)] pointer-events-none">
              {copy.ballSave}
            </span>
          )}

          {(!started || gameOver) && (
            <div className="absolute inset-0 bg-[#070a14]/84 backdrop-blur-[2px] flex flex-col items-center justify-center gap-3 p-4 text-center">
              <div className="inline-flex items-center justify-center w-12 h-12 rounded-2xl bg-gradient-to-br from-amber-400 via-orange-500 to-red-600 shadow-[0_0_24px_rgba(249,115,22,0.55)]">
                <Flame className="w-6 h-6 text-white" />
              </div>
              <div className="text-lg font-extrabold text-[var(--md-primary)]">
                {gameOver ? copy.over : copy.title}
              </div>
              {gameOver && (
                <div className="font-mono text-sm font-bold text-white tabular-nums">
                  {copy.score}: {score}
                </div>
              )}
              <button
                type="button"
                onClick={startGame}
                className="min-h-[44px] px-5 rounded-xl bg-gradient-to-r from-amber-400 via-orange-500 to-red-500 text-slate-950 text-sm font-extrabold inline-flex items-center gap-2 hover:brightness-110 active:scale-95 transition cursor-pointer shadow-[0_4px_20px_rgba(249,115,22,0.45)]"
              >
                {gameOver ? <RotateCcw className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                <span>{gameOver ? copy.retry : copy.start}</span>
              </button>
            </div>
          )}
        </div>

        {/* Arcade Controls */}
        <div className="grid grid-cols-3 gap-2">
          <button
            type="button"
            disabled={!started || gameOver}
            onPointerDown={(e) => {
              e.currentTarget.setPointerCapture(e.pointerId);
              if (!stateRef.current.leftPressed) {
                playFlipperSfx(prefsRef.current, false);
              }
              stateRef.current.leftPressed = true;
            }}
            onPointerUp={() => {
              stateRef.current.leftPressed = false;
            }}
            onPointerCancel={() => {
              stateRef.current.leftPressed = false;
            }}
            className="min-h-[52px] rounded-xl bg-[var(--md-surface-container-low)] active:bg-[var(--md-primary-container)] border border-[var(--md-outline-variant)] text-sm font-extrabold text-[var(--md-on-surface)] select-none touch-none cursor-pointer disabled:opacity-45"
          >
            ◀ {copy.left}
          </button>

          {inLane ? (
            <button
              type="button"
              disabled={!started || gameOver}
              onPointerDown={(e) => {
                e.currentTarget.setPointerCapture(e.pointerId);
                if (stateRef.current.inShooterLane) {
                  stateRef.current.charging = true;
                }
              }}
              onPointerUp={() => {
                if (stateRef.current.charging) releasePlunger();
              }}
              onPointerCancel={() => {
                if (stateRef.current.charging) releasePlunger();
              }}
              className="min-h-[52px] rounded-xl bg-gradient-to-r from-amber-400 via-orange-500 to-red-500 text-slate-950 text-xs font-extrabold inline-flex items-center justify-center gap-1 select-none touch-none cursor-pointer active:scale-95 disabled:opacity-35 shadow-[0_4px_16px_rgba(249,115,22,0.35)]"
            >
              <Rocket className="w-4 h-4 shrink-0" />
              <span>{copy.launch}</span>
            </button>
          ) : (
            <button
              type="button"
              disabled={!started || gameOver || !nudgeReady}
              onClick={nudgeTable}
              className="min-h-[52px] rounded-xl bg-amber-500/20 border border-amber-400/50 text-amber-200 text-xs font-extrabold inline-flex items-center justify-center gap-1 select-none touch-none cursor-pointer active:scale-95 disabled:opacity-35"
            >
              <span>{copy.nudge}</span>
            </button>
          )}

          <button
            type="button"
            disabled={!started || gameOver}
            onPointerDown={(e) => {
              e.currentTarget.setPointerCapture(e.pointerId);
              if (!stateRef.current.rightPressed) {
                playFlipperSfx(prefsRef.current, true);
              }
              stateRef.current.rightPressed = true;
            }}
            onPointerUp={() => {
              stateRef.current.rightPressed = false;
            }}
            onPointerCancel={() => {
              stateRef.current.rightPressed = false;
            }}
            className="min-h-[52px] rounded-xl bg-[var(--md-surface-container-low)] active:bg-[var(--md-primary-container)] border border-[var(--md-outline-variant)] text-sm font-extrabold text-[var(--md-on-surface)] select-none touch-none cursor-pointer disabled:opacity-45"
          >
            {copy.right} ▶
          </button>
        </div>

        <p className="text-[10.5px] text-[var(--md-on-surface-variant)] text-center">
          {copy.hint}
        </p>
      </section>

      <GameTop10Panel
        game="pinball"
        finalScore={score}
        finalMeta={multiplier}
        gameOver={gameOver}
        runId={runId}
      />
    </div>
  );
};
