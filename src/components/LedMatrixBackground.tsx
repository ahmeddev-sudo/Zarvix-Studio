import React, { useEffect, useRef } from 'react';

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
}

export const LedMatrixBackground: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let animationId = 0;
    let width = 0;
    let height = 0;
    let dpr = 1;
    let particles: Particle[] = [];
    const baseCanvas = document.createElement('canvas');
    const baseCtx = baseCanvas.getContext('2d');

    const renderBaseLayer = (w: number, h: number, scale: number) => {
      if (!baseCtx) return;
      const isMobile = w < 768;
      const spacing = isMobile ? 26 : 22;
      const dotSize = isMobile ? 2.2 : 2.5;

      baseCanvas.width = Math.floor(w * scale);
      baseCanvas.height = Math.floor(h * scale);
      baseCtx.setTransform(scale, 0, 0, scale, 0, 0);

      // Deep black & midnight navy base radial gradient
      const bgGrad = baseCtx.createRadialGradient(
        w * 0.52,
        h * 0.35,
        0,
        w * 0.5,
        h * 0.5,
        Math.max(w, h) * 0.85
      );
      bgGrad.addColorStop(0, '#071426');
      bgGrad.addColorStop(0.55, '#04070D');
      bgGrad.addColorStop(1, '#020305');
      baseCtx.fillStyle = bgGrad;
      baseCtx.fillRect(0, 0, w, h);

      // Subtle curved perspective grid lines inspired by the reference video
      baseCtx.strokeStyle = 'rgba(0, 140, 255, 0.065)';
      baseCtx.lineWidth = 1;
      const curveCols = isMobile ? 7 : 12;
      baseCtx.beginPath();
      for (let i = 0; i <= curveCols; i++) {
        const ratio = i / curveCols;
        const xTop = ratio * w;
        const bend = (ratio - 0.5) * w * 0.18;
        baseCtx.moveTo(xTop, 0);
        baseCtx.quadraticCurveTo(w * 0.5 + bend * 0.65, h * 0.5, xTop, h);
      }
      const curveRows = isMobile ? 5 : 8;
      for (let j = 1; j < curveRows; j++) {
        const ratio = j / curveRows;
        const yEdge = ratio * h;
        const bendY = (ratio - 0.5) * h * 0.14;
        baseCtx.moveTo(0, yEdge);
        baseCtx.quadraticCurveTo(w * 0.5, yEdge - bendY, w, yEdge);
      }
      baseCtx.stroke();

      // Batch all ambient dark-blue LED matrix dots in a single path fill
      baseCtx.fillStyle = 'rgba(20, 48, 86, 0.28)';
      baseCtx.beginPath();
      const cols = Math.ceil(w / spacing) + 1;
      const rows = Math.ceil(h / spacing) + 1;
      const half = dotSize / 2;
      for (let row = 0; row < rows; row++) {
        const y = row * spacing;
        for (let col = 0; col < cols; col++) {
          const x = col * spacing;
          baseCtx.rect(x - half, y - half, dotSize, dotSize);
        }
      }
      baseCtx.fill();
    };

    const setup = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      const isMobile = width < 768;
      dpr = Math.min(window.devicePixelRatio || 1, isMobile ? 1 : 1.1);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      renderBaseLayer(width, height, dpr);

      const particleCount = isMobile ? 12 : 20;
      particles = Array.from({ length: particleCount }, (_, idx) => ({
        x: (idx * 173) % Math.max(width, 1),
        y: (idx * 251) % Math.max(height, 1),
        vx: ((idx % 5) - 2) * 0.14,
        vy: -0.16 - (idx % 3) * 0.08,
        size: (idx % 2) + 1.2,
        alpha: 0.28 + (idx % 4) * 0.12,
      }));
    };

    setup();
    window.addEventListener('resize', setup);

    const drawFrame = (timeMs: number) => {
      const t = timeMs * 0.00055;
      const isMobile = width < 768;
      const spacing = isMobile ? 28 : 24;

      // Blit cached static LED grid & curved perspective lines
      ctx.drawImage(baseCanvas, 0, 0, width, height);

      const cols = Math.ceil(width / spacing) + 1;
      const rows = Math.ceil(height / spacing) + 1;

      const lowPts: number[] = [];
      const midPts: number[] = [];
      const hotPts: number[] = [];

      for (let row = 0; row < rows; row++) {
        const y = row * spacing;
        const ny = y / Math.max(height, 1);

        for (let col = 0; col < cols; col++) {
          const x = col * spacing;
          const nx = x / Math.max(width, 1);

          const wave1Center = 0.28 + Math.sin(nx * 3.1 + t * 0.9) * 0.14 + (1 - nx) * 0.42;
          const wave2Center = 0.72 + Math.cos(nx * 2.6 - t * 0.7) * 0.12 - nx * 0.35;

          const band1 = Math.max(0, 1 - Math.abs(ny - wave1Center) / 0.14);
          const band2 = Math.max(0, 1 - Math.abs(ny - wave2Center) / 0.11);

          if (band1 === 0 && band2 === 0) continue;

          const pulse = 0.5 + 0.5 * Math.sin(nx * 6 - t * 2.4 + ny * 2);
          const energy = Math.min(1, band1 * band1 * (0.65 + 0.35 * pulse) + band2 * band2 * 0.65);

          if (energy > 0.7) {
            hotPts.push(x, y);
          } else if (energy > 0.35) {
            midPts.push(x, y);
          } else if (energy > 0.08) {
            lowPts.push(x, y);
          }
        }
      }

      // Draw luminous buckets in 3 batched fill passes
      ctx.fillStyle = 'rgba(0, 140, 255, 0.36)';
      ctx.beginPath();
      for (let i = 0; i < lowPts.length; i += 2) {
        ctx.rect(lowPts[i] - 1.2, lowPts[i + 1] - 1.2, 2.4, 2.4);
      }
      ctx.fill();

      ctx.fillStyle = 'rgba(0, 157, 255, 0.72)';
      ctx.beginPath();
      for (let i = 0; i < midPts.length; i += 2) {
        ctx.rect(midPts[i] - 1.4, midPts[i + 1] - 1.4, 2.8, 2.8);
      }
      ctx.fill();

      ctx.fillStyle = 'rgba(215, 242, 255, 0.88)';
      ctx.beginPath();
      for (let i = 0; i < hotPts.length; i += 2) {
        ctx.rect(hotPts[i] - 1.6, hotPts[i + 1] - 1.6, 3.2, 3.2);
      }
      ctx.fill();

      // Subtle glowing ambient particles
      ctx.fillStyle = 'rgba(191, 234, 255, 0.45)';
      ctx.beginPath();
      for (const p of particles) {
        if (!prefersReducedMotion) {
          p.x += p.vx;
          p.y += p.vy;
          if (p.y < -10) p.y = height + 10;
          if (p.x < -10) p.x = width + 10;
          if (p.x > width + 10) p.x = -10;
        }
        ctx.rect(p.x - p.size / 2, p.y - p.size / 2, p.size, p.size);
      }
      ctx.fill();
    };

    if (prefersReducedMotion) {
      drawFrame(1800);
      return () => {
        window.removeEventListener('resize', setup);
      };
    }

    let lastDraw = 0;
    const loop = (now: number) => {
      if (!document.hidden && now - lastDraw >= 66) {
        drawFrame(now);
        lastDraw = now;
      }
      animationId = window.requestAnimationFrame(loop);
    };
    animationId = window.requestAnimationFrame(loop);

    return () => {
      window.cancelAnimationFrame(animationId);
      window.removeEventListener('resize', setup);
    };
  }, []);

  return (
    <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden" aria-hidden="true">
      <canvas ref={canvasRef} data-testid="led-matrix-canvas" className="block h-full w-full opacity-80" />
      <div className="absolute inset-0 bg-gradient-to-b from-[#020305]/45 via-[#020305]/25 to-[#020305]/80" />
    </div>
  );
};
