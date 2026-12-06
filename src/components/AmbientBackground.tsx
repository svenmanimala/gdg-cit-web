import React, { memo, useEffect, useRef } from 'react';

/**
 * Ambient background layer optimized for 60fps desktop & mobile compositing:
 * - Static 20px geometric dot matrix (zero per-scroll-frame repaint)
 * - Static soft radial-gradient Google-color studio washes (zero continuous 600px overdraw)
 * - Subtle concentric orbit rings in the upper fold that automatically pause once scrolled past
 *   or when the browser tab is hidden
 */
export const AmbientBackground: React.FC = memo(() => {
  const orbitWrapRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    let rafId = 0;

    const syncOrbitPause = () => {
      rafId = 0;
      const el = orbitWrapRef.current;
      if (!el) return;
      const shouldPause = document.hidden || window.scrollY > window.innerHeight * 1.15;
      el.classList.toggle('ambient-paused', shouldPause);
    };

    const scheduleSync = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(syncOrbitPause);
      }
    };

    syncOrbitPause();
    window.addEventListener('scroll', scheduleSync, { passive: true });
    document.addEventListener('visibilitychange', syncOrbitPause);

    return () => {
      window.removeEventListener('scroll', scheduleSync);
      document.removeEventListener('visibilitychange', syncOrbitPause);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <div
      className="pointer-events-none fixed inset-0 -z-10 overflow-hidden"
      aria-hidden="true"
    >
      {/* Clean static 20px geometric dot matrix */}
      <div className="dot-matrix-bg absolute inset-0 opacity-75 dark:opacity-55" />

      {/* Soft static Google-tinted radial washes (zero continuous GPU layer repaint) */}
      <div
        className="absolute -top-44 -left-40 h-[620px] w-[620px] rounded-full opacity-100 dark:opacity-65"
        style={{
          background:
            'radial-gradient(circle, rgba(66,133,244,0.11) 0%, rgba(66,133,244,0.04) 40%, rgba(66,133,244,0) 70%)',
        }}
      />
      <div
        className="absolute top-[12%] -right-44 h-[600px] w-[600px] rounded-full opacity-100 dark:opacity-60"
        style={{
          background:
            'radial-gradient(circle, rgba(52,168,83,0.10) 0%, rgba(52,168,83,0.035) 40%, rgba(52,168,83,0) 70%)',
        }}
      />
      <div
        className="absolute top-[48%] -left-44 h-[560px] w-[560px] rounded-full opacity-100 dark:opacity-55"
        style={{
          background:
            'radial-gradient(circle, rgba(251,188,4,0.11) 0%, rgba(251,188,4,0.04) 40%, rgba(251,188,4,0) 70%)',
        }}
      />
      <div
        className="absolute bottom-[0%] right-[-4%] h-[580px] w-[580px] rounded-full opacity-100 dark:opacity-65"
        style={{
          background:
            'radial-gradient(circle, rgba(234,67,53,0.09) 0%, rgba(234,67,53,0.035) 40%, rgba(234,67,53,0) 70%)',
        }}
      />

      {/* Subtle concentric orbit rings behind hero / upper canvas (auto-pauses below hero fold) */}
      <div
        ref={orbitWrapRef}
        className="absolute -right-40 top-24 h-[620px] w-[620px] opacity-35 dark:opacity-20"
      >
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
