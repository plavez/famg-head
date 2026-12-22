import { createDeck } from './deck.js';
import { createTiltDetector, median } from './tilt.js';
import { parseWords, encodeTopic, decodeTopic, extractCode, makeId } from './topics.js';
import { createStorage } from './storage.js';
import { unlockAudio, playCorrect, playSkip, playTick, playEnd } from './sound.js';
import { createHaptics } from './haptics.js';
import { createMotionPermission } from './motion-permission.js';

const haptics = createHaptics();
const askMotion = createMotionPermission();

const $ = (id) => document.getElementById(id);
const FLASH_MS = 550;
const COUNTDOWN = 3;
const CALIBRATE_MS = 700; // нейтраль у лба меряем в последние 0,7 с отсчёта
const LAST_WORD_MS = 10000; // время досказать последнее слово

// Издание: всё, чем отличаются игры (тексты, темы, ключи хранилища).
let E = null;
let store = null;
let settings = null;
let custom = [];
// Текст издания с подстановкой {name}, {n}.
const T = (key, vars = {}) => E.t[key].replace(/\{(\w+)\}/g, (_, k) => String(vars[k] ?? ''));
let editingId = null;
let selected = null; // выбранная тема
let round = null;

// ---------- Экраны ----------

function show(name) {
  for (const s of document.querySelectorAll('[data-screen]')) s.hidden = s.dataset.screen !== name;
  document.body.classList.toggle('in-play', name === 'play');
  window.scrollTo(0, 0);
}

let toastTimer;
function toast(text) {
  const el = $('toast');
  el.textContent = text;
  el.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => (el.hidden = true), 2600);
}

const allTopics = () => [...E.topics, ...custom];
const minutes = (sec) => T('minutes', { n: sec / 60 });

// ---------- Темы ----------

function renderTopics() {
  const grid = $('topic-grid');
  grid.replaceChildren();
  for (const t of allTopics()) {
    const card = document.createElement('button');
    card.type = 'button';
    card.className = 'card' + (t.custom ? ' custom' : '');
    card.innerHTML = '<span class="em"></span><span class="nm"></span><span class="ct"></span>';
    card.querySelector('.em').textContent = t.emoji || '✏️';
    card.querySelector('.nm').textContent = t.name;
    card.querySelector('.ct').textContent = T('wordCount', { n: t.words.length });
    card.addEventListener('click', () => openReady(t));
    if (t.custom) {
      const edit = document.createElement('span');
      edit.className = 'edit';
      edit.textContent = '✎';
      edit.setAttribute('role', 'button');
      edit.setAttribute('aria-label', T('editTopic'));
      edit.addEventListener('click', (e) => {
        e.stopPropagation();
        openEditor(t);
      });
      card.append(edit);
    }
    grid.append(card);
  }
  const add = document.createElement('button');
  add.type = 'button';
  add.className = 'card add';
  add.innerHTML = '<span class="em">＋</span><span class="nm"></span>';
  add.querySelector('.nm').textContent = T('newTopic');
  add.addEventListener('click', () => openEditor(null));
  grid.append(add);

  for (const b of document.querySelectorAll('[data-duration]')) {
    b.classList.toggle('on', Number(b.dataset.duration) === settings.duration);
  }
  $('flip').checked = !!settings.flip;
}

// ---------- Редактор ----------

function openEditor(topic) {
  editingId = topic ? topic.id : null;
  $('editor-title').textContent = topic ? T('editTopic') : T('newTopic');
  $('ed-name').value = topic ? topic.name : '';
  $('ed-words').value = topic ? topic.words.join('\n') : '';
  $('ed-delete').hidden = !topic;
  updateCount();
  show('editor');
}

function updateCount() {
  $('ed-count').textContent = `(${parseWords($('ed-words').value).length})`;
}

function editorTopic() {
  return { name: $('ed-name').value.trim().slice(0, 40), words: parseWords($('ed-words').value) };
}

function saveEditor() {
  const { name, words } = editorTopic();
  if (!name) return toast(T('needName'));
  if (words.length === 0) return toast(T('needWord'));
  if (editingId) {
    custom = custom.map((t) => (t.id === editingId ? { ...t, name, words } : t));
  } else {
    custom.push({ id: makeId(), name, emoji: '✏️', words, custom: true });
  }
  store.saveCustom(custom);
  renderTopics();
  show('topics');
  toast(T('saved', { name }));
}

function deleteEditor() {
  const t = custom.find((x) => x.id === editingId);
  if (!t || !confirm(T('confirmDelete', { name: t.name }))) return;
  custom = custom.filter((x) => x.id !== editingId);
  store.saveCustom(custom);
  store.saveUsed(editingId, []);
  renderTopics();
  show('topics');
}

async function shareEditor() {
  const topic = editorTopic();
  if (!topic.name || topic.words.length === 0) return toast(T('needNameWords'));
  const url = `${location.origin}${location.pathname}#t=${encodeTopic(topic)}`;
  try {
    if (navigator.share) {
      await navigator.share({ title: T('shareTitle', { name: topic.name }), text: T('shareText', { name: topic.name }), url });
      return;
    }
    await navigator.clipboard.writeText(url);
    toast(T('copied'));
  } catch (e) {
    if (e && e.name === 'AbortError') return;
    prompt(T('copyPrompt'), url);
  }
}

function importFromHash() {
  const m = location.hash.match(/^#t=(.*)$/);
  if (!m) return;
  history.replaceState(null, '', location.pathname + location.search);
  addSharedTopic(m[1]);
  if (navigator.standalone === false && /iP(hone|ad|od)/.test(navigator.userAgent)) {
    toast(T('safariHint'));
  }
}

function importFromPrompt() {
  const input = prompt(T('pastePrompt'));
  if (input == null) return;
  const code = extractCode(input);
  if (!code) return toast(T('badLink'));
  addSharedTopic(code);
}

function addSharedTopic(code) {
  const topic = decodeTopic(code);
  if (!topic) return toast(T('badLink'));
  if (!confirm(T('confirmAdd', { name: topic.name, n: topic.words.length }))) return;
  custom.push({ id: makeId(), name: topic.name, emoji: '✏️', words: topic.words, custom: true });
  store.saveCustom(custom);
  renderTopics();
  show('topics');
  toast(T('added', { name: topic.name }));
}

// ---------- Подготовка ----------

function openReady(topic) {
  selected = topic;
  $('ready-topic').textContent = topic.name;
  $('ready-emoji').textContent = topic.emoji || '✏️';
  $('ready-time').textContent = minutes(settings.duration);
  show('ready');
}

// ---------- Раунд ----------

let wakeLock = null;
async function lockScreen() {
  try {
    if ('wakeLock' in navigator) wakeLock = await navigator.wakeLock.request('screen');
  } catch {
    wakeLock = null;
  }
}
function unlockScreen() {
  try { wakeLock?.release(); } catch { /* ничего */ }
  wakeLock = null;
}

function fitWord() {
  const el = $('word');
  const box = el.parentElement;
  let size = Math.min(window.innerWidth * 0.16, window.innerHeight * 0.34);
  el.style.fontSize = size + 'px';
  const maxH = box.clientHeight * 0.8;
  while (size > 18 && (el.scrollWidth > el.clientWidth + 1 || el.scrollHeight > maxH)) {
    size *= 0.92;
    el.style.fontSize = size + 'px';
  }
}

function setWord(text, isCount = false) {
  const el = $('word');
  el.textContent = text;
  el.classList.toggle('count', isCount);
  fitWord();
}

function startRound() {
  // Разрешение на датчик — строго внутри нажатия, до любых await.
  const permission = askMotion();
  unlockAudio();
  lockScreen();

  const topic = selected;
  const deck = createDeck(topic.words, store.loadUsed(topic.id));
  round = {
    topic,
    deck,
    results: [],
    current: null,
    phase: 'countdown',
    endAt: 0,
    lastTickSec: null,
    gotMotion: false,
    detector: createTiltDetector({ upSign: settings.flip ? 1 : -1 }),
    calib: [],
    timers: [],
  };
  const r = round;

  $('hint').hidden = true;
  $('score').textContent = '';
  $('timer').textContent = minutes(settings.duration);
  $('timer').classList.remove('low');
  setWord('');
  show('play');

  // Отсчёт — только после ответа на запрос датчика, чтобы окно iPhone его не закрыло.
  permission.then((p) => {
    if (round !== r) return;
    if (p !== 'granted') {
      // Без датчика играть нельзя: касаниями ответы не принимаются.
      stopRound();
      round = null;
      show('ready');
      alert(T('noMotion'));
      return;
    }
    window.addEventListener('devicemotion', onMotion);
    countdown();
  });
}

function countdown() {
  let n = COUNTDOWN;
  const step = () => {
    if (!round) return;
    if (n > 0) {
      setWord(String(n), true);
      playTick();
      n -= 1;
      round.timers.push(setTimeout(step, 1000));
    } else {
      beginWords();
    }
  };
  step();
}

function beginWords() {
  const now = performance.now();
  round.endAt = now + settings.duration * 1000;
  const recent = round.calib.filter((s) => s.t >= now - CALIBRATE_MS).map((s) => s.z);
  if (recent.length >= 3) round.detector.setBaseline(median(recent));
  round.detector.reset(now);
  nextWord();
  round.timers.push(setInterval(tick, 200));
  round.timers.push(
    setTimeout(() => {
      if (round && !round.gotMotion) {
        $('hint').textContent = T('noMotion');
        $('hint').hidden = false;
      }
    }, 2000),
  );
  tick();
}

function nextWord() {
  round.current = round.deck.next();
  store.saveUsed(round.topic.id, round.deck.used());
  round.phase = 'word';
  setWord(round.current);
  $('score').textContent = `✅ ${round.results.filter((r) => r.ok).length}`;
}

function tick() {
  if (!round || round.last) return;
  const left = Math.max(0, round.endAt - performance.now());
  const sec = Math.ceil(left / 1000);
  $('timer').textContent = `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, '0')}`;
  $('timer').classList.toggle('low', sec <= 10);
  if (sec <= 5 && sec > 0 && sec !== round.lastTickSec && round.phase === 'word') {
    round.lastTickSec = sec;
    playTick();
  }
  if (left <= 0 && round.phase === 'word') startLastWord();
}

// Время вышло, но текущее слово ещё можно досказать — до LAST_WORD_MS.
function startLastWord() {
  round.last = true;
  playEnd();
  flash('end', T('timeUp'));
  $('timer').textContent = T('lastWord');
  $('timer').classList.add('low');
  round.timers.push(setTimeout(() => finishRound(), LAST_WORD_MS));
}

function onMotion(e) {
  if (!round) return;
  const z = e.accelerationIncludingGravity?.z;
  if (z == null) return;
  round.gotMotion = true;
  if (round.phase === 'countdown') {
    const t = performance.now();
    round.calib.push({ z, t });
    if (round.calib.length > 120) round.calib.shift();
    return;
  }
  if (round.phase !== 'word') return;
  const g = round.detector.feed(z, performance.now());
  if (g) answer(g === 'correct');
}

function answer(ok) {
  round.results.push({ word: round.current, ok });
  round.phase = 'flash';
  ok ? playCorrect() : playSkip();
  ok ? haptics.correct() : haptics.skip();
  flash(ok ? 'correct' : 'skip', ok ? T('correct') : T('skip'));
  round.timers.push(
    setTimeout(() => {
      if (!round) return;
      if (round.last) return finishRound(true);
      nextWord();
      if (performance.now() >= round.endAt) startLastWord();
    }, FLASH_MS),
  );
}

function flash(kind, text) {
  const el = $('flash');
  el.className = `flash ${kind} show`;
  el.textContent = text;
  clearTimeout(flash.t);
  flash.t = setTimeout(() => el.classList.remove('show'), kind === 'end' ? 1100 : FLASH_MS - 80);
}

function stopRound() {
  window.removeEventListener('devicemotion', onMotion);
  for (const t of round.timers) {
    clearTimeout(t);
    clearInterval(t);
  }
  unlockScreen();
}

function finishRound(quiet = false) {
  if (!round || round.phase === 'over') return;
  if (round.phase === 'word' && round.current) round.results.push({ word: round.current, ok: false });
  round.phase = 'over';
  stopRound();
  if (!quiet) {
    playEnd();
    flash('end', T('timeUp'));
  }
  const done = round;
  round = null;
  setTimeout(() => showResult(done), quiet ? FLASH_MS : 1100);
}

function quitRound() {
  if (!round) return;
  if (!confirm(T('confirmQuit'))) return;
  if (round.phase === 'countdown') {
    stopRound();
    round = null;
    show('ready');
    return;
  }
  finishRound();
}

function showResult(r) {
  const ok = r.results.filter((x) => x.ok).length;
  $('res-num').textContent = ok;
  $('res-label').textContent = `${E.countLabel(ok)} · ${r.topic.name}`;
  const list = $('res-list');
  list.replaceChildren();
  for (const x of r.results) {
    const li = document.createElement('li');
    li.className = x.ok ? 'ok' : 'skip';
    li.textContent = x.word;
    list.append(li);
  }
  show('result');
}


// ---------- Запуск ----------

export function startGame(edition) {
  E = edition;
  store = createStorage(edition.storagePrefix);
  settings = store.loadSettings();
  custom = store.loadCustom();

  document.addEventListener('click', (e) => {
    const go = e.target.closest('[data-go]');
    if (go) {
      if (go.dataset.go === 'topics') renderTopics();
      show(go.dataset.go);
    }
    const d = e.target.closest('[data-duration]');
    if (d) {
      settings = { ...settings, duration: Number(d.dataset.duration) };
      store.saveSettings(settings);
      renderTopics();
    }
  });

  $('flip').addEventListener('change', (e) => {
    settings = { ...settings, flip: e.target.checked };
    store.saveSettings(settings);
  });
  $('how-btn').addEventListener('click', () => {
    const dlg = $('how');
    if (typeof dlg.showModal === 'function') dlg.showModal();
    else dlg.setAttribute('open', '');
  });
  $('ed-words').addEventListener('input', updateCount);
  $('ed-save').addEventListener('click', saveEditor);
  $('ed-delete').addEventListener('click', deleteEditor);
  $('ed-share').addEventListener('click', shareEditor);
  $('start-btn').addEventListener('click', startRound);
  $('again-btn').addEventListener('click', () => openReady(selected));
  $('quit-btn').addEventListener('click', quitRound);
  $('rotate-quit').addEventListener('click', quitRound);
  $('import-btn').addEventListener('click', importFromPrompt);
  window.addEventListener('resize', () => round && fitWord());
  window.addEventListener('hashchange', importFromHash);
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible' && round) lockScreen();
  });

  renderTopics();
  show('topics');
  importFromHash();

  if ('serviceWorker' in navigator && location.protocol !== 'file:') {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  }
}
