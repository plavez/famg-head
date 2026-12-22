import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createTiltDetector } from '../js/tilt.js';

function run(det, samples, t0 = 1000, step = 50) {
  return samples.map((z, i) => det.feed(z, t0 + i * step));
}

test('small wobble near the forehead never triggers', () => {
  const det = createTiltDetector({ holdMs: 0 });
  const out = run(det, [0, 2.5, -2.5, 1, -2, 2.4, -1.9, 0]);
  assert.ok(out.every((r) => r === null));
});

test('screen to the floor (z opposite to upSign) counts once as correct', () => {
  const det = createTiltDetector({ holdMs: 0 });
  const out = run(det, [0, 7, 7, 7, 7]);
  assert.deepEqual(out, [null, 'correct', null, null, null]);
});

test('screen to the ceiling is skip; upSign 1 flips it to correct', () => {
  assert.equal(createTiltDetector({ holdMs: 0 }).feed(-7, 1000), 'skip');
  assert.equal(createTiltDetector({ upSign: 1, holdMs: 0 }).feed(-7, 1000), 'correct');
});

test('next gesture needs a return to neutral and the cooldown', () => {
  const det = createTiltDetector({ holdMs: 0 });
  assert.equal(det.feed(7, 1000), 'correct');
  assert.equal(det.feed(-7, 1100), null);   // no neutral in between
  assert.equal(det.feed(0, 1200), null);    // back to neutral, cooldown not over
  assert.equal(det.feed(7, 1300), null);    // still in cooldown (300 ms)
  assert.equal(det.feed(0, 1400), null);
  assert.equal(det.feed(-7, 1600), 'skip'); // 600 ms later, after neutral
});

test('reset blocks gestures for the cooldown', () => {
  const det = createTiltDetector({ holdMs: 0 });
  det.reset(1000);
  assert.equal(det.feed(7, 1200), null);
  assert.equal(det.feed(0, 1300), null);
  assert.equal(det.feed(7, 1600), 'correct');
});

test('a single jerk sample does not fire; a tilt held for holdMs does', () => {
  const det = createTiltDetector({ holdMs: 100 });
  assert.equal(det.feed(8, 1000), null);
  assert.equal(det.feed(0, 1030), null);   // jerk over
  assert.equal(det.feed(7, 1060), null);
  assert.equal(det.feed(7, 1120), null);
  assert.equal(det.feed(7, 1170), 'correct'); // held 110 ms
});

test('baseline: rest tilted toward the ceiling counts as neutral', () => {
  const det = createTiltDetector({ holdMs: 0 });
  det.setBaseline(-3.5); // forehead slopes back: screen 20° up (upSign -1)
  const out = [-3.5, -5, -2, -4.5, -3].map((z, i) => det.feed(z, 1000 + i * 50));
  assert.ok(out.every((r) => r === null), 'wobble around rest');
  assert.equal(det.feed(-10, 1300), 'skip');
  assert.equal(det.feed(-3.5, 1900), null);  // back to rest re-arms
  assert.equal(det.feed(-10, 2000), 'skip'); // second skip in a row works
});

test('baseline is clamped to ±30°', () => {
  const det = createTiltDetector({ holdMs: 0 });
  det.setBaseline(-9);
  assert.equal(det.feed(1.2, 1000), 'correct'); // baseline -30°; 1.2 ≈ +7° → +37°
});

import { median } from '../js/tilt.js';

test('median ignores single outliers', () => {
  assert.equal(median([-3, -3.4, 9, -3.2, -3.1]), -3.1);
  assert.equal(median([]), 0);
});

const zAt = (deg) => -9.81 * Math.sin((deg * Math.PI) / 180); // + deg = screen toward the ceiling (iPhone)

test('up and down need the same head tilt from a rest tilted 20° toward the ceiling', () => {
  for (const [deg, want] of [[20 + 35, 'skip'], [20 - 35, 'correct']]) {
    const det = createTiltDetector({ holdMs: 0 });
    det.setBaseline(zAt(20));
    assert.equal(det.feed(zAt(20), 1000), null);
    assert.equal(det.feed(zAt(deg), 1100), want, `tilt to ${deg}°`);
  }
});

test('skip still works from a rest tilted 30° toward the ceiling', () => {
  const det = createTiltDetector({ holdMs: 0 });
  det.setBaseline(zAt(30));
  assert.equal(det.feed(zAt(30), 1000), null);
  assert.equal(det.feed(zAt(65), 1100), 'skip');
});

test('a wrong start calibration fixes itself when the phone rests steadily', () => {
  // start measured mid-lift (30° up), real rest at the forehead is 5° up
  for (const [deg, want] of [[5 + 35, 'skip'], [5 - 35, 'correct']]) {
    const det = createTiltDetector({ holdMs: 0 });
    det.setBaseline(zAt(30));
    det.reset(0);
    let t = 0;
    for (; t <= 800; t += 50) assert.equal(det.feed(zAt(5 + Math.sin(t) * 1.5), t), null);
    assert.equal(det.feed(zAt(deg), t + 50), want, `tilt to ${deg}°`);
  }
});

test('holding a tilt between neutral and threshold does not fire a gesture', () => {
  const det = createTiltDetector({ holdMs: 0 });
  let out = [];
  for (let t = 0; t <= 1500; t += 50) out.push(det.feed(zAt(25), t));
  assert.ok(out.every((r) => r === null));
});
