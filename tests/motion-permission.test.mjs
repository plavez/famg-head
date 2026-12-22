import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createMotionPermission } from '../js/motion-permission.js';

function fakeDME(answer) {
  const DME = { calls: 0, requestPermission() { DME.calls += 1; return Promise.resolve(answer); } };
  return DME;
}

test('asks only once after permission was granted', async () => {
  const DME = fakeDME('granted');
  const ask = createMotionPermission(DME);
  assert.equal(await ask(), 'granted');
  assert.equal(await ask(), 'granted');
  assert.equal(await ask(), 'granted');
  assert.equal(DME.calls, 1);
});

test('asks again while not granted', async () => {
  const DME = fakeDME('denied');
  const ask = createMotionPermission(DME);
  assert.equal(await ask(), 'denied');
  assert.equal(await ask(), 'denied');
  assert.equal(DME.calls, 2);
});

test('rejection counts as denied', async () => {
  const ask = createMotionPermission({ requestPermission: () => Promise.reject(new Error('no gesture')) });
  assert.equal(await ask(), 'denied');
});

test('without requestPermission (Android) it is granted', async () => {
  assert.equal(await createMotionPermission({})(), 'granted');
  assert.equal(await createMotionPermission(undefined)(), 'granted');
});
