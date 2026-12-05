/**
 * Pure math helpers for the interactive Three.js Revolving Team Palette.
 */

export interface PaletteStationTransform {
  x: number;
  z: number;
  angle: number;
  prominence: number; // 0 (back) -> 1 (front center)
  scale: number;
  elevationY: number;
}

/**
 * Wraps an index circularly across [0, count - 1].
 */
export function stepCircularIndex(
  currentIndex: number,
  delta: number,
  count: number
): number {
  if (count <= 0) return 0;
  return (((currentIndex + delta) % count) + count) % count;
}

/**
 * Computes the shortest signed angular difference in radians within [-PI, PI]
 * so the 3D palette turntable always revolves along the shortest arc.
 */
export function normalizeAngleDelta(currentRad: number, targetRad: number): number {
  const twoPi = Math.PI * 2;
  let diff = (targetRad - currentRad) % twoPi;
  if (diff > Math.PI) diff -= twoPi;
  if (diff < -Math.PI) diff += twoPi;
  return diff;
}

/**
 * Returns the turntable rotation angle (radians) that brings `index`
 * cleanly to the front (+Z) viewer position.
 */
export function getTargetPaletteAngle(index: number, count: number): number {
  if (count <= 0) return 0;
  return -((index / count) * Math.PI * 2);
}

/**
 * Computes 3D orbit position, prominence weight, scale, and hover elevation
 * for each team station on the revolving palette ring.
 */
export function computePaletteStationTransform(
  stationIndex: number,
  totalStations: number,
  paletteRotationRad: number,
  radius: number
): PaletteStationTransform {
  const baseAngle = (stationIndex / Math.max(1, totalStations)) * Math.PI * 2;
  const worldAngle = baseAngle + paletteRotationRad;
  const x = Math.sin(worldAngle) * radius;
  const z = Math.cos(worldAngle) * radius;
  // cos(0) = +1 (front closest to camera), cos(PI) = -1 (back)
  const prominence = Math.max(0, Math.min(1, (Math.cos(worldAngle) + 1) / 2));
  const scale = 0.82 + prominence * 0.28;
  const elevationY = prominence * 0.34;
  return {
    x,
    z,
    angle: worldAngle,
    prominence,
    scale,
    elevationY,
  };
}

export interface PaletteRotationTransition {
  startAngle: number;
  deltaAngle: number;
  durationSec: number;
  elapsedSec: number;
}

/**
 * Duration (seconds) to revolve across one adjacent station (2π / N radians).
 * Rotating across two stations takes exactly 2× as long so angular speed
 * remains identical regardless of how many stations are crossed.
 */
export const PALETTE_SECONDS_PER_STEP = 0.65;

/**
 * Computes transition duration strictly proportional to angular travel so
 * 2× rotation distance takes 2× duration at the exact same angular speed.
 */
export function computePaletteTransitionDuration(
  deltaRad: number,
  totalStations: number,
  secondsPerStep = PALETTE_SECONDS_PER_STEP
): number {
  if (totalStations <= 0 || secondsPerStep <= 0) return 0;
  const stepAngle = (Math.PI * 2) / totalStations;
  const steps = Math.abs(deltaRad) / stepAngle;
  return steps * secondsPerStep;
}

/**
 * Creates a shortest-arc rotation transition from currentAngle to targetAngle
 * with duration proportional to angular distance.
 */
export function createPaletteTransition(
  currentAngle: number,
  targetAngle: number,
  totalStations: number,
  secondsPerStep = PALETTE_SECONDS_PER_STEP
): PaletteRotationTransition {
  const deltaAngle = normalizeAngleDelta(currentAngle, targetAngle);
  const durationSec = computePaletteTransitionDuration(
    deltaAngle,
    totalStations,
    secondsPerStep
  );
  return {
    startAngle: currentAngle,
    deltaAngle,
    durationSec,
    elapsedSec: 0,
  };
}

/**
 * Advances a palette transition by `dtSec` along a cosine ease-in-out curve.
 * Because duration scales linearly with |deltaAngle|, both peak and average
 * angular speed are identical for 1-station and 2-station rotations.
 */
export function advancePaletteTransition(
  transition: PaletteRotationTransition,
  dtSec: number
): { angle: number; done: boolean } {
  if (transition.durationSec <= 1e-6) {
    transition.elapsedSec = transition.durationSec;
    return {
      angle: transition.startAngle + transition.deltaAngle,
      done: true,
    };
  }
  transition.elapsedSec = Math.min(
    transition.durationSec,
    transition.elapsedSec + Math.max(0, dtSec)
  );
  const t = transition.elapsedSec / transition.durationSec;
  const eased = 0.5 - 0.5 * Math.cos(Math.PI * t);
  const done = t >= 1;
  return {
    angle: transition.startAngle + transition.deltaAngle * (done ? 1 : eased),
    done,
  };
}

export const STATION_ACTIVE_SPIN_SPEED = 0.95;
export const STATION_IDLE_SPIN_SPEED = 0.35;

export interface StationSpinState {
  angle: number;
  speed: number;
}

/**
 * Integrates a station sculpture's spin angle incrementally while smoothly
 * damping angular velocity toward active or idle speed, preventing any
 * rotational jump or reset when the selected team changes.
 */
export function advanceStationSpin(
  state: StationSpinState,
  isActive: boolean,
  dtSec: number,
  activeSpeed = STATION_ACTIVE_SPIN_SPEED,
  idleSpeed = STATION_IDLE_SPIN_SPEED,
  damping = 6
): StationSpinState {
  const safeDt = Math.max(0, dtSec);
  const targetSpeed = isActive ? activeSpeed : idleSpeed;
  const blend = 1 - Math.exp(-damping * safeDt);
  const nextSpeed = state.speed + (targetSpeed - state.speed) * blend;
  return {
    angle: state.angle + nextSpeed * safeDt,
    speed: nextSpeed,
  };
}

