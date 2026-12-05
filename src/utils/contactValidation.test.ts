import test from 'node:test';
import assert from 'node:assert/strict';
import { normalizeContactPayload, validateContactForm } from './contactValidation';

test('validateContactForm rejects empty required fields', () => {
  const result = validateContactForm({
    name: '',
    email: '',
    organization: '',
    topic: '',
    message: '',
  });
  assert.equal(result.isValid, false);
  assert.ok(result.errors.name);
  assert.ok(result.errors.email);
  assert.ok(result.errors.topic);
  assert.ok(result.errors.message);
});

test('validateContactForm catches malformed email and short message', () => {
  const result = validateContactForm({
    name: 'Aarav Rao',
    email: 'invalid-email',
    organization: 'CIT',
    topic: 'Sponsorship & Partnerships',
    message: 'Hi there',
  });
  assert.equal(result.isValid, false);
  assert.equal(result.errors.name, undefined);
  assert.ok(result.errors.email);
  assert.ok(result.errors.message);
});

test('validateContactForm accepts valid payload and optional organization', () => {
  const result = validateContactForm({
    name: 'Aarav Rao',
    email: 'aarav@example.com',
    organization: '',
    topic: 'ZYNEX Hackathon Inquiry',
    message: 'We would love to mentor teams during ZYNEX 2026.',
  });
  assert.equal(result.isValid, true);
  assert.deepEqual(result.errors, {});
});

test('normalizeContactPayload trims fields and lowercases email', () => {
  const normalized = normalizeContactPayload({
    name: '  Aarav Rao  ',
    email: '  AARAV@Example.COM ',
    organization: '  Campus Labs ',
    topic: ' General Community Question ',
    message: '  Looking forward to joining!  ',
  });
  assert.deepEqual(normalized, {
    name: 'Aarav Rao',
    email: 'aarav@example.com',
    organization: 'Campus Labs',
    topic: 'General Community Question',
    message: 'Looking forward to joining!',
  });
});
