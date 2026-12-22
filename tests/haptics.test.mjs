import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createHaptics } from '../js/haptics.js';

test('Android: vibrate twice for correct, once longer for skip', () => {
  const calls = [];
  const h = createHaptics({ vibrate: (p) => calls.push(p) }, null);
  h.correct();
  h.skip();
  assert.deepEqual(calls, [[40, 70, 40], [120]]);
});

test('iPhone (no vibrate): taps the hidden switch — twice for correct, once for skip', async () => {
  let clicks = 0;
  const fakeDoc = {
    createElement: (tag) => ({ tag, style: {}, setAttribute() {}, append() {}, click() { if (tag === 'label') clicks++; } }),
    body: { append() {} },
  };
  const h = createHaptics({}, fakeDoc, (fn) => fn());
  h.skip();
  assert.equal(clicks, 1);
  h.correct();
  assert.equal(clicks, 3);
});

test('no vibration support at all: nothing breaks', () => {
  const h = createHaptics({}, null);
  h.correct();
  h.skip();
});
