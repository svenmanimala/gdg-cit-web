import React, { memo, useEffect, useRef } from 'react';

/**
 * Ambient background layer:
 * - Soft GPU-friendly radial-gradient Google-color orbs (no expensive blur-[110px] filter passes)
 * - Faint 20px geometric dot matrix shifting gently with scroll parallax
 * - Slowly rotating concentric orbit accents that pause when the tab is hidden
 */
export const AmbientBackground: React.FC = memo(() => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const dotGridRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    let rafId = 0;
    const onScroll = () => {
      if (rafId || document.hidden) return;
      rafId = window.requestAnimationFrame(() => {
        if (dotGridRef.current) {
          const offset = (window.scrollY * 0.08) % 200;
          dotGridRef.current.style.transform = `translate3d(0, ${-offset}px, 0)`;
        }
        rafId = 0;
      });
    };

    const onVisibilityChange = () => {
      if (!containerRef.current) return;
      if (document.hidden) {
        containerRef.current.classList.add('ambient-paused');
      } else {
        containerRef.current.classList.remove('ambient-paused');
      }
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    document.addEventListener('visibilitychange', onVisibilityChange);
    return () => {
      window.removeEventListener('scroll', onScroll);
      document.removeEventListener('visibilitychange', onVisibilityChange);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <div
      ref={containerRef}
      className="pointer-events-none fixed inset-0 -z-10 overflow-hidden"
      aria-hidden="true"
    >
      {/* Parallax 20px geometric dot matrix */}
      <div
        ref={dotGridRef}
        className="dot-matrix-bg absolute -inset-y-56 inset-x-0 opacity-75 dark:opacity-55"
        style={{ willChange: 'transform' }}
      />

      {/* Soft drifting Google-tinted orbs rendered via pure radial gradients (zero CSS blur pass) */}
      <div
        className="animate-float-slow absolute -top-44 -left-40 h-[620px] w-[620px] rounded-full opacity-100 dark:opacity-65"
        style={{
          background:
            'radial-gradient(circle, rgba(66,133,244,0.11) 0%, rgba(66,133,244,0.04) 40%, rgba(66,133,244,0) 70%)',
        }}
      />
      <div
        className="animate-float-delayed absolute top-[12%] -right-44 h-[600px] w-[600px] rounded-full opacity-100 dark:opacity-60"
        style={{
          background:
            'radial-gradient(circle, rgba(52,168,83,0.10) 0%, rgba(52,168,83,0.035) 40%, rgba(52,168,83,0) 70%)',
        }}
      />
      <div
        className="animate-float-slow absolute top-[48%] -left-44 h-[560px] w-[560px] rounded-full opacity-100 dark:opacity-55"
        style={{
          background:
            'radial-gradient(circle, rgba(251,188,4,0.11) 0%, rgba(251,188,4,0.04) 40%, rgba(251,188,4,0) 70%)',
        }}
      />
      <div
        className="animate-float-delayed absolute bottom-[0%] right-[-4%] h-[580px] w-[580px] rounded-full opacity-100 dark:opacity-65"
        style={{
          background:
            'radial-gradient(circle, rgba(234,67,53,0.09) 0%, rgba(234,67,53,0.035) 40%, rgba(234,67,53,0) 70%)',
        }}
      />

      {/* Subtle concentric orbit rings behind hero / upper canvas */}
      <div className="absolute -right-40 top-24 h-[620px] w-[620px] opacity-35 dark:opacity-20">
        <div className="animate-orbit-slow relative h-full w-full rounded-full border border-dashed border-[#4285F4]/30 dark:border-[#8AB4F8]/25">
          <span className="absolute -top-1.5 left-1/2 h-3 w-3 -translate-x-1/2 rounded-full bg-[#4285F4]/60" />
          <span className="absolute bottom-12 right-12 h-2.5 w-2.5 rounded-full bg-[#34A853]/60" />
        </div>
        <div className="animate-orbit-reverse absolute inset-16 rounded-full border border-[#E8EAED] dark:border-white/10">
          <span className="absolute left-6 top-1/2 h-2.5 w-2.5 -translate-y-1/2 rounded-full bg-[#FBBC04]/70" />
        </div>
      </div>
    </div>
  );
});
AmbientBackground.displayName = 'AmbientBackground';
