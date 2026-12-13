import test from 'node:test';
import assert from 'node:assert/strict';
import { calculateProgress, clampDuration, formatTimeUnit, getRemainingMilliseconds, splitDuration } from './countdownTimerLogic.js';

test('timer duration is bounded and invalid values use the default', () => {
  assert.equal(clampDuration(225), 225);
  assert.equal(clampDuration(0), 1);
  assert.equal(clampDuration(-4), 1);
  assert.equal(clampDuration(500000), 359999);
  assert.equal(clampDuration('invalid'), 225);
});

test('duration splits into hours, minutes, and seconds', () => {
  assert.deepEqual(splitDuration(225), { hours: 0, minutes: 3, seconds: 45 });
  assert.deepEqual(splitDuration(3661), { hours: 1, minutes: 1, seconds: 1 });
  assert.equal(formatTimeUnit(3), '03');
});

test('remaining time never goes below zero', () => {
  assert.equal(getRemainingMilliseconds(5000, 2000), 3000);
  assert.equal(getRemainingMilliseconds(5000, 6000), 0);
  assert.equal(getRemainingMilliseconds('bad', 0), 0);
});

test('progress reflects elapsed time and stays within the dial', () => {
  assert.equal(calculateProgress(100, 100000), 0);
  assert.equal(calculateProgress(100, 50000), 0.5);
  assert.equal(calculateProgress(100, 0), 1);
  assert.equal(calculateProgress(100, -500), 1);
});
