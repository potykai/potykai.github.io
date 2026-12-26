// Хранилище в браузере игрока. Может отсутствовать (приватный режим), тогда игра просто не запоминает.
const KEY = 'lab.';
export const store = {
  get(k, d) {
    try {
      return JSON.parse(localStorage.getItem(KEY + k)) ?? d;
    } catch {
      return d;
    }
  },
  drop(...keys) {
    try {
      keys.forEach((k) => localStorage.removeItem(KEY + k));
    } catch {
      /* нечего убирать */
    }
  },
  set(k, v) {
    try {
      localStorage.setItem(KEY + k, JSON.stringify(v));
      return true;
    } catch {
      return false;
    }
  },
};
