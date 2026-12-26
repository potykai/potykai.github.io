// Счётчик нажатий для хозяйки игры. Без имён: случайный номер браузера, игра и событие.
import { API } from '../config.js';
import { store } from './store.js';

const HOME = 'potykai.github.io'; // локальные запуски и копии не считаем
const on = !!API && location.hostname === HOME;
const make = () => [...crypto.getRandomValues(new Uint8Array(12))].map((x) => (x % 36).toString(36)).join('');
let uid = store.get('uid', null),
  src = 'web',
  queue = [],
  timer = 0;
if (on && !uid) store.set('uid', (uid = make()));

function flush() {
  clearTimeout(timer);
  timer = 0;
  if (!queue.length) return;
  // строка вместо JSON-заголовка: так браузер не шлёт лишний проверочный запрос
  const body = JSON.stringify({ u: uid, s: src, e: queue.splice(0, 40) });
  fetch(API + '/e', { method: 'POST', body, keepalive: true }).catch(() => {});
  if (queue.length) flush();
}
/** name: open, play, start, step, end, call, photo, rate. value: целое число. */
export function track(name, game = '', value = 0) {
  if (!on) return;
  queue.push([name, game, Math.round(value) || 0]);
  timer ||= setTimeout(flush, 1500);
}
export function begin(from) {
  src = from;
  track('open');
}
if (on)
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) flush();
  });
