// Спасибо звёздами Telegram. Номер аккаунта хранится только у тех, кто заплатил: чтобы вернуть подарок на другом телефоне.
import { today } from './time.js';

export const SUMS = [15, 50, 150];
const GAMES = new Set(['', 'cats', 'night', 'bill', 'phone', 'noir']);
const DAY = 864e5;

const hmac = async (key, text) => {
  const enc = new TextEncoder(),
    k = await crypto.subtle.importKey('raw', typeof key === 'string' ? enc.encode(key) : key, { name: 'HMAC', hash: 'SHA-256' }, false, [
      'sign',
    ]);
  return new Uint8Array(await crypto.subtle.sign('HMAC', k, enc.encode(text)));
};
const hex = (a) => [...a].map((x) => x.toString(16).padStart(2, '0')).join('');
/** Подпись, которой Telegram удостоверяет данные мини-приложения. */
export const sign = async (token, pairs) => hex(await hmac(await hmac('WebAppData', token), pairs.sort().join('\n')));

/** Кто открыл игру. null, если подпись не сошлась или данные старые: номеру с экрана верить нельзя. */
export async function whoIs(init, token, now = Date.now()) {
  if (typeof init !== 'string' || !token) return null;
  const q = new URLSearchParams(init),
    hash = q.get('hash');
  q.delete('hash');
  if (
    !hash ||
    hash !==
      (await sign(
        token,
        [...q].map(([k, v]) => `${k}=${v}`),
      ))
  )
    return null;
  if (!(Math.abs(now - Number(q.get('auth_date')) * 1000) < 2 * DAY)) return null;
  try {
    const id = JSON.parse(q.get('user')).id;
    return Number.isSafeInteger(id) ? id : null;
  } catch {
    return null;
  }
}
export const hasGift = async (db, u) =>
  !!(await db.prepare('SELECT 1 x FROM pay WHERE u = ? AND back = 0 LIMIT 1').bind(String(u)).first('x'));

/** Счёт для openInvoice. */
export const invoice = (a, g) =>
  SUMS.includes(a) && GAMES.has(g)
    ? {
        title: 'Спасибо за игру',
        description: 'Подарок во всех трёх играх: коту золотой колокольчик, на смену именная кружка, на чек печать постоянного покупателя.',
        payload: `thanks:${a}:${g}`,
        currency: 'XTR',
        prices: [{ label: 'Спасибо', amount: a }],
      }
    : null;
/** Свой ли это счёт и та ли сумма. Возвращает {a, g} или null. */
export function checkBill(p) {
  const m = /^thanks:(\d+):([a-z]*)$/.exec(p?.invoice_payload || '');
  return m && p.currency === 'XTR' && Number(m[1]) === p.total_amount && invoice(p.total_amount, m[2])
    ? { a: p.total_amount, g: m[2] }
    : null;
}
/** Записывает платёж. Повтор от Telegram второй раз не считается. Возвращает номер нового платежа или null. */
export async function save(db, p, u, now = Date.now()) {
  const b = checkBill(p);
  if (!b) return null;
  const r = await db
    .prepare('INSERT OR IGNORE INTO pay (id, d, t, u, a, g) VALUES (?, ?, ?, ?, ?, ?)')
    .bind(p.telegram_payment_charge_id, today(now), now, String(u), b.a, b.g)
    .run();
  return r.meta.changes ? db.prepare('SELECT n FROM pay WHERE id = ?').bind(p.telegram_payment_charge_id).first('n') : null;
}
