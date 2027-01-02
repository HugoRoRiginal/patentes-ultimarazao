import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ChevronLeft, Play, RotateCcw, Rocket, Trophy } from 'lucide-react';
import type { FeedbackPrefs } from '../../utils/feedback';
import { useI18n } from '../../i18n/I18nContext';
import { readMiniGameBest, saveMiniGameBest } from './miniGameStorage';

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
}

interface Bumper {
  x: number;
  y: number;
  r: number;
  points: number;
  color: string;
  flash: number;
}

interface RolloverTarget {
  x: number;
  y: number;
  r: number;
  lit: boolean;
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
}

interface FloatingText {
  x: number;
  y: number;
  text: string;
  color: string;
  life: number;
}

interface Spark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  color: string;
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
  { ax: 54, ay: 342, bx: 88, by: 414, bounce: 1.18, isSlingshot: true },
  { ax: 54, ay: 342, bx: 54, by: 394, bounce: 0.5 },
  { ax: 54, ay: 394, bx: 88, by: 414, bounce: 0.5 },
  // Right slingshot triangle
  { ax: 256, ay: 342, bx: 222, by: 414, bounce: 1.18, isSlingshot: true },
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
    { x: 112, y: 185, r: 22, points: 100, color: '#f5d04e', flash: 0 },
    { x: 198, y: 185, r: 22, points: 100, color: '#ef5a34', flash: 0 },
    { x: 155, y: 256, r: 24, points: 150, color: '#38bdf8', flash: 0 },
  ];
}

function createInitialTargets(): RolloverTarget[] {
  return [
    { x: 108, y: 88, r: 10, lit: false },
    { x: 155, y: 76, r: 10, lit: false },
    { x: 202, y: 88, r: 10, lit: false },
  ];
}

function createInitialFlippers(): Flipper[] {
  return [
    {
      px: 88,
      py: 466,
      len: 58,
      r: 7,
      restAngle: 0.44,
      activeAngle: -0.46,
      angle: 0.44,
      angVel: 0,
      side: 'left',
    },
    {
      px: 222,
      py: 466,
      len: 58,
      r: 7,
      restAngle: Math.PI - 0.44,
      activeAngle: Math.PI + 0.46,
      angle: Math.PI - 0.44,
      angVel: 0,
      side: 'right',
    },
  ];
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
  const [started, setStarted] = useState(false);
  const [gameOver, setGameOver] = useState(false);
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
    sparks: [] as Spark[],
    texts: [] as FloatingText[],
    score: 0,
    ballsLeft: 3,
    multiplier: 1,
    comboCount: 0,
    comboTimer: 0,
    shakeTime: 0,
    shakeMag: 0,
    nudgeCooldown: 0,
    ballSaveTimer: 0,
    started: false,
    gameOver: false,
    lastTime: 0,
    slingshotFlash: 0,
  });

  const copy = {
    title: lang === 'en' ? 'Tactical Pinball' : lang === 'es' ? 'Pinball Táctico' : 'Pinball Tático',
    subtitle:
      lang === 'en'
        ? 'Hit bumpers, light all 3 stars for 2× multiplier!'
        : lang === 'es'
          ? '¡Golpea los bumpers y enciende las 3 estrellas para 2×!'
          : 'Acerta nos bumpers e acende as 3 estrelas para 2×!',
    back: lang === 'en' ? 'Back' : lang === 'es' ? 'Volver' : 'Voltar',
    start: lang === 'en' ? 'Play' : lang === 'es' ? 'Jugar' : 'Jogar',
    retry: lang === 'en' ? 'Play again' : lang === 'es' ? 'Jugar de nuevo' : 'Jogar novamente',
    score: lang === 'en' ? 'Score' : lang === 'es' ? 'Puntos' : 'Pontos',
    balls: lang === 'en' ? 'Balls' : lang === 'es' ? 'Bolas' : 'Bolas',
    launch: lang === 'en' ? 'LAUNCH' : lang === 'es' ? 'LANZAR' : 'LANÇAR',
    left: lang === 'en' ? 'LEFT' : lang === 'es' ? 'IZQ' : 'ESQ',
    right: lang === 'en' ? 'RIGHT' : lang === 'es' ? 'DER' : 'DIR',
    over: lang === 'en' ? 'Game Over' : lang === 'es' ? 'Fin de la partida' : 'Fim de jogo',
    ballSave: lang === 'en' ? 'BALL SAVE' : lang === 'es' ? 'SALVA' : 'SALVA',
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
  }, []);

  const addScore = useCallback((pts: number, x: number, y: number, color = '#f5d04e') => {
    const s = stateRef.current;
    const total = pts * s.multiplier;
    s.score += total;
    setScore(s.score);
    const saved = saveMiniGameBest('pinball', s.score);
    setBest(saved);
    s.texts.push({ x, y, text: `+${total}`, color, life: 0.72 });
  }, []);

  const spawnSparks = useCallback((x: number, y: number, color: string, count = 8) => {
    const s = stateRef.current;
    for (let i = 0; i < count; i += 1) {
      const a = Math.random() * Math.PI * 2;
      const spd = 70 + Math.random() * 150;
      s.sparks.push({
        x,
        y,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd,
        life: 0.3 + Math.random() * 0.25,
        color,
      });
    }
  }, []);

  const startGame = useCallback(() => {
    const s = stateRef.current;
    s.score = 0;
    s.ballsLeft = 3;
    s.multiplier = 1;
    s.bumpers = createInitialBumpers();
    s.targets = createInitialTargets();
    s.flippers = createInitialFlippers();
    s.sparks = [];
    s.texts = [];
    s.trail = [];
    s.comboCount = 0;
    s.comboTimer = 0;
    s.shakeTime = 0;
    s.shakeMag = 0;
    s.nudgeCooldown = 0;
    s.ballSaveTimer = 0;
    s.started = true;
    s.gameOver = false;
    s.lastTime = 0;
    setScore(0);
    setBallsLeft(3);
    setMultiplier(1);
    setBallSaveActive(false);
    setNudgeReady(true);
    setStarted(true);
    setGameOver(false);
    resetBallToLane();
  }, [resetBallToLane]);

  const nudgeTable = useCallback(() => {
    const s = stateRef.current;
    if (!s.started || s.gameOver || s.inShooterLane || s.nudgeCooldown > 0) return;
    s.vx += (Math.random() < 0.5 ? -1 : 1) * 140;
    s.vy -= 95;
    s.nudgeCooldown = 1.4;
    setNudgeReady(false);
    if (!prefsRef.current.reducedMotion) {
      s.shakeTime = 0.16;
      s.shakeMag = 4.5;
    }
    s.texts.push({ x: s.bx, y: s.by - 16, text: copy.nudge + '!', color: '#f5d04e', life: 0.65 });
    playBeep(prefsRef.current, 140, 80, 'sawtooth', 0.04, 18);
  }, [copy.nudge]);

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
    playBeep(prefsRef.current, 320 + power * 260, 120, 'triangle', 0.06, 18);
  }, []);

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
          playBeep(prefsRef.current, 175, 36, 'square', 0.025, 6);
        }
        s.leftPressed = true;
      } else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D' || e.key === '/') {
        e.preventDefault();
        if (!s.rightPressed) {
          playBeep(prefsRef.current, 195, 36, 'square', 0.025, 6);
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
      if (!s.started || s.gameOver) return;

      if (s.charging && s.inShooterLane) {
        s.charge = Math.min(1, s.charge + dt * 1.45);
      }

      if (s.ballSaveTimer > 0) {
        s.ballSaveTimer = Math.max(0, s.ballSaveTimer - dt);
        if (s.ballSaveTimer === 0) setBallSaveActive(false);
      }
      if (s.comboTimer > 0) {
        s.comboTimer = Math.max(0, s.comboTimer - dt);
        if (s.comboTimer === 0) s.comboCount = 0;
      }
      if (s.nudgeCooldown > 0) {
        s.nudgeCooldown = Math.max(0, s.nudgeCooldown - dt);
        if (s.nudgeCooldown === 0) setNudgeReady(true);
      }
      if (s.shakeTime > 0) {
        s.shakeTime = Math.max(0, s.shakeTime - dt);
      }

      // Flipper angular motion
      for (const f of s.flippers) {
        const target =
          (f.side === 'left' ? s.leftPressed : s.rightPressed)
            ? f.activeAngle
            : f.restAngle;
        const speed = (f.side === 'left' ? s.leftPressed : s.rightPressed) ? 18 : 11;
        const prev = f.angle;
        const diff = target - f.angle;
        const step = Math.sign(diff) * Math.min(Math.abs(diff), speed * dt);
        f.angle += step;
        f.angVel = dt > 1e-6 ? (f.angle - prev) / dt : 0;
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
              }
            }
          }

          // One-way gate keeping launched ball out of shooter lane
          if (s.bx > PLAY_RIGHT - BALL_R && s.bx < PLAY_RIGHT + 14 && s.by > 140 && s.by < 195 && s.vx > 0 && s.by < 185) {
            // Only let ball pass going UP from the shooter lane (vy < -150)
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
                  s.slingshotFlash = 0.16;
                  if (!prefsRef.current.reducedMotion) {
                    s.shakeTime = Math.max(s.shakeTime, 0.08);
                    s.shakeMag = Math.max(s.shakeMag, 2.2);
                  }
                  addScore(50, cp.x, cp.y - 8, '#38bdf8');
                  spawnSparks(cp.x, cp.y, '#38bdf8', 5);
                  playBeep(prefsRef.current, 460, 55, 'triangle', 0.045, 10);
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
              b.flash = 0.18;
              s.comboCount = s.comboTimer > 0 ? s.comboCount + 1 : 1;
              s.comboTimer = 2.5;
              const bonus = s.comboCount >= 2 ? (s.comboCount - 1) * 25 : 0;
              addScore(b.points + bonus, b.x, b.y - b.r, b.color);
              if (s.comboCount >= 3) {
                s.texts.push({
                  x: b.x,
                  y: b.y - b.r - 16,
                  text: `COMBO ×${s.comboCount}!`,
                  color: '#fb923c',
                  life: 0.85,
                });
              }
              if (!prefsRef.current.reducedMotion) {
                s.shakeTime = Math.max(s.shakeTime, 0.1);
                s.shakeMag = Math.max(s.shakeMag, 2.8);
              }
              spawnSparks(b.x + nx * b.r, b.y + ny * b.r, b.color, 9);
              playBeep(prefsRef.current, 540 + b.points + Math.min(300, s.comboCount * 35), 85, 'triangle', 0.065, 16);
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

              // Flipper surface velocity at contact point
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
                // Extra crisp kick when actively swinging upward
                if (Math.abs(f.angVel) > 2) {
                  s.vx += fvx * 0.42;
                  s.vy += fvy * 0.42 - 90;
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
            addScore(150, t.x, t.y - 10, '#f5d04e');
            spawnSparks(t.x, t.y, '#f5d04e', 6);
            playBeep(prefsRef.current, 680, 90, 'sine', 0.055, 10);
          }
          if (t.lit) litCount += 1;
        }
        if (litCount === s.targets.length) {
          s.multiplier = Math.min(4, s.multiplier + 1);
          setMultiplier(s.multiplier);
          for (const t of s.targets) t.lit = false;
          addScore(400, 155, 102, '#34d399');
          spawnSparks(155, 86, '#34d399', 16);
          playBeep(prefsRef.current, 880, 170, 'triangle', 0.075, 28);
        }

        // Bottom drain check
        if (s.by > H + 18) {
          if (s.ballSaveTimer > 0) {
            s.ballSaveTimer = 0;
            setBallSaveActive(false);
            resetBallToLane();
            s.texts.push({ x: 155, y: 420, text: copy.ballSave + '!', color: '#34d399', life: 1 });
            playBeep(prefsRef.current, 620, 140, 'triangle', 0.06, 20);
          } else {
            s.ballsLeft -= 1;
            setBallsLeft(s.ballsLeft);
            if (s.ballsLeft <= 0) {
              s.gameOver = true;
              setGameOver(true);
              const saved = saveMiniGameBest('pinball', s.score);
              setBest(saved);
              playBeep(prefsRef.current, 160, 320, 'sawtooth', 0.06, 45);
            } else {
              s.multiplier = 1;
              setMultiplier(1);
              resetBallToLane();
              playBeep(prefsRef.current, 210, 160, 'sawtooth', 0.045, 24);
            }
          }
        }
      }
    };

    const draw = (dt: number) => {
      const s = stateRef.current;

      // Update flashes & particles
      for (const b of s.bumpers) {
        if (b.flash > 0) b.flash = Math.max(0, b.flash - dt);
      }
      if (s.slingshotFlash > 0) s.slingshotFlash = Math.max(0, s.slingshotFlash - dt);
      for (let i = s.sparks.length - 1; i >= 0; i -= 1) {
        const sp = s.sparks[i];
        sp.x += sp.vx * dt;
        sp.y += sp.vy * dt;
        sp.vy += 260 * dt;
        sp.life -= dt;
        if (sp.life <= 0) s.sparks.splice(i, 1);
      }
      for (let i = s.texts.length - 1; i >= 0; i -= 1) {
        const ft = s.texts[i];
        ft.y -= 36 * dt;
        ft.life -= dt;
        if (ft.life <= 0) s.texts.splice(i, 1);
      }

      if (!s.inShooterLane && s.started && !s.gameOver) {
        s.trail.push({ x: s.bx, y: s.by });
        if (s.trail.length > 8) s.trail.shift();
      } else if (s.trail.length > 0) {
        s.trail.length = 0;
      }

      ctx.save();
      if (s.shakeTime > 0 && !prefsRef.current.reducedMotion) {
        ctx.translate(
          (Math.random() - 0.5) * 2 * s.shakeMag,
          (Math.random() - 0.5) * 2 * s.shakeMag
        );
      }

      // Table background
      const bg = ctx.createLinearGradient(0, 0, 0, H);
      bg.addColorStop(0, '#0a0f1d');
      bg.addColorStop(0.55, '#11182c');
      bg.addColorStop(1, '#090c16');
      ctx.fillStyle = bg;
      ctx.fillRect(-8, -8, W + 16, H + 16);

      // Subtle tactical crosshair emblem in center
      ctx.save();
      ctx.strokeStyle = 'rgba(245, 208, 78, 0.08)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(155, 315, 58, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(155, 245);
      ctx.lineTo(155, 385);
      ctx.moveTo(85, 315);
      ctx.lineTo(225, 315);
      ctx.stroke();
      ctx.restore();

      // Multiplier readout on table
      ctx.save();
      ctx.font = 'bold 26px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillStyle = s.multiplier > 1 ? 'rgba(52, 211, 153, 0.35)' : 'rgba(245, 208, 78, 0.14)';
      ctx.fillText(`${s.multiplier}×`, 155, 324);
      ctx.restore();

      // Dome arch
      ctx.strokeStyle = '#f5d04e';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(ARCH_CX, ARCH_CY, ARCH_R, Math.PI, 0, false);
      ctx.stroke();

      // Walls & Slingshots
      for (const w of WALLS) {
        ctx.strokeStyle = w.isSlingshot
          ? s.slingshotFlash > 0
            ? '#7dd3fc'
            : '#38bdf8'
          : '#d4af5a';
        ctx.lineWidth = w.isSlingshot ? 4.5 : 3;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(w.ax, w.ay);
        ctx.lineTo(w.bx, w.by);
        ctx.stroke();
      }

      // Shooter lane spring plunger visual + charge power gauge
      const plungerTop = 478 + s.charge * 34;
      ctx.fillStyle = '#334155';
      ctx.fillRect(298, plungerTop, 16, 520 - plungerTop);
      ctx.fillStyle = s.charging ? '#f5d04e' : '#ef5a34';
      ctx.fillRect(296, plungerTop - 5, 20, 7);
      if (s.inShooterLane && s.started && !s.gameOver) {
        const gH = 74;
        const gTop = 382;
        ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
        ctx.fillRect(326, gTop, 6, gH);
        const fillH = gH * s.charge;
        const gGrad = ctx.createLinearGradient(0, gTop + gH, 0, gTop);
        gGrad.addColorStop(0, '#34d399');
        gGrad.addColorStop(0.55, '#f5d04e');
        gGrad.addColorStop(1, '#ef5a34');
        ctx.fillStyle = gGrad;
        ctx.fillRect(326, gTop + (gH - fillH), 6, fillH);
        ctx.strokeStyle = 'rgba(245, 208, 78, 0.45)';
        ctx.lineWidth = 1;
        ctx.strokeRect(326, gTop, 6, gH);
      }

      // Top rollover star targets
      for (const t of s.targets) {
        ctx.save();
        ctx.beginPath();
        ctx.arc(t.x, t.y, t.r, 0, Math.PI * 2);
        ctx.fillStyle = t.lit ? '#f5d04e' : 'rgba(245, 208, 78, 0.14)';
        ctx.fill();
        ctx.strokeStyle = t.lit ? '#fff4b8' : 'rgba(245, 208, 78, 0.5)';
        ctx.lineWidth = 2;
        ctx.stroke();
        if (t.lit) {
          ctx.fillStyle = '#141124';
          ctx.font = 'bold 11px sans-serif';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText('★', t.x, t.y + 0.5);
        }
        ctx.restore();
      }

      // Bumpers
      for (const b of s.bumpers) {
        const scale = b.flash > 0 ? 1.14 : 1;
        ctx.save();
        ctx.translate(b.x, b.y);
        ctx.scale(scale, scale);
        ctx.shadowColor = b.color;
        ctx.shadowBlur = b.flash > 0 ? 22 : 10;
        ctx.beginPath();
        ctx.arc(0, 0, b.r, 0, Math.PI * 2);
        ctx.fillStyle = b.flash > 0 ? '#ffffff' : '#1b2238';
        ctx.fill();
        ctx.lineWidth = 4;
        ctx.strokeStyle = b.color;
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(0, 0, b.r * 0.52, 0, Math.PI * 2);
        ctx.fillStyle = b.color;
        ctx.fill();
        ctx.restore();
      }

      // Flippers
      for (const f of s.flippers) {
        const ex = f.px + Math.cos(f.angle) * f.len;
        const ey = f.py + Math.sin(f.angle) * f.len;
        ctx.save();
        ctx.lineCap = 'round';
        ctx.strokeStyle = '#f5d04e';
        ctx.lineWidth = f.r * 2;
        ctx.beginPath();
        ctx.moveTo(f.px, f.py);
        ctx.lineTo(ex, ey);
        ctx.stroke();
        ctx.fillStyle = '#141124';
        ctx.beginPath();
        ctx.arc(f.px, f.py, 4, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // Ball save pulsing dot
      if (s.ballSaveTimer > 0) {
        const pulse = Math.sin(performance.now() * 0.015) > 0;
        if (pulse) {
          ctx.save();
          ctx.fillStyle = '#34d399';
          ctx.shadowColor = '#34d399';
          ctx.shadowBlur = 12;
          ctx.beginPath();
          ctx.arc(155, 496, 6, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
      }

      // Ball comet trail
      for (let i = 0; i < s.trail.length; i += 1) {
        const pt = s.trail[i];
        const t = (i + 1) / (s.trail.length + 1);
        ctx.save();
        ctx.globalAlpha = t * 0.34;
        ctx.fillStyle = s.comboCount >= 3 ? '#f5d04e' : '#7dd3fc';
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, BALL_R * (0.4 + 0.55 * t), 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // Pinball chrome sphere
      ctx.save();
      ctx.shadowColor = 'rgba(255,255,255,0.45)';
      ctx.shadowBlur = 8;
      const ballGrad = ctx.createRadialGradient(
        s.bx - 3,
        s.by - 3,
        1.5,
        s.bx,
        s.by,
        BALL_R
      );
      ballGrad.addColorStop(0, '#ffffff');
      ballGrad.addColorStop(0.55, '#cbd5e1');
      ballGrad.addColorStop(1, '#475569');
      ctx.fillStyle = ballGrad;
      ctx.beginPath();
      ctx.arc(s.bx, s.by, BALL_R, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // Sparks
      for (const sp of s.sparks) {
        ctx.save();
        ctx.globalAlpha = Math.max(0, sp.life * 2.4);
        ctx.fillStyle = sp.color;
        ctx.fillRect(sp.x - 2, sp.y - 2, 4, 4);
        ctx.restore();
      }

      // Floating score texts
      for (const ft of s.texts) {
        ctx.save();
        ctx.globalAlpha = Math.max(0, ft.life * 1.4);
        ctx.font = 'bold 13px "JetBrains Mono", monospace';
        ctx.textAlign = 'center';
        ctx.fillStyle = ft.color;
        ctx.fillText(ft.text, ft.x, ft.y);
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
  }, [addScore, copy.ballSave, resetBallToLane, spawnSparks]);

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

        <span className="font-mono text-xs font-bold text-[var(--md-primary)] inline-flex items-center gap-1 tabular-nums px-2.5 py-1 rounded-xl bg-[var(--md-surface-container)] border border-[var(--md-outline-variant)]">
          <Trophy className="w-3.5 h-3.5" />
          {best}
        </span>
      </div>

      {/* Main Card */}
      <section className="rounded-3xl bg-[var(--md-surface-container)] border border-[var(--md-outline-variant)] p-3.5 sm:p-4 flex flex-col gap-3">
        <div className="flex items-center justify-between gap-2">
          <div className="min-w-0">
            <h2 className="text-base sm:text-lg font-bold text-[var(--md-on-surface)] leading-tight truncate">
              {copy.title}
            </h2>
            <p className="text-[11px] text-[var(--md-on-surface-variant)] leading-snug">
              {copy.subtitle}
            </p>
          </div>
          <div className="text-right font-mono tabular-nums shrink-0">
            <div className="text-[10px] text-[var(--md-on-surface-variant)]">
              {copy.balls}: {ballsLeft} · {multiplier}×
            </div>
            <div className="text-lg font-extrabold text-[var(--md-primary)] leading-none">
              {score}
            </div>
          </div>
        </div>

        {/* Table Canvas */}
        <div className="relative mx-auto rounded-2xl overflow-hidden border-2 border-[var(--md-primary)]/50 bg-[#090c16] shadow-[0_12px_32px_rgba(0,0,0,0.55)]">
          <canvas
            ref={canvasRef}
            className="block touch-none select-none w-[296px] h-[470px] sm:w-[340px] sm:h-[540px]"
          />

          {ballSaveActive && started && !gameOver && (
            <span className="absolute bottom-2 left-1/2 -translate-x-1/2 text-[10px] font-mono font-bold tracking-wider px-2 py-0.5 rounded-full bg-emerald-500/20 border border-emerald-400/50 text-emerald-300 pointer-events-none">
              {copy.ballSave}
            </span>
          )}

          {(!started || gameOver) && (
            <div className="absolute inset-0 bg-[#090c16]/82 backdrop-blur-[2px] flex flex-col items-center justify-center gap-3 p-4 text-center">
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
                className="min-h-[44px] px-5 rounded-xl bg-[var(--md-primary)] text-[var(--md-on-primary)] text-sm font-bold inline-flex items-center gap-2 hover:brightness-110 active:scale-95 transition cursor-pointer"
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
                playBeep(prefsRef.current, 175, 36, 'square', 0.025, 6);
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
              className="min-h-[52px] rounded-xl bg-[var(--md-primary)] text-[var(--md-on-primary)] text-xs font-extrabold inline-flex items-center justify-center gap-1 select-none touch-none cursor-pointer active:scale-95 disabled:opacity-35"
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
                playBeep(prefsRef.current, 195, 36, 'square', 0.025, 6);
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
    </div>
  );
};
