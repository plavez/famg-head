import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createStorage } from '../js/storage.js';
import ru from '../js/editions/ru.js';

function fakeStore() {
  const m = new Map();
  return {
    getItem: (k) => (m.has(k) ? m.get(k) : null),
    setItem: (k, v) => m.set(k, String(v)),
    keys: () => [...m.keys()].sort(),
  };
}

test('FamG Head keeps its old storage keys', () => {
  const store = fakeStore();
  const s = createStorage('famg', store);
  s.saveCustom([{ id: 'c1', name: 'X', words: ['a'] }]);
  s.saveUsed('animals', ['Кошка']);
  s.saveSettings({ duration: 120, flip: false });
  assert.deepEqual(store.keys(), ['famg.custom', 'famg.settings', 'famg.used.animals']);
  assert.equal(s.loadSettings().duration, 120);
});

test('two games on one phone do not see each other’s topics', () => {
  const store = fakeStore();
  createStorage('famg', store).saveCustom([{ id: 'c1', name: 'Дача', words: ['Грядка'] }]);
  assert.deepEqual(createStorage('ratlos', store).loadCustom(), []);
  assert.deepEqual(createStorage('ratlos', store).loadUsed('tiere'), []);
});

test('Russian edition: old count labels and complete texts', () => {
  assert.equal(ru.storagePrefix, 'famg');
  assert.equal(ru.countLabel(1), 'слово угадано');
  assert.equal(ru.countLabel(3), 'слова угадано');
  assert.equal(ru.countLabel(5), 'слов угадано');
  assert.equal(ru.countLabel(11), 'слов угадано');
  assert.ok(ru.topics.length === 16);
  for (const [k, v] of Object.entries(ru.t)) assert.ok(typeof v === 'string' && v.trim(), k);
});

import de from '../js/editions/de.js';
import { readFileSync, readdirSync } from 'node:fs';

const CYR = /[а-яё]/i;

test('Ratlos edition: own storage, same text keys, German plural', () => {
  assert.equal(de.storagePrefix, 'ratlos');
  assert.deepEqual(Object.keys(de.t).sort(), Object.keys(ru.t).sort());
  for (const [k, v] of Object.entries(de.t)) {
    assert.ok(typeof v === 'string' && v.trim(), k);
    assert.ok(!CYR.test(v), `${k}: ${v}`);
    assert.ok(!/famg/i.test(v), `${k}: ${v}`);
  }
  assert.equal(de.countLabel(1), 'Begriff erraten');
  assert.equal(de.countLabel(0), 'Begriffe erraten');
  assert.equal(de.countLabel(5), 'Begriffe erraten');
});

test('nothing Russian or FamG in the Ratlos folder', () => {
  for (const f of readdirSync(new URL('../de/', import.meta.url))) {
    if (!/\.(html|js|webmanifest|css|svg)$/.test(f)) continue;
    const text = readFileSync(new URL(`../de/${f}`, import.meta.url), 'utf8');
    assert.ok(!CYR.test(text), `${f} has Cyrillic`);
    assert.ok(!/famg/i.test(text), `${f} mentions FamG`);
  }
});

test('both editions have last-word and no-motion texts', () => {
  assert.equal(ru.t.lastWord, 'Последнее слово!');
  assert.equal(de.t.lastWord, 'Letztes Wort!');
  assert.match(ru.t.noMotion, /Разрешить/);
  assert.match(de.t.noMotion, /Erlauben/);
});
