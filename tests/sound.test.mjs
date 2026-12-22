import { test } from 'node:test';
import assert from 'node:assert/strict';

// Fake Web Audio: records which context each sound was played on.
const created = [];
class FakeNode {
  constructor() { this.gain = { value: 1, setValueAtTime() {}, exponentialRampToValueAtTime() {} }; this.frequency = { setValueAtTime() {} }; }
  connect(n) { return n; }
  start() {}
  stop() {}
}
class FakeContext {
  constructor() { this.state = 'running'; this.currentTime = 0; this.played = 0; this.closed = false; this.destination = {}; created.push(this); }
  resume() { return Promise.resolve(); } // iOS ignores resume outside a tap: state stays as is
  close() { this.closed = true; this.state = 'closed'; return Promise.resolve(); }
  createGain() { return new FakeNode(); }
  createOscillator() { const ctx = this; const n = new FakeNode(); n.start = () => { ctx.played++; }; return n; }
}
globalThis.window = { AudioContext: FakeContext };

const { unlockAudio, playCorrect } = await import('../js/sound.js');

test('each Start tap gives a fresh audio context, so an interrupted one cannot keep the game silent', () => {
  unlockAudio();
  const first = created.at(-1);
  first.state = 'interrupted'; // phone call / app in background
  unlockAudio(); // next round: user taps Start
  const second = created.at(-1);
  assert.notEqual(second, first);
  assert.equal(first.closed, true);
  const before = second.played;
  playCorrect();
  assert.ok(second.played > before, 'sound goes to the new context');
});
