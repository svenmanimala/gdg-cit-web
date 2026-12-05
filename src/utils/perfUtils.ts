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
