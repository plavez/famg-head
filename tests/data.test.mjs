import { test } from 'node:test';
import assert from 'node:assert/strict';
import { BUILTIN_TOPICS } from '../data/topics.js';

const IDS = ['animals', 'food', 'movies', 'jobs', 'act', 'sport', 'home', 'places', 'celebs', 'holidays',
  'music', 'series', 'retro', 'characters', 'transport', 'phrases'];

test('there are the 16 built-in topics with unique ids', () => {
  assert.deepEqual(BUILTIN_TOPICS.map((t) => t.id), IDS);
});

for (const id of IDS) {
  test(`topic ${id}: enough unique, non-empty, short words`, () => {
    const t = BUILTIN_TOPICS.find((x) => x.id === id);
    const [min, max] = id === 'movies' ? [330, 380] : [190, 220];
    assert.ok(t.name && t.emoji);
    assert.ok(t.words.length >= min && t.words.length <= max, `${id}: ${t.words.length} words`);
    const lower = t.words.map((w) => w.trim().toLowerCase());
    const dups = lower.filter((w, i) => lower.indexOf(w) !== i);
    assert.deepEqual(dups, [], `${id} duplicates`);
    for (const w of t.words) assert.ok(w.trim() && w.length <= 32, `${id}: "${w}"`);
  });
}
