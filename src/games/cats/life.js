// Правила жизни кота: характер, дружба, семья, судьба. Без экрана, поэтому проверяется тестами.
import { COATS } from './coats.js';
import { clamp } from '../../core/util.js';

export const SEASONS = ['Весна', 'Лето', 'Осень', 'Зима'];
export const PLACES = { bridge: 'Галатский мост', bins: 'Балат', cafe: 'Кадыкёй', yard: 'Двор' };
export const NAMES = { bridge: 'Хасан', bins: 'Паша', cafe: 'Элиф', yard: 'Мехмет' };
export const newLife = (cat) => ({
  v: 3,
  cat,
  season: 0,
  step: 0,
  rel: { bridge: 0, bins: 0, cafe: 0, yard: 0 },
  arc: { bridge: 0, bins: 0, cafe: 0, yard: 0 },
  love: 0,
  f: {},
  log: [],
});
export const isGirl = (l) => COATS[l.cat].sex === 'f';
export const mateCoat = (l) => (isGirl(l) ? 0 : 5);
export const mateName = (l) => (isGirl(l) ? 'Мармелад' : 'Лейла');
/** «{поймал|поймала}» превращает в нужный род. */
export const say = (l, s) =>
  s
    .replace(/\{([^|{}]*)\|([^{}]*)\}/g, (_, m, f) => (isGirl(l) ? f : m))
    .replace(/%name%/g, COATS[l.cat].name)
    .replace(/%mate%/g, mateName(l));

/** e: {rel:{bridge:1}, love:1, flag:'x'|['x','y']} */
export function apply(l, e = {}) {
  for (const [k, v] of Object.entries(e.rel || {})) l.rel[k] = clamp(l.rel[k] + v, 0, 4);
  if (e.love) l.love = clamp(l.love + e.love, 0, 4);
  for (const f of [].concat(e.flag || [])) l.f[f] = true;
  if (l.f.kids) l.f.belly = false;
}
/** Двери зимой. ok: ждут ли там. */
export function doors(l) {
  const { rel: r, f } = l,
    d = [
      { id: 'hasan', k: 'bridge', t: 'К Хасану', ok: r.bridge >= 2 },
      { id: 'elif', k: 'cafe', t: 'К Элиф', ok: r.cafe >= 2 },
      { id: 'gang', k: 'bins', t: 'К Паше и банде', ok: r.bins >= 2 || !!f.boss },
      { id: 'hotel', k: 'yard', t: 'Во двор к Мехмету', ok: r.yard >= 2 },
    ];
  if (f.abroad) d.push({ id: 'abroad', t: 'К туристам с переноской', ok: true });
  d.push({ id: 'adopt', t: 'К врачу из клиники', ok: !!f.tag });
  d.push({ id: 'free', t: 'На свою крышу', ok: true });
  return d;
}
export const ENDS = {
  hasan: 'Дом у Хасана',
  hasank: 'Большая семья рыбака',
  elif: 'Дом у Элиф',
  elifk: 'Кафе с котятами',
  boss: 'Вожак Балата',
  right: 'Правая лапа Паши',
  dyn: 'Династия Балата',
  hotel: 'Сердце двора',
  hotelk: 'Главная семья двора',
  abroad: 'Другая страна',
  adopt: 'Кот из клиники',
  earf: 'Легенда с одним ухом',
  free: 'Вольная жизнь',
};
export function verdict(l) {
  const { f, home: h } = l,
    K = f.kids && !f.away;
  if (h === 'hasan' || h === 'elif' || h === 'hotel') return h + (K ? 'k' : '');
  if (h === 'gang') return K ? 'dyn' : f.boss ? 'boss' : 'right';
  if (h === 'abroad' || h === 'adopt') return h;
  return f.ear ? 'earf' : 'free';
}
export const endTitle = (l, v) => (v === 'adopt' && isGirl(l) ? 'Кошка из клиники' : ENDS[v]);
