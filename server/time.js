// День считаем по Ташкенту
const ZONE = 5 * 3600e3;
export const today = (now = Date.now()) => new Date(now + ZONE).toISOString().slice(0, 10);
export const shiftDay = (d, n) => new Date(Date.parse(d) + n * 864e5).toISOString().slice(0, 10);
