import { test } from 'node:test';
import assert from 'node:assert/strict';
import { BUILTIN_TOPICS_DE } from '../data/de/topics.js';

const IDS = ['tiere', 'essen', 'filme', 'berufe', 'pantomime', 'sport', 'orte', 'promis',
  'social', 'memes', 'gaming', 'musik', 'jugendsprache', 'party', 'schule', 'sprueche'];
const CYR = /[а-яё]/i;

test('Ratlos has the 16 German topics in order', () => {
  assert.deepEqual(BUILTIN_TOPICS_DE.map((t) => t.id), IDS);
  for (const t of BUILTIN_TOPICS_DE) assert.ok(!CYR.test(t.name), t.name);
});

for (const id of IDS) {
  test(`Ratlos ${id}: 190-220 unique short German words`, () => {
    const t = BUILTIN_TOPICS_DE.find((x) => x.id === id);
    assert.ok(t.words.length >= 190 && t.words.length <= 220, `${id}: ${t.words.length} words`);
    const lower = t.words.map((w) => w.toLowerCase());
    assert.deepEqual(lower.filter((w, i) => lower.indexOf(w) !== i), [], `${id} duplicates`);
    for (const w of t.words) {
      assert.ok(w.length <= 30, `${id}: "${w}" too long`);
      assert.ok(!CYR.test(w), `${id}: "${w}" has Cyrillic`);
    }
  });
}
