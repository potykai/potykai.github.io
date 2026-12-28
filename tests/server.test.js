import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { DatabaseSync } from 'node:sqlite';
import worker, { parse, hookSecret } from '../server/worker.js';
import { CHAPTERS as NAMES, ENDINGS } from '../server/report.js';
import { today, shiftDay } from '../server/time.js';
import { sign, whoIs, checkBill } from '../server/pay.js';
import { CHAPTERS } from '../src/games/cats/story.js';
import { PHONE, NOIR } from '../src/games/detective/ends.js';
import { tagged } from '../src/core/telegram.js';

const SITE = 'https://potykai.github.io';
/** Настоящий SQLite с обложкой D1. */
function d1() {
  const db = new DatabaseSync(':memory:');
  const prep = (q, a = []) => ({
    bind: (...b) => prep(q, b),
    run: async () => ({ meta: { changes: Number(db.prepare(q).run(...a).changes) } }),
    all: async () => ({ results: db.prepare(q).all(...a) }),
    first: async (c) => {
      const r = db.prepare(q).get(...a);
      return r ? (c ? r[c] : r) : null;
    },
  });
  return { prepare: prep, batch: (l) => Promise.all(l.map((s) => s.run())) };
}
let env, sent, reject;
const call = (method, path, body, headers = {}) =>
  worker.fetch(new Request('https://x.workers.dev' + path, { method, body, headers }), env);
const hit = (u, e, s = 'insta', ip = u) => call('POST', '/e', JSON.stringify({ u, s, e }), { Origin: SITE, 'CF-Connecting-IP': ip });
const write = async (text, id = 7, type = 'private') =>
  call('POST', '/tg', JSON.stringify({ message: { text, chat: { id, type }, from: { id } } }), {
    'X-Telegram-Bot-Api-Secret-Token': await hookSecret('1:test'),
  });

beforeEach(async () => {
  vi.useFakeTimers({ now: new Date('2026-12-27T10:00:00Z') });
  env = { DB: d1(), BOT_TOKEN: '1:test' };
  sent = [];
  reject = '';
  vi.stubGlobal('fetch', async (url, o) => {
    sent.push({ api: url, ...JSON.parse(o.body) });
    return Response.json({ ok: reject !== String(url).split('/').pop(), result: 'https://t.me/$inv', description: 'нельзя' });
  });
  expect(await (await call('GET', '/setup')).text()).toBe('Готово dev\n');
});
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

describe('сервер', () => {
  it('подключает бота, повторный вызов не мешает', async () => {
    expect(sent[0]).toMatchObject({ api: 'https://api.telegram.org/bot1:test/setWebhook', url: 'https://x.workers.dev/tg' });
    const n = sent.length;
    expect((await call('GET', '/setup')).status).toBe(200);
    expect(sent.length).toBe(n);
    env.VER = { id: 'новая версия' };
    await call('GET', '/setup');
    expect(sent.length).toBe(n + 3);
    expect(sent.at(-1).menu_button.web_app.url).toBe(SITE + '/');
  });
  it('считает людей, доли и возвраты', async () => {
    await hit('aaaaaaaa1', [
      ['open', '', 0],
      ['play', 'night', 0],
      ['start', 'night', 1],
      ['end', 'night', 240],
      ['call', 'night', 0],
    ]);
    vi.setSystemTime(new Date('2026-12-28T10:00:00Z'));
    await hit('aaaaaaaa1', [
      ['open', '', 0],
      ['play', 'cats', 0],
      ['start', 'cats', 0],
      ['step', 'cats', 0],
      ['step', 'cats', 4],
    ]);
    await hit(
      'bbbbbbbb2',
      [
        ['open', '', 0],
        ['play', 'cats', 0],
        ['start', 'cats', 0],
        ['step', 'cats', 11],
        ['end', 'cats', 3],
        ['rate', 'cats', 2],
        ['play', 'phone', 0],
        ['start', 'phone', 0],
        ['end', 'phone', 1],
      ],
      'friend',
    );
    await write('/stats');
    const t = sent.at(-1).text;
    expect(t).toContain('28.12');
    expect(t).toContain('Игроков 2, из них новых 1. Всего за всё время 2');
    expect(t).toContain('Вернулись на второй день: 1 из 1');
    expect(t).toContain('открыли 2, начали 2, дошли до конца 1 (50%)');
    expect(t).toContain('чаще бросают здесь: кафе');
    expect(t).toContain('«хочу ещё» 1');
    expect(t).toContain('чаще всего концовка: Двести соседей');
    expect(t).toContain('позвали друзья: 1');
    expect(t).not.toMatch(/Чек дня|undefined|NaN/);
  });
  it('утром шлёт хозяйке вчерашний день, а без хозяйки молчит', async () => {
    const n = sent.length;
    await worker.scheduled({}, env);
    expect(sent.length).toBe(n);
    await write('/stats', 7);
    await worker.scheduled({}, env);
    expect(sent.at(-1)).toMatchObject({ chat_id: '7' });
    expect(sent.at(-1).text).toContain('26.12');
  });
  it('цифры видит только первая, остальным игры', async () => {
    await write('/stats', 7);
    await write('/stats', 8);
    expect(sent.at(-1).chat_id).toBe(8);
    expect(sent.at(-1).text).toContain('Пять маленьких игр');
    await write('/link insta', 8);
    expect(sent.at(-1).text).toContain('Пять маленьких игр');
    await write('/link Insta', 7);
    expect(sent.at(-1).text).toContain('startapp=night_insta');
  });
  it('на /start кнопки игр, метка едет дальше', async () => {
    await write('/start');
    expect(
      sent
        .at(-1)
        .reply_markup.inline_keyboard.flat()
        .map((b) => b.web_app.url)[0],
    ).toBe(SITE + '/?go=cats_bot');
    await write('/start insta');
    expect(JSON.stringify(sent.at(-1))).toContain('?go=bill_insta');
    const n = sent.length;
    await write('привет', 7, 'group');
    expect(sent.length).toBe(n);
  });
  describe('спасибо звёздами', () => {
    const init = async (id, over = {}, token = '1:test') => {
      const q = {
        auth_date: String(Math.floor(Date.now() / 1000)),
        query_id: 'AA',
        user: JSON.stringify({ id, first_name: 'Аня & Ко' }),
        ...over,
      };
      return new URLSearchParams({
        ...q,
        hash: await sign(
          token,
          Object.entries(q).map(([k, v]) => `${k}=${v}`),
        ),
      }).toString();
    };
    const post = async (path, body) => call('POST', path, JSON.stringify(body), { Origin: SITE, 'CF-Connecting-IP': 'p' + Math.random() });
    const update = async (o) => call('POST', '/tg', JSON.stringify(o), { 'X-Telegram-Bot-Api-Secret-Token': await hookSecret('1:test') });
    const pay = (id, charge, a = 50, g = 'cats') =>
      update({
        message: {
          chat: { id, type: 'private' },
          from: { id },
          successful_payment: { currency: 'XTR', total_amount: a, invoice_payload: `thanks:${a}:${g}`, telegram_payment_charge_id: charge },
        },
      });
    const gift = async (id) => (await (await post('/me', { init: await init(id) })).json()).gift;

    it('весь путь: счёт, подтверждение, подарок, возврат', async () => {
      await write('/stats', 7);
      expect(await gift(100)).toBe(false);
      expect(await (await post('/pay', { init: await init(100), a: 50, g: 'cats' })).json()).toEqual({ url: 'https://t.me/$inv' });
      expect(sent.at(-1)).toMatchObject({ currency: 'XTR', payload: 'thanks:50:cats', prices: [{ amount: 50 }] });
      expect(sent.at(-1).title.length).toBeLessThanOrEqual(32);
      expect(sent.at(-1).description.length).toBeLessThanOrEqual(255);
      await update({ pre_checkout_query: { id: 'q', currency: 'XTR', total_amount: 50, invoice_payload: 'thanks:50:cats' } });
      expect(sent.at(-1)).toMatchObject({ pre_checkout_query_id: 'q', ok: true });
      await pay(100, 'ch1');
      expect(
        sent
          .slice(-2)
          .map((x) => String(x.chat_id))
          .sort(),
      ).toEqual(['100', '7']);
      expect(sent.find((x) => x.text?.includes('/refund 1')).text).toContain('50 звёзд');
      expect(await gift(100)).toBe(true);
      expect(await gift(101)).toBe(false);
      const n = sent.length;
      await pay(100, 'ch1');
      expect(sent.length).toBe(n);
      await write('/stats', 7);
      expect(sent.at(-1).text).toMatch(/Никто не заходил|заплатили 1, всего звёзд 50/);
      await write('/refund', 8);
      expect(sent.at(-1).text).toContain('Пять маленьких игр');
      await write('/refund', 7);
      expect(sent.at(-1).text).toContain('№1, 27.12, 50 звёзд');
      reject = 'refundStarPayment';
      await write('/refund 1', 7);
      expect(await gift(100)).toBe(true);
      reject = '';
      await write('/refund 1', 7);
      expect(sent.at(-2)).toMatchObject({ user_id: 100, telegram_payment_charge_id: 'ch1' });
      expect(await gift(100)).toBe(false);
      await write('/refund 1', 7);
      expect(sent.at(-1).text).toContain('уже возвращён');
    });
    it('подделать вход и сумму нельзя', async () => {
      const good = await init(100);
      expect(await whoIs(good, '1:test')).toBe(100);
      expect(await whoIs(good.replace('100', '101'), '1:test')).toBe(null);
      expect(await whoIs(await init(100, {}, '2:other'), '1:test')).toBe(null);
      expect(await whoIs(await init(100, { auth_date: '1700000000' }), '1:test')).toBe(null);
      expect(await whoIs(undefined, '1:test')).toBe(null);
      expect((await post('/me', {})).status).toBe(401);
      expect((await post('/pay', { init: good, a: 1, g: 'cats' })).status).toBe(400);
      expect((await post('/pay', { init: good, a: 50, g: 'x' })).status).toBe(400);
      for (const p of [
        undefined,
        {},
        { currency: 'USD', total_amount: 50, invoice_payload: 'thanks:50:cats' },
        { currency: 'XTR', total_amount: 1, invoice_payload: 'thanks:50:cats' },
      ])
        expect(checkBill(p)).toBe(null);
      await update({ pre_checkout_query: { id: 'q', currency: 'XTR', total_amount: 1, invoice_payload: 'thanks:50:cats' } });
      expect(sent.at(-1).ok).toBe(false);
    });
    it('сбой базы не теряет платёж: Telegram пришлёт его снова', async () => {
      const db = env.DB;
      env.DB = {
        prepare: () => {
          throw Error('база');
        },
      };
      expect((await pay(100, 'ch2')).status).toBe(500);
      env.DB = db;
      expect((await pay(100, 'ch2')).status).toBe(200);
      expect(await gift(100)).toBe(true);
    });
    it('/paysupport передаёт отзыв и ничего не обещает', async () => {
      await write('/stats', 7);
      await write('/paysupport', 100);
      expect(sent.at(-1).text).toContain('Отзыв');
      await write('/paysupport всё круто', 200);
      expect(sent.at(-2)).toMatchObject({ chat_id: '7', from_chat_id: 200 });
      expect(sent.at(-1).text).toBe('Спасибо, прочитаем.');
      await pay(100, 'ch9');
      await write('/paysupport нет подарка', 100);
      expect(sent.at(-2)).toMatchObject({ chat_id: '7' });
      expect(sent.at(-2).text).toMatch(/Платил: №\d+ \(\d+ звёзд\)/);
      for (let i = 0; i < 9; i++) await write('/paysupport спам', 100);
      expect(sent.filter((x) => x.from_chat_id === 100).length).toBe(3);
    });
  });
  it('чужие запросы не проходят', async () => {
    expect((await call('POST', '/tg', '{}')).status).toBe(403);
    expect((await call('POST', '/e', '{}', { Origin: 'https://evil.example' })).status).toBe(403);
    expect((await call('POST', '/e', '{}', { Origin: SITE })).status).toBe(400);
    expect((await call('GET', '/e')).status).toBe(404);
    for (const x of [
      '',
      '[]',
      'null',
      '{"u":"a"}',
      JSON.stringify({
        u: 'aaaaaaaa1',
        s: 'insta',
        e: [
          ['drop', '', 0],
          ['end', 'night', 'x'],
        ],
      }),
      'x'.repeat(5000),
    ])
      expect(parse(x), x.slice(0, 40)).toBe(null);
  });
  it('поток с одного адреса гасится', async () => {
    let last;
    for (let i = 0; i < 70; i++) last = await hit('cccccccc3', [['open', '', 0]], 'insta', 'flood');
    expect(last.status).toBe(429);
  });
  it('мусором базу не забить: есть потолок на сутки, назавтра счёт с нуля', async () => {
    await hit('dddddddd4', [['open', '', 0]]);
    env.DB.prepare('INSERT INTO ev (rowid, d, t, u, n, g, v) VALUES (25001, ?, 0, ?, ?, ?, 0)').bind(today(), 'x', 'open', '').run();
    expect((await hit('dddddddd4', [['open', '', 0]])).status).toBe(429);
    vi.setSystemTime(new Date('2026-12-28T10:00:00Z'));
    expect((await hit('dddddddd4', [['open', '', 0]])).status).toBe(204);
  });
  it('старые нажатия удаляются', async () => {
    await hit('eeeeeeee5', [['open', '', 0]]);
    await write('/stats', 7);
    vi.setSystemTime(new Date('2027-07-20T10:00:00Z'));
    await worker.scheduled({}, env);
    expect(await env.DB.prepare('SELECT COUNT(*) c FROM ev').first('c')).toBe(0);
  });
  it('сутки ташкентские', () => {
    expect(today(Date.parse('2026-12-31T19:30:00Z'))).toBe('2027-01-01');
    expect(shiftDay('2027-01-01', -1)).toBe('2026-12-31');
  });
  it('концовки в отчёте совпадают с играми', () => expect(ENDINGS).toEqual({ phone: Object.values(PHONE), noir: Object.values(NOIR) }));
  it('главы в отчёте совпадают с историей', () => expect(NAMES.length).toBe(CHAPTERS.length));
  it('метки в ссылках', () => {
    expect(tagged('night_insta')).toEqual({ game: 'night', from: 'insta' });
    expect(tagged('go_tg1')).toEqual({ game: '', from: 'tg1' });
    for (const p of ['night', 'night-240', 'home_insta', 'night_', '', null, 'night_ин']) expect(tagged(p)).toBe(null);
  });
});
