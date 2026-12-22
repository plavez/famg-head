// Простые звуки через Web Audio — без файлов.

let ctx = null;

// Вызывается по нажатию «Начать» — единственный момент, когда iPhone разрешает включить звук.
// Каждый раз создаём новый звуковой контекст: после звонка, фона или блокировки экрана
// iPhone оставляет старый «на паузе» (interrupted), и вне нажатия его уже не разбудить.
export function unlockAudio() {
  try {
    // Иначе на iPhone с включённым беззвучным режимом звуков не будет.
    if (globalThis.navigator?.audioSession) navigator.audioSession.type = 'playback';
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    if (ctx) ctx.close().catch(() => {});
    ctx = new AC();
    if (ctx.state !== 'running') ctx.resume().catch(() => {});
    // Короткий беззвучный звук «будит» звук на iPhone.
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    g.gain.value = 0;
    o.connect(g).connect(ctx.destination);
    o.start();
    o.stop(ctx.currentTime + 0.01);
  } catch {
    ctx = null;
  }
}

function tone(freq, start, dur, type = 'sine', vol = 0.25) {
  if (!ctx) return;
  if (ctx.state !== 'running') ctx.resume().catch(() => {});
  const t0 = ctx.currentTime + start;
  const o = ctx.createOscillator();
  const g = ctx.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, t0);
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.exponentialRampToValueAtTime(vol, t0 + 0.01);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  o.connect(g).connect(ctx.destination);
  o.start(t0);
  o.stop(t0 + dur + 0.02);
}

export function playCorrect() {
  tone(660, 0, 0.12, 'triangle');
  tone(990, 0.1, 0.18, 'triangle');
}

export function playSkip() {
  tone(330, 0, 0.18, 'square', 0.12);
}

export function playTick() {
  tone(880, 0, 0.06, 'sine', 0.15);
}

export function playEnd() {
  tone(523, 0, 0.15, 'triangle');
  tone(659, 0.15, 0.15, 'triangle');
  tone(784, 0.3, 0.35, 'triangle');
}
