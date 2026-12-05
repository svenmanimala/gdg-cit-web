import assert from 'node:assert/strict';
import test from 'node:test';
import {
  bringDeskItemToFront,
  clampDeskZoom,
  MAX_DESK_ZOOM,
  MIN_DESK_ZOOM,
  screenDeltaToWorld,
  zoomDeskAroundPoint,
} from './deskUtils.ts';

test('clampDeskZoom enforces bounds and recovers from NaN', () => {
  assert.equal(clampDeskZoom(0.1), MIN_DESK_ZOOM);
  assert.equal(clampDeskZoom(4.5), MAX_DESK_ZOOM);
  assert.equal(clampDeskZoom(1.25), 1.25);
  assert.equal(clampDeskZoom(Number.NaN), 1);
});

test('zoomDeskAroundPoint keeps world point under anchor stationary', () => {
  const start = { panX: 100, panY: 50, zoom: 1 };
  const anchorX = 400;
  const anchorY = 300;
  const worldBeforeX = (anchorX - start.panX) / start.zoom;
  const worldBeforeY = (anchorY - start.panY) / start.zoom;

  const next = zoomDeskAroundPoint(start, anchorX, anchorY, 1.5);
  const worldAfterX = (anchorX - next.panX) / next.zoom;
  const worldAfterY = (anchorY - next.panY) / next.zoom;

  assert.ok(Math.abs(worldAfterX - worldBeforeX) < 0.05);
  assert.ok(Math.abs(worldAfterY - worldBeforeY) < 0.05);
});

test('screenDeltaToWorld scales drag movement inversely by zoom', () => {
  const delta = screenDeltaToWorld(100, -50, 2);
  assert.equal(delta.dx, 50);
  assert.equal(delta.dy, -25);
});

test('bringDeskItemToFront raises selected item zIndex above all others', () => {
  const items = [
    { id: 'a', zIndex: 1 },
    { id: 'b', zIndex: 5 },
    { id: 'c', zIndex: 3 },
  ];
  const updated = bringDeskItemToFront(items, 'a');
  const itemA = updated.find((i) => i.id === 'a');
  assert.ok(itemA && itemA.zIndex === 6);
});
