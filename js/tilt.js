// Жест наклона по оси Z гравитации (перпендикуляр к экрану).
// Телефон вертикально у лба: z ≈ 0. Экран к полу — «угадал», к потолку — «пропустить».
// upSign — знак z, когда экран смотрит в потолок (на iPhone −1).

export function createTiltDetector({ threshold = 6, neutral = 3, cooldownMs = 500, upSign = -1 } = {}) {
  let armed = true;
  let blockedUntil = -Infinity;

  return {
    feed(z, t) {
      if (!Number.isFinite(z)) return null;
      if (Math.abs(z) < neutral) {
        armed = true;
        return null;
      }
      if (!armed || t < blockedUntil || Math.abs(z) < threshold) return null;
      armed = false;
      blockedUntil = t + cooldownMs;
      return Math.sign(z) === Math.sign(upSign) ? 'skip' : 'correct';
    },
    reset(t) {
      armed = false;
      blockedUntil = t + cooldownMs;
    },
  };
}
