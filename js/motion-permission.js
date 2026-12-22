// Разрешение на датчик движения (iPhone). Если раз разрешили — больше не спрашиваем,
// пока приложение открыто: иначе iPhone показывает окно перед каждым раундом.
export function createMotionPermission(DME = globalThis.DeviceMotionEvent) {
  let granted = false;
  return function ask() {
    if (granted || !DME || typeof DME.requestPermission !== 'function') return Promise.resolve('granted');
    // Вызывать строго внутри нажатия, до любых await.
    return DME.requestPermission()
      .catch(() => 'denied')
      .then((p) => {
        if (p === 'granted') granted = true;
        return p;
      });
  };
}
