// Жест наклона по оси Z гравитации (перпендикуляр к экрану).
// z переводим в угол наклона экрана от вертикали: z = g·sin(угол). Пороги — в градусах,
// чтобы «вверх» и «вниз» требовали одинаковый наклон (в единицах z «вверх» от лба,
// который уже смотрит чуть в потолок, упирался в предел 9,8 и почти не срабатывал).
// Нейтраль — положение у лба, замеренное на старте (setBaseline), по умолчанию 0°.
// Экран к полу — «угадал», к потолку — «пропустить».
// upSign — знак z, когда экран смотрит в потолок (на iPhone −1).
// holdMs — наклон должен держаться столько, чтобы рывок головой не считался.
// Подстройка нейтрали: если телефон спокойно держат в одном положении (±steadyDeg)
// steadyMs и это не жест, это положение становится новой нейтралью — так исправляется
// неудачный замер на старте (телефон ещё поднимали ко лбу).

const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
const G = 9.81;
const toDeg = (z) => (Math.asin(clamp(z / G, -1, 1)) * 180) / Math.PI;

export function createTiltDetector({ threshold = 30, neutral = 15, cooldownMs = 500, upSign = -1, holdMs = 100, steadyMs = 600, steadyDeg = 4 } = {}) {
  let armed = true;
  let blockedUntil = -Infinity;
  let baseline = 0;
  let overSince = null;
  let overSign = 0;
  let steadyRef = null;
  let steadySince = 0;

  return {
    feed(rawZ, t) {
      if (!Number.isFinite(rawZ)) return null;
      const deg = toDeg(rawZ);
      if (steadyRef === null || Math.abs(deg - steadyRef) > steadyDeg) {
        steadyRef = deg;
        steadySince = t;
      } else if (t - steadySince >= steadyMs && Math.abs(deg - baseline) < threshold) {
        baseline = clamp(steadyRef, -30, 30);
      }
      const z = deg - baseline;
      if (Math.abs(z) < neutral) {
        armed = true;
        overSince = null;
        return null;
      }
      if (!armed || t < blockedUntil || Math.abs(z) < threshold) {
        overSince = null;
        return null;
      }
      const sign = Math.sign(z);
      if (overSince === null || sign !== overSign) {
        overSince = t;
        overSign = sign;
      }
      if (t - overSince < holdMs) return null;
      armed = false;
      overSince = null;
      blockedUntil = t + cooldownMs;
      return sign === Math.sign(upSign) ? 'skip' : 'correct';
    },
    reset(t) {
      armed = false;
      overSince = null;
      blockedUntil = t + cooldownMs;
    },
    setBaseline(z) {
      baseline = Number.isFinite(z) ? clamp(toDeg(z), -30, 30) : 0;
    },
  };
}

// Медиана — устойчива к отдельным выбросам при замере нейтрали.
export function median(values) {
  const v = values.filter(Number.isFinite).sort((a, b) => a - b);
  if (v.length === 0) return 0;
  const m = Math.floor(v.length / 2);
  return v.length % 2 ? v[m] : (v[m - 1] + v[m]) / 2;
}
