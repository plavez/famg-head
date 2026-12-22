import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createTiltDetector } from '../js/tilt.js';

function run(det, samples, t0 = 1000, step = 50) {
  return samples.map((z, i) => det.feed(z, t0 + i * step));
}

test('small wobble near the forehead never triggers', () => {
  const det = createTiltDetector();
  const out = run(det, [0, 2.5, -2.5, 1, -2, 2.4, -1.9, 0]);
  assert.ok(out.every((r) => r === null));
});

test('screen to the floor (z opposite to upSign) counts once as correct', () => {
  const det = createTiltDetector();
  const out = run(det, [0, 7, 7, 7, 7]);
  assert.deepEqual(out, [null, 'correct', null, null, null]);
});

test('screen to the ceiling is skip; upSign 1 flips it to correct', () => {
  assert.equal(createTiltDetector().feed(-7, 1000), 'skip');
  assert.equal(createTiltDetector({ upSign: 1 }).feed(-7, 1000), 'correct');
});

test('next gesture needs a return to neutral and the cooldown', () => {
  const det = createTiltDetector();
  assert.equal(det.feed(7, 1000), 'correct');
  assert.equal(det.feed(-7, 1100), null);   // no neutral in between
  assert.equal(det.feed(0, 1200), null);    // back to neutral, cooldown not over
  assert.equal(det.feed(7, 1300), null);    // still in cooldown (300 ms)
  assert.equal(det.feed(0, 1400), null);
  assert.equal(det.feed(-7, 1600), 'skip'); // 600 ms later, after neutral
});

test('reset blocks gestures for the cooldown', () => {
  const det = createTiltDetector();
  det.reset(1000);
  assert.equal(det.feed(7, 1200), null);
  assert.equal(det.feed(0, 1300), null);
  assert.equal(det.feed(7, 1600), 'correct');
});
