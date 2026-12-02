import React, { useEffect, useRef, useState } from 'react';

export const CustomCursor: React.FC = () => {
  const dotRef = useRef<HTMLDivElement | null>(null);
  const ringRef = useRef<HTMLDivElement | null>(null);
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!finePointer || reducedMotion) {
      setEnabled(false);
      return;
    }
    setEnabled(true);

    let mouseX = -100;
    let mouseY = -100;
    let ringX = -100;
    let ringY = -100;
    let isHovering = false;
    let isPressed = false;
    let rafId = 0;

    const onMove = (e: MouseEvent) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
      const target = e.target as HTMLElement | null;
      isHovering = Boolean(
        target?.closest('a, button, input, select, textarea, [data-cursor="interactive"]')
      );
    };

    const onDown = () => {
      isPressed = true;
    };

    const onUp = () => {
      isPressed = false;
    };

    const render = () => {
      ringX += (mouseX - ringX) * 0.2;
      ringY += (mouseY - ringY) * 0.2;

      if (dotRef.current) {
        const dotScale = isPressed ? 0.75 : isHovering ? 1.3 : 1;
        dotRef.current.style.transform = `translate3d(${mouseX}px, ${mouseY}px, 0) translate(-50%, -50%) scale(${dotScale})`;
      }

      if (ringRef.current) {
        const ringScale = isPressed ? 0.85 : isHovering ? 1.55 : 1;
        ringRef.current.style.transform = `translate3d(${ringX}px, ${ringY}px, 0) translate(-50%, -50%) scale(${ringScale})`;
        ringRef.current.style.borderColor = isHovering
          ? 'rgba(191, 234, 255, 0.85)'
          : 'rgba(0, 140, 255, 0.55)';
      }

      rafId = window.requestAnimationFrame(render);
    };

    window.addEventListener('mousemove', onMove, { passive: true });
    window.addEventListener('mousedown', onDown);
    window.addEventListener('mouseup', onUp);
    rafId = window.requestAnimationFrame(render);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mousedown', onDown);
      window.removeEventListener('mouseup', onUp);
    };
  }, []);

  if (!enabled) return null;

  return (
    <div className="pointer-events-none fixed inset-0 z-[9999]" aria-hidden="true">
      <div
        ref={ringRef}
        className="fixed left-0 top-0 h-8 w-8 rounded-full border border-[#008CFF]/55 bg-[#008CFF]/5 shadow-[0_0_18px_rgba(0,140,255,0.28)] transition-[border-color] duration-150 will-change-transform"
      />
      <div
        ref={dotRef}
        className="fixed left-0 top-0 h-1.5 w-1.5 rounded-full bg-[#009DFF]/85 shadow-[0_0_10px_rgba(0,157,255,0.85)] will-change-transform"
      />
    </div>
  );
};

interface MagneticButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  children: React.ReactNode;
}

export const MagneticButton: React.FC<MagneticButtonProps> = ({
  children,
  className = '',
  onMouseMove,
  onMouseLeave,
  ...rest
}) => {
  const innerRef = useRef<HTMLSpanElement | null>(null);

  const handleMove = (e: React.MouseEvent<HTMLButtonElement>) => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    if (!reduced && fine && innerRef.current) {
      const rect = e.currentTarget.getBoundingClientRect();
      if (rect.width <= 280) {
        const dx = Math.max(-4, Math.min(4, (e.clientX - (rect.left + rect.width / 2)) * 0.08));
        const dy = Math.max(-4, Math.min(4, (e.clientY - (rect.top + rect.height / 2)) * 0.08));
        innerRef.current.style.transform = `translate3d(${dx}px, ${dy}px, 0)`;
      }
    }
    onMouseMove?.(e);
  };

  const handleLeave = (e: React.MouseEvent<HTMLButtonElement>) => {
    if (innerRef.current) {
      innerRef.current.style.transform = 'translate3d(0px, 0px, 0)';
    }
    onMouseLeave?.(e);
  };

  return (
    <button
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
      className={className}
      {...rest}
    >
      <span
        ref={innerRef}
        className="inline-flex items-center justify-center gap-2 transition-transform duration-150 ease-out"
      >
        {children}
      </span>
    </button>
  );
};
