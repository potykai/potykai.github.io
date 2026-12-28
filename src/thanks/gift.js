// Подарок за «спасибо»: виден в котах, ночной смене и чеке. Настоящий ответ хранит сервер, здесь копия, чтобы не ждать сеть
import { store } from '../core/store.js';
let on = store.get('gift', false) === true;
const listeners = [];
export const gift = () => on;
export function setGift(v) {
  if (on === v) return;
  on = v;
  store.set('gift', v);
  listeners.forEach((f) => f(v));
}
export function onGift(f) {
  listeners.push(f);
  f(on);
}
