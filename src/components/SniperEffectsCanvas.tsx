import React, { useEffect, useRef } from 'react';

interface Spore {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
  phase: number;
  speed: number;
  hue: 'gold' | 'emerald' | 'ivory';
  depth: number;
}

interface BokehOrb {
  x: number;
  y: number;
  radius: number;
  vx: number;
  vy: number;
  alpha: number;
  phase: number;
  color: string;
}

interface MistWisp {
  x: number;
  y: number;
  width: number;
  height: number;
  speed: number;
  alpha: number;
}

interface TapPulse {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  alpha: number;
}

interface SniperTracer {
  x: number;
  y: number;
  vx: number;
  vy: number;
  length: number;
  life: number;
  maxLife: number;
}

function shouldReduceMotion(): boolean {
  if (typeof window === 'undefined') return true;
  if (document.documentElement.getAttribute('data-reduced-motion') === 'on') return true;
  return Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches);
}

export const SniperEffectsCanvas: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || shouldReduceMotion()) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    let width = window.innerWidth;
    let height = window.innerHeight;

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    const isMobile = width < 640;
    const sporeCount = isMobile ? 30 : 48;
    const bokehCount = isMobile ? 6 : 10;
    const mistCount = isMobile ? 3 : 4;

    const spores: Spore[] = Array.from({ length: sporeCount }, () => {
      const roll = Math.random();
      const hue: Spore['hue'] = roll < 0.48 ? 'gold' : roll < 0.82 ? 'emerald' : 'ivory';
      const depth = 0.4 + Math.random() * 0.9;
      return {
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (0.14 + Math.random() * 0.28) * depth,
        vy: -(0.10 + Math.random() * 0.24) * depth,
        size: (0.85 + Math.random() * 1.9) * depth,
        alpha: 0.22 + Math.random() * 0.56,
        phase: Math.random() * Math.PI * 2,
        speed: 0.012 + Math.random() * 0.024,
        hue,
        depth,
      };
    });

    const bokehColors = [
      'rgba(116, 198, 134, ',
      'rgba(232, 198, 106, ',
      'rgba(78, 158, 108, ',
      'rgba(182, 232, 190, ',
    ];
    const bokeh: BokehOrb[] = Array.from({ length: bokehCount }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      radius: (isMobile ? 28 : 42) + Math.random() * (isMobile ? 54 : 84),
      vx: (Math.random() - 0.5) * 0.14,
      vy: (Math.random() - 0.5) * 0.10 - 0.04,
      alpha: 0.035 + Math.random() * 0.055,
      phase: Math.random() * Math.PI * 2,
      color: bokehColors[Math.floor(Math.random() * bokehColors.length)],
    }));

    const mists: MistWisp[] = Array.from({ length: mistCount }, (_, idx) => ({
      x: (idx / mistCount) * width * 1.2 - width * 0.2,
      y: height * (0.48 + idx * 0.14 + (Math.random() - 0.5) * 0.06),
      width: width * (0.55 + Math.random() * 0.4),
      height: height * (0.14 + Math.random() * 0.12),
      speed: 0.16 + Math.random() * 0.16,
      alpha: 0.04 + Math.random() * 0.035,
    }));

    const pulses: TapPulse[] = [];
    const tracers: SniperTracer[] = [];
    let nextTracerAt = performance.now() + 1800 + Math.random() * 2200;
    let pointerX = -9999;
    let pointerY = -9999;

    const spawnTracer = () => {
      const fromLeft = Math.random() < 0.55;
      const startX = fromLeft ? -50 : width + 50;
      const startY = height * (0.14 + Math.random() * 0.62);
      const angle = fromLeft
        ? (Math.random() - 0.5) * 0.22
        : Math.PI + (Math.random() - 0.5) * 0.22;
      const speed = 24 + Math.random() * 12;
      tracers.push({
        x: startX,
        y: startY,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        length: 120 + Math.random() * 90,
        life: 0,
        maxLife: Math.ceil((width + 260) / speed) + 10,
      });
    };

    const handlePointerMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      pointerX = e.clientX;
      pointerY = e.clientY;
    };

    const handlePointerDown = (e: PointerEvent) => {
      if (pulses.length >= 3) pulses.shift();
      pulses.push({
        x: e.clientX,
        y: e.clientY,
        radius: 6,
        maxRadius: isMobile ? 54 : 72,
        alpha: 0.42,
      });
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

    const drawGodRays = (t: number) => {
      const sway = Math.sin(t * 0.00022) * 0.04;
      const baseAlpha = 0.045 + Math.sin(t * 0.00045) * 0.016;
      ctx.save();
      for (let i = 0; i < 2; i++) {
        const originX = width * (0.76 + i * 0.14 + sway);
        const rayWidth = width * (0.14 + i * 0.06);
        const grad = ctx.createLinearGradient(originX, 0, originX - width * 0.42, height * 0.85);
        grad.addColorStop(0, `rgba(232, 212, 138, ${baseAlpha * (i === 0 ? 1.15 : 0.78)})`);
        grad.addColorStop(0.55, `rgba(116, 198, 134, ${baseAlpha * 0.45})`);
        grad.addColorStop(1, 'rgba(116, 198, 134, 0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.moveTo(originX - rayWidth * 0.3, -20);
        ctx.lineTo(originX + rayWidth * 0.6, -20);
        ctx.lineTo(originX - width * 0.28 + rayWidth * 0.8, height + 20);
        ctx.lineTo(originX - width * 0.56, height + 20);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();
    };

    const frame = (now: number) => {
      if (paused) return;
      const dt = Math.min(2.2, (now - lastTime) / 16.667);
      lastTime = now;

      ctx.clearRect(0, 0, width, height);

      // 1. Diagonal canopy sunlight shafts
      drawGodRays(now);

      // 2. Drifting forest mist wisps
      for (let i = 0; i < mists.length; i++) {
        const m = mists[i];
        m.x += m.speed * dt;
        if (m.x - m.width * 0.5 > width + 40) {
          m.x = -m.width * 0.6;
        }
        const grad = ctx.createRadialGradient(m.x, m.y, m.height * 0.12, m.x, m.y, m.width * 0.55);
        grad.addColorStop(0, `rgba(180, 224, 192, ${m.alpha})`);
        grad.addColorStop(0.55, `rgba(92, 146, 108, ${m.alpha * 0.45})`);
        grad.addColorStop(1, 'rgba(20, 40, 28, 0)');
        ctx.fillStyle = grad;
        ctx.save();
        ctx.translate(m.x, m.y);
        ctx.scale(1, m.height / Math.max(1, m.width));
        ctx.beginPath();
        ctx.arc(0, 0, m.width * 0.55, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // 3. Soft breathing bokeh orbs
      for (let i = 0; i < bokeh.length; i++) {
        const b = bokeh[i];
        b.x += b.vx * dt;
        b.y += b.vy * dt;
        b.phase += 0.008 * dt;

        if (b.x < -b.radius) b.x = width + b.radius;
        if (b.x > width + b.radius) b.x = -b.radius;
        if (b.y < -b.radius) b.y = height + b.radius;
        if (b.y > height + b.radius) b.y = -b.radius;

        const a = b.alpha * (0.65 + 0.35 * Math.sin(b.phase));
        const grad = ctx.createRadialGradient(b.x, b.y, 0, b.x, b.y, b.radius);
        grad.addColorStop(0, `${b.color}${a.toFixed(4)})`);
        grad.addColorStop(0.65, `${b.color}${(a * 0.35).toFixed(4)})`);
        grad.addColorStop(1, `${b.color}0)`);
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(b.x, b.y, b.radius, 0, Math.PI * 2);
        ctx.fill();
      }

      // 4. Floating forest pollen, spores & sunlit dust motes
      for (let i = 0; i < spores.length; i++) {
        const s = spores[i];
        s.phase += s.speed * dt;
        s.x += (s.vx + Math.sin(s.phase * 0.7) * 0.14) * dt;
        s.y += (s.vy + Math.cos(s.phase * 0.55) * 0.08) * dt;

        // Subtle cursor drift on desktop
        if (pointerX > -100) {
          const dx = s.x - pointerX;
          const dy = s.y - pointerY;
          const distSq = dx * dx + dy * dy;
          if (distSq > 1 && distSq < 12000) {
            const push = ((12000 - distSq) / 12000) * 0.45 * s.depth;
            const inv = 1 / Math.sqrt(distSq);
            s.x += dx * inv * push * dt;
            s.y += dy * inv * push * dt;
          }
        }

        if (s.x > width + 16) s.x = -12;
        if (s.x < -16) s.x = width + 12;
        if (s.y < -16) {
          s.y = height + 12;
          s.x = Math.random() * width;
        }
        if (s.y > height + 16) s.y = -12;

        const twinkle = 0.42 + 0.58 * Math.sin(s.phase * 1.4);
        const alpha = s.alpha * twinkle;

        const rgb =
          s.hue === 'gold'
            ? '242, 212, 122'
            : s.hue === 'emerald'
              ? '132, 224, 158'
              : '240, 250, 240';

        // Soft outer halo for larger motes
        if (s.size > 1.7) {
          const glow = ctx.createRadialGradient(s.x, s.y, 0, s.x, s.y, s.size * 3.1);
          glow.addColorStop(0, `rgba(${rgb}, ${(alpha * 0.55).toFixed(3)})`);
          glow.addColorStop(1, `rgba(${rgb}, 0)`);
          ctx.fillStyle = glow;
          ctx.beginPath();
          ctx.arc(s.x, s.y, s.size * 3.1, 0, Math.PI * 2);
          ctx.fill();
        }

        ctx.fillStyle = `rgba(${rgb}, ${alpha.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.size, 0, Math.PI * 2);
        ctx.fill();
      }

      // 5. Supersonic sniper tracer rounds & glowing ballistic vapor trail
      if (now >= nextTracerAt && tracers.length < 2) {
        spawnTracer();
        nextTracerAt = now + 2600 + Math.random() * 3400;
      }

      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      for (let i = tracers.length - 1; i >= 0; i--) {
        const tr = tracers[i];
        tr.life += dt;
        tr.x += tr.vx * dt;
        tr.y += tr.vy * dt;
        if (tr.life >= tr.maxLife || tr.x < -280 || tr.x > width + 280) {
          tracers.splice(i, 1);
          continue;
        }
        const norm = Math.hypot(tr.vx, tr.vy) || 1;
        const tailX = tr.x - (tr.vx / norm) * tr.length;
        const tailY = tr.y - (tr.vy / norm) * tr.length;

        // Faint ballistic vapor streak
        const vapor = ctx.createLinearGradient(tailX - (tr.vx / norm) * 60, tailY - (tr.vy / norm) * 60, tailX, tailY);
        vapor.addColorStop(0, 'rgba(200, 232, 206, 0)');
        vapor.addColorStop(1, 'rgba(218, 240, 222, 0.22)');
        ctx.strokeStyle = vapor;
        ctx.lineWidth = 3.2;
        ctx.beginPath();
        ctx.moveTo(tailX - (tr.vx / norm) * 60, tailY - (tr.vy / norm) * 60);
        ctx.lineTo(tailX, tailY);
        ctx.stroke();

        // Hot golden tracer core
        const grad = ctx.createLinearGradient(tailX, tailY, tr.x, tr.y);
        grad.addColorStop(0, 'rgba(232, 198, 106, 0)');
        grad.addColorStop(0.65, 'rgba(255, 196, 86, 0.68)');
        grad.addColorStop(1, 'rgba(255, 250, 228, 0.98)');
        ctx.strokeStyle = grad;
        ctx.lineWidth = 2.2;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(tailX, tailY);
        ctx.lineTo(tr.x, tr.y);
        ctx.stroke();

        // Glowing projectile tip
        const tip = ctx.createRadialGradient(tr.x, tr.y, 0, tr.x, tr.y, 11);
        tip.addColorStop(0, 'rgba(255, 252, 236, 0.95)');
        tip.addColorStop(0.42, 'rgba(255, 192, 78, 0.58)');
        tip.addColorStop(1, 'rgba(232, 168, 52, 0)');
        ctx.fillStyle = tip;
        ctx.beginPath();
        ctx.arc(tr.x, tr.y, 11, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();

      // 6. Subtle tactical rangefinder tap ring
      for (let i = pulses.length - 1; i >= 0; i--) {
        const p = pulses[i];
        p.radius += 2.2 * dt;
        p.alpha -= 0.015 * dt;
        if (p.alpha <= 0.01 || p.radius >= p.maxRadius) {
          pulses.splice(i, 1);
          continue;
        }
        ctx.save();
        ctx.strokeStyle = `rgba(232, 198, 106, ${p.alpha.toFixed(3)})`;
        ctx.lineWidth = 1.1;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.stroke();

        // Inner micro crosshair ticks
        const tick = 5;
        ctx.strokeStyle = `rgba(124, 226, 158, ${(p.alpha * 0.85).toFixed(3)})`;
        ctx.beginPath();
        ctx.moveTo(p.x - p.radius - tick, p.y);
        ctx.lineTo(p.x - p.radius + 2, p.y);
        ctx.moveTo(p.x + p.radius - 2, p.y);
        ctx.lineTo(p.x + p.radius + tick, p.y);
        ctx.moveTo(p.x, p.y - p.radius - tick);
        ctx.lineTo(p.x, p.y - p.radius + 2);
        ctx.moveTo(p.x, p.y + p.radius - 2);
        ctx.lineTo(p.x, p.y + p.radius + tick);
        ctx.stroke();
        ctx.restore();
      }

      rafId = window.requestAnimationFrame(frame);
    };

    window.addEventListener('resize', resize);
    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    window.addEventListener('pointerdown', handlePointerDown, { passive: true });
    document.addEventListener('visibilitychange', handleVisibility);

    rafId = window.requestAnimationFrame(frame);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerdown', handlePointerDown);
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="fixed inset-0 w-full h-full pointer-events-none sniper-fx-canvas"
    />
  );
};
