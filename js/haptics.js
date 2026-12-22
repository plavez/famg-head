// Вибрация при ответе.
// Android: navigator.vibrate. iPhone такого не умеет; с iOS 18 системный переключатель
// <input type="checkbox" switch> при нажатии даёт тактильный отклик — нажимаем скрытый.

export function createHaptics(nav = globalThis.navigator ?? {}, doc = globalThis.document ?? null, later = (fn, ms) => setTimeout(fn, ms)) {
  let label = null;

  function iosTap() {
    if (!doc) return;
    try {
      if (!label) {
        label = doc.createElement('label');
        const input = doc.createElement('input');
        input.type = 'checkbox';
        input.setAttribute('switch', '');
        label.setAttribute('aria-hidden', 'true');
        label.style.cssText = 'position:fixed;left:-9999px;top:0;opacity:0;pointer-events:none';
        label.append(input);
        doc.body.append(label);
      }
      label.click();
    } catch {
      /* без вибрации */
    }
  }

  function buzz(pattern, iosTaps) {
    try {
      if (typeof nav.vibrate === 'function') {
        nav.vibrate(pattern);
        return;
      }
    } catch {
      /* без вибрации */
    }
    iosTap();
    if (iosTaps > 1) later(iosTap, 110);
  }

  return {
    correct: () => buzz([40, 70, 40], 2),
    skip: () => buzz([120], 1),
  };
}
