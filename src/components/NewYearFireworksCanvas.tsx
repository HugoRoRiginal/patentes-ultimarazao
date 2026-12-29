import React, { useEffect, useRef } from 'react';

export const LAUNCH_FIREWORK_EVENT = 'postospt:launch-firework';

export function triggerFireworkSalvo(count = 3): void {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(new CustomEvent<number>(LAUNCH_FIREWORK_EVENT, { detail: count }));
}

interface Rocket {
  x: number;
  y: number;
  vx: number;
  vy: number;
  targetY: number;
  color: string;
  trail: { x: number; y: number }[];
}

interface Spark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  alpha: number;
  decay: number;
  size: number;
  color: string;
  drag: number;
  gravity: number;
}

const PALETTE = [
  '#FFE28A', // bright champagne gold
  '#F5C451', // rich gold
  '#FFF5D6', // crisp white spark
  '#FF9B54', // warm amber
  '#F25F5C', // ruby burst
  '#80BFFF', // midnight sapphire glint
];

export const NewYearFireworksCanvas: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const handleResize = () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };
    window.addEventListener('resize', handleResize);

    const rockets: Rocket[] = [];
    const sparks: Spark[] = [];

    const spawnRocket = (customX?: number) => {
      const margin = width * 0.1;
      const x = customX ?? margin + Math.random() * (width - margin * 2);
      const targetY = height * (0.12 + Math.random() * 0.34);
      const color = PALETTE[Math.floor(Math.random() * PALETTE.length)];
      const speed = 7.5 + Math.random() * 3.8;
      rockets.push({
        x,
        y: height + 10,
        vx: (Math.random() - 0.5) * 1.6,
        vy: -speed,
        targetY,
        color,
        trail: [],
      });
    };

    const explode = (x: number, y: number, primaryColor: string) => {
      const secondaryColor = PALETTE[Math.floor(Math.random() * PALETTE.length)];
      const count = width < 640 ? 38 : 60;
      const isWillow = Math.random() < 0.45;
      for (let i = 0; i < count; i++) {
        const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.18;
        const speed = (isWillow ? 1.8 : 2.4) + Math.random() * (isWillow ? 2.6 : 4.2);
        sparks.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          alpha: 1,
          decay: (isWillow ? 0.0085 : 0.013) + Math.random() * 0.009,
          size: (isWillow ? 1.6 : 1.9) + Math.random() * 1.4,
          color: Math.random() < 0.7 ? primaryColor : secondaryColor,
          drag: isWillow ? 0.962 : 0.948,
          gravity: isWillow ? 0.055 : 0.072,
        });
      }
      // Subtle crisp center flash sparks
      for (let i = 0; i < 10; i++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = 0.6 + Math.random() * 1.8;
        sparks.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          alpha: 1,
          decay: 0.025 + Math.random() * 0.015,
          size: 2.2,
          color: '#FFF9E6',
          drag: 0.94,
          gravity: 0.02,
        });
      }
    };

    const handleLaunchEvent = (event: Event) => {
      const custom = event as CustomEvent<number>;
      const count = Math.min(6, Math.max(1, Number(custom.detail) || 3));
      for (let i = 0; i < count; i++) {
        window.setTimeout(() => spawnRocket(), i * 180);
      }
    };
    window.addEventListener(LAUNCH_FIREWORK_EVENT, handleLaunchEvent);

    // Opening festive salvo
    spawnRocket(width * 0.28);
    const openT1 = window.setTimeout(() => spawnRocket(width * 0.72), 260);
    const openT2 = window.setTimeout(() => spawnRocket(width * 0.5), 520);

    let lastAuto = performance.now();
    let nextDelay = 1600;
    let rafId = 0;

    const frame = (now: number) => {
      ctx.clearRect(0, 0, width, height);

      if (now - lastAuto > nextDelay && rockets.length < 4 && sparks.length < 320) {
        spawnRocket();
        if (Math.random() < 0.32) {
          window.setTimeout(() => spawnRocket(), 220);
        }
        lastAuto = now;
        nextDelay = 1200 + Math.random() * 1500;
      }

      // Update & draw rockets
      for (let i = rockets.length - 1; i >= 0; i--) {
        const r = rockets[i];
        r.trail.push({ x: r.x, y: r.y });
        if (r.trail.length > 10) r.trail.shift();

        r.x += r.vx;
        r.y += r.vy;
        r.vy *= 0.988;

        for (let t = 0; t < r.trail.length; t++) {
          const p = r.trail[t];
          const ratio = (t + 1) / r.trail.length;
          ctx.beginPath();
          ctx.arc(p.x, p.y, 1.8 * ratio, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(255, 224, 140, ${ratio * 0.65})`;
          ctx.fill();
        }

        ctx.beginPath();
        ctx.arc(r.x, r.y, 2.5, 0, Math.PI * 2);
        ctx.fillStyle = '#FFF7DB';
        ctx.fill();

        if (r.y <= r.targetY || r.vy > -1.2) {
          explode(r.x, r.y, r.color);
          rockets.splice(i, 1);
        }
      }

      // Update & draw burst sparks
      for (let i = sparks.length - 1; i >= 0; i--) {
        const s = sparks[i];
        s.vx *= s.drag;
        s.vy = s.vy * s.drag + s.gravity;
        s.x += s.vx;
        s.y += s.vy;
        s.alpha -= s.decay;

        if (s.alpha <= 0.02) {
          sparks.splice(i, 1);
          continue;
        }

        ctx.globalAlpha = Math.max(0, s.alpha);
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.size, 0, Math.PI * 2);
        ctx.fillStyle = s.color;
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      rafId = window.requestAnimationFrame(frame);
    };

    rafId = window.requestAnimationFrame(frame);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.clearTimeout(openT1);
      window.clearTimeout(openT2);
      window.removeEventListener('resize', handleResize);
      window.removeEventListener(LAUNCH_FIREWORK_EVENT, handleLaunchEvent);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="fixed inset-0 w-full h-full pointer-events-none"
    />
  );
};
