// Отчёт за день обычным текстом
import { shiftDay } from './time.js';
const NAMES = { cats: 'Коты Стамбула', phone: 'Чужой телефон', noir: 'Кот-детектив', night: 'Ночное дежурство', bill: 'Чек дня' };
const FROM = { friend: 'позвали друзья', bot: 'из чата с ботом', tg: 'открыли в Telegram', web: 'с сайта' };
// порядок глав как в src/games/cats/story.js, совпадение проверяет тест
export const CHAPTERS = [
  'паром',
  'мост',
  'Балат',
  'первый вечер',
  'кафе',
  'крыша',
  'вечер летом',
  'двор',
  'болезнь',
  'вечер осенью',
  'последний вечер',
  'финал',
];
// концовки детективов, порядок как в src/games/detective/ends.js, совпадение проверяет тест
export const ENDINGS = {
  phone: ['Поезд ушёл', 'Двести соседей', 'Ложный след', 'Не моё дело', 'Он сказал спасибо', 'Дежурная часть', 'Машина 417'],
  noir: ['Мимо крюка', 'Дело закрыто', 'Чёрная, с жёлтыми глазами', 'Честный сыщик', 'Крайняя', 'Не та лапа', 'Грязные лапы'],
};

export async function report(db, d) {
  const all = async (q, ...a) =>
      (
        await db
          .prepare(q)
          .bind(...a)
          .all()
      ).results,
    one = async (q, ...a) => (await all(q, ...a))[0]?.c ?? 0;
  const people = await one('SELECT COUNT(DISTINCT u) c FROM ev WHERE d = ?', d),
    fresh = await one('SELECT COUNT(*) c FROM who WHERE d = ?', d),
    total = await one('SELECT COUNT(*) c FROM who'),
    date = d.split('-').reverse().slice(0, 2).join('.');
  if (!people) return `Потыкай, ${date}\n\nНикто не заходил. Всего игроков за всё время: ${total}`;
  const y = shiftDay(d, -1),
    was = await one('SELECT COUNT(*) c FROM who WHERE d = ?', y),
    back = was ? await one('SELECT COUNT(DISTINCT ev.u) c FROM ev JOIN who ON who.u = ev.u WHERE ev.d = ? AND who.d = ?', d, y) : 0,
    src = await all('SELECT s, COUNT(*) c FROM who WHERE d = ? GROUP BY s ORDER BY c DESC, s LIMIT 12', d),
    ev = await all('SELECT g, n, COUNT(DISTINCT u) c FROM ev WHERE d = ? AND g != ? GROUP BY g, n', d, ''),
    rate = await all("SELECT g, SUM(v = 2) c FROM ev WHERE d = ? AND n = 'rate' GROUP BY g", d),
    // последняя глава тех, кто начал котов и не дошёл до финала
    stop = (
      await all(
        "SELECT m, COUNT(*) c FROM (SELECT u, MAX(CASE WHEN n = 'step' THEN v END) m, MAX(n = 'end') e FROM ev WHERE d = ? AND g = 'cats' GROUP BY u) WHERE e = 0 AND m IS NOT NULL GROUP BY m ORDER BY c DESC, m LIMIT 1",
        d,
      )
    )[0];
  const fin = await all(
    "SELECT g, v, COUNT(*) c FROM ev WHERE d = ? AND n = 'end' AND g IN ('phone', 'noir') GROUP BY g, v ORDER BY c DESC, v",
    d,
  );
  const thx = (await all('SELECT COUNT(*) c, COALESCE(SUM(a), 0) s FROM pay WHERE d = ? AND back = 0', d))[0],
    look = await one("SELECT COUNT(DISTINCT u) c FROM ev WHERE d = ? AND n = 'thx'", d);
  const n = (g, k) => ev.find((x) => x.g === g && x.n === k)?.c ?? 0;
  const games = Object.keys(NAMES)
    .filter((g) => n(g, 'play'))
    .map((g) => {
      const s = n(g, 'start'),
        e = n(g, 'end'),
        love = rate.find((x) => x.g === g)?.c ?? 0;
      return [
        `${NAMES[g]}`,
        `  открыли ${n(g, 'play')}, начали ${s}, дошли до конца ${e}` + (s ? ` (${Math.min(100, Math.round((e / s) * 100))}%)` : ''),
        `  позвали друга ${n(g, 'call')}, взяли картинку ${n(g, 'photo')}` + (love ? `, «хочу ещё» ${love}` : ''),
        ENDINGS[g] && e ? `  чаще всего концовка: ${ENDINGS[g][fin.find((x) => x.g === g)?.v] ?? 'неизвестна'}` : '',
        g === 'cats' && stop ? `  чаще бросают здесь: ${CHAPTERS[stop.m] ?? 'глава ' + stop.m}` : '',
      ]
        .filter(Boolean)
        .join('\n');
    });
  return [
    `Потыкай, ${date}`,
    `Игроков ${people}, из них новых ${fresh}. Всего за всё время ${total}` + (was ? `\nВернулись на второй день: ${back} из ${was}` : ''),
    ...games,
    look || thx.c ? `Спасибо звёздами\n  открыли окно ${look}, заплатили ${thx.c}, всего звёзд ${thx.s}` : '',
    src.length ? 'Откуда новые\n' + src.map((x) => `  ${FROM[x.s] ?? x.s}: ${x.c}`).join('\n') : '',
  ]
    .filter(Boolean)
    .join('\n\n');
}
