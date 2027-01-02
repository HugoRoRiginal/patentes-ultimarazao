import React, { useEffect, useRef } from 'react';
import type { AppThemeMode } from '../utils/theme';

export type FxThemeMode = Exclude<AppThemeMode, 'sniper' | 'newyear'>;

interface ThemeEffectsCanvasProps {
  mode: FxThemeMode;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
  life: number;
  maxLife: number;
  phase: number;
  spin: number;
  angle: number;
  kind: number;
  color: string;
}

interface Tracer {
  x: number;
  y: number;
  vx: number;
  vy: number;
  length: number;
  alpha: number;
  life: number;
  maxLife: number;
  color: string;
  core: string;
  width: number;
}

interface SmokePuff {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  grow: number;
  alpha: number;
  life: number;
  maxLife: number;
  color: string;
}

interface TapRipple {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  alpha: number;
  color: string;
  crosshair?: boolean;
}

interface FlameLick {
  xNorm: number;
  width: number;
  height: number;
  phase: number;
  speed: number;
  hue: 'red' | 'orange' | 'gold';
}

interface LightningBolt {
  points: { x: number; y: number }[];
  alpha: number;
  width: number;
}

function shouldReduceMotion(): boolean {
  if (typeof window === 'undefined') return true;
  if (document.documentElement.getAttribute('data-reduced-motion') === 'on') return true;
  return Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches);
}

export const ThemeEffectsCanvas: React.FC<ThemeEffectsCanvasProps> = ({ mode }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || shouldReduceMotion()) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    let width = window.innerWidth;
    let height = window.innerHeight;
    let isMobile = width < 640;

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      width = window.innerWidth;
      height = window.innerHeight;
      isMobile = width < 640;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    const particles: Particle[] = [];
    const tracers: Tracer[] = [];
    const smoke: SmokePuff[] = [];
    const ripples: TapRipple[] = [];
    let bolt: LightningBolt | null = null;
    let nextTracerAt = performance.now() + 900 + Math.random() * 1400;
    let nextBoltAt = performance.now() + 2600 + Math.random() * 3800;
    let flareX = width * 0.8;
    let flareY = height * 0.16;
    let flareAlpha = 0;
    let nextFlareAt = performance.now() + 3400 + Math.random() * 4500;
    const pendingTimeouts: number[] = [];

    const rand = (min: number, max: number) => min + Math.random() * (max - min);

    const flameCount = isMobile ? 16 : 26;
    const flameLicks: FlameLick[] =
      mode === 'skull'
        ? Array.from({ length: flameCount }, (_, i) => ({
            xNorm: i / Math.max(1, flameCount - 1) + rand(-0.025, 0.025),
            width: rand(isMobile ? 48 : 74, isMobile ? 105 : 165),
            height: rand(isMobile ? 75 : 105, isMobile ? 190 : 260),
            phase: rand(0, Math.PI * 2),
            speed: rand(0.032, 0.068),
            hue: i % 3 === 0 ? 'gold' : i % 2 === 0 ? 'orange' : 'red',
          }))
        : [];

    const seedParticle = (randomY = true): Particle => {
      switch (mode) {
        case 'skull': {
          const isSpark = Math.random() < 0.72;
          return {
            x: rand(-20, width + 20),
            y: randomY ? rand(0, height) : height + rand(4, 30),
            vx: rand(-0.7, 0.9),
            vy: isSpark ? -rand(1.2, 3.6) : -rand(0.5, 1.4),
            size: isSpark ? rand(1.1, 3.0) : rand(2.2, 4.4),
            alpha: isSpark ? rand(0.55, 0.98) : rand(0.28, 0.55),
            life: 0,
            maxLife: rand(120, 320),
            phase: rand(0, Math.PI * 2),
            spin: rand(-0.04, 0.04),
            angle: 0,
            kind: isSpark ? 0 : 1, // 0 ember, 1 hot ash
            color:
              Math.random() < 0.38
                ? '255, 224, 118'
                : Math.random() < 0.74
                  ? '255, 128, 42'
                  : '238, 62, 42',
          };
        }
        case 'camo': {
          const isLeaf = Math.random() < 0.34;
          return {
            x: randomY ? rand(-30, width + 30) : rand(-60, width * 0.9),
            y: randomY ? rand(-30, height + 30) : isLeaf ? rand(-40, -10) : rand(height * 0.2, height + 20),
            vx: isLeaf ? rand(0.35, 1.15) : rand(-0.22, 0.36),
            vy: isLeaf ? rand(0.55, 1.35) : -rand(0.15, 0.48),
            size: isLeaf ? rand(5.5, 10.5) : rand(1.3, 3.1),
            alpha: isLeaf ? rand(0.34, 0.62) : rand(0.35, 0.85),
            life: 0,
            maxLife: rand(220, 480),
            phase: rand(0, Math.PI * 2),
            spin: rand(-0.035, 0.035),
            angle: rand(0, Math.PI * 2),
            kind: isLeaf ? 1 : 0, // 1 leaf, 0 firefly/spore
            color: isLeaf
              ? Math.random() < 0.55
                ? '108, 148, 72'
                : '156, 134, 68'
              : Math.random() < 0.6
                ? '234, 214, 110'
                : '148, 226, 132',
          };
        }
        case 'desert': {
          const isStreak = Math.random() < 0.35;
          return {
            x: randomY ? rand(-40, width + 40) : -rand(10, 60),
            y: rand(0, height),
            vx: isStreak ? rand(4.5, 8.8) : rand(1.6, 3.6),
            vy: rand(-0.28, 0.52),
            size: isStreak ? rand(18, 52) : rand(1.2, 3.2),
            alpha: isStreak ? rand(0.12, 0.28) : rand(0.28, 0.72),
            life: 0,
            maxLife: rand(140, 280),
            phase: rand(0, Math.PI * 2),
            spin: 0,
            angle: rand(-0.08, 0.08),
            kind: isStreak ? 1 : 0, // 1 sand gust, 0 glowing dust/ember
            color:
              Math.random() < 0.55
                ? '235, 194, 128'
                : Math.random() < 0.82
                  ? '246, 168, 88'
                  : '255, 226, 164',
          };
        }
        case 'nightops': {
          const isBit = Math.random() < 0.3;
          return {
            x: rand(0, width),
            y: randomY ? rand(0, height) : rand(0, height),
            vx: rand(-0.32, 0.32),
            vy: isBit ? rand(0.8, 1.8) : -rand(0.16, 0.46),
            size: isBit ? rand(10, 22) : rand(1.2, 2.8),
            alpha: isBit ? rand(0.16, 0.32) : rand(0.32, 0.82),
            life: 0,
            maxLife: rand(140, 320),
            phase: rand(0, Math.PI * 2),
            spin: 0,
            angle: 0,
            kind: isBit ? 1 : 0, // 1 vertical NVG blip line, 0 phosphor mote
            color: Math.random() < 0.78 ? '110, 240, 178' : '168, 255, 214',
          };
        }
        case 'naval': {
          const isRain = Math.random() < 0.68;
          return {
            x: randomY ? rand(-60, width + 60) : rand(-80, width + 80),
            y: randomY ? rand(-60, height) : rand(-80, -12),
            vx: isRain ? rand(-2.2, -1.1) : rand(-0.4, 0.4),
            vy: isRain ? rand(7.5, 12.5) : rand(0.1, 0.45),
            size: isRain ? rand(11, 24) : rand(1.4, 3.0),
            alpha: isRain ? rand(0.16, 0.36) : rand(0.28, 0.64),
            life: 0,
            maxLife: rand(120, 260),
            phase: rand(0, Math.PI * 2),
            spin: 0,
            angle: 0,
            kind: isRain ? 1 : 0, // 1 rain streak, 0 sea spray glow
            color: isRain ? '176, 224, 248' : '124, 216, 232',
          };
        }
        case 'arctic': {
          const layer = Math.random();
          return {
            x: randomY ? rand(-40, width + 40) : rand(-60, width + 60),
            y: randomY ? rand(-30, height) : rand(-40, -10),
            vx: layer > 0.72 ? rand(2.0, 3.6) : rand(0.45, 1.45),
            vy: layer > 0.72 ? rand(2.2, 3.8) : rand(0.75, 1.9),
            size: layer > 0.85 ? rand(3.0, 5.2) : rand(1.0, 2.7),
            alpha: layer > 0.85 ? rand(0.45, 0.75) : rand(0.32, 0.85),
            life: 0,
            maxLife: rand(200, 400),
            phase: rand(0, Math.PI * 2),
            spin: rand(-0.03, 0.03),
            angle: rand(0, Math.PI * 2),
            kind: layer > 0.9 ? 1 : 0, // 1 crystal star flake, 0 snow flake
            color: Math.random() < 0.8 ? '234, 246, 255' : '158, 222, 255',
          };
        }
        case 'glass': {
          const isOrb = Math.random() < 0.24;
          return {
            x: rand(0, width),
            y: randomY ? rand(0, height) : height + rand(12, 40),
            vx: rand(-0.28, 0.28),
            vy: isOrb ? -rand(0.22, 0.52) : -rand(0.45, 1.05),
            size: isOrb ? rand(10, 24) : rand(1.4, 3.2),
            alpha: isOrb ? rand(0.14, 0.28) : rand(0.35, 0.76),
            life: 0,
            maxLife: rand(220, 440),
            phase: rand(0, Math.PI * 2),
            spin: 0,
            angle: 0,
            kind: isOrb ? 1 : 0, // 1 liquid prism orb, 0 bright glint
            color: Math.random() < 0.58 ? '164, 218, 255' : '255, 222, 128',
          };
        }
        case 'dark-glass': {
          const isElectric = Math.random() < 0.45;
          return {
            x: rand(0, width),
            y: randomY ? rand(0, height) : height + rand(8, 28),
            vx: rand(-0.55, 0.55),
            vy: -rand(0.55, 1.75),
            size: isElectric ? rand(1.2, 2.8) : rand(1.6, 3.4),
            alpha: rand(0.38, 0.9),
            life: 0,
            maxLife: rand(120, 260),
            phase: rand(0, Math.PI * 2),
            spin: 0,
            angle: 0,
            kind: isElectric ? 1 : 0,
            color:
              Math.random() < 0.56
                ? '116, 198, 255'
                : Math.random() < 0.85
                  ? '245, 208, 78'
                  : '216, 240, 255',
          };
        }
        case 'classic':
        default: {
          return {
            x: rand(0, width),
            y: randomY ? rand(0, height) : height + rand(6, 24),
            vx: rand(-0.22, 0.34),
            vy: -rand(0.25, 0.72),
            size: rand(1.2, 2.8),
            alpha: rand(0.26, 0.68),
            life: 0,
            maxLife: rand(220, 420),
            phase: rand(0, Math.PI * 2),
            spin: 0,
            angle: 0,
            kind: Math.random() < 0.25 ? 1 : 0,
            color: Math.random() < 0.62 ? '245, 212, 98' : '132, 196, 248',
          };
        }
      }
    };

    const particleCount =
      mode === 'skull'
        ? isMobile
          ? 46
          : 78
        : mode === 'arctic'
          ? isMobile
            ? 52
            : 88
          : mode === 'naval'
            ? isMobile
              ? 48
              : 80
            : mode === 'desert'
              ? isMobile
                ? 42
                : 72
              : isMobile
                ? 28
                : 46;

    for (let i = 0; i < particleCount; i++) {
      particles.push(seedParticle(true));
    }

    const spawnTracer = (burst = false) => {
      const fromLeft = Math.random() < 0.52;
      let startX = fromLeft ? -40 : width + 40;
      let startY = rand(height * 0.1, height * 0.82);
      let angle = fromLeft ? rand(-0.24, 0.24) : Math.PI + rand(-0.24, 0.24);
      let speed = rand(18, 29);
      let length = rand(78, 165);
      let color = 'rgba(255, 196, 86, ';
      let core = 'rgba(255, 248, 224, ';
      let lineWidth = rand(1.6, 2.8);

      if (mode === 'skull') {
        startY = rand(height * 0.14, height * 0.86);
        speed = rand(21, 33);
        length = rand(95, 190);
        color = Math.random() < 0.62 ? 'rgba(255, 118, 38, ' : 'rgba(255, 210, 82, ';
        core = 'rgba(255, 246, 214, ';
        lineWidth = burst ? 3.0 : rand(1.9, 3.0);
      } else if (mode === 'nightops') {
        speed = rand(22, 34);
        length = rand(110, 210);
        color = Math.random() < 0.7 ? 'rgba(82, 248, 174, ' : 'rgba(182, 255, 222, ';
        core = 'rgba(232, 255, 244, ';
        lineWidth = rand(1.5, 2.3);
      } else if (mode === 'desert') {
        speed = rand(20, 31);
        length = rand(90, 175);
        color = 'rgba(255, 164, 64, ';
        core = 'rgba(255, 242, 204, ';
        lineWidth = rand(1.6, 2.6);
      } else if (mode === 'camo') {
        speed = rand(19, 30);
        length = rand(82, 160);
        color = 'rgba(246, 198, 72, ';
        core = 'rgba(255, 248, 216, ';
      } else if (mode === 'naval') {
        startY = rand(height * 0.08, height * 0.56);
        angle = fromLeft ? rand(0.08, 0.3) : Math.PI - rand(0.08, 0.3);
        speed = rand(15, 24);
        length = rand(80, 145);
        color = Math.random() < 0.5 ? 'rgba(255, 134, 68, ' : 'rgba(128, 224, 255, ';
        core = 'rgba(255, 248, 232, ';
      } else if (mode === 'arctic') {
        speed = rand(18, 28);
        length = rand(84, 155);
        color = 'rgba(138, 220, 255, ';
        core = 'rgba(244, 252, 255, ';
      } else if (mode === 'glass') {
        speed = rand(12, 18);
        length = rand(72, 130);
        color = Math.random() < 0.5 ? 'rgba(148, 216, 255, ' : 'rgba(255, 216, 108, ';
        core = 'rgba(255, 255, 255, ';
        lineWidth = rand(1.3, 2.2);
      } else if (mode === 'dark-glass') {
        speed = rand(20, 32);
        length = rand(105, 195);
        color = Math.random() < 0.6 ? 'rgba(104, 194, 255, ' : 'rgba(255, 216, 98, ';
        core = 'rgba(240, 250, 255, ';
      } else {
        // classic
        speed = rand(14, 23);
        length = rand(75, 140);
        color = 'rgba(245, 208, 78, ';
        core = 'rgba(255, 248, 224, ';
        lineWidth = 1.6;
      }

      tracers.push({
        x: startX,
        y: startY,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        length,
        alpha: 0.96,
        life: 0,
        maxLife: Math.ceil((width + 260) / speed) + 12,
        color,
        core,
        width: lineWidth,
      });
    };

    const spawnLightning = () => {
      const startX = rand(width * 0.14, width * 0.86);
      const pts: { x: number; y: number }[] = [{ x: startX, y: 0 }];
      let cx = startX;
      let cy = 0;
      const steps = 8 + Math.floor(Math.random() * 5);
      for (let i = 0; i < steps; i++) {
        cx += rand(-58, 58);
        cy += rand(height * 0.055, height * 0.11);
        pts.push({ x: cx, y: cy });
        if (cy > height * 0.72) break;
      }
      bolt = { points: pts, alpha: 0.85, width: rand(1.6, 2.8) };
    };

    const spawnTapBurst = (x: number, y: number) => {
      const rippleColor =
        mode === 'skull'
          ? 'rgba(255, 128, 48, '
          : mode === 'nightops'
            ? 'rgba(110, 240, 178, '
            : mode === 'arctic'
              ? 'rgba(164, 224, 255, '
              : mode === 'naval'
                ? 'rgba(124, 218, 242, '
                : mode === 'desert'
                  ? 'rgba(242, 188, 108, '
                  : mode === 'camo'
                    ? 'rgba(220, 214, 118, '
                    : 'rgba(154, 214, 255, ';

      if (ripples.length >= 4) ripples.shift();
      ripples.push({
        x,
        y,
        radius: 6,
        maxRadius: isMobile ? 56 : 78,
        alpha: 0.65,
        color: rippleColor,
        crosshair: mode === 'nightops' || mode === 'skull' || mode === 'classic',
      });

      const burstCount = mode === 'skull' ? 14 : mode === 'arctic' ? 10 : 8;
      for (let i = 0; i < burstCount; i++) {
        if (particles.length > 140) break;
        const a = rand(0, Math.PI * 2);
        const sp = rand(1.2, mode === 'skull' ? 5.2 : 3.2);
        particles.push({
          x,
          y,
          vx: Math.cos(a) * sp,
          vy: Math.sin(a) * sp - (mode === 'skull' ? 1.2 : 0.3),
          size: mode === 'skull' ? rand(1.8, 3.8) : rand(1.4, 2.8),
          alpha: 0.92,
          life: 0,
          maxLife: rand(34, 62),
          phase: rand(0, Math.PI * 2),
          spin: rand(-0.08, 0.08),
          angle: a,
          kind: 0,
          color:
            mode === 'skull'
              ? Math.random() < 0.5
                ? '255, 224, 118'
                : '255, 96, 36'
              : mode === 'nightops'
                ? '124, 248, 186'
                : mode === 'arctic'
                  ? '224, 246, 255'
                  : mode === 'naval'
                    ? '148, 224, 248'
                    : mode === 'desert'
                      ? '248, 198, 122'
                      : mode === 'camo'
                        ? '234, 222, 118'
                        : '255, 224, 124',
        });
      }
    };

    const handlePointerDown = (e: PointerEvent) => {
      spawnTapBurst(e.clientX, e.clientY);
    };

    let rafId = 0;
    let lastTime = performance.now();
    let paused = document.hidden;

    const handleVisibility = () => {
      paused = document.hidden;
      if (!paused) {
        lastTime = performance.now();
        rafId = window.requestAnimationFrame(frame);
      } else {
        window.cancelAnimationFrame(rafId);
      }
    };

    const drawSkullInferno = (now: number, dt: number) => {
      // Base molten glow along bottom edge
      const pulse = 0.88 + Math.sin(now * 0.004) * 0.12;
      const baseGrad = ctx.createLinearGradient(0, height, 0, height - (isMobile ? 210 : 280));
      baseGrad.addColorStop(0, `rgba(225, 58, 24, ${(0.34 * pulse).toFixed(3)})`);
      baseGrad.addColorStop(0.35, `rgba(255, 112, 32, ${(0.16 * pulse).toFixed(3)})`);
      baseGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = baseGrad;
      ctx.fillRect(0, height - (isMobile ? 220 : 290), width, isMobile ? 220 : 290);

      // Additive flame licks
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      for (let i = 0; i < flameLicks.length; i++) {
        const f = flameLicks[i];
        f.phase += f.speed * dt;
        const sway = Math.sin(f.phase * 1.15) * 14 + Math.cos(f.phase * 0.7) * 8;
        const h = f.height * (0.76 + 0.24 * Math.sin(f.phase * 1.6 + i));
        const bx = f.xNorm * width;
        const g = ctx.createRadialGradient(bx + sway * 0.35, height - h * 0.14, 4, bx + sway, height - h * 0.42, Math.max(f.width, h * 0.65));
        if (f.hue === 'gold') {
          g.addColorStop(0, 'rgba(255, 224, 118, 0.28)');
          g.addColorStop(0.42, 'rgba(255, 128, 36, 0.16)');
          g.addColorStop(1, 'rgba(220, 42, 18, 0)');
        } else if (f.hue === 'orange') {
          g.addColorStop(0, 'rgba(255, 154, 48, 0.24)');
          g.addColorStop(0.48, 'rgba(235, 68, 24, 0.14)');
          g.addColorStop(1, 'rgba(180, 24, 12, 0)');
        } else {
          g.addColorStop(0, 'rgba(255, 86, 36, 0.24)');
          g.addColorStop(0.5, 'rgba(195, 32, 18, 0.12)');
          g.addColorStop(1, 'rgba(120, 12, 8, 0)');
        }
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.moveTo(bx - f.width * 0.52, height + 10);
        ctx.quadraticCurveTo(bx - f.width * 0.24 + sway * 0.5, height - h * 0.62, bx + sway, height - h);
        ctx.quadraticCurveTo(bx + f.width * 0.28 + sway * 0.5, height - h * 0.58, bx + f.width * 0.52, height + 10);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();

      // Occasional drifting dark ember smoke puff
      if (smoke.length < (isMobile ? 6 : 10) && Math.random() < 0.045 * dt) {
        smoke.push({
          x: rand(0, width),
          y: height + 12,
          vx: rand(-0.4, 0.65),
          vy: -rand(0.55, 1.15),
          radius: rand(34, 62),
          grow: rand(0.18, 0.34),
          alpha: rand(0.08, 0.16),
          life: 0,
          maxLife: rand(160, 260),
          color: '26, 12, 10',
        });
      }
    };

    const drawNightOpsRadar = (now: number) => {
      // Tactical rotating radar sweep anchored at bottom-right
      const cx = width * 0.86;
      const cy = height * 0.86;
      const maxR = Math.max(width, height) * 0.92;
      const sweep = (now * 0.00055) % (Math.PI * 2);

      ctx.save();
      // Subtle range rings
      ctx.strokeStyle = 'rgba(110, 240, 178, 0.075)';
      ctx.lineWidth = 1;
      for (let i = 1; i <= 3; i++) {
        ctx.beginPath();
        ctx.arc(cx, cy, maxR * (i * 0.28), 0, Math.PI * 2);
        ctx.stroke();
      }

      // Sweep cone wedge
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.arc(cx, cy, maxR, sweep - 0.52, sweep);
      ctx.closePath();
      const g = ctx.createRadialGradient(cx, cy, 12, cx, cy, maxR);
      g.addColorStop(0, 'rgba(110, 240, 178, 0.14)');
      g.addColorStop(0.55, 'rgba(84, 214, 156, 0.075)');
      g.addColorStop(1, 'rgba(54, 180, 124, 0)');
      ctx.fillStyle = g;
      ctx.fill();

      // Leading laser edge
      ctx.strokeStyle = 'rgba(156, 255, 208, 0.24)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx + Math.cos(sweep) * maxR, cy + Math.sin(sweep) * maxR);
      ctx.stroke();

      // Fine horizontal NVG scanlines shimmer
      ctx.fillStyle = 'rgba(110, 240, 178, 0.025)';
      const offset = (now * 0.04) % 8;
      for (let y = offset; y < height; y += 8) {
        ctx.fillRect(0, y, width, 1);
      }
      ctx.restore();
    };

    const drawArcticAurora = (now: number) => {
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      for (let band = 0; band < 2; band++) {
        const baseY = height * (0.14 + band * 0.1);
        const shift = now * (0.00028 + band * 0.00012);
        ctx.beginPath();
        ctx.moveTo(0, 0);
        for (let x = 0; x <= width + 40; x += 48) {
          const wave =
            Math.sin(x * 0.004 + shift) * 28 +
            Math.cos(x * 0.009 - shift * 0.8) * 16;
          ctx.lineTo(x, baseY + wave);
        }
        ctx.lineTo(width, 0);
        ctx.closePath();
        const grad = ctx.createLinearGradient(0, 0, 0, baseY + 65);
        if (band === 0) {
          grad.addColorStop(0, 'rgba(72, 224, 188, 0)');
          grad.addColorStop(0.45, 'rgba(94, 232, 198, 0.13)');
          grad.addColorStop(0.85, 'rgba(116, 192, 255, 0.09)');
          grad.addColorStop(1, 'rgba(116, 192, 255, 0)');
        } else {
          grad.addColorStop(0, 'rgba(128, 178, 255, 0)');
          grad.addColorStop(0.5, 'rgba(148, 226, 255, 0.10)');
          grad.addColorStop(1, 'rgba(94, 188, 240, 0)');
        }
        ctx.fillStyle = grad;
        ctx.fill();
      }
      ctx.restore();
    };

    const drawNavalSearchlight = (now: number) => {
      const sway = Math.sin(now * 0.00038) * 0.36 - 0.18;
      const originX = width * 0.1;
      const originY = height * 0.36;
      const len = Math.max(width, height) * 1.15;
      const spread = 0.16;

      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.beginPath();
      ctx.moveTo(originX, originY);
      ctx.lineTo(originX + Math.cos(sway - spread) * len, originY + Math.sin(sway - spread) * len);
      ctx.lineTo(originX + Math.cos(sway + spread) * len, originY + Math.sin(sway + spread) * len);
      ctx.closePath();
      const grad = ctx.createRadialGradient(originX, originY, 8, originX, originY, len * 0.85);
      grad.addColorStop(0, 'rgba(220, 244, 255, 0.16)');
      grad.addColorStop(0.45, 'rgba(116, 206, 232, 0.075)');
      grad.addColorStop(1, 'rgba(84, 168, 198, 0)');
      ctx.fillStyle = grad;
      ctx.fill();
      ctx.restore();

      // Occasional distant signal flare glow
      if (now > nextFlareAt) {
        flareX = rand(width * 0.6, width * 0.92);
        flareY = rand(height * 0.1, height * 0.28);
        flareAlpha = 0.42;
        nextFlareAt = now + rand(4800, 8200);
      }
      if (flareAlpha > 0.01) {
        flareAlpha *= 0.985;
        const fg = ctx.createRadialGradient(flareX, flareY, 2, flareX, flareY, 130);
        fg.addColorStop(0, `rgba(255, 224, 168, ${flareAlpha.toFixed(3)})`);
        fg.addColorStop(0.35, `rgba(255, 118, 62, ${(flareAlpha * 0.45).toFixed(3)})`);
        fg.addColorStop(1, 'rgba(255, 80, 40, 0)');
        ctx.fillStyle = fg;
        ctx.beginPath();
        ctx.arc(flareX, flareY, 130, 0, Math.PI * 2);
        ctx.fill();
      }
    };

    const drawSweepingBeams = (now: number, rgbaA: string, rgbaB: string) => {
      const sway = Math.sin(now * 0.0003) * width * 0.28;
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      for (let i = 0; i < 2; i++) {
        const ox = width * (0.25 + i * 0.52) + sway * (i === 0 ? 1 : -0.8);
        const rw = width * (0.16 + i * 0.05);
        const grad = ctx.createLinearGradient(ox, -20, ox - width * 0.24, height);
        grad.addColorStop(0, i === 0 ? rgbaA : rgbaB);
        grad.addColorStop(0.55, i === 0 ? rgbaB : rgbaA);
        grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.moveTo(ox - rw * 0.4, -20);
        ctx.lineTo(ox + rw * 0.5, -20);
        ctx.lineTo(ox - width * 0.22 + rw * 0.7, height + 20);
        ctx.lineTo(ox - width * 0.44, height + 20);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();
    };

    const drawHeatHaze = (now: number) => {
      const pulse = 0.8 + 0.2 * Math.sin(now * 0.0018);
      const grad = ctx.createLinearGradient(0, height, 0, height - 210);
      grad.addColorStop(0, `rgba(232, 162, 74, ${(0.20 * pulse).toFixed(3)})`);
      grad.addColorStop(0.5, `rgba(218, 134, 58, ${(0.08 * pulse).toFixed(3)})`);
      grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, height - 210, width, 210);
    };

    const frame = (now: number) => {
      if (paused) return;
      const dt = Math.min(2.2, (now - lastTime) / 16.667);
      lastTime = now;

      ctx.clearRect(0, 0, width, height);

      // 1. Signature atmospheric backdrop layer
      if (mode === 'skull') {
        drawSkullInferno(now, dt);
      } else if (mode === 'nightops') {
        drawNightOpsRadar(now);
      } else if (mode === 'arctic') {
        drawArcticAurora(now);
      } else if (mode === 'naval') {
        drawNavalSearchlight(now);
      } else if (mode === 'desert') {
        drawHeatHaze(now);
        drawSweepingBeams(now, 'rgba(255, 198, 108, 0.07)', 'rgba(242, 152, 68, 0.04)');
      } else if (mode === 'camo') {
        drawSweepingBeams(now, 'rgba(224, 216, 126, 0.065)', 'rgba(116, 182, 92, 0.045)');
      } else if (mode === 'glass') {
        drawSweepingBeams(now, 'rgba(176, 224, 255, 0.09)', 'rgba(255, 224, 138, 0.055)');
      } else if (mode === 'dark-glass') {
        drawSweepingBeams(now, 'rgba(104, 192, 255, 0.075)', 'rgba(245, 208, 78, 0.04)');
        if (now > nextBoltAt) {
          spawnLightning();
          nextBoltAt = now + rand(3400, 6800);
        }
      } else if (mode === 'classic') {
        drawSweepingBeams(now, 'rgba(142, 202, 255, 0.065)', 'rgba(245, 212, 96, 0.045)');
      }

      // 2. Smoke puffs (skull inferno)
      for (let i = smoke.length - 1; i >= 0; i--) {
        const s = smoke[i];
        s.life += dt;
        s.x += (s.vx + Math.sin(s.life * 0.04) * 0.28) * dt;
        s.y += s.vy * dt;
        s.radius += s.grow * dt;
        const progress = s.life / s.maxLife;
        if (progress >= 1) {
          smoke.splice(i, 1);
          continue;
        }
        const fade = Math.sin(progress * Math.PI) * s.alpha;
        const sg = ctx.createRadialGradient(s.x, s.y, s.radius * 0.1, s.x, s.y, s.radius);
        sg.addColorStop(0, `rgba(${s.color}, ${fade.toFixed(3)})`);
        sg.addColorStop(1, `rgba(${s.color}, 0)`);
        ctx.fillStyle = sg;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.radius, 0, Math.PI * 2);
        ctx.fill();
      }

      // 3. Occasional lightning bolt (dark-glass)
      if (bolt && bolt.alpha > 0.02) {
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        ctx.strokeStyle = `rgba(148, 218, 255, ${bolt.alpha.toFixed(3)})`;
        ctx.lineWidth = bolt.width;
        ctx.shadowColor = '#74C4FF';
        ctx.shadowBlur = 16;
        ctx.beginPath();
        bolt.points.forEach((p, idx) => {
          if (idx === 0) ctx.moveTo(p.x, p.y);
          else ctx.lineTo(p.x, p.y);
        });
        ctx.stroke();

        ctx.strokeStyle = `rgba(255, 255, 255, ${(bolt.alpha * 0.85).toFixed(3)})`;
        ctx.lineWidth = 1;
        ctx.stroke();
        ctx.restore();
        bolt.alpha *= 0.87;
      }

      // 4. Particles (embers, snow, rain, leaves, dust gusts, glass orbs, motes)
      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.life += dt;
        p.phase += 0.04 * dt;
        p.angle += p.spin * dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;

        if (mode === 'skull') {
          p.x += Math.sin(p.phase * 1.4) * 0.55 * dt;
        } else if (mode === 'camo' && p.kind === 1) {
          p.x += Math.sin(p.phase * 0.9) * 0.72 * dt;
        } else if (mode === 'arctic') {
          p.x += Math.sin(p.phase * 0.8) * 0.35 * dt;
        }

        const outOfBounds =
          p.life >= p.maxLife ||
          p.x < -90 ||
          p.x > width + 90 ||
          p.y < -90 ||
          p.y > height + 90;

        if (outOfBounds) {
          if (particles.length > particleCount) {
            particles.splice(i, 1);
          } else {
            particles[i] = seedParticle(false);
          }
          continue;
        }

        const lifeFade =
          p.life < 16 ? p.life / 16 : p.life > p.maxLife - 26 ? Math.max(0, (p.maxLife - p.life) / 26) : 1;
        const a = p.alpha * lifeFade * (0.72 + 0.28 * Math.sin(p.phase * 1.5));

        if (mode === 'camo' && p.kind === 1) {
          // Tumbling woodland leaf
          ctx.save();
          ctx.translate(p.x, p.y);
          ctx.rotate(p.angle);
          ctx.fillStyle = `rgba(${p.color}, ${a.toFixed(3)})`;
          ctx.beginPath();
          ctx.ellipse(0, 0, p.size, p.size * 0.44, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        } else if (mode === 'desert' && p.kind === 1) {
          // Diagonal sand gust streak
          ctx.strokeStyle = `rgba(${p.color}, ${a.toFixed(3)})`;
          ctx.lineWidth = 1.3;
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(p.x - p.size, p.y - p.size * 0.06);
          ctx.stroke();
        } else if (mode === 'naval' && p.kind === 1) {
          // Diagonal storm rain streak
          ctx.strokeStyle = `rgba(${p.color}, ${a.toFixed(3)})`;
          ctx.lineWidth = 1.1;
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(p.x + p.vx * 1.9, p.y - p.size);
          ctx.stroke();
        } else if (mode === 'nightops' && p.kind === 1) {
          // Vertical phosphor telemetry streak
          const g = ctx.createLinearGradient(p.x, p.y - p.size, p.x, p.y);
          g.addColorStop(0, `rgba(${p.color}, 0)`);
          g.addColorStop(1, `rgba(${p.color}, ${a.toFixed(3)})`);
          ctx.strokeStyle = g;
          ctx.lineWidth = 1.2;
          ctx.beginPath();
          ctx.moveTo(p.x, p.y - p.size);
          ctx.lineTo(p.x, p.y);
          ctx.stroke();
        } else if (mode === 'glass' && p.kind === 1) {
          // Liquid glass prism orb
          const og = ctx.createRadialGradient(p.x - p.size * 0.3, p.y - p.size * 0.3, 1, p.x, p.y, p.size);
          og.addColorStop(0, `rgba(255, 255, 255, ${(a * 0.85).toFixed(3)})`);
          og.addColorStop(0.55, `rgba(${p.color}, ${(a * 0.42).toFixed(3)})`);
          og.addColorStop(1, `rgba(${p.color}, 0)`);
          ctx.fillStyle = og;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
          ctx.fill();
        } else if (mode === 'arctic' && p.kind === 1) {
          // 6-point tiny frost star
          ctx.save();
          ctx.translate(p.x, p.y);
          ctx.rotate(p.angle);
          ctx.strokeStyle = `rgba(${p.color}, ${a.toFixed(3)})`;
          ctx.lineWidth = 1;
          for (let k = 0; k < 3; k++) {
            const ang = (Math.PI / 3) * k;
            ctx.beginPath();
            ctx.moveTo(-Math.cos(ang) * p.size, -Math.sin(ang) * p.size);
            ctx.lineTo(Math.cos(ang) * p.size, Math.sin(ang) * p.size);
            ctx.stroke();
          }
          ctx.restore();
        } else {
          // Glowing ember / spark / snow / mote
          if (p.size > 1.8 && (mode === 'skull' || mode === 'dark-glass' || mode === 'nightops' || mode === 'camo')) {
            const hg = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.size * 3.4);
            hg.addColorStop(0, `rgba(${p.color}, ${(a * 0.65).toFixed(3)})`);
            hg.addColorStop(1, `rgba(${p.color}, 0)`);
            ctx.fillStyle = hg;
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.size * 3.4, 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.fillStyle = `rgba(${p.color}, ${a.toFixed(3)})`;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // 5. High-speed flying tracer bullets / glowing streaks across the air
      if (now >= nextTracerAt && tracers.length < 3) {
        spawnTracer(mode === 'skull');
        if (mode === 'skull' && Math.random() < 0.45) {
          pendingTimeouts.push(window.setTimeout(() => spawnTracer(false), 140));
        }
        nextTracerAt =
          now +
          (mode === 'skull'
            ? rand(1100, 2300)
            : mode === 'desert' || mode === 'nightops' || mode === 'camo'
              ? rand(1800, 3600)
              : rand(2600, 5200));
      }

      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      for (let i = tracers.length - 1; i >= 0; i--) {
        const t = tracers[i];
        t.life += dt;
        t.x += t.vx * dt;
        t.y += t.vy * dt;

        if (t.life >= t.maxLife || t.x < -260 || t.x > width + 260 || t.y < -120 || t.y > height + 120) {
          tracers.splice(i, 1);
          continue;
        }

        const norm = Math.hypot(t.vx, t.vy) || 1;
        const tailX = t.x - (t.vx / norm) * t.length;
        const tailY = t.y - (t.vy / norm) * t.length;

        const tg = ctx.createLinearGradient(tailX, tailY, t.x, t.y);
        tg.addColorStop(0, `${t.color}0)`);
        tg.addColorStop(0.65, `${t.color}${(t.alpha * 0.55).toFixed(3)})`);
        tg.addColorStop(1, `${t.core}${t.alpha.toFixed(3)})`);

        ctx.strokeStyle = tg;
        ctx.lineWidth = t.width;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(tailX, tailY);
        ctx.lineTo(t.x, t.y);
        ctx.stroke();

        // Hot glowing bullet tip
        const tipG = ctx.createRadialGradient(t.x, t.y, 0, t.x, t.y, t.width * 4.2);
        tipG.addColorStop(0, `${t.core}0.95)`);
        tipG.addColorStop(0.4, `${t.color}0.55)`);
        tipG.addColorStop(1, `${t.color}0)`);
        ctx.fillStyle = tipG;
        ctx.beginPath();
        ctx.arc(t.x, t.y, t.width * 4.2, 0, Math.PI * 2);
        ctx.fill();

        // Shed tiny sparks behind skull/desert tracers
        if ((mode === 'skull' || mode === 'desert') && Math.random() < 0.55 && particles.length < 130) {
          particles.push({
            x: t.x,
            y: t.y,
            vx: -t.vx * 0.08 + rand(-0.9, 0.9),
            vy: -t.vy * 0.08 + rand(-0.9, 0.9),
            size: rand(0.9, 1.9),
            alpha: 0.85,
            life: 0,
            maxLife: rand(16, 30),
            phase: rand(0, 6),
            spin: 0,
            angle: 0,
            kind: 0,
            color: mode === 'skull' ? '255, 198, 92' : '255, 206, 128',
          });
        }
      }
      ctx.restore();

      // 6. Interactive tap shockwave / reticle
      for (let i = ripples.length - 1; i >= 0; i--) {
        const r = ripples[i];
        r.radius += 2.6 * dt;
        r.alpha -= 0.02 * dt;
        if (r.alpha <= 0.02 || r.radius >= r.maxRadius) {
          ripples.splice(i, 1);
          continue;
        }
        ctx.save();
        ctx.strokeStyle = `${r.color}${r.alpha.toFixed(3)})`;
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.arc(r.x, r.y, r.radius, 0, Math.PI * 2);
        ctx.stroke();

        if (r.crosshair) {
          const tick = 6;
          ctx.beginPath();
          ctx.moveTo(r.x - r.radius - tick, r.y);
          ctx.lineTo(r.x - r.radius + 2, r.y);
          ctx.moveTo(r.x + r.radius - 2, r.y);
          ctx.lineTo(r.x + r.radius + tick, r.y);
          ctx.moveTo(r.x, r.y - r.radius - tick);
          ctx.lineTo(r.x, r.y - r.radius + 2);
          ctx.moveTo(r.x, r.y + r.radius - 2);
          ctx.lineTo(r.x, r.y + r.radius + tick);
          ctx.stroke();
        }
        ctx.restore();
      }

      rafId = window.requestAnimationFrame(frame);
    };

    window.addEventListener('resize', resize);
    window.addEventListener('pointerdown', handlePointerDown, { passive: true });
    document.addEventListener('visibilitychange', handleVisibility);

    rafId = window.requestAnimationFrame(frame);

    return () => {
      window.cancelAnimationFrame(rafId);
      pendingTimeouts.forEach((id) => window.clearTimeout(id));
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointerdown', handlePointerDown);
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, [mode]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="fixed inset-0 w-full h-full pointer-events-none theme-fx-canvas"
    />
  );
};
