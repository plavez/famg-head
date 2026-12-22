// Хранение на телефоне: свои темы, использованные слова, настройки.
// prefix разделяет игры на одном адресе (famg — FamG Head, ratlos — Ratlos).

const DEFAULT_SETTINGS = { duration: 60, flip: false };

export function createStorage(prefix, store = globalThis.localStorage) {
  function read(key, fallback) {
    try {
      const raw = store.getItem(`${prefix}.${key}`);
      return raw == null ? fallback : JSON.parse(raw) ?? fallback;
    } catch {
      return fallback;
    }
  }

  function write(key, value) {
    try {
      store.setItem(`${prefix}.${key}`, JSON.stringify(value));
    } catch {
      /* память переполнена или недоступна — играем без сохранения */
    }
  }

  return {
    loadCustom() {
      const list = read('custom', []);
      return Array.isArray(list) ? list.filter((t) => t && t.id && Array.isArray(t.words)) : [];
    },
    saveCustom: (list) => write('custom', list),
    loadUsed(id) {
      const list = read('used.' + id, []);
      return Array.isArray(list) ? list : [];
    },
    saveUsed: (id, list) => write('used.' + id, list),
    loadSettings() {
      const s = read('settings', {});
      return { ...DEFAULT_SETTINGS, ...(s && typeof s === 'object' ? s : {}) };
    },
    saveSettings: (s) => write('settings', s),
  };
}
