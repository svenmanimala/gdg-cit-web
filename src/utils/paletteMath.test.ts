import test from 'node:test';
import assert from 'node:assert/strict';
import {
  advancePaletteTransition,
  advanceStationSpin,
  computePaletteStationTransform,
  createPaletteTransition,
  getTargetPaletteAngle,
  normalizeAngleDelta,
  PALETTE_SECONDS_PER_STEP,
  STATION_ACTIVE_SPIN_SPEED,
  STATION_IDLE_SPIN_SPEED,
  stepCircularIndex,
} from './paletteMath';

test('stepCircularIndex wraps forwards and backwards cleanly', () => {
  assert.equal(stepCircularIndex(4, 1, 5), 0);
  assert.equal(stepCircularIndex(0, -1, 5), 4);
  assert.equal(stepCircularIndex(2, 2, 5), 4);
  assert.equal(stepCircularIndex(0, 1, 0), 0);
});

test('normalizeAngleDelta picks shortest rotational arc', () => {
  const d1 = normalizeAngleDelta(0, (Math.PI * 3) / 2);
  assert.ok(Math.abs(d1 - -Math.PI / 2) < 1e-6);

  const d2 = normalizeAngleDelta(0, Math.PI / 2);
  assert.ok(Math.abs(d2 - Math.PI / 2) < 1e-6);
});

test('computePaletteStationTransform places active station at front +Z with maximum prominence', () => {
  const rot = getTargetPaletteAngle(2, 5);
  const active = computePaletteStationTransform(2, 5, rot, 3);
  const back = computePaletteStationTransform(4, 5, rot, 3);

  assert.ok(Math.abs(active.x) < 1e-5);
  assert.ok(Math.abs(active.z - 3) < 1e-5);
  assert.ok(Math.abs(active.prominence - 1) < 1e-5);
  assert.ok(active.scale > back.scale);
  assert.ok(active.elevationY > back.elevationY);
});

test('two-station rotation takes exactly 2x duration and matches 1-station angular speed', () => {
  const a0 = getTargetPaletteAngle(0, 5);
  const a1 = getTargetPaletteAngle(1, 5);
  const a2 = getTargetPaletteAngle(2, 5);

  const t1 = createPaletteTransition(a0, a1, 5, PALETTE_SECONDS_PER_STEP);
  const t2 = createPaletteTransition(a0, a2, 5, PALETTE_SECONDS_PER_STEP);

  assert.ok(Math.abs(t2.durationSec - t1.durationSec * 2) < 1e-6);

  const end1 = advancePaletteTransition(t1, t1.durationSec);
  const end2 = advancePaletteTransition(t2, t2.durationSec);
  assert.equal(end1.done, true);
  assert.equal(end2.done, true);
  assert.ok(Math.abs(end1.angle - a1) < 1e-6);
  assert.ok(Math.abs(end2.angle - a2) < 1e-6);
});

test('advanceStationSpin stays continuous with zero jump when active status flips after long elapsed time', () => {
  let state = { angle: 12.5, speed: STATION_IDLE_SPIN_SPEED };
  state = advanceStationSpin(state, true, 0.016);
  assert.ok(state.angle > 12.5 && state.angle < 12.6);
  assert.ok(state.speed > STATION_IDLE_SPIN_SPEED && state.speed <= STATION_ACTIVE_SPIN_SPEED);
});
