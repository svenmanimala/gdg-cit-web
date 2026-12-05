/**
 * Pure spatial canvas math for the infinite 2D Digital Desk workspace
 * (panning, cursor-centered zooming, dragging in world coordinates, z-index stacking).
 */

export const MIN_DESK_ZOOM = 0.55;
export const MAX_DESK_ZOOM = 1.85;

export interface DeskViewport {
  panX: number;
  panY: number;
  zoom: number;
}

export interface DeskItemPose {
  id: string;
  x: number;
  y: number;
  rotation: number;
  zIndex: number;
}

export function clampDeskZoom(
  zoom: number,
  min: number = MIN_DESK_ZOOM,
  max: number = MAX_DESK_ZOOM
): number {
  if (!Number.isFinite(zoom)) return 1;
  return Math.max(min, Math.min(max, Number(zoom.toFixed(3))));
}

/**
 * Zooms smoothly around a local anchor point (e.g. pointer or canvas center)
 * so the world point under the anchor stays stationary.
 */
export function zoomDeskAroundPoint(
  viewport: DeskViewport,
  anchorX: number,
  anchorY: number,
  targetZoom: number
): DeskViewport {
  const nextZoom = clampDeskZoom(targetZoom);
  const ratio = nextZoom / viewport.zoom;
  const panX = anchorX - (anchorX - viewport.panX) * ratio;
  const panY = anchorY - (anchorY - viewport.panY) * ratio;
  return {
    panX: Number(panX.toFixed(2)),
    panY: Number(panY.toFixed(2)),
    zoom: nextZoom,
  };
}

/**
 * Converts screen-space pointer movement into world-space delta under current zoom.
 */
export function screenDeltaToWorld(
  dx: number,
  dy: number,
  zoom: number
): { dx: number; dy: number } {
  const safeZoom = Math.max(MIN_DESK_ZOOM, zoom);
  return {
    dx: dx / safeZoom,
    dy: dy / safeZoom,
  };
}

/**
 * Brings the selected desk item cleanly to the top of the z-order stack.
 */
export function bringDeskItemToFront<T extends { id: string; zIndex: number }>(
  items: T[],
  targetId: string
): T[] {
  const maxZ = items.reduce((acc, item) => Math.max(acc, item.zIndex), 1);
  return items.map((item) =>
    item.id === targetId ? { ...item, zIndex: maxZ + 1 } : item
  );
}
