// Вызов другу: плашка в начале игры, сравнение в конце и отправка в чат
import './duel.css';
import { esc, say } from '../core/dom.js';
import { store } from '../core/store.js';
import { track } from '../core/stats.js';
import { rules, encode, decode, link } from './rules.js';

export const CALL = 'Позвать друга';
const rivals = store.get('duel', {});
const rival = (g) => (rivals[g] && rules(g).ok(rivals[g].v) ? rivals[g] : null);

/** Ссылка с вызовом. Возвращает игру, которую надо открыть. */
export function receive(param) {
  const d = decode(param);
  if (!d) return null;
  // свою же ссылку можно открыть, но соревноваться с собой не предлагаем
  if (!store.get('duel.sent', []).includes(param)) {
    rivals[d.g] = { v: d.v, name: d.name };
    store.set('duel', rivals);
  }
  return d.g;
}
/** Плашка на первом экране игры. */
export function banner(g) {
  const r = rival(g);
  return r
    ? `<div class="duel" data-duel="${g}"><p><b>${esc(r.name)}: ${esc(rules(g).show(r.v))}</b>${rules(g).ask}</p><button aria-label="Убрать вызов">×</button></div>`
    : '';
}
/** Кто кого. Пусто, если никто не звал. */
export function versus(g, v) {
  const r = rival(g);
  return r
    ? `<div class="duel"><p><b>${rules(g).sum(v, r.v, esc(r.name))}</b>Ты: ${esc(rules(g).show(v))}<br>${esc(r.name)}: ${esc(rules(g).show(r.v))}</p></div>`
    : '';
}
document.addEventListener('click', (e) => {
  const d = e.target.closest('.duel button')?.closest('.duel');
  if (!d) return;
  delete rivals[d.dataset.duel];
  store.set('duel', rivals);
  d.remove();
});

/** Подпись к картинке: тот же вызов со ссылкой. */
export function caption(g, v) {
  const { url, text } = call(g, v);
  return text + '\n' + url;
}
function call(g, v) {
  const name = window.Telegram?.WebApp?.initDataUnsafe?.user?.first_name;
  store.set('duel.sent', [...new Set([encode(g, v, name), ...store.get('duel.sent', [])])].slice(0, 20));
  return { url: link(g, v, name), text: rules(g).text(v) };
}
/** В Telegram открывает выбор чата, на телефоне меню «Поделиться», на компьютере копирует. */
export async function invite(g, v, btn) {
  const app = window.Telegram?.WebApp,
    { url, text } = call(g, v);
  track('call', g);
  if (app?.initData && app.openTelegramLink)
    return app.openTelegramLink(`https://t.me/share/url?url=${encodeURIComponent(url)}&text=${encodeURIComponent(text)}`);
  if (matchMedia('(pointer:coarse)').matches && navigator.share) {
    try {
      return await navigator.share({ text, url });
    } catch (e) {
      if (e.name === 'AbortError') return undefined;
    }
  }
  return say(btn, text + '\n' + url);
}
