import React, { useLayoutEffect, useMemo, useRef, useState } from 'react';
import type { BrandAccent } from '../data/siteData';
import { computeSplitOutlineGeometry } from '../utils/outlineTraceMath';

interface EventOutlineTraceProps {
  active: boolean;
  accent: BrandAccent;
  radius?: number;
  strokeWidth?: number;
}

const ACCENT_STROKE_CLASS: Record<BrandAccent, string> = {
  blue: 'stroke-[#1A73E8] dark:stroke-[#4285F4]',
  green: 'stroke-[#188038] dark:stroke-[#34A853]',
  yellow: 'stroke-[#E37400] dark:stroke-[#FBBC04]',
  red: 'stroke-[#D93025] dark:stroke-[#EA4335]',
  purple: 'stroke-[#6246EA] dark:stroke-[#9B82FF]',
};

const ACCENT_FALLBACK_BAR_CLASS: Record<BrandAccent, string> = {
  blue: 'bg-[#1A73E8] dark:bg-[#4285F4]',
  green: 'bg-[#188038] dark:bg-[#34A853]',
  yellow: 'bg-[#E37400] dark:bg-[#FBBC04]',
  red: 'bg-[#D93025] dark:bg-[#EA4335]',
  purple: 'bg-[#6246EA] dark:bg-[#9B82FF]',
};

/**
 * Renders a crisp thick outline starting on the left edge at rest and smoothly
 * spreading symmetrically along both the upper and lower perimeters until the
 * two strokes meet at the vertical midpoint of the right edge.
 */
export const EventOutlineTrace: React.FC<EventOutlineTraceProps> = ({
  active,
  accent,
  radius = 12,
  strokeWidth = 3,
}) => {
  const hostRef = useRef<HTMLSpanElement | null>(null);
  const [size, setSize] = useState<{ width: number; height: number }>({
    width: 0,
    height: 0,
  });

  useLayoutEffect(() => {
    const el = hostRef.current;
    if (!el) return;

    const updateSize = () => {
      const rect = el.getBoundingClientRect();
      const nextW = Math.round(rect.width * 2) / 2;
      const nextH = Math.round(rect.height * 2) / 2;
      setSize((prev) =>
        prev.width === nextW && prev.height === nextH
          ? prev
          : { width: nextW, height: nextH }
      );
    };

    updateSize();

    if (typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver(() => {
      updateSize();
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const geometry = useMemo(
    () => computeSplitOutlineGeometry(size.width, size.height, radius, strokeWidth),
    [size.width, size.height, radius, strokeWidth]
  );

  const strokeClass = ACCENT_STROKE_CLASS[accent];
  const fallbackBarClass = ACCENT_FALLBACK_BAR_CLASS[accent];

  return (
    <span
      ref={hostRef}
      aria-hidden="true"
      data-testid="event-outline-trace"
      data-active={active ? 'true' : 'false'}
      className="pointer-events-none absolute -inset-[1px] overflow-visible rounded-xl"
    >
      {geometry ? (
        <svg
          width={geometry.width}
          height={geometry.height}
          viewBox={`0 0 ${geometry.width} ${geometry.height}`}
          fill="none"
          className="block h-full w-full overflow-visible"
        >
          <path
            data-testid="event-outline-top"
            d={geometry.topPath}
            className={`${strokeClass} transition-[stroke-dashoffset] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]`}
            strokeWidth={geometry.strokeWidth}
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeDasharray={geometry.dashArray}
            strokeDashoffset={
              active ? geometry.activeDashOffset : geometry.restingDashOffset
            }
          />
          <path
            data-testid="event-outline-bottom"
            d={geometry.bottomPath}
            className={`${strokeClass} transition-[stroke-dashoffset] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]`}
            strokeWidth={geometry.strokeWidth}
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeDasharray={geometry.dashArray}
            strokeDashoffset={
              active ? geometry.activeDashOffset : geometry.restingDashOffset
            }
          />
        </svg>
      ) : (
        <span
          className={`absolute inset-y-3 left-0 w-[3px] rounded-full ${fallbackBarClass}`}
        />
      )}
    </span>
  );
};
