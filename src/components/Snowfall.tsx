import React, { useEffect, useRef } from 'react';
import { ThemeMode } from '../types/game';

interface SnowfallProps {
  enabled: boolean;
  theme: ThemeMode;
}

interface Flake {
  x: number;
  y: number;
  radius: number;
  speedY: number;
  speedX: number;
  driftPhase: number;
  driftAmp: number;
  opacity: number;
}

export const Snowfall: React.FC<SnowfallProps> = ({ enabled, theme }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    if (!enabled || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      return;
    }

    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    const flakeCount = width < 640 ? 28 : 48;
    const flakes: Flake[] = Array.from({ length: flakeCount }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      radius: 1.2 + Math.random() * 2.4,
      speedY: 0.35 + Math.random() * 0.75,
      speedX: (Math.random() - 0.5) * 0.25,
      driftPhase: Math.random() * Math.PI * 2,
      driftAmp: 0.2 + Math.random() * 0.45,
      opacity: theme === 'dark' ? 0.22 + Math.random() * 0.38 : 0.45 + Math.random() * 0.45,
    }));

    let rafId = 0;
    let tick = 0;

    const draw = () => {
      tick += 0.01;
      ctx.clearRect(0, 0, width, height);

      for (const f of flakes) {
        f.y += f.speedY;
        f.x += f.speedX + Math.sin(tick + f.driftPhase) * f.driftAmp;

        if (f.y > height + 8) {
          f.y = -8;
          f.x = Math.random() * width;
        }
        if (f.x > width + 8) f.x = -8;
        if (f.x < -8) f.x = width + 8;

        ctx.beginPath();
        ctx.arc(f.x, f.y, f.radius, 0, Math.PI * 2);
        if (theme === 'dark') {
          ctx.fillStyle = `rgba(226, 238, 252, ${f.opacity})`;
        } else {
          // Subtle frost-tinted snow visible on alabaster-ice light canvas
          ctx.fillStyle = `rgba(148, 175, 206, ${f.opacity * 0.55})`;
        }
        ctx.fill();
      }

      rafId = requestAnimationFrame(draw);
    };

    window.addEventListener('resize', resize);
    rafId = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, [enabled, theme]);

  if (!enabled) return null;

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0"
    />
  );
};
