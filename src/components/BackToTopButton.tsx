import React, { memo, useEffect, useRef, useState } from 'react';
import { ArrowUp } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import {
  BACK_TO_TOP_THRESHOLD_PX,
  computeScrollProgressRatio,
  computeScrollRingMetrics,
} from '../utils/scrollUtils';

interface BackToTopButtonProps {
  onScrollTop: () => void;
}

const BUTTON_SIZE = 54;
const RING_RADIUS = 23;
const CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;

export const BackToTopButton: React.FC<BackToTopButtonProps> = memo(
  ({ onScrollTop }) => {
    const [visible, setVisible] = useState(false);
    const buttonRef = useRef<HTMLButtonElement | null>(null);
    const arcRef = useRef<SVGCircleElement | null>(null);
    const latestMetricsRef = useRef({
      strokeDashoffset: CIRCUMFERENCE,
      progressPct: 0,
    });

    const applyMetricsToDom = () => {
      const { strokeDashoffset, progressPct } = latestMetricsRef.current;
      if (arcRef.current) {
        arcRef.current.style.strokeDashoffset = String(strokeDashoffset);
      }
      if (buttonRef.current) {
        buttonRef.current.setAttribute('data-scroll-progress', String(progressPct));
      }
    };

    useEffect(() => {
      let rafId = 0;

      const syncRing = () => {
        rafId = 0;
        const currentY = window.scrollY;
        const doc = document.documentElement;
        const progress = computeScrollProgressRatio(
          currentY,
          doc.scrollHeight,
          window.innerHeight
        );
        const metrics = computeScrollRingMetrics(
          currentY,
          progress,
          RING_RADIUS,
          BACK_TO_TOP_THRESHOLD_PX
        );

        latestMetricsRef.current = {
          strokeDashoffset: metrics.strokeDashoffset,
          progressPct: Math.round(metrics.clampedProgress * 100),
        };
        applyMetricsToDom();
        setVisible((prev) => (prev === metrics.visible ? prev : metrics.visible));
      };

      const scheduleSync = () => {
        if (!rafId) {
          rafId = window.requestAnimationFrame(syncRing);
        }
      };

      syncRing();
      window.addEventListener('scroll', scheduleSync, { passive: true });
      window.addEventListener('resize', scheduleSync, { passive: true });

      return () => {
        window.removeEventListener('scroll', scheduleSync);
        window.removeEventListener('resize', scheduleSync);
        if (rafId) window.cancelAnimationFrame(rafId);
      };
    }, []);

    // Ensure freshly mounted button reflects latest scroll metrics immediately
    useEffect(() => {
      if (visible) {
        applyMetricsToDom();
      }
    }, [visible]);

    return (
      <AnimatePresence>
        {visible && (
          <motion.button
            ref={buttonRef}
            key="back-to-top"
            type="button"
            data-testid="back-to-top-btn"
            data-scroll-progress={latestMetricsRef.current.progressPct}
            onClick={onScrollTop}
            aria-label="Back to top"
            initial={{ opacity: 0, scale: 0.82, y: 18 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.82, y: 18 }}
            transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
            className="group fixed right-5 bottom-6 z-40 flex h-[54px] w-[54px] items-center justify-center rounded-full bg-white/95 text-[#202124] shadow-[0_10px_30px_rgba(32,33,36,0.16)] backdrop-blur-md transition-transform duration-200 hover:-translate-y-1 hover:shadow-[0_14px_34px_rgba(66,133,244,0.28)] active:scale-95 dark:bg-[#0A0A0A]/95 dark:text-[#F1F3F4] dark:shadow-[0_10px_34px_rgba(0,0,0,0.8)] sm:right-7 sm:bottom-7"
          >
            {/* Circular SVG Scroll Progress Ring */}
            <svg
              width={BUTTON_SIZE}
              height={BUTTON_SIZE}
              viewBox={`0 0 ${BUTTON_SIZE} ${BUTTON_SIZE}`}
              className="pointer-events-none absolute inset-0 -rotate-90"
              aria-hidden="true"
            >
              <defs>
                <linearGradient id="backToTopRingGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#4285F4" />
                  <stop offset="38%" stopColor="#34A853" />
                  <stop offset="72%" stopColor="#FBBC04" />
                  <stop offset="100%" stopColor="#EA4335" />
                </linearGradient>
              </defs>
              {/* Subtle track circle */}
              <circle
                cx={BUTTON_SIZE / 2}
                cy={BUTTON_SIZE / 2}
                r={RING_RADIUS}
                fill="none"
                strokeWidth="2.5"
                className="stroke-[#E8EAED] dark:stroke-white/15"
              />
              {/* Dynamic progress arc driven via DOM ref */}
              <circle
                ref={arcRef}
                cx={BUTTON_SIZE / 2}
                cy={BUTTON_SIZE / 2}
                r={RING_RADIUS}
                fill="none"
                stroke="url(#backToTopRingGrad)"
                strokeWidth="2.75"
                strokeLinecap="round"
                strokeDasharray={CIRCUMFERENCE}
                style={{
                  strokeDashoffset: latestMetricsRef.current.strokeDashoffset,
                  transition: 'stroke-dashoffset 80ms linear',
                }}
              />
            </svg>

            <ArrowUp
              className="relative z-10 h-4.5 w-4.5 transition-transform duration-200 group-hover:-translate-y-0.5"
              strokeWidth={2.4}
              aria-hidden="true"
            />
          </motion.button>
        )}
      </AnimatePresence>
    );
  }
);
BackToTopButton.displayName = 'BackToTopButton';
