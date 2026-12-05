import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  buildSmoothVerticalBezierPath,
  computeLayoutAwareWaypoints,
  type BoxRect,
  type SectionLayoutSnapshot,
} from '../utils/scrollTrailMath';
import type { ThemeMode } from '../utils/themeUtils';

interface ScrollTrailOverlayProps {
  theme: ThemeMode;
  revealVersion?: number;
}

interface TrailGeometry {
  width: number;
  viewportHeight: number;
  docHeight: number;
  pathD: string;
  waypointCount: number;
  gutterWaypointCount: number;
}

/**
 * Inspects rendered <main> sections and opaque content cards via getBoundingClientRect()
 * to build a layout-aware snapshot for whitespace-only scroll trail routing.
 */
function measurePageLayout(): {
  sections: SectionLayoutSnapshot[];
  width: number;
  viewportHeight: number;
  docHeight: number;
} {
  const scrollY = window.scrollY;
  const width = window.innerWidth;
  const viewportHeight = window.innerHeight;
  const docHeight = Math.max(
    document.body.scrollHeight,
    document.documentElement.scrollHeight,
    viewportHeight
  );

  const sectionEls = Array.from(
    document.querySelectorAll<HTMLElement>('main section[id], section[data-trail-section]')
  );

  const sections: SectionLayoutSnapshot[] = [];

  for (const el of sectionEls) {
    const rect = el.getBoundingClientRect();
    if (rect.height < 60 || rect.width < 100) continue;

    const top = rect.top + scrollY;
    const bottom = rect.bottom + scrollY;

    const styles = window.getComputedStyle(el);
    const padL = parseFloat(styles.paddingLeft) || 0;
    const padR = parseFloat(styles.paddingRight) || 0;
    const contentLeft = rect.left + padL;
    const contentRight = rect.right - padR;

    // Collect opaque cards/articles inside multi-column grids to detect vertical gutters
    const cardEls = Array.from(
      el.querySelectorAll<HTMLElement>('article, [data-trail-card]')
    );
    const cards: BoxRect[] = [];
    for (const cardEl of cardEls) {
      const cr = cardEl.getBoundingClientRect();
      if (cr.width >= 140 && cr.height >= 80) {
        cards.push({
          left: cr.left,
          right: cr.right,
          top: cr.top + scrollY,
          bottom: cr.bottom + scrollY,
          width: cr.width,
          height: cr.height,
        });
      }
    }

    sections.push({
      id: el.id || `sec-${sections.length}`,
      top,
      bottom,
      contentLeft,
      contentRight,
      cards,
    });
  }

  return { sections, width, viewportHeight, docHeight };
}

export const ScrollTrailOverlay: React.FC<ScrollTrailOverlayProps> = ({
  theme,
  revealVersion = 0,
}) => {
  const [geometry, setGeometry] = useState<TrailGeometry>({
    width: 1440,
    viewportHeight: 900,
    docHeight: 900,
    pathD: '',
    waypointCount: 0,
    gutterWaypointCount: 0,
  });

  const svgRef = useRef<SVGSVGElement | null>(null);
  const maskElRef = useRef<SVGMaskElement | null>(null);
  const maskPathRef = useRef<SVGPathElement | null>(null);
  const measurePathRef = useRef<SVGPathElement | null>(null);
  const leaderDotRef = useRef<SVGCircleElement | null>(null);
  const leaderHaloRef = useRef<SVGCircleElement | null>(null);
  const pathLengthRef = useRef<number>(0);

  const recomputeTrail = useCallback(() => {
    const { sections, width, viewportHeight, docHeight } = measurePageLayout();
    const waypoints = computeLayoutAwareWaypoints(sections, width, docHeight);
    const pathD = buildSmoothVerticalBezierPath(waypoints);
    const gutterWaypointCount = waypoints.filter((w) => w.kind === 'gutter').length;

    setGeometry((prev) => {
      if (
        prev.width === width &&
        prev.viewportHeight === viewportHeight &&
        Math.abs(prev.docHeight - docHeight) < 4 &&
        prev.pathD === pathD
      ) {
        return prev;
      }
      return {
        width,
        viewportHeight,
        docHeight,
        pathD,
        waypointCount: waypoints.length,
        gutterWaypointCount,
      };
    });
  }, []);

  // Recompute on mount, window resize, body ResizeObserver, and whenever revealVersion changes
  useEffect(() => {
    let settleTimer: number | null = null;
    const rafId = window.requestAnimationFrame(() => {
      recomputeTrail();
    });

    settleTimer = window.setTimeout(() => {
      recomputeTrail();
    }, 420);

    let roTimer: number | null = null;
    const resizeObserver =
      typeof ResizeObserver !== 'undefined'
        ? new ResizeObserver(() => {
            if (roTimer !== null) window.clearTimeout(roTimer);
            roTimer = window.setTimeout(() => {
              roTimer = null;
              recomputeTrail();
            }, 150);
          })
        : null;

    if (resizeObserver && document.body) {
      resizeObserver.observe(document.body);
    }

    let resizeTimer: number | null = null;
    const onResize = () => {
      if (resizeTimer !== null) window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(() => {
        resizeTimer = null;
        recomputeTrail();
      }, 150);
    };
    window.addEventListener('resize', onResize, { passive: true });

    return () => {
      window.cancelAnimationFrame(rafId);
      if (roTimer !== null) window.clearTimeout(roTimer);
      if (resizeTimer !== null) window.clearTimeout(resizeTimer);
      if (settleTimer !== null) window.clearTimeout(settleTimer);
      resizeObserver?.disconnect();
      window.removeEventListener('resize', onResize);
    };
  }, [recomputeTrail, revealVersion]);

  // Animate viewport windowing, SVG mask stroke-dashoffset, and glowing leader dot in rAF
  useEffect(() => {
    const measurePath = measurePathRef.current;
    const maskPath = maskPathRef.current;
    if (!measurePath || !maskPath || !geometry.pathD) return;

    const totalLen = measurePath.getTotalLength();
    pathLengthRef.current = totalLen;

    const dashSpan = Math.ceil(totalLen + 16);
    maskPath.setAttribute('stroke-dasharray', `${dashSpan} ${dashSpan}`);

    let rafId = 0;
    let currentProgress = 0;
    let targetProgress = 0;

    const syncViewportWindow = () => {
      const sy = window.scrollY;
      const vw = geometry.width;
      const vh = geometry.viewportHeight;
      if (svgRef.current) {
        svgRef.current.setAttribute('viewBox', `0 ${sy.toFixed(1)} ${vw} ${vh}`);
      }
      if (maskElRef.current) {
        maskElRef.current.setAttribute('y', sy.toFixed(1));
        maskElRef.current.setAttribute('height', `${vh}`);
      }
    };

    const computeTargetProgress = () => {
      const doc = document.documentElement;
      const maxScroll = Math.max(1, doc.scrollHeight - window.innerHeight);
      const scrollRatio = Math.max(0, Math.min(1, window.scrollY / maxScroll));
      const minVisible = doc.scrollHeight <= window.innerHeight * 1.15 ? 0.38 : 0.06;
      return Math.min(1, minVisible + scrollRatio * (1 - minVisible));
    };

    const applyProgress = (p: number) => {
      syncViewportWindow();
      const len = pathLengthRef.current;
      if (len <= 0) return;

      const drawLen = len * p;
      const span = Math.ceil(len + 16);
      maskPath.setAttribute(
        'stroke-dashoffset',
        `${Math.max(0, span - drawLen).toFixed(1)}`
      );

      try {
        const pt = measurePath.getPointAtLength(Math.min(len, Math.max(0, drawLen)));
        if (leaderDotRef.current) {
          leaderDotRef.current.setAttribute('cx', pt.x.toFixed(1));
          leaderDotRef.current.setAttribute('cy', pt.y.toFixed(1));
        }
        if (leaderHaloRef.current) {
          leaderHaloRef.current.setAttribute('cx', pt.x.toFixed(1));
          leaderHaloRef.current.setAttribute('cy', pt.y.toFixed(1));
        }
      } catch {
        // Ignore transient geometry errors during rapid resize
      }
    };

    targetProgress = computeTargetProgress();
    currentProgress = targetProgress;
    applyProgress(currentProgress);

    const tick = () => {
      targetProgress = computeTargetProgress();
      const diff = targetProgress - currentProgress;
      if (Math.abs(diff) > 0.0008) {
        currentProgress += diff * 0.18;
        applyProgress(currentProgress);
        rafId = window.requestAnimationFrame(tick);
      } else {
        currentProgress = targetProgress;
        applyProgress(currentProgress);
        rafId = 0;
      }
    };

    const onScroll = () => {
      syncViewportWindow();
      if (!rafId) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });

    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [geometry.pathD, geometry.docHeight, geometry.width, geometry.viewportHeight]);

  if (!geometry.pathD) return null;

  const faintTrackStroke =
    theme === 'dark' ? 'rgba(255, 255, 255, 0.16)' : 'rgba(32, 33, 36, 0.14)';

  return (
    <div
      className="pointer-events-none fixed inset-0 z-[5] overflow-hidden"
      aria-hidden="true"
    >
      <svg
        ref={svgRef}
        data-testid="scroll-trail-svg"
        data-waypoints={geometry.waypointCount}
        data-gutter-waypoints={geometry.gutterWaypointCount}
        data-doc-height={geometry.docHeight}
        viewBox={`0 0 ${geometry.width} ${geometry.viewportHeight}`}
        fill="none"
        className="block h-full w-full"
      >
        <defs>
          {/* Full-document vertical Google brand gradient */}
          <linearGradient
            id="scrollTrailAccentGrad"
            gradientUnits="userSpaceOnUse"
            x1="0"
            y1="0"
            x2="0"
            y2={geometry.docHeight}
          >
            <stop offset="0%" stopColor="#4285F4" />
            <stop offset="33%" stopColor="#34A853" />
            <stop offset="66%" stopColor="#FBBC04" />
            <stop offset="100%" stopColor="#EA4335" />
          </linearGradient>

          {/* Viewport-bounded solid reveal mask animated via stroke-dashoffset */}
          <mask
            ref={maskElRef}
            id="scrollTrailProgressMask"
            maskUnits="userSpaceOnUse"
            x="0"
            y="0"
            width={geometry.width}
            height={geometry.viewportHeight}
          >
            <path
              ref={maskPathRef}
              d={geometry.pathD}
              fill="none"
              stroke="white"
              strokeWidth="12"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </mask>
        </defs>

        {/* Hidden reference path for accurate getTotalLength / getPointAtLength queries */}
        <path
          ref={measurePathRef}
          d={geometry.pathD}
          fill="none"
          stroke="transparent"
          strokeWidth="1"
        />

        {/* Layer 1: Faint continuous background dotted guide */}
        <path
          data-testid="scroll-trail-base"
          d={geometry.pathD}
          fill="none"
          stroke={faintTrackStroke}
          strokeWidth="2"
          strokeLinecap="round"
          strokeDasharray="3 10"
        />

        {/* Layer 2: Highlighted Google-gradient dotted path revealed smoothly as you scroll */}
        <path
          data-testid="scroll-trail-active"
          d={geometry.pathD}
          fill="none"
          stroke="url(#scrollTrailAccentGrad)"
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeDasharray="3 10"
          mask="url(#scrollTrailProgressMask)"
        />

        {/* Glowing leader marker halo */}
        <circle
          ref={leaderHaloRef}
          cx="0"
          cy="0"
          r="10.5"
          fill="#4285F4"
          fillOpacity={theme === 'dark' ? '0.28' : '0.2'}
        />

        {/* Glowing leader dot pinned to exact active endpoint */}
        <circle
          ref={leaderDotRef}
          data-testid="scroll-trail-leader-dot"
          cx="0"
          cy="0"
          r="4.5"
          fill={theme === 'dark' ? '#8AB4F8' : '#1A73E8'}
          stroke={theme === 'dark' ? '#000000' : '#FFFFFF'}
          strokeWidth="1.75"
        />
      </svg>
    </div>
  );
};
