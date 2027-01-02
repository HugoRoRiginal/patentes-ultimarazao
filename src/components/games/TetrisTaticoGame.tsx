import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ChevronLeft,
  ChevronsDown,
  Flame,
  Pause,
  Play,
  Repeat2,
  RotateCcw,
  RotateCw,
  Trophy,
} from 'lucide-react';
import type { FeedbackPrefs } from '../../utils/feedback';
import { useI18n } from '../../i18n/I18nContext';
import { readMiniGameBest, saveMiniGameBest } from './miniGameStorage';
import { GameTop10Panel } from './GameTop10Panel';

interface TetrisTaticoGameProps {
  feedbackPrefs: FeedbackPrefs;
  onBack: () => void;
}

const COLS = 10;
const ROWS = 20;
const CELL = 26;
const BOARD_W = COLS * CELL;
const BOARD_H = ROWS * CELL;

type PieceKey = 'I' | 'O' | 'T' | 'S' | 'Z' | 'J' | 'L';
const PIECE_KEYS: PieceKey[] = ['I', 'O', 'T', 'S', 'Z', 'J', 'L'];

const PIECE_COLORS: Record<
  PieceKey,
  { core: string; fill: string; hi: string; shade: string; deep: string; glow: string }
> = {
  I: {
    core: '#e0f2fe',
    fill: '#38bdf8',
    hi: '#7dd3fc',
    shade: '#0284c7',
    deep: '#075985',
    glow: 'rgba(56,189,248,0.65)',
  },
  O: {
    core: '#fef9c3',
    fill: '#f5d04e',
    hi: '#fde047',
    shade: '#ca8a04',
    deep: '#854d0e',
    glow: 'rgba(245,208,78,0.7)',
  },
  T: {
    core: '#ede9fe',
    fill: '#a78bfa',
    hi: '#c4b5fd',
    shade: '#7c3aed',
    deep: '#4c1d95',
    glow: 'rgba(167,139,250,0.65)',
  },
  S: {
    core: '#d1fae5',
    fill: '#34d399',
    hi: '#6ee7b7',
    shade: '#059669',
    deep: '#065f46',
    glow: 'rgba(52,211,153,0.65)',
  },
  Z: {
    core: '#fee2e2',
    fill: '#f87171',
    hi: '#fca5a5',
    shade: '#dc2626',
    deep: '#7f1d1d',
    glow: 'rgba(248,113,113,0.7)',
  },
  J: {
    core: '#dbeafe',
    fill: '#60a5fa',
    hi: '#93c5fd',
    shade: '#2563eb',
    deep: '#1e3a8a',
    glow: 'rgba(96,165,250,0.65)',
  },
  L: {
    core: '#ffedd5',
    fill: '#fb923c',
    hi: '#fdba74',
    shade: '#ea580c',
    deep: '#7c2d12',
    glow: 'rgba(251,146,60,0.75)',
  },
};

const PIECE_SHAPES: Record<PieceKey, number[][]> = {
  I: [
    [0, 0, 0, 0],
    [1, 1, 1, 1],
    [0, 0, 0, 0],
    [0, 0, 0, 0],
  ],
  O: [
    [1, 1],
    [1, 1],
  ],
  T: [
    [0, 1, 0],
    [1, 1, 1],
    [0, 0, 0],
  ],
  S: [
    [0, 1, 1],
    [1, 1, 0],
    [0, 0, 0],
  ],
  Z: [
    [1, 1, 0],
    [0, 1, 1],
    [0, 0, 0],
  ],
  J: [
    [1, 0, 0],
    [1, 1, 1],
    [0, 0, 0],
  ],
  L: [
    [0, 0, 1],
    [1, 1, 1],
    [0, 0, 0],
  ],
};

interface ActivePiece {
  key: PieceKey;
  matrix: number[][];
  x: number;
  y: number;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
  color: string;
  kind: 'spark' | 'flame' | 'smoke' | 'ember';
}

interface Shockwave {
  x: number;
  y: number;
  r: number;
  maxR: number;
  life: number;
  maxLife: number;
  color: string;
  width: number;
}

interface DropBeam {
  x: number;
  yStart: number;
  yEnd: number;
  w: number;
  life: number;
  maxLife: number;
  color: string;
}

interface FireWaveRow {
  row: number;
  life: number;
  maxLife: number;
  isTetris: boolean;
}

interface FloatingCallout {
  x: number;
  y: number;
  text: string;
  color: string;
  life: number;
  maxLife: number;
  scale: number;
}

interface AmbientEmber {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  phase: number;
  hot: boolean;
}

const LOCK_DELAY_SEC = 0.42;
const MAX_LOCK_RESETS = 12;

type Board = (PieceKey | null)[][];

function createEmptyBoard(): Board {
  return Array.from({ length: ROWS }, () => Array<PieceKey | null>(COLS).fill(null));
}

function createAmbientEmbers(): AmbientEmber[] {
  return Array.from({ length: 24 }, () => ({
    x: Math.random() * BOARD_W,
    y: Math.random() * BOARD_H,
    vx: (Math.random() - 0.5) * 14,
    vy: -(14 + Math.random() * 28),
    r: 1 + Math.random() * 1.8,
    phase: Math.random() * Math.PI * 2,
    hot: Math.random() > 0.35,
  }));
}

function cloneMatrix(m: number[][]): number[][] {
  return m.map((row) => [...row]);
}

function rotateCW(m: number[][]): number[][] {
  const n = m.length;
  return Array.from({ length: n }, (_, r) =>
    Array.from({ length: n }, (_, c) => m[n - 1 - c][r])
  );
}

function rotateCCW(m: number[][]): number[][] {
  const n = m.length;
  return Array.from({ length: n }, (_, r) =>
    Array.from({ length: n }, (_, c) => m[c][n - 1 - r])
  );
}

function makeBag(): PieceKey[] {
  const bag = [...PIECE_KEYS];
  for (let i = bag.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [bag[i], bag[j]] = [bag[j], bag[i]];
  }
  return bag;
}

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

function playTone(
  prefs: FeedbackPrefs,
  freq: number,
  durMs: number,
  type: OscillatorType = 'triangle',
  gainVal = 0.06,
  vibrateMs = 0,
  endFreq?: number
): void {
  if (
    prefs.hapticsEnabled &&
    vibrateMs > 0 &&
    typeof navigator !== 'undefined' &&
    navigator.vibrate
  ) {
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
    const now = ctx.currentTime;
    const end = now + durMs / 1000;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq !== undefined) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(30, endFreq), end);
    }
    gain.gain.setValueAtTime(gainVal, now);
    gain.gain.exponentialRampToValueAtTime(0.001, end);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(end);
  } catch {
    // ignore
  }
}

function playExplosionSound(prefs: FeedbackPrefs, lines: number): void {
  if (lines >= 4) {
    playTone(prefs, 120, 320, 'sawtooth', 0.085, 45, 38);
    window.setTimeout(() => playTone(prefs, 523, 120, 'triangle', 0.075), 30);
    window.setTimeout(() => playTone(prefs, 659, 140, 'triangle', 0.075), 95);
    window.setTimeout(() => playTone(prefs, 784, 220, 'triangle', 0.08), 160);
    window.setTimeout(() => playTone(prefs, 1046, 300, 'sine', 0.07), 230);
  } else {
    playTone(prefs, 150 + lines * 25, 190, 'sawtooth', 0.06, 20 + lines * 6, 48);
    window.setTimeout(
      () => playTone(prefs, 420 + lines * 90, 140, 'triangle', 0.065),
      45
    );
  }
}

/**
 * Draw a true 3D beveled crystal-metal block with specular top dome,
 * inner glowing core, side facets, and deep bottom extrusion.
 */
function draw3DBlock(
  ctx: CanvasRenderingContext2D,
  px: number,
  py: number,
  size: number,
  key: PieceKey,
  alpha = 1,
  hotGlow = false
): void {
  const c = PIECE_COLORS[key];
  const pad = Math.max(0.8, size * 0.045);
  const x = px + pad;
  const y = py + pad;
  const s = size - pad * 2;
  const bev = Math.max(2.5, s * 0.2);

  ctx.save();
  ctx.globalAlpha = alpha;

  // Soft cast drop shadow beneath block for 3D elevation
  ctx.fillStyle = 'rgba(0, 0, 0, 0.42)';
  ctx.fillRect(x + 1.5, y + 2, s, s);

  if (hotGlow) {
    ctx.shadowColor = c.glow;
    ctx.shadowBlur = 12;
  }

  // Main outer face gradient (top-left bright → bottom-right deep)
  const faceGrad = ctx.createLinearGradient(x, y, x + s, y + s);
  faceGrad.addColorStop(0, c.hi);
  faceGrad.addColorStop(0.45, c.fill);
  faceGrad.addColorStop(1, c.shade);
  ctx.fillStyle = faceGrad;
  ctx.fillRect(x, y, s, s);
  ctx.shadowBlur = 0;

  // Top bevel facet (3D lit face)
  ctx.fillStyle = c.core;
  ctx.globalAlpha = alpha * 0.58;
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(x + s, y);
  ctx.lineTo(x + s - bev, y + bev);
  ctx.lineTo(x + bev, y + bev);
  ctx.closePath();
  ctx.fill();

  // Left bevel facet
  ctx.globalAlpha = alpha * 0.34;
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(x + bev, y + bev);
  ctx.lineTo(x + bev, y + s - bev);
  ctx.lineTo(x, y + s);
  ctx.closePath();
  ctx.fill();

  // Bottom bevel facet (deep shadow)
  ctx.fillStyle = c.deep;
  ctx.globalAlpha = alpha * 0.72;
  ctx.beginPath();
  ctx.moveTo(x, y + s);
  ctx.lineTo(x + bev, y + s - bev);
  ctx.lineTo(x + s - bev, y + s - bev);
  ctx.lineTo(x + s, y + s);
  ctx.closePath();
  ctx.fill();

  // Right bevel facet
  ctx.globalAlpha = alpha * 0.52;
  ctx.beginPath();
  ctx.moveTo(x + s, y);
  ctx.lineTo(x + s, y + s);
  ctx.lineTo(x + s - bev, y + s - bev);
  ctx.lineTo(x + s - bev, y + bev);
  ctx.closePath();
  ctx.fill();

  // Inner glowing crystal core
  ctx.globalAlpha = alpha;
  const cx = x + bev;
  const cy = y + bev;
  const cs = s - bev * 2;
  const innerGrad = ctx.createRadialGradient(
    cx + cs * 0.3,
    cy + cs * 0.25,
    cs * 0.08,
    cx + cs * 0.5,
    cy + cs * 0.5,
    cs * 0.78
  );
  innerGrad.addColorStop(0, c.core);
  innerGrad.addColorStop(0.55, c.fill);
  innerGrad.addColorStop(1, c.shade);
  ctx.fillStyle = innerGrad;
  ctx.fillRect(cx, cy, cs, cs);

  // Diagonal glossy glass highlight streak
  ctx.globalAlpha = alpha * 0.42;
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.moveTo(x + 1, y + 1);
  ctx.lineTo(x + s * 0.65, y + 1);
  ctx.lineTo(x + 1, y + s * 0.48);
  ctx.closePath();
  ctx.fill();

  // Crisp metallic rim highlight
  ctx.globalAlpha = alpha * 0.55;
  ctx.strokeStyle = c.core;
  ctx.lineWidth = 0.85;
  ctx.strokeRect(x + 0.5, y + 0.5, s - 1, s - 1);

  ctx.restore();
}

function drawMiniPiece(canvas: HTMLCanvasElement | null, key: PieceKey | null): void {
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const w = 68;
  const h = 48;
  if (canvas.width !== w * dpr || canvas.height !== h * dpr) {
    canvas.width = w * dpr;
    canvas.height = h * dpr;
  }
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, w, h);
  if (!key) return;
  const shape = PIECE_SHAPES[key];
  const size = 14;
  let minR = shape.length;
  let maxR = -1;
  let minC = shape[0].length;
  let maxC = -1;
  for (let r = 0; r < shape.length; r += 1) {
    for (let c = 0; c < shape[r].length; c += 1) {
      if (shape[r][c]) {
        minR = Math.min(minR, r);
        maxR = Math.max(maxR, r);
        minC = Math.min(minC, c);
        maxC = Math.max(maxC, c);
      }
    }
  }
  const pw = (maxC - minC + 1) * size;
  const ph = (maxR - minR + 1) * size;
  const ox = (w - pw) / 2;
  const oy = (h - ph) / 2;
  for (let r = minR; r <= maxR; r += 1) {
    for (let c = minC; c <= maxC; c += 1) {
      if (!shape[r][c]) continue;
      draw3DBlock(ctx, ox + (c - minC) * size, oy + (r - minR) * size, size, key, 1, true);
    }
  }
}

export const TetrisTaticoGame: React.FC<TetrisTaticoGameProps> = ({
  feedbackPrefs,
  onBack,
}) => {
  const { lang } = useI18n();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const nextCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const holdCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const prefsRef = useRef(feedbackPrefs);
  prefsRef.current = feedbackPrefs;

  const [score, setScore] = useState(0);
  const [lines, setLines] = useState(0);
  const [level, setLevel] = useState(1);
  const [comboUi, setComboUi] = useState(0);
  const [best, setBest] = useState<number>(() => readMiniGameBest('tetris') ?? 0);
  const [nextKey, setNextKey] = useState<PieceKey | null>(null);
  const [holdKey, setHoldKey] = useState<PieceKey | null>(null);
  const [canHoldUi, setCanHoldUi] = useState(true);
  const [paused, setPaused] = useState(false);
  const [gameOver, setGameOver] = useState(false);
  const [runId, setRunId] = useState(0);
  const [started, setStarted] = useState(false);

  const stateRef = useRef({
    board: createEmptyBoard(),
    bag: [] as PieceKey[],
    current: null as ActivePiece | null,
    next: 'T' as PieceKey,
    hold: null as PieceKey | null,
    canHold: true,
    score: 0,
    lines: 0,
    level: 1,
    combo: 0,
    dropTimer: 0,
    lockTimer: 0,
    lockResets: 0,
    hitstop: 0,
    shakeTime: 0,
    shakeMag: 0,
    screenFlash: 0,
    screenFlashColor: '#ffedd5',
    lastTime: 0,
    fireRows: [] as FireWaveRow[],
    particles: [] as Particle[],
    shockwaves: [] as Shockwave[],
    beams: [] as DropBeam[],
    callouts: [] as FloatingCallout[],
    embers: createAmbientEmbers(),
    emberSpawnAcc: 0,
    started: false,
    paused: false,
    gameOver: false,
  });

  const touchRef = useRef<{ x: number; y: number; moved: boolean } | null>(null);
  const repeatTimeoutRef = useRef<number | null>(null);
  const repeatIntervalRef = useRef<number | null>(null);

  const copy = {
    title: lang === 'en' ? 'Tactical Blocks 3D' : lang === 'es' ? 'Bloques Tácticos 3D' : 'Tetris Tático 3D',
    subtitle:
      lang === 'en'
        ? 'Inferno combos, plasma drops & 3D crystal blocks.'
        : lang === 'es'
          ? 'Combos de fuego, caídas plasma y bloques 3D.'
          : 'Efeitos 3D, fogo, ondas de choque e combos em chamas.',
    back: lang === 'en' ? 'Back' : lang === 'es' ? 'Volver' : 'Voltar',
    start: lang === 'en' ? 'Ignite & Play' : lang === 'es' ? 'Jugar' : 'Jogar',
    retry: lang === 'en' ? 'Play again' : lang === 'es' ? 'Jugar de nuevo' : 'Jogar novamente',
    pause: lang === 'en' ? 'Pause' : lang === 'es' ? 'Pausa' : 'Pausa',
    resume: lang === 'en' ? 'Resume' : lang === 'es' ? 'Reanudar' : 'Retomar',
    score: lang === 'en' ? 'Score' : lang === 'es' ? 'Puntos' : 'Pontos',
    lines: lang === 'en' ? 'Lines' : lang === 'es' ? 'Líneas' : 'Linhas',
    level: lang === 'en' ? 'Level' : lang === 'es' ? 'Nivel' : 'Nível',
    next: lang === 'en' ? 'Next' : lang === 'es' ? 'Sig.' : 'Próx.',
    hold: lang === 'en' ? 'Hold' : lang === 'es' ? 'Res.' : 'Guard.',
    over: lang === 'en' ? 'Game Over' : lang === 'es' ? 'Fin de la partida' : 'Fim de jogo',
    pausedTitle: lang === 'en' ? 'Paused' : lang === 'es' ? 'En pausa' : 'Em pausa',
    hint:
      lang === 'en'
        ? 'Swipe or use buttons · Keyboard: ←→↓, ↑ rotate, Space slam, C hold'
        : lang === 'es'
          ? 'Desliza o usa botones · Teclado: ←→↓, ↑ rotar, Espacio caer, C guardar'
          : 'Desliza ou usa botões · Teclado: ←→↓, ↑ rodar, Espaço cair, C guardar',
  };

  const spawnFireBurst = useCallback(
    (cx: number, cy: number, color: string, intensity = 1) => {
      const s = stateRef.current;
      const flamePalette = ['#fff7ed', '#fde047', '#fb923c', '#ef4444', color];
      const count = Math.round(14 * intensity);
      for (let i = 0; i < count; i += 1) {
        const ang = Math.random() * Math.PI * 2;
        const spd = (55 + Math.random() * 195) * intensity;
        const isFlame = i % 2 === 0;
        s.particles.push({
          x: cx + (Math.random() - 0.5) * 14,
          y: cy + (Math.random() - 0.5) * 8,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd - (isFlame ? 60 : 20),
          life: (isFlame ? 0.36 : 0.48) + Math.random() * 0.25,
          maxLife: 0.68,
          size: isFlame ? 4.5 + Math.random() * 5.5 : 2 + Math.random() * 2.5,
          color: flamePalette[i % flamePalette.length],
          kind: isFlame ? 'flame' : 'spark',
        });
      }
      if (intensity >= 1.2) {
        for (let i = 0; i < 4; i += 1) {
          s.particles.push({
            x: cx + (Math.random() - 0.5) * 16,
            y: cy,
            vx: (Math.random() - 0.5) * 35,
            vy: -(25 + Math.random() * 45),
            life: 0.65 + Math.random() * 0.35,
            maxLife: 1,
            size: 6 + Math.random() * 7,
            color: 'rgba(148,163,184,0.35)',
            kind: 'smoke',
          });
        }
      }
    },
    []
  );

  const pullFromBag = useCallback((): PieceKey => {
    const s = stateRef.current;
    if (s.bag.length === 0) s.bag = makeBag();
    return s.bag.pop() as PieceKey;
  }, []);

  const collides = useCallback(
    (board: Board, matrix: number[][], ox: number, oy: number): boolean => {
      for (let r = 0; r < matrix.length; r += 1) {
        for (let c = 0; c < matrix[r].length; c += 1) {
          if (!matrix[r][c]) continue;
          const nx = ox + c;
          const ny = oy + r;
          if (nx < 0 || nx >= COLS || ny >= ROWS) return true;
          if (ny >= 0 && board[ny][nx] !== null) return true;
        }
      }
      return false;
    },
    []
  );

  const getGhostY = useCallback(
    (board: Board, piece: ActivePiece): number => {
      let y = piece.y;
      while (!collides(board, piece.matrix, piece.x, y + 1)) y += 1;
      return y;
    },
    [collides]
  );

  const spawnPiece = useCallback(
    (key: PieceKey) => {
      const s = stateRef.current;
      const matrix = cloneMatrix(PIECE_SHAPES[key]);
      const x = Math.floor((COLS - matrix[0].length) / 2);
      const y = key === 'I' ? -1 : 0;
      const next: ActivePiece = { key, matrix, x, y };
      if (collides(s.board, next.matrix, next.x, next.y)) {
        s.gameOver = true;
        s.current = null;
        setGameOver(true);
        const saved = saveMiniGameBest('tetris', s.score);
        setBest(saved);
        playTone(prefsRef.current, 160, 420, 'sawtooth', 0.075, 55, 45);
        return;
      }
      s.current = next;
      s.lockTimer = 0;
      s.lockResets = 0;
    },
    [collides]
  );

  const lockPiece = useCallback(
    (fromHardDrop = false) => {
      const s = stateRef.current;
      const p = s.current;
      if (!p) return;

      const pieceColor = PIECE_COLORS[p.key].fill;
      for (let r = 0; r < p.matrix.length; r += 1) {
        for (let c = 0; c < p.matrix[r].length; c += 1) {
          if (!p.matrix[r][c]) continue;
          const bx = p.x + c;
          const by = p.y + r;
          if (by < 0) {
            s.gameOver = true;
            s.current = null;
            setGameOver(true);
            const saved = saveMiniGameBest('tetris', s.score);
            setBest(saved);
            playTone(prefsRef.current, 160, 420, 'sawtooth', 0.075, 55, 45);
            return;
          }
          s.board[by][bx] = p.key;
          if (fromHardDrop) {
            spawnFireBurst(bx * CELL + CELL / 2, by * CELL + CELL, pieceColor, 0.55);
          }
        }
      }

      const fullRows: number[] = [];
      for (let r = 0; r < ROWS; r += 1) {
        if (s.board[r].every((cell) => cell !== null)) {
          fullRows.push(r);
        }
      }

      if (fullRows.length > 0) {
        const count = fullRows.length;
        const isTetris = count >= 4;
        for (const r of fullRows) {
          s.fireRows.push({
            row: r,
            life: isTetris ? 0.44 : 0.28,
            maxLife: isTetris ? 0.44 : 0.28,
            isTetris,
          });
          for (let c = 0; c < COLS; c += 1) {
            const cellKey = s.board[r][c];
            const color = cellKey ? PIECE_COLORS[cellKey].fill : '#f5d04e';
            spawnFireBurst(
              c * CELL + CELL / 2,
              r * CELL + CELL / 2,
              color,
              isTetris ? 0.88 : 0.52
            );
          }
          s.shockwaves.push({
            x: BOARD_W / 2,
            y: r * CELL + CELL / 2,
            r: 8,
            maxR: isTetris ? BOARD_W * 1.1 : BOARD_W * 0.82,
            life: isTetris ? 0.52 : 0.34,
            maxLife: isTetris ? 0.52 : 0.34,
            color: isTetris ? '#fde047' : count === 3 ? '#38bdf8' : '#fb923c',
            width: isTetris ? 6 : 4,
          });
        }

        // Remove cleared rows cleanly
        const kept = s.board.filter((_, idx) => !fullRows.includes(idx));
        while (kept.length < ROWS) {
          kept.unshift(Array<PieceKey | null>(COLS).fill(null));
        }
        s.board = kept;

        s.combo += 1;
        setComboUi(s.combo);
        const linePoints = [0, 100, 300, 500, 800][count] || 1000;
        const comboBonus = s.combo > 1 ? (s.combo - 1) * 50 * s.level : 0;
        s.score += linePoints * s.level + comboBonus;
        s.lines += count;
        s.level = Math.min(15, 1 + Math.floor(s.lines / 10));
        setScore(s.score);
        setLines(s.lines);
        setLevel(s.level);
        const saved = saveMiniGameBest('tetris', s.score);
        setBest(saved);

        s.screenFlash = isTetris ? 0.42 : 0.16 + count * 0.05;
        s.screenFlashColor = isTetris ? '#fde047' : '#fb923c';
        s.hitstop = isTetris ? 0.085 : count >= 2 ? 0.045 : 0.025;

        const midY = Math.max(66, Math.min(BOARD_H - 66, fullRows[0] * CELL));
        const label = isTetris
          ? 'INFERNO TETRIS!'
          : count === 3
            ? 'TRIPLE!'
            : count === 2
              ? 'DOUBLE!'
              : '';
        if (label) {
          s.callouts.push({
            x: BOARD_W / 2,
            y: midY,
            text: label,
            color: isTetris ? '#fde047' : count === 3 ? '#7dd3fc' : '#6ee7b7',
            life: isTetris ? 1.4 : 1.05,
            maxLife: isTetris ? 1.4 : 1.05,
            scale: isTetris ? 1.35 : 1.08,
          });
        }
        if (s.combo > 1) {
          s.callouts.push({
            x: BOARD_W / 2,
            y: midY + (label ? 24 : 0),
            text: `🔥 COMBO ×${s.combo}!`,
            color: '#fb923c',
            life: 1.2,
            maxLife: 1.2,
            scale: Math.min(1.35, 1 + s.combo * 0.06),
          });
        }
        if (!prefsRef.current.reducedMotion) {
          s.shakeTime = isTetris ? 0.36 : 0.16 + count * 0.04;
          s.shakeMag = isTetris ? 9 : 3.5 + count * 1.1;
        }
        playExplosionSound(prefsRef.current, count);
      } else {
        s.combo = 0;
        setComboUi(0);
        if (!fromHardDrop) {
          playTone(prefsRef.current, 165, 50, 'square', 0.028, 8, 95);
        }
      }

      s.canHold = true;
      s.lockTimer = 0;
      s.lockResets = 0;
      setCanHoldUi(true);
      const next = s.next;
      s.next = pullFromBag();
      setNextKey(s.next);
      spawnPiece(next);
    },
    [pullFromBag, spawnFireBurst, spawnPiece]
  );

  const startGame = useCallback(() => {
    const s = stateRef.current;
    s.board = createEmptyBoard();
    s.bag = makeBag();
    const first = pullFromBag();
    s.next = pullFromBag();
    s.hold = null;
    s.canHold = true;
    s.score = 0;
    s.lines = 0;
    s.level = 1;
    s.combo = 0;
    s.dropTimer = 0;
    s.lockTimer = 0;
    s.lockResets = 0;
    s.hitstop = 0;
    s.shakeTime = 0;
    s.shakeMag = 0;
    s.screenFlash = 0;
    s.lastTime = 0;
    s.fireRows = [];
    s.particles = [];
    s.shockwaves = [];
    s.beams = [];
    s.callouts = [];
    s.embers = createAmbientEmbers();
    s.started = true;
    s.paused = false;
    s.gameOver = false;
    setScore(0);
    setLines(0);
    setLevel(1);
    setComboUi(0);
    setHoldKey(null);
    setCanHoldUi(true);
    setNextKey(s.next);
    setPaused(false);
    setGameOver(false);
    setRunId((n) => n + 1);
    setStarted(true);
    spawnPiece(first);
  }, [pullFromBag, spawnPiece]);

  const togglePause = useCallback(() => {
    const s = stateRef.current;
    if (!s.started || s.gameOver) return;
    s.paused = !s.paused;
    s.lastTime = 0;
    setPaused(s.paused);
  }, []);

  const moveX = useCallback(
    (dx: number) => {
      const s = stateRef.current;
      if (!s.started || s.paused || s.gameOver || !s.current) return;
      if (!collides(s.board, s.current.matrix, s.current.x + dx, s.current.y)) {
        s.current.x += dx;
        if (s.lockTimer > 0 && s.lockResets < MAX_LOCK_RESETS) {
          s.lockTimer = 0;
          s.lockResets += 1;
        }
        playTone(prefsRef.current, 270, 26, 'sine', 0.022);
      }
    },
    [collides]
  );

  const rotatePiece = useCallback(
    (dir: 1 | -1 = 1) => {
      const s = stateRef.current;
      if (!s.started || s.paused || s.gameOver || !s.current) return;
      const rotated =
        dir === 1 ? rotateCW(s.current.matrix) : rotateCCW(s.current.matrix);
      const kicks = [0, -1, 1, -2, 2];
      for (const dx of kicks) {
        if (!collides(s.board, rotated, s.current.x + dx, s.current.y)) {
          s.current.matrix = rotated;
          s.current.x += dx;
          if (s.lockTimer > 0 && s.lockResets < MAX_LOCK_RESETS) {
            s.lockTimer = 0;
            s.lockResets += 1;
          }
          playTone(prefsRef.current, 380, 40, 'triangle', 0.032, 0, 510);
          return;
        }
      }
      if (!collides(s.board, rotated, s.current.x, s.current.y - 1)) {
        s.current.matrix = rotated;
        s.current.y -= 1;
        if (s.lockTimer > 0 && s.lockResets < MAX_LOCK_RESETS) {
          s.lockTimer = 0;
          s.lockResets += 1;
        }
        playTone(prefsRef.current, 380, 40, 'triangle', 0.032, 0, 510);
      }
    },
    [collides]
  );

  const softDrop = useCallback(() => {
    const s = stateRef.current;
    if (!s.started || s.paused || s.gameOver || !s.current) return;
    if (!collides(s.board, s.current.matrix, s.current.x, s.current.y + 1)) {
      s.current.y += 1;
      s.score += 1;
      s.dropTimer = 0;
      s.lockTimer = 0;
      setScore(s.score);
    } else {
      lockPiece(false);
    }
  }, [collides, lockPiece]);

  const hardDrop = useCallback(() => {
    const s = stateRef.current;
    if (!s.started || s.paused || s.gameOver || !s.current) return;
    const startY = s.current.y;
    const gy = getGhostY(s.board, s.current);
    const dist = gy - startY;
    const pColor = PIECE_COLORS[s.current.key].fill;

    // Fire plasma pillar beams behind every dropping column
    if (dist > 0) {
      let minC = s.current.matrix[0].length;
      let maxC = -1;
      for (let r = 0; r < s.current.matrix.length; r += 1) {
        for (let c = 0; c < s.current.matrix[r].length; c += 1) {
          if (s.current.matrix[r][c]) {
            minC = Math.min(minC, c);
            maxC = Math.max(maxC, c);
          }
        }
      }
      const bx = (s.current.x + minC) * CELL;
      const bw = (maxC - minC + 1) * CELL;
      s.beams.push({
        x: bx,
        yStart: Math.max(0, startY * CELL),
        yEnd: (gy + 1) * CELL,
        w: bw,
        life: 0.28,
        maxLife: 0.28,
        color: pColor,
      });
      s.shockwaves.push({
        x: bx + bw / 2,
        y: (gy + 2) * CELL,
        r: 6,
        maxR: Math.max(46, bw * 1.15),
        life: 0.26,
        maxLife: 0.26,
        color: '#fb923c',
        width: 3.5,
      });
      s.score += dist * 2;
      setScore(s.score);
      if (!prefsRef.current.reducedMotion && dist >= 2) {
        s.shakeTime = Math.max(s.shakeTime, 0.14);
        s.shakeMag = Math.max(s.shakeMag, Math.min(6.5, 2.2 + dist * 0.38));
      }
    }

    s.current.y = gy;
    playTone(prefsRef.current, 210, 110, 'sawtooth', 0.055, 22, 52);
    lockPiece(true);
    s.dropTimer = 0;
  }, [getGhostY, lockPiece]);

  const holdPiece = useCallback(() => {
    const s = stateRef.current;
    if (!s.started || s.paused || s.gameOver || !s.current || !s.canHold) return;
    const currentKey = s.current.key;
    if (s.hold === null) {
      s.hold = currentKey;
      const next = s.next;
      s.next = pullFromBag();
      setNextKey(s.next);
      spawnPiece(next);
    } else {
      const swapKey = s.hold;
      s.hold = currentKey;
      spawnPiece(swapKey);
    }
    s.canHold = false;
    setCanHoldUi(false);
    setHoldKey(s.hold);
    playTone(prefsRef.current, 500, 60, 'sine', 0.035, 0, 720);
  }, [pullFromBag, spawnPiece]);

  useEffect(() => {
    drawMiniPiece(nextCanvasRef.current, nextKey);
  }, [nextKey]);

  useEffect(() => {
    drawMiniPiece(holdCanvasRef.current, holdKey);
  }, [holdKey]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const s = stateRef.current;
      if (!s.started && (e.key === 'Enter' || e.key === ' ')) {
        e.preventDefault();
        startGame();
        return;
      }
      if (e.key === 'p' || e.key === 'P') {
        e.preventDefault();
        togglePause();
        return;
      }
      if (!s.started || s.paused || s.gameOver) return;
      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
        e.preventDefault();
        moveX(-1);
      } else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
        e.preventDefault();
        moveX(1);
      } else if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') {
        e.preventDefault();
        softDrop();
      } else if (
        e.key === 'ArrowUp' ||
        e.key === 'x' ||
        e.key === 'X' ||
        e.key === 'w' ||
        e.key === 'W'
      ) {
        e.preventDefault();
        rotatePiece(1);
      } else if (e.key === 'z' || e.key === 'Z') {
        e.preventDefault();
        rotatePiece(-1);
      } else if (e.key === ' ') {
        e.preventDefault();
        hardDrop();
      } else if (e.key === 'c' || e.key === 'C' || e.key === 'Shift') {
        e.preventDefault();
        holdPiece();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [hardDrop, holdPiece, moveX, rotatePiece, softDrop, startGame, togglePause]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = BOARD_W * dpr;
    canvas.height = BOARD_H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    let rafId = 0;

    const tick = (time: number) => {
      const s = stateRef.current;
      if (s.lastTime === 0) s.lastTime = time;
      const rawDt = Math.min(0.05, (time - s.lastTime) / 1000);
      s.lastTime = time;

      // Micro hitstop freezes game logic briefly for dramatic explosion punch
      let dt = rawDt;
      if (s.hitstop > 0) {
        s.hitstop = Math.max(0, s.hitstop - rawDt);
        dt = rawDt * 0.25;
      }

      if (s.started && !s.paused && !s.gameOver && s.current) {
        const dropInterval = Math.max(0.075, 0.82 * Math.pow(0.86, s.level - 1));
        const grounded = collides(
          s.board,
          s.current.matrix,
          s.current.x,
          s.current.y + 1
        );
        if (grounded) {
          s.lockTimer += dt;
          if (s.lockTimer >= LOCK_DELAY_SEC) {
            s.lockTimer = 0;
            lockPiece(false);
          }
        } else {
          s.lockTimer = 0;
          s.dropTimer += dt;
          if (s.dropTimer >= dropInterval) {
            s.dropTimer = 0;
            s.current.y += 1;
          }
        }

        // Emit subtle rising flame embers from active piece when combo is hot!
        if (s.combo >= 1 && s.current && !prefsRef.current.reducedMotion) {
          s.emberSpawnAcc += rawDt * (6 + s.combo * 5);
          while (s.emberSpawnAcc >= 1) {
            s.emberSpawnAcc -= 1;
            const px =
              (s.current.x + Math.random() * s.current.matrix[0].length) * CELL;
            const py = (s.current.y + Math.random() * 2) * CELL;
            s.particles.push({
              x: px,
              y: py,
              vx: (Math.random() - 0.5) * 26,
              vy: -(38 + Math.random() * 52),
              life: 0.35 + Math.random() * 0.22,
              maxLife: 0.58,
              size: 2.5 + Math.random() * 3.5,
              color: Math.random() > 0.45 ? '#fb923c' : '#fde047',
              kind: 'flame',
            });
          }
        }
      }

      // Update ambient embers
      const heatBoost = 1 + (s.level - 1) * 0.08 + s.combo * 0.28;
      for (const em of s.embers) {
        em.y += em.vy * rawDt * heatBoost;
        em.x += (em.vx + Math.sin(time * 0.002 + em.phase) * 10) * rawDt;
        if (em.y < -8) {
          em.y = BOARD_H + 6;
          em.x = Math.random() * BOARD_W;
        }
        if (em.x < -8) em.x = BOARD_W + 6;
        if (em.x > BOARD_W + 8) em.x = -6;
      }

      // Decay flashes, beams, shockwaves, particles, callouts
      if (s.screenFlash > 0) s.screenFlash = Math.max(0, s.screenFlash - rawDt * 1.45);
      if (s.shakeTime > 0) s.shakeTime = Math.max(0, s.shakeTime - rawDt);

      for (let i = s.fireRows.length - 1; i >= 0; i -= 1) {
        s.fireRows[i].life -= rawDt;
        if (s.fireRows[i].life <= 0) s.fireRows.splice(i, 1);
      }
      for (let i = s.beams.length - 1; i >= 0; i -= 1) {
        s.beams[i].life -= rawDt;
        if (s.beams[i].life <= 0) s.beams.splice(i, 1);
      }
      for (let i = s.shockwaves.length - 1; i >= 0; i -= 1) {
        const sw = s.shockwaves[i];
        sw.life -= rawDt;
        const p = 1 - Math.max(0, sw.life / sw.maxLife);
        sw.r = sw.maxR * Math.pow(p, 0.58);
        if (sw.life <= 0) s.shockwaves.splice(i, 1);
      }
      for (let i = s.particles.length - 1; i >= 0; i -= 1) {
        const pt = s.particles[i];
        pt.x += pt.vx * rawDt;
        pt.y += pt.vy * rawDt;
        if (pt.kind === 'spark') {
          pt.vy += 380 * rawDt;
        } else if (pt.kind === 'flame') {
          pt.vy -= 120 * rawDt;
          pt.vx *= 0.94;
          pt.size *= 0.96;
        } else if (pt.kind === 'smoke') {
          pt.vy -= 22 * rawDt;
          pt.size += 12 * rawDt;
        }
        pt.life -= rawDt;
        if (pt.life <= 0) s.particles.splice(i, 1);
      }
      for (let i = s.callouts.length - 1; i >= 0; i -= 1) {
        const co = s.callouts[i];
        co.y -= 36 * rawDt;
        co.life -= rawDt;
        if (co.life <= 0) s.callouts.splice(i, 1);
      }

      // Danger check: any block in top 4 rows
      let inDanger = false;
      for (let r = 0; r < 4; r += 1) {
        if (s.board[r].some((cell) => cell !== null)) {
          inDanger = true;
          break;
        }
      }

      ctx.save();
      if (s.shakeTime > 0 && !prefsRef.current.reducedMotion) {
        const intensity = Math.min(1, s.shakeTime / 0.12);
        const sx = (Math.random() - 0.5) * 2 * s.shakeMag * intensity;
        const sy = (Math.random() - 0.5) * 2 * s.shakeMag * intensity;
        ctx.translate(sx, sy);
      }

      // Deep 3D obsidian tactical chamber background
      const bgGrad = ctx.createLinearGradient(0, 0, 0, BOARD_H);
      bgGrad.addColorStop(0, '#070b14');
      bgGrad.addColorStop(0.55, '#0b1222');
      bgGrad.addColorStop(1, s.combo >= 2 ? '#29100a' : '#150d12');
      ctx.fillStyle = bgGrad;
      ctx.fillRect(-12, -12, BOARD_W + 24, BOARD_H + 24);

      // Rising furnace glow from bottom (stronger with combo & level!)
      const furnaceAlpha = Math.min(
        0.55,
        0.14 + s.level * 0.012 + s.combo * 0.1 + 0.04 * Math.sin(time * 0.006)
      );
      const furnace = ctx.createRadialGradient(
        BOARD_W / 2,
        BOARD_H + 10,
        10,
        BOARD_W / 2,
        BOARD_H,
        BOARD_H * 0.65
      );
      furnace.addColorStop(0, `rgba(251, 146, 60, ${furnaceAlpha})`);
      furnace.addColorStop(0.45, `rgba(220, 38, 38, ${furnaceAlpha * 0.42})`);
      furnace.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = furnace;
      ctx.fillRect(0, 0, BOARD_W, BOARD_H);

      // Ambient glowing embers
      if (!prefsRef.current.reducedMotion) {
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        for (const em of s.embers) {
          const a = (0.2 + 0.25 * Math.sin(time * 0.005 + em.phase)) * Math.min(1.6, heatBoost);
          ctx.fillStyle = em.hot
            ? `rgba(251, 146, 60, ${Math.min(0.85, a)})`
            : `rgba(245, 208, 78, ${Math.min(0.65, a)})`;
          ctx.beginPath();
          ctx.arc(em.x, em.y, em.r, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }

      // Recessed 3D tactical grid lines
      ctx.strokeStyle =
        s.combo >= 2
          ? 'rgba(251, 146, 60, 0.11)'
          : 'rgba(116, 180, 237, 0.075)';
      ctx.lineWidth = 1;
      for (let x = 1; x < COLS; x += 1) {
        ctx.beginPath();
        ctx.moveTo(x * CELL + 0.5, 0);
        ctx.lineTo(x * CELL + 0.5, BOARD_H);
        ctx.stroke();
      }
      for (let y = 1; y < ROWS; y += 1) {
        ctx.beginPath();
        ctx.moveTo(0, y * CELL + 0.5);
        ctx.lineTo(BOARD_W, y * CELL + 0.5);
        ctx.stroke();
      }

      // Danger top zone alert glow
      if (inDanger && !s.gameOver) {
        const dAlpha = 0.12 + 0.12 * Math.sin(time * 0.012);
        const dg = ctx.createLinearGradient(0, 0, 0, CELL * 4);
        dg.addColorStop(0, `rgba(239, 68, 68, ${dAlpha})`);
        dg.addColorStop(1, 'rgba(239, 68, 68, 0)');
        ctx.fillStyle = dg;
        ctx.fillRect(0, 0, BOARD_W, CELL * 4);
      }

      // Hard-drop plasma fire beams
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      for (const beam of s.beams) {
        const a = Math.max(0, beam.life / beam.maxLife);
        const bGrad = ctx.createLinearGradient(0, beam.yStart, 0, beam.yEnd);
        bGrad.addColorStop(0, 'rgba(255,255,255,0)');
        bGrad.addColorStop(0.5, beam.color);
        bGrad.addColorStop(1, '#fde047');
        ctx.globalAlpha = a * 0.55;
        ctx.fillStyle = bGrad;
        ctx.fillRect(beam.x, beam.yStart, beam.w, beam.yEnd - beam.yStart);
      }
      ctx.restore();

      // Placed 3D crystal blocks
      for (let r = 0; r < ROWS; r += 1) {
        for (let c = 0; c < COLS; c += 1) {
          const cell = s.board[r][c];
          if (cell) draw3DBlock(ctx, c * CELL, r * CELL, CELL, cell, 1, false);
        }
      }

      // Sweeping fire wave rows on line clears
      if (s.fireRows.length > 0) {
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        for (const fr of s.fireRows) {
          const t = Math.max(0, fr.life / fr.maxLife);
          const fGrad = ctx.createLinearGradient(0, fr.row * CELL, 0, (fr.row + 1) * CELL);
          fGrad.addColorStop(0, `rgba(239, 68, 68, ${t * 0.65})`);
          fGrad.addColorStop(0.5, `rgba(254, 240, 138, ${t * 0.95})`);
          fGrad.addColorStop(1, `rgba(251, 146, 60, ${t * 0.7})`);
          ctx.fillStyle = fGrad;
          const expand = (1 - t) * (fr.isTetris ? 12 : 5);
          ctx.fillRect(0, fr.row * CELL - expand, BOARD_W, CELL + expand * 2);
        }
        ctx.restore();
      }

      // Holographic ghost projection + glowing active 3D piece
      if (s.current) {
        const gy = getGhostY(s.board, s.current);
        const pColor = PIECE_COLORS[s.current.key];

        // Faint laser guide column to ghost
        let minC = s.current.matrix[0].length;
        let maxC = -1;
        for (let r = 0; r < s.current.matrix.length; r += 1) {
          for (let c = 0; c < s.current.matrix[r].length; c += 1) {
            if (s.current.matrix[r][c]) {
              minC = Math.min(minC, c);
              maxC = Math.max(maxC, c);
            }
          }
        }
        if (gy > s.current.y) {
          const lx = (s.current.x + minC) * CELL;
          const lw = (maxC - minC + 1) * CELL;
          ctx.fillStyle = pColor.glow.replace(/0\.\d+\)/, '0.075)');
          ctx.fillRect(lx, (s.current.y + 1) * CELL, lw, (gy - s.current.y) * CELL);
        }

        // Ghost blocks
        for (let r = 0; r < s.current.matrix.length; r += 1) {
          for (let c = 0; c < s.current.matrix[r].length; c += 1) {
            if (!s.current.matrix[r][c]) continue;
            const gx = s.current.x + c;
            const yGhost = gy + r;
            if (yGhost >= 0) {
              ctx.save();
              ctx.strokeStyle = pColor.hi;
              ctx.fillStyle = pColor.glow.replace(/0\.\d+\)/, '0.12)');
              ctx.globalAlpha = 0.55;
              ctx.lineWidth = 1.6;
              ctx.fillRect(gx * CELL + 2.5, yGhost * CELL + 2.5, CELL - 5, CELL - 5);
              ctx.strokeRect(gx * CELL + 2.5, yGhost * CELL + 2.5, CELL - 5, CELL - 5);
              ctx.restore();
            }
          }
        }

        // Active 3D piece with glow
        const lockPulse =
          s.lockTimer > 0 ? 0.78 + 0.22 * Math.sin(time * 0.036) : 1;
        for (let r = 0; r < s.current.matrix.length; r += 1) {
          for (let c = 0; c < s.current.matrix[r].length; c += 1) {
            if (!s.current.matrix[r][c]) continue;
            const gx = s.current.x + c;
            const yAct = s.current.y + r;
            if (yAct >= 0) {
              draw3DBlock(
                ctx,
                gx * CELL,
                yAct * CELL,
                CELL,
                s.current.key,
                lockPulse,
                true
              );
            }
          }
        }
      }

      // Shockwave rings
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      for (const sw of s.shockwaves) {
        const a = Math.max(0, sw.life / sw.maxLife);
        ctx.strokeStyle = sw.color;
        ctx.globalAlpha = a * 0.85;
        ctx.lineWidth = sw.width * a;
        ctx.beginPath();
        ctx.arc(sw.x, sw.y, sw.r, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();

      // Smoke layer (normal blending)
      for (const pt of s.particles) {
        if (pt.kind !== 'smoke') continue;
        const a = Math.max(0, pt.life / pt.maxLife);
        ctx.save();
        ctx.globalAlpha = a * 0.55;
        ctx.fillStyle = pt.color;
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, pt.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // Fire plumes & bright sparks (additive blending!)
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      for (const pt of s.particles) {
        if (pt.kind === 'smoke') continue;
        const a = Math.max(0, pt.life / pt.maxLife);
        ctx.globalAlpha = a;
        if (pt.kind === 'flame') {
          const g = ctx.createRadialGradient(pt.x, pt.y, 0.4, pt.x, pt.y, pt.size);
          g.addColorStop(0, '#fff7ed');
          g.addColorStop(0.4, pt.color);
          g.addColorStop(1, 'rgba(220,38,38,0)');
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.arc(pt.x, pt.y, pt.size, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.fillStyle = pt.color;
          ctx.beginPath();
          ctx.arc(pt.x, pt.y, pt.size, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.restore();

      // Full-board explosion flash overlay
      if (s.screenFlash > 0) {
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        ctx.globalAlpha = s.screenFlash * 0.55;
        ctx.fillStyle = s.screenFlashColor;
        ctx.fillRect(0, 0, BOARD_W, BOARD_H);
        ctx.restore();
      }

      // Diagonal glass cabinet reflection sheen
      const sheen = ctx.createLinearGradient(0, 0, BOARD_W, BOARD_H * 0.55);
      sheen.addColorStop(0, 'rgba(255,255,255,0.065)');
      sheen.addColorStop(0.35, 'rgba(255,255,255,0.015)');
      sheen.addColorStop(0.36, 'rgba(255,255,255,0)');
      ctx.fillStyle = sheen;
      ctx.fillRect(0, 0, BOARD_W, BOARD_H);

      // Subtle glowing combo border inside canvas
      if (s.combo >= 2) {
        ctx.strokeStyle = `rgba(251, 146, 60, ${0.45 + 0.3 * Math.sin(time * 0.014)})`;
        ctx.lineWidth = 4;
        ctx.strokeRect(2, 2, BOARD_W - 4, BOARD_H - 4);
      }

      // Pop-scaled floating callouts
      for (const co of s.callouts) {
        const t = Math.max(0, co.life / co.maxLife);
        const pop = t > 0.8 ? 1 + (1 - (1 - t) / 0.2) * 0.22 : 1;
        ctx.save();
        ctx.translate(co.x, co.y);
        ctx.scale(co.scale * pop, co.scale * pop);
        ctx.globalAlpha = Math.min(1, t * 1.6);
        ctx.font = '900 17px "JetBrains Mono", sans-serif';
        ctx.textAlign = 'center';
        ctx.shadowColor = co.color;
        ctx.shadowBlur = 14;
        ctx.lineWidth = 3.5;
        ctx.strokeStyle = 'rgba(7, 11, 20, 0.92)';
        ctx.strokeText(co.text, 0, 0);
        ctx.fillStyle = co.color;
        ctx.fillText(co.text, 0, 0);
        ctx.restore();
      }

      ctx.restore();
      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [collides, getGhostY, lockPiece]);

  const stopRepeat = useCallback(() => {
    if (repeatTimeoutRef.current !== null) {
      window.clearTimeout(repeatTimeoutRef.current);
      repeatTimeoutRef.current = null;
    }
    if (repeatIntervalRef.current !== null) {
      window.clearInterval(repeatIntervalRef.current);
      repeatIntervalRef.current = null;
    }
  }, []);

  const startRepeat = useCallback(
    (action: () => void) => {
      stopRepeat();
      action();
      repeatTimeoutRef.current = window.setTimeout(() => {
        repeatIntervalRef.current = window.setInterval(action, 56);
      }, 165);
    },
    [stopRepeat]
  );

  useEffect(() => () => stopRepeat(), [stopRepeat]);

  const handleTouchStart = (e: React.TouchEvent<HTMLCanvasElement>) => {
    const t = e.touches[0];
    if (!t) return;
    touchRef.current = { x: t.clientX, y: t.clientY, moved: false };
  };

  const handleTouchMove = (e: React.TouchEvent<HTMLCanvasElement>) => {
    const ref = touchRef.current;
    const t = e.touches[0];
    if (!ref || !t) return;
    const dx = t.clientX - ref.x;
    const dy = t.clientY - ref.y;
    if (Math.abs(dx) >= 24) {
      moveX(dx > 0 ? 1 : -1);
      ref.x = t.clientX;
      ref.moved = true;
    } else if (dy >= 28) {
      softDrop();
      ref.y = t.clientY;
      ref.moved = true;
    }
  };

  const handleTouchEnd = () => {
    const ref = touchRef.current;
    if (
      ref &&
      !ref.moved &&
      stateRef.current.started &&
      !stateRef.current.paused &&
      !stateRef.current.gameOver
    ) {
      rotatePiece(1);
    }
    touchRef.current = null;
  };

  return (
    <div className="max-w-xl mx-auto w-full flex flex-col gap-3">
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

        <div className="flex items-center gap-2">
          {comboUi >= 2 && (
            <span className="font-mono text-xs font-extrabold text-orange-300 inline-flex items-center gap-1 px-2.5 py-1 rounded-xl bg-orange-500/20 border border-orange-400/55 animate-pulse">
              <Flame className="w-3.5 h-3.5" />×{comboUi}
            </span>
          )}
          <span className="font-mono text-xs font-bold text-[var(--md-primary)] inline-flex items-center gap-1 tabular-nums px-2.5 py-1 rounded-xl bg-[var(--md-surface-container)] border border-[var(--md-outline-variant)]">
            <Trophy className="w-3.5 h-3.5" />
            {best}
          </span>
          {started && !gameOver && (
            <button
              type="button"
              onClick={togglePause}
              aria-label={paused ? copy.resume : copy.pause}
              className="min-h-[38px] px-3 rounded-xl bg-[var(--md-surface-container)] border border-[var(--md-outline-variant)] text-xs font-bold text-[var(--md-on-surface)] inline-flex items-center gap-1 cursor-pointer hover:bg-[var(--md-surface-container-high)]"
            >
              {paused ? <Play className="w-3.5 h-3.5" /> : <Pause className="w-3.5 h-3.5" />}
            </button>
          )}
        </div>
      </div>

      {/* Main Card */}
      <section className="rounded-3xl bg-[var(--md-surface-container)] border border-[var(--md-outline-variant)] p-3.5 sm:p-4 flex flex-col gap-3">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h2 className="text-base sm:text-lg font-bold text-[var(--md-on-surface)] leading-tight flex items-center gap-1.5">
              <Flame className="w-4 h-4 text-orange-400" />
              <span>{copy.title}</span>
            </h2>
            <p className="text-[11px] text-[var(--md-on-surface-variant)]">{copy.subtitle}</p>
          </div>
          <div className="text-right font-mono tabular-nums">
            <div className="text-[10px] uppercase tracking-wider text-[var(--md-on-surface-variant)]">
              {copy.score}
            </div>
            <div className="text-lg font-extrabold text-[var(--md-primary)] leading-none">
              {score}
            </div>
          </div>
        </div>

        {/* Board + Side column */}
        <div className="flex items-start justify-center gap-2.5 sm:gap-3.5">
          <div className="flex flex-col gap-2 w-[74px] sm:w-[82px] shrink-0">
            <div className="rounded-xl bg-[#090d16]/85 border border-orange-400/30 p-1.5 flex flex-col items-center gap-0.5 shadow-inner">
              <span className="text-[9.5px] font-bold uppercase tracking-wider text-[#f5d04e]">
                {copy.next}
              </span>
              <canvas ref={nextCanvasRef} className="w-[64px] h-[44px]" />
            </div>

            <button
              type="button"
              onClick={holdPiece}
              disabled={!started || paused || gameOver || !canHoldUi}
              className={`rounded-xl bg-[#090d16]/85 border border-[#74b4ed]/30 p-1.5 flex flex-col items-center gap-0.5 cursor-pointer hover:border-[#f5d04e] transition-opacity shadow-inner ${
                canHoldUi ? 'opacity-100' : 'opacity-45'
              } disabled:cursor-default`}
            >
              <span className="text-[9.5px] font-bold uppercase tracking-wider text-[#74b4ed]">
                {copy.hold}
              </span>
              <canvas ref={holdCanvasRef} className="w-[64px] h-[44px]" />
            </button>

            <div className="rounded-xl bg-[var(--md-surface-container-low)] border border-[var(--md-outline-variant)]/70 py-1.5 px-2 text-center">
              <div className="text-[9.5px] uppercase tracking-wider text-[var(--md-on-surface-variant)]">
                {copy.level}
              </div>
              <div className="font-mono text-sm font-bold text-[#f5d04e] tabular-nums">
                {level}
              </div>
            </div>

            <div className="rounded-xl bg-[var(--md-surface-container-low)] border border-[var(--md-outline-variant)]/70 py-1.5 px-2 text-center">
              <div className="text-[9.5px] uppercase tracking-wider text-[var(--md-on-surface-variant)]">
                {copy.lines}
              </div>
              <div className="font-mono text-sm font-bold text-[var(--md-on-surface)] tabular-nums">
                {lines}
              </div>
            </div>
          </div>

          {/* 3D Glowing Cabinet Frame */}
          <div
            className={`relative rounded-2xl overflow-hidden border-2 bg-[#070b14] shrink-0 transition-shadow duration-300 ${
              comboUi >= 2
                ? 'border-orange-400/80 shadow-[0_0_28px_rgba(251,146,60,0.45),0_12px_36px_rgba(0,0,0,0.65)]'
                : 'border-[var(--md-primary)]/60 shadow-[0_0_22px_rgba(245,208,78,0.18),0_12px_36px_rgba(0,0,0,0.65)]'
            }`}
          >
            <canvas
              ref={canvasRef}
              onTouchStart={handleTouchStart}
              onTouchMove={handleTouchMove}
              onTouchEnd={handleTouchEnd}
              className="block touch-none select-none w-[220px] h-[440px] sm:w-[260px] sm:h-[520px]"
            />

            {(!started || paused || gameOver) && (
              <div className="absolute inset-0 bg-[#070b14]/80 backdrop-blur-[3px] flex flex-col items-center justify-center gap-3 p-4 text-center">
                <div className="text-lg font-extrabold text-[var(--md-primary)] drop-shadow-[0_0_12px_rgba(245,208,78,0.5)]">
                  {gameOver ? copy.over : paused ? copy.pausedTitle : copy.title}
                </div>
                {gameOver && (
                  <div className="font-mono text-sm font-bold text-white tabular-nums">
                    {copy.score}: {score}
                  </div>
                )}
                <button
                  type="button"
                  onClick={paused ? togglePause : startGame}
                  className="min-h-[44px] px-5 rounded-xl bg-gradient-to-r from-[#f5d04e] to-[#fb923c] text-[#141124] text-sm font-extrabold inline-flex items-center gap-2 hover:brightness-110 active:scale-95 transition cursor-pointer shadow-[0_0_20px_rgba(251,146,60,0.4)]"
                >
                  {paused ? (
                    <Play className="w-4 h-4" />
                  ) : gameOver ? (
                    <RotateCcw className="w-4 h-4" />
                  ) : (
                    <Flame className="w-4 h-4" />
                  )}
                  <span>{paused ? copy.resume : gameOver ? copy.retry : copy.start}</span>
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Touch Controls */}
        <div className="grid grid-cols-5 gap-1.5 pt-1">
          <button
            type="button"
            onPointerDown={(e) => {
              e.preventDefault();
              startRepeat(() => moveX(-1));
            }}
            onPointerUp={stopRepeat}
            onPointerLeave={stopRepeat}
            onPointerCancel={stopRepeat}
            disabled={!started || paused || gameOver}
            aria-label="Left"
            className="min-h-[48px] rounded-xl bg-[var(--md-surface-container-low)] active:bg-[var(--md-primary-container)] border border-[var(--md-outline-variant)] text-[var(--md-on-surface)] flex items-center justify-center cursor-pointer touch-none select-none disabled:opacity-45"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <button
            type="button"
            onClick={() => rotatePiece(1)}
            disabled={!started || paused || gameOver}
            aria-label="Rotate"
            className="min-h-[48px] rounded-xl bg-[var(--md-surface-container-low)] active:bg-[var(--md-primary-container)] border border-[var(--md-outline-variant)] text-[var(--md-primary)] flex items-center justify-center cursor-pointer touch-none select-none disabled:opacity-45"
          >
            <RotateCw className="w-5 h-5" />
          </button>
          <button
            type="button"
            onPointerDown={(e) => {
              e.preventDefault();
              startRepeat(() => moveX(1));
            }}
            onPointerUp={stopRepeat}
            onPointerLeave={stopRepeat}
            onPointerCancel={stopRepeat}
            disabled={!started || paused || gameOver}
            aria-label="Right"
            className="min-h-[48px] rounded-xl bg-[var(--md-surface-container-low)] active:bg-[var(--md-primary-container)] border border-[var(--md-outline-variant)] text-[var(--md-on-surface)] flex items-center justify-center cursor-pointer touch-none select-none disabled:opacity-45"
          >
            <ArrowRight className="w-5 h-5" />
          </button>
          <button
            type="button"
            onPointerDown={(e) => {
              e.preventDefault();
              startRepeat(softDrop);
            }}
            onPointerUp={stopRepeat}
            onPointerLeave={stopRepeat}
            onPointerCancel={stopRepeat}
            disabled={!started || paused || gameOver}
            aria-label="Down"
            className="min-h-[48px] rounded-xl bg-[var(--md-surface-container-low)] active:bg-[var(--md-primary-container)] border border-[var(--md-outline-variant)] text-[var(--md-on-surface)] flex items-center justify-center cursor-pointer touch-none select-none disabled:opacity-45"
          >
            <ArrowDown className="w-5 h-5" />
          </button>
          <button
            type="button"
            onClick={hardDrop}
            disabled={!started || paused || gameOver}
            aria-label="Drop"
            className="min-h-[48px] rounded-xl bg-gradient-to-b from-[#f5d04e] to-[#ea580c] text-[#141124] flex items-center justify-center cursor-pointer touch-none select-none active:scale-95 disabled:opacity-45 shadow-[0_0_12px_rgba(251,146,60,0.35)]"
          >
            <ChevronsDown className="w-5 h-5" />
          </button>
        </div>

        <div className="flex items-center justify-between gap-2 text-[10.5px] text-[var(--md-on-surface-variant)]">
          <span className="truncate">{copy.hint}</span>
          <button
            type="button"
            onClick={holdPiece}
            disabled={!started || paused || gameOver}
            className="sm:hidden shrink-0 inline-flex items-center gap-1 px-2 py-1 rounded-lg border border-[var(--md-outline-variant)] text-[var(--md-on-surface)] font-semibold cursor-pointer disabled:opacity-45"
          >
            <Repeat2 className="w-3 h-3" />
            {copy.hold}
          </button>
        </div>
      </section>

      <GameTop10Panel
        game="tetris"
        finalScore={score}
        finalMeta={level}
        gameOver={gameOver}
        runId={runId}
      />
    </div>
  );
};
