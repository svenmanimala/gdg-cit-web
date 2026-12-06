import test from 'node:test';
import assert from 'node:assert/strict';
import {
  computeOptimalPixelRatio,
  CURSOR_SETTLE_EPSILON_PX,
  shouldCursorSleep,
  shouldLenisSleep,
  shouldRunAnimationLoop,
  shouldUseSmoothWheel,
} from './perfUtils';
import {
  computeScrollProgressRatio,
  findActiveSectionId,
} from './scrollUtils';

test('shouldCursorSleep pauses when hidden, invisible, or settled below epsilon', () => {
  assert.equal(
    shouldCursorSleep({
      visible: true,
      hoveringInteractive: false,
      documentHidden: true,
      maxDeltaPx: 12,
    }),
    true
  );
  assert.equal(
    shouldCursorSleep({
      visible: false,
      hoveringInteractive: true,
      documentHidden: false,
      maxDeltaPx: 20,
    }),
    true
  );
  assert.equal(
    shouldCursorSleep({
      visible: true,
      hoveringInteractive: false,
      documentHidden: false,
      maxDeltaPx: CURSOR_SETTLE_EPSILON_PX,
    }),
    true
  );
  assert.equal(
    shouldCursorSleep({
      visible: true,
      hoveringInteractive: false,
      documentHidden: false,
      maxDeltaPx: 0.8,
    }),
    false
  );
  // While orbiting an interactive element in a visible tab, stay awake even if delta is tiny
  assert.equal(
    shouldCursorSleep({
      visible: true,
      hoveringInteractive: true,
      documentHidden: false,
      maxDeltaPx: 0.01,
    }),
    false
  );
});

test('shouldRunAnimationLoop requires in-view, visible tab, and non-reduced motion', () => {
  assert.equal(shouldRunAnimationLoop(true, false, false), true);
  assert.equal(shouldRunAnimationLoop(false, false, false), false);
  assert.equal(shouldRunAnimationLoop(true, true, false), false);
  assert.equal(shouldRunAnimationLoop(true, false, true), false);
});

test('computeOptimalPixelRatio caps DPR cleanly across software, mobile, and Retina desktop', () => {
  assert.equal(
    computeOptimalPixelRatio({
      devicePixelRatio: 2,
      isSoftwareGl: true,
      isCoarsePointer: false,
      hardwareConcurrency: 8,
    }),
    1
  );
  assert.equal(
    computeOptimalPixelRatio({
      devicePixelRatio: 3,
      isSoftwareGl: false,
      isCoarsePointer: true,
      hardwareConcurrency: 8,
    }),
    1.25
  );
  assert.equal(
    computeOptimalPixelRatio({
      devicePixelRatio: 2,
      isSoftwareGl: false,
      isCoarsePointer: false,
      hardwareConcurrency: 4,
    }),
    1.25
  );
  assert.equal(
    computeOptimalPixelRatio({
      devicePixelRatio: 2,
      isSoftwareGl: false,
      isCoarsePointer: false,
      hardwareConcurrency: 12,
    }),
    1.5
  );
  assert.equal(
    computeOptimalPixelRatio({
      devicePixelRatio: 1,
      isSoftwareGl: false,
      isCoarsePointer: false,
      hardwareConcurrency: 8,
    }),
    1
  );
});

test('shouldUseSmoothWheel disables Lenis on touch/mobile and reduced motion', () => {
  assert.equal(
    shouldUseSmoothWheel({ prefersReducedMotion: false, isCoarsePointer: false, viewportWidth: 1440 }),
    true
  );
  assert.equal(
    shouldUseSmoothWheel({ prefersReducedMotion: false, isCoarsePointer: true, viewportWidth: 1024 }),
    false
  );
  assert.equal(
    shouldUseSmoothWheel({ prefersReducedMotion: false, isCoarsePointer: false, viewportWidth: 390 }),
    false
  );
  assert.equal(
    shouldUseSmoothWheel({ prefersReducedMotion: true, isCoarsePointer: false, viewportWidth: 1440 }),
    false
  );
});

test('shouldLenisSleep returns true only when scroll velocity and delta settle', () => {
  assert.equal(
    shouldLenisSleep({ velocity: 0, targetScroll: 400, animatedScroll: 400.1, isScrolling: false }),
    true
  );
  assert.equal(
    shouldLenisSleep({ velocity: 0.4, targetScroll: 400, animatedScroll: 400, isScrolling: false }),
    false
  );
  assert.equal(
    shouldLenisSleep({ velocity: 0, targetScroll: 410, animatedScroll: 400, isScrolling: false }),
    false
  );
  assert.equal(
    shouldLenisSleep({ velocity: 0, targetScroll: 400, animatedScroll: 400, isScrolling: 'smooth' }),
    false
  );
});

test('computeScrollProgressRatio clamps progress cleanly between 0 and 1', () => {
  assert.equal(computeScrollProgressRatio(0, 2000, 1000), 0);
  assert.equal(computeScrollProgressRatio(500, 2000, 1000), 0.5);
  assert.equal(computeScrollProgressRatio(1000, 2000, 1000), 1);
  assert.equal(computeScrollProgressRatio(1400, 2000, 1000), 1);
  assert.equal(computeScrollProgressRatio(-50, 2000, 1000), 0);
  assert.equal(computeScrollProgressRatio(100, 800, 900), 1);
});

test('findActiveSectionId returns the last section whose top is at or above triggerY', () => {
  const sections = [
    { id: 'about', docTop: 600 },
    { id: 'teams', docTop: 1400 },
    { id: 'events', docTop: 2600 },
  ];
  assert.equal(findActiveSectionId(sections, 200), '');
  assert.equal(findActiveSectionId(sections, 600), 'about');
  assert.equal(findActiveSectionId(sections, 1399), 'about');
  assert.equal(findActiveSectionId(sections, 1500), 'teams');
  assert.equal(findActiveSectionId(sections, 3200), 'events');
});
