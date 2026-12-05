import assert from 'node:assert/strict';
import test from 'node:test';
import {
  BACK_TO_TOP_THRESHOLD_PX,
  computeScrollRingMetrics,
} from './scrollUtils.ts';

test('BackToTop remains hidden below 500px and becomes visible at >= 500px', () => {
  const below = computeScrollRingMetrics(499, 0.2, 23);
  assert.equal(below.visible, false);

  const exact = computeScrollRingMetrics(BACK_TO_TOP_THRESHOLD_PX, 0.25, 23);
  assert.equal(exact.visible, true);

  const above = computeScrollRingMetrics(1400, 0.75, 23);
  assert.equal(above.visible, true);
});

test('Circular scroll ring strokeDashoffset maps 0% to full circumference and 100% to 0', () => {
  const radius = 20;
  const circ = 2 * Math.PI * radius;

  const start = computeScrollRingMetrics(600, 0, radius);
  assert.ok(Math.abs(start.strokeDashoffset - circ) < 1e-6);

  const half = computeScrollRingMetrics(1200, 0.5, radius);
  assert.ok(Math.abs(half.strokeDashoffset - circ / 2) < 1e-6);

  const end = computeScrollRingMetrics(2400, 1, radius);
  assert.ok(Math.abs(end.strokeDashoffset) < 1e-6);
});

test('Circular scroll ring clamps out-of-range and non-finite inputs safely', () => {
  const over = computeScrollRingMetrics(900, 1.8, 22);
  assert.equal(over.clampedProgress, 1);
  assert.equal(over.strokeDashoffset, 0);

  const invalid = computeScrollRingMetrics(Number.NaN, Number.NaN, 22);
  assert.equal(invalid.visible, false);
  assert.equal(invalid.clampedProgress, 0);
});
