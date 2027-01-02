import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ChevronLeft,
  ChevronsDown,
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

const PIECE_COLORS: Record<PieceKey, { fill: string; hi: string; shade: string }> = {
  I: { fill: '#38bdf8', hi: '#bae6fd', shade: '#0284c7' },
  O: { fill: '#f5d04e', hi: '#fef08a', shade: '#ca8a04' },
  T: { fill: '#a78bfa', hi: '#ddd6fe', shade: '#7c3aed' },
  S: { fill: '#34d399', hi: '#a7f3d0', shade: '#059669' },
  Z: { fill: '#f87171', hi: '#fecaca', shade: '#dc2626' },
  J: { fill: '#60a5fa', hi: '#bfdbfe', shade: '#2563eb' },
  L: { fill: '#fb923c', hi: '#fed7aa', shade: '#ea580c' },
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

interface Spark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  color: string;
}

interface FloatingCallout {
  x: number;
  y: number;
  text: string;
  color: string;
  life: number;
}

const LOCK_DELAY_SEC = 0.42;
const MAX_LOCK_RESETS = 12;

type Board = (PieceKey | null)[][];

function createEmptyBoard(): Board {
  return Array.from({ length: ROWS }, () => Array<PieceKey | null>(COLS).fill(null));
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
    // ignore audio restrictions
  }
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
  const color = PIECE_COLORS[key];
  const size = 13;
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
      const px = ox + (c - minC) * size;
      const py = oy + (r - minR) * size;
      ctx.fillStyle = color.fill;
      ctx.fillRect(px + 1, py + 1, size - 2, size - 2);
      ctx.fillStyle = color.hi;
      ctx.fillRect(px + 1, py + 1, size - 2, 2.5);
      ctx.fillStyle = color.shade;
      ctx.fillRect(px + 1, py + size - 3.5, size - 2, 2.5);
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
  const [best, setBest] = useState<number>(() => readMiniGameBest('tetris') ?? 0);
  const [nextKey, setNextKey] = useState<PieceKey | null>(null);
  const [holdKey, setHoldKey] = useState<PieceKey | null>(null);
  const [canHoldUi, setCanHoldUi] = useState(true);
  const [paused, setPaused] = useState(false);
  const [gameOver, setGameOver] = useState(false);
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
    shakeTime: 0,
    shakeMag: 0,
    lastTime: 0,
    flashRows: [] as number[],
    flashTimer: 0,
    sparks: [] as Spark[],
    callouts: [] as FloatingCallout[],
    started: false,
    paused: false,
    gameOver: false,
  });

  const touchRef = useRef<{ x: number; y: number; moved: boolean } | null>(null);
  const repeatTimeoutRef = useRef<number | null>(null);
  const repeatIntervalRef = useRef<number | null>(null);

  const copy = {
    title: lang === 'en' ? 'Tactical Blocks' : lang === 'es' ? 'Bloques Tácticos' : 'Tetris Tático',
    subtitle:
      lang === 'en'
        ? 'Clear lines, build combos, beat your record.'
        : lang === 'es'
          ? 'Limpia líneas, encadena combos y supera tu récord.'
          : 'Completa linhas, faz combos e bate o teu recorde.',
    back: lang === 'en' ? 'Back' : lang === 'es' ? 'Volver' : 'Voltar',
    start: lang === 'en' ? 'Play' : lang === 'es' ? 'Jugar' : 'Jogar',
    retry: lang === 'en' ? 'Play again' : lang === 'es' ? 'Jugar de nuevo' : 'Jogar novamente',
    pause: lang === 'en' ? 'Pause' : lang === 'es' ? 'Pausa' : 'Pausa',
    resume: lang === 'en' ? 'Resume' : lang === 'es' ? 'Reanudar' : 'Retomar',
    score: lang === 'en' ? 'Score' : lang === 'es' ? 'Puntos' : 'Pontos',
    best: lang === 'en' ? 'Best' : lang === 'es' ? 'Récord' : 'Recorde',
    lines: lang === 'en' ? 'Lines' : lang === 'es' ? 'Líneas' : 'Linhas',
    level: lang === 'en' ? 'Level' : lang === 'es' ? 'Nivel' : 'Nível',
    next: lang === 'en' ? 'Next' : lang === 'es' ? 'Sig.' : 'Próx.',
    hold: lang === 'en' ? 'Hold' : lang === 'es' ? 'Res.' : 'Guard.',
    over: lang === 'en' ? 'Game Over' : lang === 'es' ? 'Fin de la partida' : 'Fim de jogo',
    pausedTitle: lang === 'en' ? 'Paused' : lang === 'es' ? 'En pausa' : 'Em pausa',
    hint:
      lang === 'en'
        ? 'Swipe on board or use buttons · Keyboard: ←→↓, ↑ rotate, Space drop, C hold'
        : lang === 'es'
          ? 'Desliza o usa los botones · Teclado: ←→↓, ↑ rotar, Espacio caer, C guardar'
          : 'Desliza no ecrã ou usa os botões · Teclado: ←→↓, ↑ rodar, Espaço cair, C guardar',
  };

  const pullFromBag = useCallback((): PieceKey => {
    const s = stateRef.current;
    if (s.bag.length === 0) s.bag = makeBag();
    return s.bag.pop() as PieceKey;
  }, []);

  const collides = useCallback((board: Board, matrix: number[][], ox: number, oy: number): boolean => {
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
  }, []);

  const getGhostY = useCallback(
    (board: Board, piece: ActivePiece): number => {
      let y = piece.y;
      while (!collides(board, piece.matrix, piece.x, y + 1)) {
        y += 1;
      }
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
        playTone(prefsRef.current, 150, 320, 'sawtooth', 0.06, 45);
        return;
      }
      s.current = next;
      s.lockTimer = 0;
      s.lockResets = 0;
    },
    [collides]
  );

  const lockPiece = useCallback(() => {
    const s = stateRef.current;
    const p = s.current;
    if (!p) return;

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
          playTone(prefsRef.current, 150, 320, 'sawtooth', 0.06, 45);
          return;
        }
        s.board[by][bx] = p.key;
      }
    }

    const fullRows: number[] = [];
    for (let r = 0; r < ROWS; r += 1) {
      if (s.board[r].every((cell) => cell !== null)) {
        fullRows.push(r);
      }
    }

    if (fullRows.length > 0) {
      s.flashRows = fullRows;
      s.flashTimer = 0.14;
      for (const r of fullRows) {
        for (let c = 0; c < COLS; c += 1) {
          const cellKey = s.board[r][c];
          const color = cellKey ? PIECE_COLORS[cellKey].fill : '#f5d04e';
          for (let k = 0; k < 2; k += 1) {
            s.sparks.push({
              x: c * CELL + CELL / 2,
              y: r * CELL + CELL / 2,
              vx: (Math.random() - 0.5) * 180,
              vy: (Math.random() - 0.7) * 170,
              life: 0.42 + Math.random() * 0.25,
              color,
            });
          }
        }
      }
      // Remove rows cleanly
      const kept = s.board.filter((_, idx) => !fullRows.includes(idx));
      while (kept.length < ROWS) {
        kept.unshift(Array<PieceKey | null>(COLS).fill(null));
      }
      s.board = kept;

      const count = fullRows.length;
      s.combo += 1;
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

      const midY = Math.max(58, Math.min(BOARD_H - 58, fullRows[0] * CELL));
      const label =
        count >= 4 ? 'TETRIS!' : count === 3 ? 'TRIPLE!' : count === 2 ? 'DOUBLE!' : '';
      if (label) {
        s.callouts.push({
          x: BOARD_W / 2,
          y: midY,
          text: label,
          color: count >= 4 ? '#f5d04e' : count === 3 ? '#38bdf8' : '#34d399',
          life: 1.05,
        });
      }
      if (s.combo > 1) {
        s.callouts.push({
          x: BOARD_W / 2,
          y: midY + (label ? 20 : 0),
          text: `COMBO ×${s.combo}!`,
          color: '#fb923c',
          life: 1.1,
        });
      }
      if (!prefsRef.current.reducedMotion) {
        s.shakeTime = count >= 4 ? 0.22 : 0.12;
        s.shakeMag = count >= 4 ? 5.5 : 2.5 + count * 0.5;
      }

      if (count >= 4) {
        playTone(prefsRef.current, 587, 110, 'triangle', 0.08, 35);
        window.setTimeout(() => playTone(prefsRef.current, 784, 180, 'triangle', 0.08), 80);
      } else {
        playTone(prefsRef.current, 440 + count * 85, 120, 'triangle', 0.065, 20);
      }
    } else {
      s.combo = 0;
      playTone(prefsRef.current, 185, 45, 'square', 0.025, 8);
    }

    s.canHold = true;
    s.lockTimer = 0;
    s.lockResets = 0;
    setCanHoldUi(true);
    const next = s.next;
    s.next = pullFromBag();
    setNextKey(s.next);
    spawnPiece(next);
  }, [pullFromBag, spawnPiece]);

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
    s.shakeTime = 0;
    s.shakeMag = 0;
    s.lastTime = 0;
    s.flashRows = [];
    s.flashTimer = 0;
    s.sparks = [];
    s.callouts = [];
    s.started = true;
    s.paused = false;
    s.gameOver = false;
    setScore(0);
    setLines(0);
    setLevel(1);
    setHoldKey(null);
    setCanHoldUi(true);
    setNextKey(s.next);
    setPaused(false);
    setGameOver(false);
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
        playTone(prefsRef.current, 260, 28, 'sine', 0.02);
      }
    },
    [collides]
  );

  const rotatePiece = useCallback(
    (dir: 1 | -1 = 1) => {
      const s = stateRef.current;
      if (!s.started || s.paused || s.gameOver || !s.current) return;
      const rotated = dir === 1 ? rotateCW(s.current.matrix) : rotateCCW(s.current.matrix);
      const kicks = [0, -1, 1, -2, 2];
      for (const dx of kicks) {
        if (!collides(s.board, rotated, s.current.x + dx, s.current.y)) {
          s.current.matrix = rotated;
          s.current.x += dx;
          if (s.lockTimer > 0 && s.lockResets < MAX_LOCK_RESETS) {
            s.lockTimer = 0;
            s.lockResets += 1;
          }
          playTone(prefsRef.current, 390, 42, 'triangle', 0.03);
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
        playTone(prefsRef.current, 390, 42, 'triangle', 0.03);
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
      lockPiece();
    }
  }, [collides, lockPiece]);

  const hardDrop = useCallback(() => {
    const s = stateRef.current;
    if (!s.started || s.paused || s.gameOver || !s.current) return;
    const gy = getGhostY(s.board, s.current);
    const dist = gy - s.current.y;
    s.current.y = gy;
    if (dist > 0) {
      s.score += dist * 2;
      setScore(s.score);
      if (!prefsRef.current.reducedMotion && dist >= 3) {
        s.shakeTime = Math.max(s.shakeTime, 0.08);
        s.shakeMag = Math.max(s.shakeMag, Math.min(3.5, dist * 0.25));
      }
    }
    playTone(prefsRef.current, 210, 65, 'square', 0.035, 16);
    lockPiece();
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
    playTone(prefsRef.current, 520, 48, 'sine', 0.03);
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
      } else if (e.key === 'ArrowUp' || e.key === 'x' || e.key === 'X' || e.key === 'w' || e.key === 'W') {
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

    const drawCell = (gx: number, gy: number, key: PieceKey, alpha = 1) => {
      const c = PIECE_COLORS[key];
      const px = gx * CELL;
      const py = gy * CELL;
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.fillStyle = c.fill;
      ctx.fillRect(px + 1, py + 1, CELL - 2, CELL - 2);
      ctx.fillStyle = c.hi;
      ctx.fillRect(px + 1, py + 1, CELL - 2, 4);
      ctx.fillRect(px + 1, py + 1, 3.5, CELL - 2);
      ctx.fillStyle = c.shade;
      ctx.fillRect(px + 1, py + CELL - 5, CELL - 2, 4);
      ctx.fillRect(px + CELL - 4.5, py + 1, 3.5, CELL - 2);
      ctx.restore();
    };

    const tick = (time: number) => {
      const s = stateRef.current;
      if (s.lastTime === 0) s.lastTime = time;
      const dt = Math.min(0.05, (time - s.lastTime) / 1000);
      s.lastTime = time;

      if (s.started && !s.paused && !s.gameOver && s.current) {
        const dropInterval = Math.max(0.08, 0.82 * Math.pow(0.86, s.level - 1));
        const grounded = collides(s.board, s.current.matrix, s.current.x, s.current.y + 1);
        if (grounded) {
          s.lockTimer += dt;
          if (s.lockTimer >= LOCK_DELAY_SEC) {
            s.lockTimer = 0;
            lockPiece();
          }
        } else {
          s.lockTimer = 0;
          s.dropTimer += dt;
          if (s.dropTimer >= dropInterval) {
            s.dropTimer = 0;
            s.current.y += 1;
          }
        }
      }

      if (s.flashTimer > 0) s.flashTimer = Math.max(0, s.flashTimer - dt);
      if (s.shakeTime > 0) s.shakeTime = Math.max(0, s.shakeTime - dt);
      for (let i = s.sparks.length - 1; i >= 0; i -= 1) {
        const sp = s.sparks[i];
        sp.x += sp.vx * dt;
        sp.y += sp.vy * dt;
        sp.vy += 320 * dt;
        sp.life -= dt;
        if (sp.life <= 0) s.sparks.splice(i, 1);
      }
      for (let i = s.callouts.length - 1; i >= 0; i -= 1) {
        const co = s.callouts[i];
        co.y -= 34 * dt;
        co.life -= dt;
        if (co.life <= 0) s.callouts.splice(i, 1);
      }

      ctx.save();
      if (s.shakeTime > 0 && !prefsRef.current.reducedMotion) {
        const sx = (Math.random() - 0.5) * 2 * s.shakeMag;
        const sy = (Math.random() - 0.5) * 2 * s.shakeMag;
        ctx.translate(sx, sy);
      }

      // Draw background
      ctx.fillStyle = '#090d16';
      ctx.fillRect(-8, -8, BOARD_W + 16, BOARD_H + 16);

      // Subtle tactical grid
      ctx.strokeStyle = 'rgba(245, 208, 78, 0.065)';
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

      // Placed blocks
      for (let r = 0; r < ROWS; r += 1) {
        for (let c = 0; c < COLS; c += 1) {
          const cell = s.board[r][c];
          if (cell) drawCell(c, r, cell);
        }
      }

      // Line clear flash overlay
      if (s.flashTimer > 0 && s.flashRows.length > 0) {
        ctx.fillStyle = `rgba(255, 232, 130, ${s.flashTimer * 4})`;
        for (const r of s.flashRows) {
          ctx.fillRect(0, r * CELL, BOARD_W, CELL);
        }
      }

      // Ghost & active piece
      if (s.current) {
        const gy = getGhostY(s.board, s.current);
        for (let r = 0; r < s.current.matrix.length; r += 1) {
          for (let c = 0; c < s.current.matrix[r].length; c += 1) {
            if (!s.current.matrix[r][c]) continue;
            const gx = s.current.x + c;
            const yGhost = gy + r;
            if (yGhost >= 0) {
              ctx.strokeStyle = PIECE_COLORS[s.current.key].fill;
              ctx.globalAlpha = 0.34;
              ctx.lineWidth = 1.5;
              ctx.strokeRect(gx * CELL + 2.5, yGhost * CELL + 2.5, CELL - 5, CELL - 5);
              ctx.globalAlpha = 1;
            }
          }
        }
        const lockPulse = s.lockTimer > 0 ? 0.78 + 0.22 * Math.sin(time * 0.03) : 1;
        for (let r = 0; r < s.current.matrix.length; r += 1) {
          for (let c = 0; c < s.current.matrix[r].length; c += 1) {
            if (!s.current.matrix[r][c]) continue;
            const gx = s.current.x + c;
            const yAct = s.current.y + r;
            if (yAct >= 0) drawCell(gx, yAct, s.current.key, lockPulse);
          }
        }
      }

      // Sparks
      for (const sp of s.sparks) {
        ctx.save();
        ctx.globalAlpha = Math.max(0, sp.life * 2);
        ctx.fillStyle = sp.color;
        ctx.fillRect(sp.x - 2, sp.y - 2, 4, 4);
        ctx.restore();
      }

      // Floating callout texts (DOUBLE!, TRIPLE!, TETRIS!, COMBO ×N!)
      for (const co of s.callouts) {
        ctx.save();
        ctx.globalAlpha = Math.min(1, Math.max(0, co.life * 1.4));
        ctx.font = '800 18px "JetBrains Mono", sans-serif';
        ctx.textAlign = 'center';
        ctx.lineWidth = 3;
        ctx.strokeStyle = 'rgba(9, 13, 22, 0.9)';
        ctx.strokeText(co.text, co.x, co.y);
        ctx.fillStyle = co.color;
        ctx.fillText(co.text, co.x, co.y);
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
        repeatIntervalRef.current = window.setInterval(action, 58);
      }, 170);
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
    if (ref && !ref.moved && stateRef.current.started && !stateRef.current.paused && !stateRef.current.gameOver) {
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
            <h2 className="text-base sm:text-lg font-bold text-[var(--md-on-surface)] leading-tight">
              {copy.title}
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

        {/* Board + Side info */}
        <div className="flex items-start justify-center gap-2.5 sm:gap-3.5">
          {/* Side info column (Hold + Next + Stats) */}
          <div className="flex flex-col gap-2 w-[74px] sm:w-[80px] shrink-0">
            <div className="rounded-xl bg-[var(--md-surface-container-low)] border border-[var(--md-outline-variant)]/70 p-1.5 flex flex-col items-center gap-0.5">
              <span className="text-[9.5px] font-bold uppercase tracking-wider text-[var(--md-on-surface-variant)]">
                {copy.next}
              </span>
              <canvas ref={nextCanvasRef} className="w-[64px] h-[44px]" />
            </div>

            <button
              type="button"
              onClick={holdPiece}
              disabled={!started || paused || gameOver || !canHoldUi}
              className={`rounded-xl bg-[var(--md-surface-container-low)] border border-[var(--md-outline-variant)]/70 p-1.5 flex flex-col items-center gap-0.5 cursor-pointer hover:border-[var(--md-primary)] transition-opacity ${
                canHoldUi ? 'opacity-100' : 'opacity-45'
              } disabled:cursor-default`}
            >
              <span className="text-[9.5px] font-bold uppercase tracking-wider text-[var(--md-on-surface-variant)]">
                {copy.hold}
              </span>
              <canvas ref={holdCanvasRef} className="w-[64px] h-[44px]" />
            </button>

            <div className="rounded-xl bg-[var(--md-surface-container-low)] border border-[var(--md-outline-variant)]/70 py-1.5 px-2 text-center">
              <div className="text-[9.5px] uppercase tracking-wider text-[var(--md-on-surface-variant)]">
                {copy.level}
              </div>
              <div className="font-mono text-sm font-bold text-[var(--md-on-surface)] tabular-nums">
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

          {/* Canvas Board */}
          <div className="relative rounded-2xl overflow-hidden border-2 border-[var(--md-primary)]/50 bg-[#090d16] shadow-[0_10px_30px_rgba(0,0,0,0.5)] shrink-0">
            <canvas
              ref={canvasRef}
              onTouchStart={handleTouchStart}
              onTouchMove={handleTouchMove}
              onTouchEnd={handleTouchEnd}
              className="block touch-none select-none w-[220px] h-[440px] sm:w-[260px] sm:h-[520px]"
            />

            {(!started || paused || gameOver) && (
              <div className="absolute inset-0 bg-[#090d16]/82 backdrop-blur-[2px] flex flex-col items-center justify-center gap-3 p-4 text-center">
                <div className="text-lg font-extrabold text-[var(--md-primary)]">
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
                  className="min-h-[44px] px-5 rounded-xl bg-[var(--md-primary)] text-[var(--md-on-primary)] text-sm font-bold inline-flex items-center gap-2 hover:brightness-110 active:scale-95 transition cursor-pointer"
                >
                  {paused ? (
                    <Play className="w-4 h-4" />
                  ) : gameOver ? (
                    <RotateCcw className="w-4 h-4" />
                  ) : (
                    <Play className="w-4 h-4" />
                  )}
                  <span>{paused ? copy.resume : gameOver ? copy.retry : copy.start}</span>
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Mobile Touch Controls (with DAS/ARR hold-to-repeat on move/down) */}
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
            className="min-h-[48px] rounded-xl bg-[var(--md-primary)] text-[var(--md-on-primary)] flex items-center justify-center cursor-pointer touch-none select-none active:scale-95 disabled:opacity-45"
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
    </div>
  );
};
