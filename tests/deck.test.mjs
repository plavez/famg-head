import { test } from 'node:test';
import assert from 'node:assert/strict';
import { shuffle, createDeck } from '../js/deck.js';

test('shuffle keeps the same words and does not change the input', () => {
  const input = ['a', 'b', 'c', 'd'];
  const out = shuffle(input);
  assert.deepEqual([...out].sort(), ['a', 'b', 'c', 'd']);
  assert.deepEqual(input, ['a', 'b', 'c', 'd']);
});

test('deck gives unused words first', () => {
  const deck = createDeck(['a', 'b', 'c'], ['a']);
  assert.deepEqual([deck.next(), deck.next()].sort(), ['b', 'c']);
  assert.deepEqual([...deck.used()].sort(), ['a', 'b', 'c']);
});

test('deck reshuffles when all words are used and restarts the used list', () => {
  const deck = createDeck(['a', 'b'], ['a', 'b']);
  const w = deck.next();
  assert.ok(['a', 'b'].includes(w));
  assert.deepEqual(deck.used(), [w]);
});

test('deck never repeats a word right after a reshuffle', () => {
  for (let i = 0; i < 200; i++) {
    const deck = createDeck(['a', 'b', 'c'], []);
    let prev = null;
    for (let k = 0; k < 12; k++) {
      const w = deck.next();
      assert.notEqual(w, prev);
      prev = w;
    }
  }
});
