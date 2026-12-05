import test from 'node:test';
import assert from 'node:assert/strict';
import {
  CURSOR_SETTLE_EPSILON_PX,
  shouldCursorSleep,
  shouldRunAnimationLoop,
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
