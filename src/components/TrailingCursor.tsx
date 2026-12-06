import React, { memo, useEffect, useRef, useState } from 'react';
import { shouldCursorSleep } from '../utils/perfUtils';
import type { ThemeMode } from '../utils/themeUtils';

interface TrailingCursorProps {
  theme: ThemeMode;
}

const DOT_CONFIG = [
  { color: '#4285F4', stiffness: 0.24, baseSize: 8, angleOffset: 0 },
  { color: '#EA4335', stiffness: 0.18, baseSize: 7, angleOffset: Math.PI / 2 },
  { color: '#FBBC04', stiffness: 0.14, baseSize: 6.5, angleOffset: Math.PI },
  { color: '#34A853', stiffness: 0.11, baseSize: 6, angleOffset: (3 * Math.PI) / 2 },
] as const;

const INTERACTIVE_SELECTOR =
  'a, button, input, select, textarea, [role="button"], [data-interactive="true"]';

export const TrailingCursor: React.FC<TrailingCursorProps> = memo(({ theme }) => {
  const [enabled, setEnabled] = useState(false);
  const dotRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const ringRef = useRef<HTMLSpanElement | null>(null);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const isCoarsePointer = window.matchMedia('(pointer: coarse)').matches;
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (isCoarsePointer || prefersReducedMotion) {
      setEnabled(false);
      return;
    }
    setEnabled(true);

    const target = { x: -120, y: -120 };
    let visible = false;
    let hoveringInteractive = false;
    let orbitPhase = 0;
    let rafId = 0;

    const positions = DOT_CONFIG.map(() => ({ x: -120, y: -120 }));
    const ringPos = { x: -120, y: -120 };

    const hideVisuals = () => {
      if (ringRef.current) {
        ringRef.current.style.opacity = '0';
      }
      for (let i = 0; i < DOT_CONFIG.length; i++) {
        const el = dotRefs.current[i];
        if (el) el.style.opacity = '0';
      }
    };

    const stopLoop = () => {
      if (rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
    };

    const tick = () => {
      rafId = 0;
      if (document.hidden || !visible) {
        hideVisuals();
        return;
      }

      orbitPhase += hoveringInteractive ? 0.055 : 0.015;

      const ringDx = target.x - ringPos.x;
      const ringDy = target.y - ringPos.y;
      ringPos.x += ringDx * 0.22;
      ringPos.y += ringDy * 0.22;
      let maxDeltaPx = Math.hypot(ringDx, ringDy);

      if (ringRef.current) {
        const ringScale = hoveringInteractive ? 1 : 0.55;
        ringRef.current.style.opacity = hoveringInteractive ? '0.9' : '0';
        ringRef.current.style.transform = `translate3d(${ringPos.x.toFixed(1)}px, ${ringPos.y.toFixed(1)}px, 0) translate(-50%, -50%) scale(${ringScale})`;
      }

      DOT_CONFIG.forEach((cfg, idx) => {
        const pos = positions[idx];
        const orbitRadius = hoveringInteractive ? 18 : 0;
        const desiredX = hoveringInteractive
          ? target.x + Math.cos(orbitPhase + cfg.angleOffset) * orbitRadius
          : idx === 0
          ? target.x
          : positions[idx - 1].x;
        const desiredY = hoveringInteractive
          ? target.y + Math.sin(orbitPhase + cfg.angleOffset) * orbitRadius
          : idx === 0
          ? target.y
          : positions[idx - 1].y;

        const dx = desiredX - pos.x;
        const dy = desiredY - pos.y;
        const dist = Math.hypot(dx, dy);
        if (dist > maxDeltaPx) maxDeltaPx = dist;

        pos.x += dx * cfg.stiffness;
        pos.y += dy * cfg.stiffness;

        const el = dotRefs.current[idx];
        if (el) {
          const scale = hoveringInteractive ? 1.15 : 1;
          el.style.opacity = '0.92';
          el.style.transform = `translate3d(${pos.x.toFixed(1)}px, ${pos.y.toFixed(1)}px, 0) translate(-50%, -50%) scale(${scale})`;
        }
      });

      if (
        !shouldCursorSleep({
          visible,
          hoveringInteractive,
          documentHidden: document.hidden,
          maxDeltaPx,
        })
      ) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const wakeLoop = () => {
      if (!rafId && !document.hidden && visible) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const handleMove = (event: PointerEvent) => {
      if (event.pointerType === 'touch') return;
      target.x = event.clientX;
      target.y = event.clientY;
      if (!visible) {
        visible = true;
        positions.forEach((p) => {
          p.x = target.x;
          p.y = target.y;
        });
        ringPos.x = target.x;
        ringPos.y = target.y;
      }
      wakeLoop();
    };

    const handleOver = (event: PointerEvent) => {
      if (event.pointerType === 'touch') return;
      const el = event.target as HTMLElement | null;
      const nextInteractive = Boolean(el && el.closest(INTERACTIVE_SELECTOR));
      if (nextInteractive !== hoveringInteractive) {
        hoveringInteractive = nextInteractive;
        if (visible) wakeLoop();
      }
    };

    const handleLeave = () => {
      visible = false;
      hoveringInteractive = false;
      stopLoop();
      hideVisuals();
    };

    const handleVisibilityChange = () => {
      if (document.hidden) {
        stopLoop();
      } else if (visible) {
        wakeLoop();
      }
    };

    window.addEventListener('pointermove', handleMove, { passive: true });
    document.addEventListener('pointerover', handleOver, { passive: true });
    document.addEventListener('pointerleave', handleLeave);
    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      stopLoop();
      window.removeEventListener('pointermove', handleMove);
      document.removeEventListener('pointerover', handleOver);
      document.removeEventListener('pointerleave', handleLeave);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, []);

  if (!enabled) return null;

  return (
    <div
      className="pointer-events-none fixed inset-0 z-[70] overflow-hidden"
      aria-hidden="true"
    >
      <span
        ref={ringRef}
        className={`fixed left-0 top-0 h-10 w-10 rounded-full border transition-opacity duration-200 ${
          theme === 'dark'
            ? 'border-[#4285F4]/50 bg-[#4285F4]/10 shadow-[0_0_24px_rgba(66,133,244,0.35)]'
            : 'border-[#4285F4]/35 bg-[#4285F4]/5'
        }`}
        style={{ opacity: 0, willChange: 'transform, opacity' }}
      />
      {DOT_CONFIG.map((dot, idx) => (
        <span
          key={dot.color}
          ref={(el) => {
            dotRefs.current[idx] = el;
          }}
          className="fixed left-0 top-0 rounded-full transition-opacity duration-200"
          style={{
            width: `${dot.baseSize}px`,
            height: `${dot.baseSize}px`,
            backgroundColor: dot.color,
            opacity: 0,
            boxShadow:
              theme === 'dark'
                ? `0 0 12px ${dot.color}aa, 0 0 4px ${dot.color}`
                : `0 2px 6px ${dot.color}40`,
            willChange: 'transform, opacity',
          }}
        />
      ))}
    </div>
  );
});
TrailingCursor.displayName = 'TrailingCursor';
