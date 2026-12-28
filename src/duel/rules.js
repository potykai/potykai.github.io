// Вызов другу: результат и имя едут прямо в ссылке, поэтому сервер не нужен. Без экрана, проверяется тестами.
import { ENDS } from '../games/cats/life.js';
import { PHONE, NOIR } from '../games/detective/ends.js';
import { plural } from '../core/util.js';

export const APP = 'https://t.me/potykai_bot/play';
const two = (n) => String(n).padStart(2, '0');
/** Ночное дежурство: минуты с начала первой ночи, по 360 на ночь. 360 это 06:00 первой ночи, а не полночь второй. */
export const shift = (night, share) => night * 360 + Math.floor(Math.min(1, share) * 36) * 10;
const hour = (v) => {
  const n = v ? Math.ceil(v / 360) : 1,
    m = v - (n - 1) * 360;
  return `ночь ${n}, ${two(Math.floor(m / 60))}:${two(m % 60)}`;
};
const nerves = (v) => String(v / 100).replace('.', ',') + ' ' + (v % 100 ? 'нерва' : plural(Math.abs(v / 100), 'нерв', 'нерва', 'нервов'));
const whole = (max) => (v) => Number.isInteger(v) && Math.abs(v) <= max;

const GAMES = {
  night: {
    ok: (v) => whole(1800)(v) && v >= 0,
    show: hour,
    text: (v) =>
      v === 1800 ? 'Ночное дежурство: все пять ночей сданы. Повторишь?' : `Ночное дежурство. Моя смена: ${hour(v)}. Сможешь дольше?`,
    ask: 'Продержишься дольше?',
    sum: (me, he, name) => (me > he ? 'Ты впереди!' : me < he ? `Пока впереди ${name}.` : 'Ничья.'),
  },
  cats: {
    ok: (v) => Object.hasOwn(ENDS, v),
    show: (v) => ENDS[v],
    text: (v) => `Моя кошачья жизнь в Стамбуле: «${ENDS[v]}». А как сложится твоя?`,
    ask: 'А как сложится твоя жизнь?',
    sum: (me, he) => (me === he ? 'Одна судьба на двоих.' : 'Город один, а жизни разные.'),
  },
  bill: {
    ok: whole(1e7),
    show: nerves,
    text: (v) => (v < 0 ? `Мой день вернул мне ${nerves(-v)}. А твой?` : `Мой день обошёлся в ${nerves(v)}. А твой?`),
    ask: 'А сколько стоил твой день?',
    sum: (me, he) => (me < he ? 'Твой день спокойнее.' : me > he ? 'Твой день тяжелее.' : 'Дни вышли одинаковые.'),
  },
};
const story = (all, text, ask) => ({
  ok: (v) => Object.hasOwn(all, v),
  show: (v) => all[v],
  text: (v) => text.replace('*', `«${all[v]}»`),
  ask,
  sum: (me, he) => (me === he ? 'Концовка одна на двоих.' : 'История одна, а концовки разные.'),
});
GAMES.phone = story(PHONE, 'В такси лежал чужой телефон. У меня вышло так: *. А что сделаешь ты?', 'А что сделаешь ты?');
GAMES.noir = story(NOIR, 'Кот-детектив. Моя концовка: *. А ты узнаешь, чья это бусина?', 'А ты узнаешь, чья это бусина?');
const WORDS = new Set(['cats', 'phone', 'noir']); // результат словом, а не числом
export const rules = (g) => GAMES[g];

/** Имя чужое, приходит из ссылки: короткое и без служебных символов. */
export const cleanName = (s) =>
  [
    ...String(s ?? '')
      .replace(/[\p{C}\p{Z}]+/gu, ' ')
      .trim(),
  ]
    .slice(0, 20)
    .join('')
    .trim();
const pack = (s) =>
  btoa(String.fromCharCode(...new TextEncoder().encode(s)))
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '');
const unpack = (s) =>
  new TextDecoder('utf-8', { fatal: true }).decode(Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0)));

/** Параметр startapp: игра-результат-имя. Telegram пускает только латиницу, цифры, _ и -. */
export function encode(g, v, name = '') {
  const n = cleanName(name);
  return `${g}-${String(v).replace('-', 'm')}` + (n ? '-' + pack(n) : '');
}
export function decode(p) {
  const m = /^([a-z]+)-([a-z0-9]+)(?:-([\w-]+))?$/.exec(p || ''),
    G = m && Object.hasOwn(GAMES, m[1]) && GAMES[m[1]];
  if (!G) return null;
  const v = WORDS.has(m[1]) ? m[2] : /^m?\d+$/.test(m[2]) ? Number(m[2].replace('m', '-')) : NaN;
  if (!G.ok(v)) return null;
  let name = '';
  try {
    name = m[3] ? cleanName(unpack(m[3])) : '';
  } catch {
    /* имя испорчено, вызов всё равно годится */
  }
  return { g: m[1], v, name: name || 'Друг' };
}
export const link = (g, v, name) => `${APP}?startapp=${encode(g, v, name)}`;
