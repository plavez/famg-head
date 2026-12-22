import { test } from 'node:test';
import assert from 'node:assert/strict';
import { BUILTIN_TOPICS } from '../data/topics.js';

const IDS = ['animals', 'food', 'movies', 'jobs', 'act', 'sport', 'home', 'places', 'celebs', 'holidays'];

test('there are the 10 built-in topics with unique ids', () => {
  assert.deepEqual(BUILTIN_TOPICS.map((t) => t.id), IDS);
});

for (const id of IDS) {
  test(`topic ${id}: 60-80 unique, non-empty, short words`, () => {
    const t = BUILTIN_TOPICS.find((x) => x.id === id);
    assert.ok(t.name && t.emoji);
    assert.ok(t.words.length >= 60 && t.words.length <= 80, `${id}: ${t.words.length} words`);
    const lower = t.words.map((w) => w.trim().toLowerCase());
    const dups = lower.filter((w, i) => lower.indexOf(w) !== i);
    assert.deepEqual(dups, [], `${id} duplicates`);
    for (const w of t.words) assert.ok(w.trim() && w.length <= 30, `${id}: "${w}"`);
  });
}
