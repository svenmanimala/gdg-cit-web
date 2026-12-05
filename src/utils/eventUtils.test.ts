import test from 'node:test';
import assert from 'node:assert/strict';
import {
  classifyEventStatus,
  classifyEvents,
  countEventsByStatus,
  filterClassifiedEvents,
  toCalendarDateKey,
} from './eventUtils';
import { EVENTS } from '../data/siteData';

test('toCalendarDateKey formats local dates as YYYY-MM-DD', () => {
  assert.equal(toCalendarDateKey(new Date(2026, 11, 4)), '2026-12-04');
  assert.equal(toCalendarDateKey(new Date(2026, 0, 9)), '2026-01-09');
});

test('classifyEventStatus classifies past, same-day, and future dates accurately', () => {
  const ref = new Date(2026, 11, 4); // 2026-12-04
  assert.equal(classifyEventStatus('2025-12-27', ref), 'past');
  assert.equal(classifyEventStatus('2026-05-23', ref), 'past');
  assert.equal(classifyEventStatus('2026-12-03', ref), 'past');
  assert.equal(classifyEventStatus('2026-12-04', ref), 'upcoming');
  assert.equal(classifyEventStatus('2027-01-15', ref), 'upcoming');
});

test('all 6 real GDG CIT events classify as past on 2026-12-04', () => {
  const ref = new Date(2026, 11, 4);
  const classified = classifyEvents(EVENTS, ref);
  const counts = countEventsByStatus(classified);

  assert.equal(counts.all, 6);
  assert.equal(counts.upcoming, 0);
  assert.equal(counts.past, 6);
  assert.equal(filterClassifiedEvents(classified, 'upcoming').length, 0);
  assert.equal(filterClassifiedEvents(classified, 'past').length, 6);
  assert.equal(filterClassifiedEvents(classified, 'all').length, 6);
});

test('classifyEvents dynamically surfaces upcoming events when reference date is earlier', () => {
  const ref = new Date(2026, 3, 1); // 2026-04-01
  const classified = classifyEvents(EVENTS, ref);
  const counts = countEventsByStatus(classified);

  // Events ending on/after 2026-04-01: ZYNEX (May 23), Flutter Forward (Apr 5), Kubernetes (Apr 7) = 3 upcoming
  // Events ending before 2026-04-01: Cloud Study Jam (Mar 22), PulseX (Jan 16), Embedded Systems (Dec 27) = 3 past
  assert.equal(counts.upcoming, 3);
  assert.equal(counts.past, 3);
});
