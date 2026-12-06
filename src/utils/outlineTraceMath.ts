export interface SplitOutlineGeometry {
  width: number;
  height: number;
  radius: number;
  strokeWidth: number;
  topPath: string;
  bottomPath: string;
  totalHalfLength: number;
  restingVisibleLength: number;
  dashArray: number;
  restingDashOffset: number;
  activeDashOffset: number;
}

const roundCoord = (value: number): number => Math.round(value * 100) / 100;

/**
 * Computes two vertically symmetrical SVG paths around a rounded rectangle:
 * - topPath: left midpoint -> up to top-left corner -> across top edge -> down top half of right edge -> right midpoint
 * - bottomPath: left midpoint -> down to bottom-left corner -> across bottom edge -> up bottom half of right edge -> right midpoint
 *
 * At rest (restingDashOffset), only the straight left edge of each half is visible,
 * forming one seamless thick left vertical outline. When active (activeDashOffset = 0),
 * both halves spread symmetrically from the top-left and bottom-left across the horizontal
 * edges and meet cleanly at the vertical midpoint of the right side.
 */
export function computeSplitOutlineGeometry(
  rawWidth: number,
  rawHeight: number,
  rawRadius = 12,
  rawStrokeWidth = 3
): SplitOutlineGeometry | null {
  if (
    !Number.isFinite(rawWidth) ||
    !Number.isFinite(rawHeight) ||
    rawWidth <= 0 ||
    rawHeight <= 0
  ) {
    return null;
  }

  const strokeWidth = Math.max(1, Number.isFinite(rawStrokeWidth) ? rawStrokeWidth : 3);
  const inset = strokeWidth / 2;
  const innerWidth = rawWidth - strokeWidth;
  const innerHeight = rawHeight - strokeWidth;

  if (innerWidth <= 1 || innerHeight <= 1) {
    return null;
  }

  const maxRadius = Math.min(innerWidth / 2, innerHeight / 2);
  const radius = Math.max(
    0,
    Math.min(Number.isFinite(rawRadius) ? rawRadius : 12, maxRadius)
  );

  const x0 = roundCoord(inset);
  const y0 = roundCoord(inset);
  const x1 = roundCoord(rawWidth - inset);
  const y1 = roundCoord(rawHeight - inset);
  const ym = roundCoord(rawHeight / 2);
  const r = roundCoord(radius);

  const leftHalfStraight = Math.max(0, innerHeight / 2 - radius);
  const horizontalStraight = Math.max(0, innerWidth - 2 * radius);
  const rightHalfStraight = leftHalfStraight;
  const quarterArc = (Math.PI * radius) / 2;

  const totalHalfLength =
    leftHalfStraight + quarterArc + horizontalStraight + quarterArc + rightHalfStraight;

  // Ensure a small resting left accent even on very compact cards where r approaches H/2
  const restingVisibleLength = Math.min(
    totalHalfLength,
    Math.max(leftHalfStraight, Math.min(innerHeight * 0.3, totalHalfLength))
  );

  // Add a 2px buffer so floating-point precision never wraps a secondary dash into view
  const dashArray = roundCoord(totalHalfLength + 2);
  const restingDashOffset = roundCoord(Math.max(0, dashArray - restingVisibleLength));

  const topPath =
    r > 0
      ? [
          `M ${x0} ${ym}`,
          `L ${x0} ${roundCoord(y0 + r)}`,
          `A ${r} ${r} 0 0 1 ${roundCoord(x0 + r)} ${y0}`,
          `L ${roundCoord(x1 - r)} ${y0}`,
          `A ${r} ${r} 0 0 1 ${x1} ${roundCoord(y0 + r)}`,
          `L ${x1} ${ym}`,
        ].join(' ')
      : `M ${x0} ${ym} L ${x0} ${y0} L ${x1} ${y0} L ${x1} ${ym}`;

  const bottomPath =
    r > 0
      ? [
          `M ${x0} ${ym}`,
          `L ${x0} ${roundCoord(y1 - r)}`,
          `A ${r} ${r} 0 0 0 ${roundCoord(x0 + r)} ${y1}`,
          `L ${roundCoord(x1 - r)} ${y1}`,
          `A ${r} ${r} 0 0 0 ${x1} ${roundCoord(y1 - r)}`,
          `L ${x1} ${ym}`,
        ].join(' ')
      : `M ${x0} ${ym} L ${x0} ${y1} L ${x1} ${y1} L ${x1} ${ym}`;

  return {
    width: rawWidth,
    height: rawHeight,
    radius,
    strokeWidth,
    topPath,
    bottomPath,
    totalHalfLength: roundCoord(totalHalfLength),
    restingVisibleLength: roundCoord(restingVisibleLength),
    dashArray,
    restingDashOffset,
    activeDashOffset: 0,
  };
}
