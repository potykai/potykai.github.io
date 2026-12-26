// Окно «Сказать спасибо»: сумма, оплата звёздами, подарок. Работает только внутри Telegram
import './thanks.css';
import { $, esc } from '../core/dom.js';
import { API } from '../config.js';
import { track } from '../core/stats.js';
import { gift, setGift, onGift } from './gift.js';
import { poster, gifts, myName } from './art.js';

const app = () => window.Telegram?.WebApp;
const can = () => !!API && !!app()?.initData && !!app().isVersionAtLeast?.('6.1');
/** Кнопка в конце игры. Вне Telegram платить нечем, там её нет. */
export const thankButton = (g) =>
  can() ? `<button class="btn alt" data-thanks="${g}">${gift() ? 'Сказать спасибо ещё раз' : 'Сказать спасибо'}</button>` : '';

const ask = async (path, body) => {
  // строка вместо JSON-заголовка: так браузер не шлёт лишний проверочный запрос
  const r = await fetch(API + path, { method: 'POST', body: JSON.stringify({ init: app().initData, ...body }) });
  if (!r.ok) throw Error(path + ' ' + r.status);
  return r.json();
};
/** После запуска в Telegram: кнопка на главной и проверка, дарили ли уже. */
export async function startThanks() {
  if (!can()) return;
  const hub = () =>
    ($('#hubthx').innerHTML =
      `<button class="po p6" data-thanks="">${poster()}<h2>${gift() ? `Спасибо${myName('') ? ', ' + esc(myName('')) : ''}!` : 'Сказать спасибо'}</h2><span>${gift() ? 'Подарки уже в играх' : 'Звёздами. В ответ подарок в каждую игру'}</span><b>${gift() ? 'Ещё разок' : 'Угостить кота'}</b></button>`);
  onGift(hub);
  try {
    setGift((await ask('/me')).gift === true);
  } catch {
    /* нет сети: остаётся то, что запомнили в прошлый раз */
  }
}

document.body.insertAdjacentHTML(
  'beforeend',
  '<div id="thx" hidden><div role="dialog" aria-label="Сказать спасибо" id="thxb"></div></div>',
);
const SUMS = [
  [50, 'Обед коту'],
  [15, 'Кофе дежурной'],
  [150, 'Премия кассиру'],
];
let from = '',
  busy = false;
const close = () => {
  $('#thx').hidden = true;
  busy = false;
};
function choose(note = '') {
  busy = false;
  $('#thxb').innerHTML =
    `<h2>Сказать спасибо</h2><p>${gift() ? 'Подарок у тебя уже есть. Это просто ещё одно спасибо.' : 'Игры бесплатные и такими останутся. А за спасибо подарок в каждую:'}</p>${gift() ? '' : gifts()}${note ? `<p class="no">${note}</p>` : ''}<nav>${SUMS.map(([a, t]) => `<button class="btn" data-sum="${a}"><span>${t}</span><span>${a} звёзд</span></button>`).join('')}<button class="btn" data-x>Не сейчас</button></nav><small>Чтобы вернуть подарок на другом телефоне, запомним твой аккаунт Telegram.</small>`;
}
function done() {
  setGift(true);
  $('#thxb').innerHTML =
    `<h2>Спасибо!</h2><p>Подарок уже в играх:</p>${gifts()}<p>Колокольчик появится в следующей сцене, кружка на следующей смене, печать на новом чеке.</p><nav><button class="btn" data-x>Посмотреть</button></nav>`;
}
async function pay(a, b) {
  if (busy) return;
  busy = true;
  b.lastElementChild.textContent = 'Открываю…';
  try {
    const { url } = await ask('/pay', { a, g: from });
    app().openInvoice(url, (st) => {
      if (st === 'paid') done();
      else if (st === 'pending') choose('Оплата ещё идёт. Подарок появится, когда она пройдёт.');
      else choose(st === 'failed' ? 'Оплата не прошла, звёзды не списаны.' : '');
    });
  } catch {
    choose('Не получилось открыть оплату. Проверь интернет и попробуй ещё раз.');
  }
}
document.addEventListener('click', (e) => {
  const t = e.target.closest('[data-thanks]');
  if (t) {
    from = t.dataset.thanks;
    track('thx', from);
    choose();
    $('#thx').hidden = false;
    return;
  }
  const s = e.target.closest('#thx [data-sum]');
  if (s) pay(+s.dataset.sum, s);
  else if (e.target.closest('#thx [data-x]') || e.target.id === 'thx') close();
});
