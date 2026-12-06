/**
 * Pure runtime performance guards for idle-sleep loops and visibility pausing.
 */

export const CURSOR_SETTLE_EPSILON_PX = 0.25;

export interface CursorSleepParams {
  visible: boolean;
  hoveringInteractive: boolean;
  documentHidden: boolean;
  maxDeltaPx: number;
}

/**
 * Determines whether the trailing cursor's rAF loop can safely go to sleep
 * until the next pointer event or visibility change.
 */
export function shouldCursorSleep({
  visible,
  hoveringInteractive,
  documentHidden,
  maxDeltaPx,
}: CursorSleepParams): boolean {
  if (documentHidden || !visible) {
    return true;
  }
  if (hoveringInteractive) {
    return false;
  }
  return maxDeltaPx <= CURSOR_SETTLE_EPSILON_PX;
}

/**
 * Returns true when an animation loop (WebGL canvas, smooth scroll, ambient)
 * should actively run frames.
 */
export function shouldRunAnimationLoop(
  isInView: boolean,
  documentHidden: boolean,
  prefersReducedMotion: boolean
): boolean {
  return isInView && !documentHidden && !prefersReducedMotion;
}

export interface AdaptiveDprParams {
  devicePixelRatio: number;
  isSoftwareGl: boolean;
  isCoarsePointer: boolean;
  hardwareConcurrency?: number;
}

/**
 * Computes a visually crisp yet GPU-budgeted WebGL pixel ratio:
 * - Software WebGL: 1.0
 * - Mobile/touch or low-core devices (<= 4 threads): capped at 1.25
 * - Desktop hardware GPUs: capped at 1.5 (saves ~44% fragment shader work vs 2.0 on Retina)
 */
export function computeOptimalPixelRatio({
  devicePixelRatio,
  isSoftwareGl,
  isCoarsePointer,
  hardwareConcurrency,
}: AdaptiveDprParams): number {
  if (isSoftwareGl) return 1;
  const safeDpr = Number.isFinite(devicePixelRatio) && devicePixelRatio > 0 ? devicePixelRatio : 1;
  const isLowPower =
    isCoarsePointer ||
    (typeof hardwareConcurrency === 'number' && hardwareConcurrency > 0 && hardwareConcurrency <= 4);
  const cap = isLowPower ? 1.25 : 1.5;
  return Math.max(1, Math.min(safeDpr, cap));
}

export interface SmoothWheelParams {
  prefersReducedMotion: boolean;
  isCoarsePointer: boolean;
  viewportWidth: number;
}

/**
 * Enables JS wheel smoothing only on desktop fine-pointer devices so touch/mobile
 * keeps 100% native OS compositor momentum scrolling.
 */
export function shouldUseSmoothWheel({
  prefersReducedMotion,
  isCoarsePointer,
  viewportWidth,
}: SmoothWheelParams): boolean {
  if (prefersReducedMotion || isCoarsePointer) return false;
  return viewportWidth >= 768;
}

export interface LenisSleepParams {
  velocity: number;
  targetScroll: number;
  animatedScroll: number;
  isScrolling: boolean | string;
}

/**
 * Returns true once Lenis has settled so its rAF loop can sleep at 0% idle CPU
 * until the next wheel, keyboard, or programmatic scroll event.
 */
export function shouldLenisSleep({
  velocity,
  targetScroll,
  animatedScroll,
  isScrolling,
}: LenisSleepParams): boolean {
  if (Boolean(isScrolling)) return false;
  return Math.abs(velocity) < 0.05 && Math.abs(targetScroll - animatedScroll) < 0.5;
}
