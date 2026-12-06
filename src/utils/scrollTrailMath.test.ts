import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildSmoothVerticalBezierPath,
  computeLayoutAwareWaypoints,
  detectVerticalGutters,
  getPointAtTrailLength,
  sampleVerticalBezierTrail,
  type SectionLayoutSnapshot,
} from './scrollTrailMath';

test('detectVerticalGutters finds midpoint gaps between side-by-side cards', () => {
  const gutters = detectVerticalGutters([
    { left: 100, right: 480, top: 200, bottom: 420, width: 380, height: 220 },
    { left: 504, right: 884, top: 200, bottom: 420, width: 380, height: 220 },
    { left: 908, right: 1288, top: 200, bottom: 420, width: 380, height: 220 },
  ]);

  assert.equal(gutters.length, 2);
  assert.equal(gutters[0].x, 492);
  assert.equal(gutters[0].gapWidth, 24);
  assert.equal(gutters[1].x, 896);
});

test('computeLayoutAwareWaypoints keeps all desktop waypoints exclusively on the right side margin', () => {
  const sections: SectionLayoutSnapshot[] = [
    { id: 'hero', top: 64, bottom: 720, contentLeft: 120, contentRight: 1320, cards: [] },
    { id: 'about', top: 740, bottom: 1300, contentLeft: 120, contentRight: 1320, cards: [] },
    { id: 'events', top: 1340, bottom: 2000, contentLeft: 120, contentRight: 1320, cards: [] },
  ];

  const waypoints = computeLayoutAwareWaypoints(sections, 1440, 2100);
  assert.ok(waypoints.length >= 4);
  for (const wp of waypoints) {
    assert.ok(
      wp.x >= 1320 && wp.x <= 1440,
      `desktop waypoint x=${wp.x} should stay strictly inside right margin`
    );
  }
  for (let i = 1; i < waypoints.length; i++) {
    assert.ok(waypoints[i].y > waypoints[i - 1].y);
  }
});

test('computeLayoutAwareWaypoints keeps mobile waypoints hugging the right outer margin only', () => {
  const sections: SectionLayoutSnapshot[] = [
    { id: 'hero', top: 64, bottom: 680, contentLeft: 16, contentRight: 374, cards: [] },
    { id: 'about', top: 700, bottom: 1300, contentLeft: 16, contentRight: 374, cards: [] },
  ];
  const waypoints = computeLayoutAwareWaypoints(sections, 390, 1400);
  for (const wp of waypoints) {
    assert.ok(
      wp.x >= 370 && wp.x <= 390,
      `mobile waypoint x=${wp.x} should stay strictly on the right outer margin`
    );
  }
});

test('buildSmoothVerticalBezierPath outputs continuous cubic Bezier C segments with vertical tangents', () => {
  const d = buildSmoothVerticalBezierPath([
    { x: 1392, y: 80, kind: 'start' },
    { x: 1368, y: 600, kind: 'margin' },
    { x: 1392, y: 1200, kind: 'end' },
  ]);

  assert.ok(d.startsWith('M 1392.0 80.0'));
  const cMatches = d.match(/ C /g);
  assert.equal(cMatches?.length, 2);
  assert.ok(d.includes('C 1392.0 '));
});

test('sampleVerticalBezierTrail and getPointAtTrailLength interpolate accurately along the trail', () => {
  const lut = sampleVerticalBezierTrail([
    { x: 1390, y: 100, kind: 'start' },
    { x: 1370, y: 600, kind: 'margin' },
    { x: 1390, y: 1100, kind: 'end' },
  ]);

  assert.ok(lut.points.length > 20);
  assert.ok(lut.totalLength >= 1000);

  const start = getPointAtTrailLength(lut, 0);
  assert.equal(start.x, 1390);
  assert.equal(start.y, 100);

  const mid = getPointAtTrailLength(lut, lut.totalLength / 2);
  assert.ok(Math.abs(mid.y - 600) < 12, `expected midpoint y near 600, got ${mid.y}`);
  assert.ok(mid.x >= 1368 && mid.x <= 1392);

  const end = getPointAtTrailLength(lut, lut.totalLength + 50);
  assert.equal(end.x, 1390);
  assert.equal(end.y, 1100);
});
