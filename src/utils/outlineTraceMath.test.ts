import test from 'node:test';
import assert from 'node:assert/strict';
import { computeSplitOutlineGeometry } from './outlineTraceMath';

test('computeSplitOutlineGeometry returns null for zero or invalid dimensions', () => {
  assert.equal(computeSplitOutlineGeometry(0, 120), null);
  assert.equal(computeSplitOutlineGeometry(400, 0), null);
  assert.equal(computeSplitOutlineGeometry(-10, 100), null);
  assert.equal(computeSplitOutlineGeometry(Number.NaN, 120), null);
});

test('computeSplitOutlineGeometry creates symmetrical top and bottom paths meeting at right midpoint', () => {
  const geom = computeSplitOutlineGeometry(800, 140, 12, 3);
  assert.ok(geom);

  // Both paths start at left midpoint (1.5, 70) and end at right midpoint (798.5, 70)
  assert.ok(geom.topPath.startsWith('M 1.5 70 '));
  assert.ok(geom.topPath.endsWith(' L 798.5 70'));
  assert.ok(geom.bottomPath.startsWith('M 1.5 70 '));
  assert.ok(geom.bottomPath.endsWith(' L 798.5 70'));

  // Top path traces clockwise arcs (sweep-flag = 1), bottom path traces counter-clockwise arcs (sweep-flag = 0)
  assert.ok(geom.topPath.includes('A 12 12 0 0 1'));
  assert.ok(geom.bottomPath.includes('A 12 12 0 0 0'));
});

test('computeSplitOutlineGeometry computes exact half-perimeter and resting left-bar dashoffset', () => {
  const geom = computeSplitOutlineGeometry(800, 140, 12, 3);
  assert.ok(geom);

  const innerW = 797;
  const innerH = 137;
  const r = 12;
  const expectedHalf = 2 * (innerH / 2 - r) + (innerW - 2 * r) + Math.PI * r;

  assert.ok(Math.abs(geom.totalHalfLength - expectedHalf) < 0.05);
  assert.ok(Math.abs(geom.restingVisibleLength - (innerH / 2 - r)) < 0.05);
  assert.equal(geom.activeDashOffset, 0);
  assert.ok(geom.dashArray > geom.totalHalfLength);
  assert.ok(
    Math.abs(geom.dashArray - geom.restingDashOffset - geom.restingVisibleLength) < 0.05
  );
});

test('computeSplitOutlineGeometry clamps corner radius safely on compact cards', () => {
  const geom = computeSplitOutlineGeometry(200, 20, 24, 3);
  assert.ok(geom);

  // Max radius is innerHeight / 2 = 8.5
  assert.equal(geom.radius, 8.5);
  assert.ok(geom.restingVisibleLength > 0);
  assert.ok(geom.restingDashOffset < geom.dashArray);
});
