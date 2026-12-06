import React, { memo, useCallback, useEffect, useRef } from 'react';
import {
  computeLayoutAwareWaypoints,
  getPointAtTrailLength,
  sampleVerticalBezierTrail,
  type SampledTrailLut,
  type SectionLayoutSnapshot,
} from '../utils/scrollTrailMath';
import type { ThemeMode } from '../utils/themeUtils';

interface ScrollTrailOverlayProps {
  theme: ThemeMode;
  revealVersion?: number;
}

interface TrailLayoutState {
  width: number;
  viewportHeight: number;
  docHeight: number;
  waypointCount: number;
  lut: SampledTrailLut;
}

/**
 * Inspects rendered <main> sections once per layout settle to compute
 * whitespace-only right-margin waypoints without querying cards on scroll.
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

    sections.push({
      id: el.id || `sec-${sections.length}`,
      top,
      bottom,
      contentLeft: rect.left + padL,
      contentRight: rect.right - padR,
      cards: [],
    });
  }

  return { sections, width, viewportHeight, docHeight };
}

/**
 * GPU-friendly viewport-canvas scroll trail.
 * Pre-samples the right-margin cubic Bézier path into an arc-length LUT and draws
 * only the visible viewport slice—eliminating SVG <mask> re-rasterization, viewBox
 * mutations, and getPointAtLength() reflows during scrolling.
 */
export const ScrollTrailOverlay: React.FC<ScrollTrailOverlayProps> = memo(
  ({ theme, revealVersion = 0 }) => {
    const canvasRef = useRef<HTMLCanvasElement | null>(null);
    const themeRef = useRef<ThemeMode>(theme);
    const layoutRef = useRef<TrailLayoutState>({
      width: 0,
      viewportHeight: 0,
      docHeight: 900,
      waypointCount: 0,
      lut: { points: [], totalLength: 0 },
    });
    const drawNowRef = useRef<(() => void) | null>(null);

    themeRef.current = theme;

    const recomputeTrail = useCallback(() => {
      const { sections, width, viewportHeight, docHeight } = measurePageLayout();
      const prev = layoutRef.current;
      if (
        prev.width === width &&
        prev.viewportHeight === viewportHeight &&
        Math.abs(prev.docHeight - docHeight) < 8 &&
        prev.lut.points.length > 0
      ) {
        return;
      }

      const waypoints = computeLayoutAwareWaypoints(sections, width, docHeight);
      const lut = sampleVerticalBezierTrail(waypoints, 16);

      layoutRef.current = {
        width,
        viewportHeight,
        docHeight,
        waypointCount: waypoints.length,
        lut,
      };

      const canvas = canvasRef.current;
      if (canvas) {
        const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
        const targetW = Math.max(1, Math.round(width * dpr));
        const targetH = Math.max(1, Math.round(viewportHeight * dpr));
        if (canvas.width !== targetW || canvas.height !== targetH) {
          canvas.width = targetW;
          canvas.height = targetH;
        }
        canvas.setAttribute('data-waypoints', String(waypoints.length));
        canvas.setAttribute('data-doc-height', String(Math.round(docHeight)));
      }

      drawNowRef.current?.();
    }, []);

    // Recompute layout geometry on mount, resize, and debounced document height shifts
    useEffect(() => {
      const rafId = window.requestAnimationFrame(recomputeTrail);
      const settleTimer = window.setTimeout(recomputeTrail, 480);

      let roTimer: number | null = null;
      const resizeObserver =
        typeof ResizeObserver !== 'undefined'
          ? new ResizeObserver(() => {
              if (roTimer !== null) window.clearTimeout(roTimer);
              roTimer = window.setTimeout(() => {
                roTimer = null;
                recomputeTrail();
              }, 280);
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
        }, 180);
      };
      window.addEventListener('resize', onResize, { passive: true });

      return () => {
        window.cancelAnimationFrame(rafId);
        window.clearTimeout(settleTimer);
        if (roTimer !== null) window.clearTimeout(roTimer);
        if (resizeTimer !== null) window.clearTimeout(resizeTimer);
        resizeObserver?.disconnect();
        window.removeEventListener('resize', onResize);
      };
    }, [recomputeTrail, revealVersion]);

    // Redraw immediately when theme flips
    useEffect(() => {
      drawNowRef.current?.();
    }, [theme]);

    // Lightweight rAF-coalesced canvas painter (sleeps completely when scroll stops)
    useEffect(() => {
      let rafId = 0;
      let currentProgress = 0;
      let initialized = false;

      const computeTargetProgress = () => {
        const { docHeight, viewportHeight } = layoutRef.current;
        const maxScroll = Math.max(1, docHeight - viewportHeight);
        const scrollRatio = Math.max(0, Math.min(1, window.scrollY / maxScroll));
        const minVisible = docHeight <= viewportHeight * 1.15 ? 0.38 : 0.06;
        return Math.min(1, minVisible + scrollRatio * (1 - minVisible));
      };

      const paint = (progress: number) => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        const { width, viewportHeight, docHeight, lut } = layoutRef.current;
        if (width <= 0 || viewportHeight <= 0 || lut.points.length < 2) return;

        const dpr = canvas.width / width;
        const sy = window.scrollY;
        const isDark = themeRef.current === 'dark';

        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.clearRect(0, 0, width, viewportHeight);

        const minY = sy - 48;
        const maxY = sy + viewportHeight + 48;
        const pts = lut.points;

        // 1. Faint continuous dotted background guide (visible slice only)
        ctx.save();
        ctx.beginPath();
        let startedBase = false;
        for (let i = 0; i < pts.length; i++) {
          const p = pts[i];
          if (p.y < minY) {
            if (i + 1 < pts.length && pts[i + 1].y >= minY) {
              ctx.moveTo(p.x, p.y - sy);
              startedBase = true;
            }
            continue;
          }
          if (!startedBase) {
            ctx.moveTo(p.x, p.y - sy);
            startedBase = true;
          } else {
            ctx.lineTo(p.x, p.y - sy);
          }
          if (p.y > maxY) break;
        }
        ctx.strokeStyle = isDark
          ? 'rgba(255, 255, 255, 0.16)'
          : 'rgba(32, 33, 36, 0.14)';
        ctx.lineWidth = 2;
        ctx.lineCap = 'round';
        ctx.setLineDash([3, 10]);
        ctx.stroke();

        // 2. Highlighted Google-gradient dotted active trail up to drawLen
        const drawLen = lut.totalLength * progress;
        const tip = getPointAtTrailLength(lut, drawLen);

        if (drawLen > 1 && tip.y >= minY) {
          const grad = ctx.createLinearGradient(0, -sy, 0, docHeight - sy);
          grad.addColorStop(0, '#4285F4');
          grad.addColorStop(0.33, '#34A853');
          grad.addColorStop(0.66, '#FBBC04');
          grad.addColorStop(1, '#EA4335');

          ctx.beginPath();
          let startedActive = false;
          for (let i = 0; i <= tip.index; i++) {
            const p = pts[i];
            if (p.y < minY) {
              if (i + 1 < pts.length && pts[i + 1].y >= minY) {
                ctx.moveTo(p.x, p.y - sy);
                startedActive = true;
              }
              continue;
            }
            if (!startedActive) {
              ctx.moveTo(p.x, p.y - sy);
              startedActive = true;
            } else {
              ctx.lineTo(p.x, p.y - sy);
            }
            if (p.y > maxY) break;
          }
          if (startedActive && tip.y <= maxY + 48) {
            ctx.lineTo(tip.x, tip.y - sy);
          } else if (!startedActive && tip.y >= minY && tip.y <= maxY) {
            ctx.moveTo(tip.x, tip.y - sy);
          }

          ctx.strokeStyle = grad;
          ctx.lineWidth = 2.4;
          ctx.lineCap = 'round';
          ctx.setLineDash([3, 10]);
          ctx.stroke();
        }
        ctx.restore();

        // 3. Glowing leader halo & active endpoint dot (only when inside viewport)
        const tipViewY = tip.y - sy;
        if (tipViewY >= -24 && tipViewY <= viewportHeight + 24) {
          ctx.beginPath();
          ctx.arc(tip.x, tipViewY, 10.5, 0, Math.PI * 2);
          ctx.fillStyle = isDark
            ? 'rgba(66, 133, 244, 0.28)'
            : 'rgba(66, 133, 244, 0.20)';
          ctx.fill();

          ctx.beginPath();
          ctx.arc(tip.x, tipViewY, 4.5, 0, Math.PI * 2);
          ctx.fillStyle = isDark ? '#8AB4F8' : '#1A73E8';
          ctx.fill();
          ctx.lineWidth = 1.75;
          ctx.strokeStyle = isDark ? '#000000' : '#FFFFFF';
          ctx.stroke();
        }
      };

      const tick = () => {
        rafId = 0;
        const target = computeTargetProgress();
        if (!initialized) {
          currentProgress = target;
          initialized = true;
          paint(currentProgress);
          return;
        }
        const diff = target - currentProgress;
        if (Math.abs(diff) > 0.001) {
          currentProgress += diff * 0.24;
          paint(currentProgress);
          rafId = window.requestAnimationFrame(tick);
        } else {
          currentProgress = target;
          paint(currentProgress);
        }
      };

      const onScroll = () => {
        if (!rafId) {
          rafId = window.requestAnimationFrame(tick);
        }
      };

      drawNowRef.current = () => {
        currentProgress = computeTargetProgress();
        initialized = true;
        paint(currentProgress);
      };

      window.addEventListener('scroll', onScroll, { passive: true });
      return () => {
        drawNowRef.current = null;
        window.removeEventListener('scroll', onScroll);
        if (rafId) window.cancelAnimationFrame(rafId);
      };
    }, []);

    return (
      <div
        className="pointer-events-none fixed inset-0 z-[5] overflow-hidden"
        aria-hidden="true"
      >
        <canvas
          ref={canvasRef}
          data-testid="scroll-trail-canvas"
          className="block h-full w-full"
        />
      </div>
    );
  }
);
ScrollTrailOverlay.displayName = 'ScrollTrailOverlay';
