/**
 * Pure geometric utilities for the Right-Side Vertical Dotted Scroll Trail.
 * Computes waypoints exclusively inside the open right-hand whitespace margin
 * and connects them with continuous cubic Bézier (C) curves with vertical
 * control handles for a graceful, unbroken rhythm.
 */

export interface BoxRect {
  left: number;
  right: number;
  top: number;
  bottom: number;
  width: number;
  height: number;
}

export interface SectionLayoutSnapshot {
  id: string;
  top: number;
  bottom: number;
  contentLeft: number;
  contentRight: number;
  cards: BoxRect[];
}

export interface TrailWaypoint {
  x: number;
  y: number;
  kind: 'start' | 'margin' | 'gutter' | 'end';
}

export interface VerticalGutter {
  x: number;
  gapWidth: number;
  top: number;
  bottom: number;
}

/**
 * Inspects card/block bounding boxes inside a section to detect open vertical
 * gutters between adjacent columns in the same horizontal band.
 */
export function detectVerticalGutters(
  cards: BoxRect[],
  minGapPx: number = 14
): VerticalGutter[] {
  if (cards.length < 2) return [];

  const sorted = [...cards].sort((a, b) => a.top - b.top || a.left - b.left);
  const rows: BoxRect[][] = [];

  for (const card of sorted) {
    let placed = false;
    for (const row of rows) {
      const rowTop = Math.min(...row.map((c) => c.top));
      const rowBottom = Math.max(...row.map((c) => c.bottom));
      const overlap = Math.min(rowBottom, card.bottom) - Math.max(rowTop, card.top);
      const minHeight = Math.min(rowBottom - rowTop, card.height);
      if (minHeight > 0 && overlap >= minHeight * 0.35) {
        row.push(card);
        placed = true;
        break;
      }
    }
    if (!placed) {
      rows.push([card]);
    }
  }

  const gutters: VerticalGutter[] = [];

  for (const row of rows) {
    if (row.length < 2) continue;
    const byLeft = [...row].sort((a, b) => a.left - b.left);
    const rowTop = Math.min(...byLeft.map((c) => c.top));
    const rowBottom = Math.max(...byLeft.map((c) => c.bottom));

    for (let i = 0; i < byLeft.length - 1; i++) {
      const leftCard = byLeft[i];
      const rightCard = byLeft[i + 1];
      const gapWidth = rightCard.left - leftCard.right;
      if (gapWidth >= minGapPx) {
        gutters.push({
          x: leftCard.right + gapWidth / 2,
          gapWidth,
          top: rowTop,
          bottom: rowBottom,
        });
      }
    }
  }

  return gutters;
}

/**
 * Computes right-side-only waypoints across all measured page sections.
 * - Stays strictly inside the open right-side whitespace margin on both desktop and mobile.
 * - Gently breathes horizontally within the right margin between sections for an organic S-curve feel.
 */
export function computeLayoutAwareWaypoints(
  sections: SectionLayoutSnapshot[],
  viewportWidth: number,
  documentHeight: number
): TrailWaypoint[] {
  const safeHeight = Math.max(400, documentHeight);
  const safeWidth = Math.max(320, viewportWidth);
  const isMobile = safeWidth < 768;

  if (sections.length === 0) {
    const fallbackX = isMobile ? safeWidth - 10 : Math.max(safeWidth - 36, safeWidth * 0.96);
    return [
      { x: fallbackX, y: 72, kind: 'start' },
      { x: fallbackX, y: safeHeight - 64, kind: 'end' },
    ];
  }

  const waypoints: TrailWaypoint[] = [];

  // Compute safe right-side X channel for each section
  const resolveRightChannel = (sec: SectionLayoutSnapshot, swayOut: boolean): number => {
    if (isMobile) {
      return safeWidth - (swayOut ? 9 : 13);
    }
    const rightMarginWidth = Math.max(0, safeWidth - sec.contentRight);
    if (rightMarginWidth >= 32) {
      const innerBound = sec.contentRight + 16;
      const outerBound = safeWidth - 16;
      const center = (innerBound + outerBound) / 2;
      const maxSway = Math.min(12, Math.max(0, (outerBound - innerBound) * 0.28));
      return swayOut ? center + maxSway : center - maxSway;
    }
    return safeWidth - (swayOut ? 14 : 20);
  };

  const firstX = resolveRightChannel(sections[0], true);
  const startY = Math.max(68, sections[0].top + 18);
  waypoints.push({ x: firstX, y: startY, kind: 'start' });

  for (let i = 0; i < sections.length; i++) {
    const sec = sections[i];
    const secHeight = sec.bottom - sec.top;
    if (secHeight < 80) continue;

    const swayOut = i % 2 === 0;
    const x = resolveRightChannel(sec, swayOut);
    const midY = sec.top + secHeight * 0.5;
    waypoints.push({ x, y: midY, kind: 'margin' });
  }

  const lastSec = sections[sections.length - 1];
  const endX = resolveRightChannel(lastSec, sections.length % 2 === 0);
  const last = waypoints[waypoints.length - 1];
  const endY = Math.max(last.y + 40, safeHeight - 48);
  waypoints.push({ x: endX, y: endY, kind: 'end' });

  // Ensure strictly monotonically increasing Y (minimum 16px separation)
  const cleaned: TrailWaypoint[] = [waypoints[0]];
  for (let i = 1; i < waypoints.length; i++) {
    const prev = cleaned[cleaned.length - 1];
    const curr = waypoints[i];
    if (curr.y > prev.y + 16) {
      cleaned.push(curr);
    }
  }

  return cleaned;
}

/**
 * Connects ordered waypoints using continuous cubic Bézier curves (C) with
 * strictly vertical control handles (cp1.x === p0.x, cp2.x === p1.x).
 */
export function buildSmoothVerticalBezierPath(waypoints: TrailWaypoint[]): string {
  if (waypoints.length === 0) return '';
  if (waypoints.length === 1) {
    return `M ${waypoints[0].x.toFixed(1)} ${waypoints[0].y.toFixed(1)}`;
  }

  const parts: string[] = [
    `M ${waypoints[0].x.toFixed(1)} ${waypoints[0].y.toFixed(1)}`,
  ];

  for (let i = 0; i < waypoints.length - 1; i++) {
    const p0 = waypoints[i];
    const p1 = waypoints[i + 1];
    const dy = p1.y - p0.y;
    const handleOffset = Math.max(24, dy * 0.48);

    const cp1x = p0.x;
    const cp1y = p0.y + handleOffset;
    const cp2x = p1.x;
    const cp2y = p1.y - handleOffset;

    parts.push(
      `C ${cp1x.toFixed(1)} ${cp1y.toFixed(1)}, ${cp2x.toFixed(1)} ${cp2y.toFixed(1)}, ${p1.x.toFixed(1)} ${p1.y.toFixed(1)}`
    );
  }

  return parts.join(' ');
}

export interface SampledTrailPoint {
  x: number;
  y: number;
  cumLen: number;
}

export interface SampledTrailLut {
  points: SampledTrailPoint[];
  totalLength: number;
}

/**
 * Pre-samples the vertical-tangent cubic Bézier curve into a cumulative arc-length
 * lookup table so scroll rendering never calls synchronous DOM getPointAtLength().
 */
export function sampleVerticalBezierTrail(
  waypoints: TrailWaypoint[],
  stepsPerSegment: number = 18
): SampledTrailLut {
  if (waypoints.length === 0) {
    return { points: [], totalLength: 0 };
  }
  if (waypoints.length === 1) {
    return {
      points: [{ x: waypoints[0].x, y: waypoints[0].y, cumLen: 0 }],
      totalLength: 0,
    };
  }

  const steps = Math.max(4, Math.floor(stepsPerSegment));
  const points: SampledTrailPoint[] = [
    { x: waypoints[0].x, y: waypoints[0].y, cumLen: 0 },
  ];
  let cumLen = 0;

  for (let i = 0; i < waypoints.length - 1; i++) {
    const p0 = waypoints[i];
    const p1 = waypoints[i + 1];
    const dy = p1.y - p0.y;
    const handleOffset = Math.max(24, dy * 0.48);

    const cp1x = p0.x;
    const cp1y = p0.y + handleOffset;
    const cp2x = p1.x;
    const cp2y = p1.y - handleOffset;

    for (let s = 1; s <= steps; s++) {
      const t = s / steps;
      const inv = 1 - t;
      const inv2 = inv * inv;
      const t2 = t * t;

      const x =
        inv2 * inv * p0.x +
        3 * inv2 * t * cp1x +
        3 * inv * t2 * cp2x +
        t2 * t * p1.x;
      const y =
        inv2 * inv * p0.y +
        3 * inv2 * t * cp1y +
        3 * inv * t2 * cp2y +
        t2 * t * p1.y;

      const prev = points[points.length - 1];
      cumLen += Math.hypot(x - prev.x, y - prev.y);
      points.push({ x, y, cumLen });
    }
  }

  return { points, totalLength: cumLen };
}

/**
 * Binary-searches the pre-sampled trail lookup table for an exact interpolated point
 * at `targetLen` in O(log N) time with zero allocations.
 */
export function getPointAtTrailLength(
  lut: SampledTrailLut,
  targetLen: number
): { x: number; y: number; index: number } {
  const { points, totalLength } = lut;
  if (points.length === 0) {
    return { x: 0, y: 0, index: 0 };
  }
  if (points.length === 1 || targetLen <= 0) {
    return { x: points[0].x, y: points[0].y, index: 0 };
  }
  if (targetLen >= totalLength) {
    const last = points[points.length - 1];
    return { x: last.x, y: last.y, index: points.length - 1 };
  }

  let lo = 0;
  let hi = points.length - 1;
  while (lo + 1 < hi) {
    const mid = (lo + hi) >> 1;
    if (points[mid].cumLen <= targetLen) {
      lo = mid;
    } else {
      hi = mid;
    }
  }

  const a = points[lo];
  const b = points[hi];
  const span = b.cumLen - a.cumLen;
  const ratio = span > 1e-6 ? (targetLen - a.cumLen) / span : 0;
  return {
    x: a.x + (b.x - a.x) * ratio,
    y: a.y + (b.y - a.y) * ratio,
    index: lo,
  };
}
