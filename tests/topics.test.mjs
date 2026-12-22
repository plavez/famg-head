import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseWords, encodeTopic, decodeTopic, makeId } from '../js/topics.js';

test('parseWords splits by newline and comma, trims, drops empties and duplicates', () => {
  assert.deepEqual(parseWords(' Кот,\n\nСобака , кот\nЁж '), ['Кот', 'Собака', 'Ёж']);
  assert.deepEqual(parseWords('  \n , '), []);
});

test('topic survives encode and decode', () => {
  const t = { name: 'Наша семья', words: ['Бабушка', 'Дача'] };
  const code = encodeTopic(t);
  assert.match(code, /^[A-Za-z0-9_-]+$/);
  assert.deepEqual(decodeTopic(code), t);
});

test('decodeTopic returns null for broken input', () => {
  const b64 = (s) => Buffer.from(s, 'utf8').toString('base64url');
  assert.equal(decodeTopic('мусор'), null);
  assert.equal(decodeTopic(''), null);
  assert.equal(decodeTopic(b64('not json')), null);
  assert.equal(decodeTopic(b64('{"n":"x","w":"abc"}')), null);
  assert.equal(decodeTopic(b64('{"n":"x","w":[]}')), null);
});

test('makeId gives different ids', () => {
  assert.notEqual(makeId(), makeId());
});

import { extractCode } from '../js/topics.js';

test('extractCode takes the code from a full link, a #t= part or a bare code', () => {
  assert.equal(extractCode('https://plavez.github.io/famg-head/#t=eyJu'), 'eyJu');
  assert.equal(extractCode('  Смотри тему: https://x.io/a/#t=ab_c-9 круто'), 'ab_c-9');
  assert.equal(extractCode('#t=abc'), 'abc');
  assert.equal(extractCode('abc123'), 'abc123');
  assert.equal(extractCode('просто текст'), null);
  assert.equal(extractCode(''), null);
});
