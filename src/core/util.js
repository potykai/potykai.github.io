export const rnd = (n) => Math.floor(Math.random() * n);
export const pickOf = (a) => a[rnd(a.length)];
export const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export const lerp = (a, b, k) => a + (b - a) * k;
export function shuf(a) {
  a = [...a];
  for (let i = a.length - 1; i > 0; i--) {
    const j = rnd(i + 1);
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
/** Локальная дата ГГГГ-ММ-ДД (не UTC, чтобы вечер не уезжал на завтра). */
export const day = (d = new Date()) =>
  d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
export const plural = (n, a, b, c) => {
  const m = n % 10,
    h = n % 100;
  return m === 1 && h !== 11 ? a : m > 1 && m < 5 && (h < 12 || h > 14) ? b : c;
};
