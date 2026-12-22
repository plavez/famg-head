// Разбор слов своей темы и упаковка темы в ссылку.

export function parseWords(text) {
  const seen = new Set();
  const out = [];
  for (const raw of String(text ?? '').split(/[\n,]/)) {
    const w = raw.trim().replace(/\s+/g, ' ');
    const key = w.toLowerCase();
    if (!w || seen.has(key)) continue;
    seen.add(key);
    out.push(w);
  }
  return out;
}

function toB64url(str) {
  const bytes = new TextEncoder().encode(str);
  let bin = '';
  for (const b of bytes) bin += String.fromCharCode(b);
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function fromB64url(s) {
  const b64 = s.replace(/-/g, '+').replace(/_/g, '/');
  const bin = atob(b64 + '='.repeat((4 - (b64.length % 4)) % 4));
  return new TextDecoder('utf-8', { fatal: true }).decode(Uint8Array.from(bin, (c) => c.charCodeAt(0)));
}

export function encodeTopic({ name, words }) {
  return toB64url(JSON.stringify({ n: name, w: words }));
}

export function decodeTopic(code) {
  try {
    if (!code || !/^[A-Za-z0-9_-]+$/.test(code)) return null;
    const data = JSON.parse(fromB64url(code));
    if (!data || typeof data.n !== 'string' || !Array.isArray(data.w)) return null;
    const words = parseWords(data.w.filter((w) => typeof w === 'string').join('\n'));
    const name = data.n.trim().slice(0, 40);
    if (!name || words.length === 0) return null;
    return { name, words };
  } catch {
    return null;
  }
}

export function makeId() {
  return 'c' + Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
}

// Достаёт код темы из вставленной ссылки, части «#t=…» или голого кода.
export function extractCode(input) {
  const s = String(input ?? '').trim();
  const m = s.match(/#t=([A-Za-z0-9_-]+)/);
  if (m) return m[1];
  return /^[A-Za-z0-9_-]+$/.test(s) ? s : null;
}
