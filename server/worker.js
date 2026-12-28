// Сервер «Потыкай» на Cloudflare Workers: считает нажатия, отвечает в боте, раз в день шлёт отчёт.
// Имён, сообщений и адресов не хранит: у игрока только случайный номер из его браузера.
// Исключение: кто сказал спасибо звёздами, у того хранится номер аккаунта Telegram (pay.js).
import { report } from './report.js';
import { today, shiftDay } from './time.js';
import { whoIs, hasGift, invoice, checkBill, save } from './pay.js';

const SITE = 'https://potykai.github.io';
const GAME = SITE + '/';
const APP = 'https://t.me/potykai_bot/play';
const EVENTS = new Set(['open', 'play', 'start', 'step', 'end', 'call', 'photo', 'rate', 'thx']);
const GAMES = new Set(['', 'cats', 'night', 'bill', 'phone', 'noir']);
const SRC = /^[a-z0-9]{1,16}$/;

const TABLES = [
  'CREATE TABLE IF NOT EXISTS ev (d TEXT NOT NULL, t INTEGER NOT NULL, u TEXT NOT NULL, n TEXT NOT NULL, g TEXT NOT NULL, v INTEGER NOT NULL)',
  'CREATE INDEX IF NOT EXISTS ev_d ON ev (d)',
  'CREATE TABLE IF NOT EXISTS who (u TEXT PRIMARY KEY, d TEXT NOT NULL, s TEXT NOT NULL) WITHOUT ROWID',
  'CREATE TABLE IF NOT EXISTS meta (k TEXT PRIMARY KEY, v TEXT NOT NULL) WITHOUT ROWID',
  'CREATE TABLE IF NOT EXISTS pay (n INTEGER PRIMARY KEY AUTOINCREMENT, id TEXT NOT NULL UNIQUE, d TEXT NOT NULL, t INTEGER NOT NULL, u TEXT NOT NULL, a INTEGER NOT NULL, g TEXT NOT NULL, back INTEGER NOT NULL DEFAULT 0)',
];

/** Проверка посылки от игры. Возвращает null, если это не она. */
export function parse(text) {
  if (!text || text.length > 4000) return null;
  let b;
  try {
    b = JSON.parse(text);
  } catch {
    return null;
  }
  if (typeof b?.u !== 'string' || typeof b.s !== 'string') return null;
  if (!/^[a-z0-9]{8,24}$/.test(b.u) || !SRC.test(b.s) || !Array.isArray(b.e) || !b.e.length || b.e.length > 40) return null;
  const e = b.e.filter((x) => Array.isArray(x) && EVENTS.has(x[0]) && GAMES.has(x[1]) && Number.isInteger(x[2]) && Math.abs(x[2]) < 1e8);
  return e.length ? { u: b.u, s: b.s, e: e.map((x) => x.slice(0, 3)) } : null;
}

// Простая защита от спама: память живёт недолго, но грубый поток гасит. Адрес никуда не пишется.
const hits = new Map();
function tooMany(ip, now, max = 60) {
  if (hits.size > 5000) hits.clear();
  const h = hits.get(ip);
  if (!h || now - h.t > 60000) {
    hits.set(ip, { t: now, c: 1 });
    return false;
  }
  return ++h.c > max;
}

const head = { 'Access-Control-Allow-Origin': SITE, Vary: 'Origin' };
// Потолок событий в сутки: бесплатная база пишет 100 тысяч строк в день, часть бережём для платежей
const DAY_CAP = 25000;
/** Номера строк идут подряд, поэтому посчитать сегодняшние можно двумя быстрыми запросами. */
async function dayFull(db, d) {
  const first = await db.prepare('SELECT MIN(rowid) r FROM ev WHERE d = ?').bind(d).first('r');
  return first !== null && (await db.prepare('SELECT MAX(rowid) r FROM ev').first('r')) - first >= DAY_CAP;
}
async function collect(req, env) {
  if (req.headers.get('Origin') !== SITE) return new Response(null, { status: 403 });
  const now = Date.now();
  if (tooMany(req.headers.get('CF-Connecting-IP') || '', now)) return new Response(null, { status: 429, headers: head });
  const b = parse(await req.text());
  if (!b) return new Response(null, { status: 400, headers: head });
  const d = today(now);
  if (await dayFull(env.DB, d)) return new Response(null, { status: 429, headers: head });
  await env.DB.batch([
    env.DB.prepare('INSERT OR IGNORE INTO who (u, d, s) VALUES (?, ?, ?)').bind(b.u, d, b.s),
    env.DB.prepare(
      "INSERT INTO ev (d, t, u, n, g, v) SELECT ?, ?, ?, json_extract(value, '$[0]'), json_extract(value, '$[1]'), json_extract(value, '$[2]') FROM json_each(?)",
    ).bind(d, now, b.u, JSON.stringify(b.e)),
  ]);
  return new Response(null, { status: 204, headers: head });
}

const tg = async (env, method, body) => {
  const r = await fetch(`${env.TG_API || 'https://api.telegram.org'}/bot${env.BOT_TOKEN}/${method}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  return r.json();
};
const send = (env, chat_id, text, extra) =>
  tg(env, 'sendMessage', { chat_id, text, link_preview_options: { is_disabled: true }, ...extra });

/** Пароль, которым Telegram подтверждает, что это он. Выводится из токена, отдельно хранить не надо. */
export async function hookSecret(token) {
  const h = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(token + ':hook'));
  return [...new Uint8Array(h)].map((x) => x.toString(16).padStart(2, '0')).join('');
}
const buttons = (src) => ({
  reply_markup: {
    inline_keyboard: [
      ['Коты Стамбула', 'cats'],
      ['Чужой телефон', 'phone'],
      ['Кот-детектив', 'noir'],
      ['Ночное дежурство', 'night'],
      ['Чек дня', 'bill'],
    ].map(([text, g]) => [{ text, web_app: { url: `${GAME}?go=${g}_${src}` } }]),
  },
});

/** /me: есть ли подарок. /pay: ссылка на счёт. Кто пришёл, видно по подписи Telegram. */
async function shop(req, env, pay) {
  if (req.headers.get('Origin') !== SITE) return new Response(null, { status: 403 });
  if (tooMany(req.headers.get('CF-Connecting-IP') || '', Date.now())) return new Response(null, { status: 429, headers: head });
  const text = await req.text();
  let b = null;
  try {
    b = text.length < 8000 ? JSON.parse(text) : null;
  } catch {
    /* не наша посылка */
  }
  const u = await whoIs(b?.init, env.BOT_TOKEN);
  if (!u) return new Response(null, { status: 401, headers: head });
  if (!pay) return Response.json({ gift: await hasGift(env.DB, u) }, { headers: head });
  const bill = invoice(b.a, b.g);
  if (!bill) return new Response(null, { status: 400, headers: head });
  const r = await tg(env, 'createInvoiceLink', bill);
  if (!r.ok) console.error('createInvoiceLink', r.description);
  return r.ok ? Response.json({ url: r.result }, { headers: head }) : new Response(null, { status: 502, headers: head });
}

const adminId = (env) => env.DB.prepare("SELECT v FROM meta WHERE k = 'admin'").first('v');
const GAME_NAME = {
  cats: 'Коты Стамбула',
  phone: 'Чужой телефон',
  noir: 'Кот-детектив',
  night: 'Ночное дежурство',
  bill: 'Чек дня',
  '': 'главная',
};
async function paid(env, m) {
  const n = await save(env.DB, m.successful_payment, m.from.id);
  if (!n) return;
  // деньги уже записаны, сообщения не должны это сломать
  const { a, g } = checkBill(m.successful_payment),
    admin = await adminId(env);
  await Promise.allSettled([
    send(env, m.chat.id, 'Спасибо! Подарки уже в играх: золотой колокольчик, именная кружка и печать на чеке.'),
    admin && send(env, admin, `Кто-то сказал спасибо: ${a} звёзд.\nОткуда: ${GAME_NAME[g]}. Платёж №${n}\nВернуть: /refund ${n}`),
  ]);
}
async function refund(env, chat, arg) {
  const p = /^\d{1,9}$/.test(arg) ? await env.DB.prepare('SELECT * FROM pay WHERE n = ?').bind(Number(arg)).first() : null;
  if (!p) {
    const l = (await env.DB.prepare('SELECT n, d, a, back FROM pay ORDER BY n DESC LIMIT 10').all()).results;
    return send(
      env,
      chat,
      l.length
        ? 'Последние платежи\n' +
            l
              .map((x) => `№${x.n}, ${x.d.split('-').reverse().slice(0, 2).join('.')}, ${x.a} звёзд${x.back ? ', возвращён' : ''}`)
              .join('\n') +
            '\n\nВернуть: /refund и номер'
        : 'Платежей пока нет',
    );
  }
  if (p.back) return send(env, chat, `Платёж №${p.n} уже возвращён`);
  const r = await tg(env, 'refundStarPayment', { user_id: Number(p.u), telegram_payment_charge_id: p.id });
  if (!r.ok) return send(env, chat, `Не вернулось: ${r.description}`);
  await env.DB.prepare('UPDATE pay SET back = 1 WHERE n = ?').bind(p.n).run();
  return send(env, chat, `Вернула ${p.a} звёзд по платежу №${p.n}`);
}

/** Отзыв хозяйке. Если человек платил, рядом номера платежей: вернуть звёзды можно без переписки. */
async function feedback(env, m) {
  const admin = await adminId(env);
  if (!admin) return;
  await tg(env, 'forwardMessage', { chat_id: admin, from_chat_id: m.chat.id, message_id: m.message_id });
  const l = (await env.DB.prepare('SELECT n, a FROM pay WHERE u = ? AND back = 0 ORDER BY n DESC LIMIT 5').bind(String(m.from.id)).all())
    .results;
  if (l.length) await send(env, admin, `Платил: ${l.map((x) => `№${x.n} (${x.a} звёзд)`).join(', ')}\nВернуть: /refund ${l[0].n}`);
}

async function isAdmin(env, id) {
  // хозяйка бота: первая, кто написал /stats после установки
  await env.DB.prepare("INSERT OR IGNORE INTO meta (k, v) VALUES ('admin', ?)").bind(String(id)).run();
  return (await adminId(env)) === String(id);
}

async function hook(req, env) {
  if (!env.BOT_TOKEN || req.headers.get('X-Telegram-Bot-Api-Secret-Token') !== (await hookSecret(env.BOT_TOKEN)))
    return new Response(null, { status: 403 });
  const up = await req.json(),
    m = up.message;
  if (up.pre_checkout_query) {
    const q = up.pre_checkout_query,
      ok = !!checkBill(q);
    await tg(env, 'answerPreCheckoutQuery', {
      pre_checkout_query_id: q.id,
      ok,
      ...(ok ? {} : { error_message: 'Счёт устарел. Открой игру и попробуй ещё раз.' }),
    });
    return new Response('ok');
  }
  if (m?.successful_payment) {
    try {
      await paid(env, m);
    } catch (e) {
      // платёж терять нельзя: ошибка заставит Telegram прислать его снова
      console.error('payment', e.message);
      return new Response(null, { status: 500 });
    }
    return new Response('ok');
  }
  if (!m?.text || m.chat?.type !== 'private') return new Response('ok');
  const [cmd, arg = ''] = m.text.trim().split(/\s+/);
  if (cmd === '/stats' && (await isAdmin(env, m.from.id))) {
    await send(env, m.chat.id, await report(env.DB, today()));
    return new Response('ok');
  }
  if (cmd === '/link' && (await isAdmin(env, m.from.id))) {
    const s = arg.toLowerCase();
    await send(
      env,
      m.chat.id,
      SRC.test(s)
        ? `Ссылки с меткой «${s}»\n\nВсе игры:\n${APP}?startapp=go_${s}\n\nКоты:\n${APP}?startapp=cats_${s}\n\nЧужой телефон:\n${APP}?startapp=phone_${s}\n\nКот-детектив:\n${APP}?startapp=noir_${s}\n\nНочное дежурство:\n${APP}?startapp=night_${s}\n\nЧек дня:\n${APP}?startapp=bill_${s}`
        : 'Напиши метку латиницей, до 16 букв и цифр. Например: /link insta',
    );
    return new Response('ok');
  }
  if (cmd === '/refund' && (await adminId(env)) === String(m.from.id)) {
    await refund(env, m.chat.id, arg);
    return new Response('ok');
  }
  if (cmd === '/paysupport') {
    if (arg && tooMany('fb' + m.from.id, Date.now(), 3)) return new Response('ok');
    if (arg) await feedback(env, m);
    await send(
      env,
      m.chat.id,
      arg
        ? 'Спасибо, прочитаем.'
        : 'Отзыв, ошибка или вопрос по оплате: напиши одним сообщением, например\n/paysupport звёзды списались, а подарка нет',
    );
    return new Response('ok');
  }
  const src = cmd === '/start' && SRC.test(arg) ? arg : 'bot';
  await send(
    env,
    m.chat.id,
    'Пять маленьких игр.\n\nРазгадать чужой телефон, помочь коту-детективу, стать котом в Стамбуле, пережить ночь на проде или пробить на кассе свой день. Что потыкаем?',
    buttons(src),
  );
  return new Response('ok');
}

/** Настройка после выкладки. Адрес открытый, поэтому на каждую версию срабатывает один раз: дёргать бота им нельзя. */
async function setup(url, env) {
  await env.DB.batch(TABLES.map((q) => env.DB.prepare(q)));
  if (!env.BOT_TOKEN) return new Response('Нет токена бота\n', { status: 500 });
  const ver = env.VER?.id || 'dev';
  if ((await env.DB.prepare("SELECT v FROM meta WHERE k = 'setup'").first('v')) === ver) return new Response(`Готово ${ver}\n`);
  const steps = [
    [
      'setWebhook',
      { url: url.origin + '/tg', secret_token: await hookSecret(env.BOT_TOKEN), allowed_updates: ['message', 'pre_checkout_query'] },
    ],
    [
      'setMyCommands',
      {
        commands: [
          { command: 'start', description: 'Выбрать игру' },
          { command: 'paysupport', description: 'Отзыв или вопрос по оплате' },
        ],
      },
    ],
    ['setChatMenuButton', { menu_button: { type: 'web_app', text: 'Играть', web_app: { url: GAME } } }],
  ];
  for (const [method, body] of steps) {
    const r = await tg(env, method, body);
    if (!r.ok) return new Response(`Telegram не принял ${method}: ${r.description}\n`, { status: 502 });
  }
  await env.DB.prepare("INSERT OR REPLACE INTO meta (k, v) VALUES ('setup', ?)").bind(ver).run();
  return new Response(`Готово ${ver}\n`);
}

export default {
  async fetch(req, env) {
    const url = new URL(req.url),
      at = req.method + ' ' + url.pathname;
    try {
      if (at === 'POST /e') return await collect(req, env);
      if (at === 'POST /me') return await shop(req, env, false);
      if (at === 'POST /pay') return await shop(req, env, true);
      if (at === 'POST /tg') return await hook(req, env);
      if (at === 'GET /setup') return await setup(url, env);
    } catch (e) {
      console.error(at, e.message);
      // Telegram на ошибку повторяет запрос часами, поэтому ему «принято» (кроме платежей, см. hook)
      return new Response(null, { status: at === 'POST /tg' ? 200 : 500, headers: head });
    }
    return new Response('Потыкай\n', { status: url.pathname === '/' ? 200 : 404 });
  },
  async scheduled(_, env) {
    const id = await adminId(env);
    if (id) await send(env, id, await report(env.DB, shiftDay(today(), -1)));
    // подробные нажатия старше полугода не нужны
    await env.DB.prepare('DELETE FROM ev WHERE d < ?').bind(shiftDay(today(), -180)).run();
  },
};
