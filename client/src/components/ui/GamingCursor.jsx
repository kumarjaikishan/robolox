import { useEffect, useRef, useState } from 'react';

export function GamingCursor() {
  const ringRef = useRef(null);
  const dotRef = useRef(null);
  const [enabled, setEnabled] = useState(false);
  const [active, setActive] = useState(false);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const isFinePointer = window.matchMedia('(pointer: fine)').matches;
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!isFinePointer || prefersReduced) return;

    setEnabled(true);

    let mouseX = -100;
    let mouseY = -100;
    let ringX = -100;
    let ringY = -100;
    let rafId = null;

    const onMouseMove = (e) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
      setVisible(true);

      if (dotRef.current) {
        dotRef.current.style.transform = `translate3d(${mouseX}px, ${mouseY}px, 0)`;
      }

      const target = e.target;
      const isInteractive = Boolean(
        target?.closest?.('a, button, input, select, textarea, [role="button"]')
      );
      setActive(isInteractive);
    };

    const onMouseLeave = () => setVisible(false);

    const animate = () => {
      ringX += (mouseX - ringX) * 0.18;
      ringY += (mouseY - ringY) * 0.18;

      if (ringRef.current) {
        ringRef.current.style.transform = `translate3d(${ringX}px, ${ringY}px, 0)`;
      }

      rafId = requestAnimationFrame(animate);
    };

    window.addEventListener('mousemove', onMouseMove, { passive: true });
    document.addEventListener('mouseleave', onMouseLeave);
    rafId = requestAnimationFrame(animate);

    return () => {
      window.removeEventListener('mousemove', onMouseMove);
      document.removeEventListener('mouseleave', onMouseLeave);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, []);

  if (!enabled) return null;

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none fixed inset-0 z-[9999] transition-opacity duration-200 ${
        visible ? 'opacity-100' : 'opacity-0'
      }`}
    >
      {/* Smooth trailing gaming HUD ring */}
      <div
        ref={ringRef}
        className="fixed top-0 left-0 -ml-4 -mt-4 will-change-transform"
      >
        <div
          className={`h-8 w-8 rounded-full border transition-all duration-150 ${
            active
              ? 'scale-125 border-rose-400 bg-rose-500/15 shadow-[0_0_16px_rgba(225,29,72,0.45)]'
              : 'scale-100 border-rose-500/60 bg-rose-500/5 shadow-[0_0_10px_rgba(225,29,72,0.2)]'
          }`}
        />
      </div>

      {/* Crisp center reticle dot */}
      <div
        ref={dotRef}
        className="fixed top-0 left-0 -ml-1 -mt-1 will-change-transform"
      >
        <div
          className={`h-2 w-2 rounded-full transition-transform duration-150 ${
            active ? 'scale-75 bg-rose-300' : 'scale-100 bg-rose-500'
          }`}
        />
      </div>
    </div>
  );
}
