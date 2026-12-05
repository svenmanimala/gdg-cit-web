import test from 'node:test';
import assert from 'node:assert/strict';
import {
  advancePaletteTransition,
  advanceStationSpin,
  computePaletteStationTransform,
  computePaletteTransitionDuration,
  createPaletteTransition,
  getTargetPaletteAngle,
  normalizeAngleDelta,
  PALETTE_SECONDS_PER_STEP,
  STATION_ACTIVE_SPIN_SPEED,
  STATION_IDLE_SPIN_SPEED,
  stepCircularIndex,
} from './paletteMath';

test('stepCircularIndex wraps forwards and backwards cleanly', () => {
  assert.equal(stepCircularIndex(0, -1, 5), 4);
  assert.equal(stepCircularIndex(4, 1, 5), 0);
  assert.equal(stepCircularIndex(2, 7, 5), 4);
  assert.equal(stepCircularIndex(1, -6, 5), 0);
});

test('normalizeAngleDelta picks shortest rotational arc', () => {
  const almostFullTurn = (Math.PI * 11) / 6; // 330 deg
  const delta = normalizeAngleDelta(0, almostFullTurn);
  assert.ok(Math.abs(delta + Math.PI / 6) < 1e-6);

  const reverseDelta = normalizeAngleDelta(almostFullTurn, 0);
  assert.ok(Math.abs(reverseDelta - Math.PI / 6) < 1e-6);
});

test('computePaletteStationTransform places active station at front +Z with maximum prominence', () => {
  const targetAngle = getTargetPaletteAngle(2, 5);
  const frontStation = computePaletteStationTransform(2, 5, targetAngle, 3.2);
  const backStation = computePaletteStationTransform(0, 5, targetAngle, 3.2);

  assert.ok(Math.abs(frontStation.x) < 1e-6);
  assert.ok(Math.abs(frontStation.z - 3.2) < 1e-6);
  assert.ok(Math.abs(frontStation.prominence - 1) < 1e-6);
  assert.ok(frontStation.scale > backStation.scale);
  assert.ok(frontStation.elevationY > backStation.elevationY);
});

test('two-station rotation takes exactly 2x duration and matches 1-station angular speed', () => {
  const a0 = getTargetPaletteAngle(0, 5);
  const a1 = getTargetPaletteAngle(1, 5);
  const a2 = getTargetPaletteAngle(2, 5);

  const oneStep = createPaletteTransition(a0, a1, 5, PALETTE_SECONDS_PER_STEP);
  const twoSteps = createPaletteTransition(a0, a2, 5, PALETTE_SECONDS_PER_STEP);

  assert.ok(Math.abs(oneStep.durationSec - PALETTE_SECONDS_PER_STEP) < 1e-9);
  assert.ok(Math.abs(twoSteps.durationSec - PALETTE_SECONDS_PER_STEP * 2) < 1e-9);
  assert.ok(
    Math.abs(
      computePaletteTransitionDuration(twoSteps.deltaAngle, 5) /
        computePaletteTransitionDuration(oneStep.deltaAngle, 5) -
        2
    ) < 1e-9
  );

  // Average angular speed is identical
  const avgSpeed1 = Math.abs(oneStep.deltaAngle) / oneStep.durationSec;
  const avgSpeed2 = Math.abs(twoSteps.deltaAngle) / twoSteps.durationSec;
  assert.ok(Math.abs(avgSpeed1 - avgSpeed2) < 1e-9);

  // Peak angular speed around midpoint (t = 0.5) is identical
  const dt = 0.001;
  const midBefore1 = advancePaletteTransition({ ...oneStep }, oneStep.durationSec * 0.5).angle;
  const midAfter1 = advancePaletteTransition({ ...oneStep }, oneStep.durationSec * 0.5 + dt).angle;
  const peakSpeed1 = Math.abs(midAfter1 - midBefore1) / dt;

  const midBefore2 = advancePaletteTransition({ ...twoSteps }, twoSteps.durationSec * 0.5).angle;
  const midAfter2 = advancePaletteTransition({ ...twoSteps }, twoSteps.durationSec * 0.5 + dt).angle;
  const peakSpeed2 = Math.abs(midAfter2 - midBefore2) / dt;

  assert.ok(Math.abs(peakSpeed1 - peakSpeed2) < 1e-3);

  // After 1-step duration, 1-step is done while 2-step is exactly halfway (at station 1)
  const res1 = advancePaletteTransition(oneStep, PALETTE_SECONDS_PER_STEP);
  const res2Half = advancePaletteTransition(twoSteps, PALETTE_SECONDS_PER_STEP);
  assert.equal(res1.done, true);
  assert.ok(Math.abs(res1.angle - a1) < 1e-9);
  assert.equal(res2Half.done, false);
  assert.ok(Math.abs(res2Half.angle - a1) < 1e-9);

  // After another 1-step duration, 2-step finishes cleanly at station 2
  const res2Full = advancePaletteTransition(twoSteps, PALETTE_SECONDS_PER_STEP);
  assert.equal(res2Full.done, true);
  assert.ok(Math.abs(res2Full.angle - a2) < 1e-9);
});

test('advanceStationSpin stays continuous with zero jump when active status flips after long elapsed time', () => {
  const dt = 1 / 60;
  let state = { angle: 1.0, speed: STATION_IDLE_SPIN_SPEED };

  // Simulate 20 seconds of idle rotation
  for (let i = 0; i < 1200; i++) {
    state = advanceStationSpin(state, false, dt);
  }
  const angleBeforeClick = state.angle;

  // Click activates this station: next frame must move forward smoothly with no snap or reset
  const firstActiveFrame = advanceStationSpin(state, true, dt);
  const frameDelta = firstActiveFrame.angle - angleBeforeClick;
  assert.ok(frameDelta > 0, 'Spin must continue forward');
  assert.ok(
    frameDelta < STATION_ACTIVE_SPIN_SPEED * dt * 1.1,
    `Expected smooth continuous delta, got jump of ${frameDelta} rad`
  );
  assert.ok(firstActiveFrame.speed > STATION_IDLE_SPIN_SPEED);

  // After ramping up, speed approaches active spin speed and switching back to idle also stays continuous
  let activeState = firstActiveFrame;
  for (let i = 0; i < 120; i++) {
    activeState = advanceStationSpin(activeState, true, dt);
  }
  assert.ok(Math.abs(activeState.speed - STATION_ACTIVE_SPIN_SPEED) < 0.01);

  const angleBeforeDeactivate = activeState.angle;
  const firstIdleFrame = advanceStationSpin(activeState, false, dt);
  const idleDelta = firstIdleFrame.angle - angleBeforeDeactivate;
  assert.ok(idleDelta > 0 && idleDelta <= STATION_ACTIVE_SPIN_SPEED * dt);
});

