// Хранение на телефоне: свои темы, использованные слова, настройки.

const DEFAULT_SETTINGS = { duration: 60, flip: false };

function read(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw == null ? fallback : JSON.parse(raw) ?? fallback;
  } catch {
    return fallback;
  }
}

function write(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* память переполнена или недоступна — играем без сохранения */
  }
}

export function loadCustom() {
  const list = read('famg.custom', []);
  return Array.isArray(list) ? list.filter((t) => t && t.id && Array.isArray(t.words)) : [];
}
export const saveCustom = (list) => write('famg.custom', list);

export function loadUsed(id) {
  const list = read('famg.used.' + id, []);
  return Array.isArray(list) ? list : [];
}
export const saveUsed = (id, list) => write('famg.used.' + id, list);

export function loadSettings() {
  const s = read('famg.settings', {});
  return { ...DEFAULT_SETTINGS, ...(s && typeof s === 'object' ? s : {}) };
}
export const saveSettings = (s) => write('famg.settings', s);
