/**
 * Pure scroll, active section, and circular progress ring calculations.
 */

export const BACK_TO_TOP_THRESHOLD_PX = 500;

export interface ScrollRingMetrics {
  visible: boolean;
  clampedProgress: number;
  circumference: number;
  strokeDashoffset: number;
}

export interface SectionPosition {
  id: string;
  docTop: number;
}

export function computeScrollProgressRatio(
  scrollY: number,
  scrollHeight: number,
  innerHeight: number
): number {
  const safeScrollY = Number.isFinite(scrollY) ? Math.max(0, scrollY) : 0;
  const maxScroll = Math.max(1, scrollHeight - innerHeight);
  return Math.max(0, Math.min(1, safeScrollY / maxScroll));
}

export function findActiveSectionId(
  sections: SectionPosition[],
  triggerY: number
): string {
  let currentId = '';
  for (const section of sections) {
    if (section.docTop <= triggerY) {
      currentId = section.id;
    }
  }
  return currentId;
}

export function computeScrollRingMetrics(
  scrollY: number,
  scrollProgress: number,
  radius: number,
  thresholdPx: number = BACK_TO_TOP_THRESHOLD_PX
): ScrollRingMetrics {
  const safeScrollY = Number.isFinite(scrollY) ? Math.max(0, scrollY) : 0;
  const clampedProgress = Number.isFinite(scrollProgress)
    ? Math.max(0, Math.min(1, scrollProgress))
    : 0;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference * (1 - clampedProgress);

  return {
    visible: safeScrollY >= thresholdPx,
    clampedProgress,
    circumference,
    strokeDashoffset,
  };
}
