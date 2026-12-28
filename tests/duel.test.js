import { describe, it, expect } from 'vitest';
import { encode, decode, link, rules, shift, cleanName } from '../src/duel/rules.js';
import { ENDS } from '../src/games/cats/life.js';
import { PHONE, NOIR } from '../src/games/detective/ends.js';

describe('вызов другу', () => {
  it('результат и имя переживают дорогу через ссылку', () => {
    const cases = [
      ...[0, 10, 240, 360, 370, 1800].map((v) => ['night', v]),
      ...Object.keys(ENDS).map((v) => ['cats', v]),
      ...Object.keys(PHONE).map((v) => ['phone', v]),
      ...Object.keys(NOIR).map((v) => ['noir', v]),
      ...[0, 4700, 4750, -1200].map((v) => ['bill', v]),
    ];
    for (const [g, v] of cases)
      for (const name of ['Амина', "O'zbek 🐈", 'ÿÿ??>>~~', 'Очень-Очень-Длинное Имя Фамилия']) {
        const p = encode(g, v, name);
        expect(p).toMatch(/^[\w-]{1,200}$/);
        expect(decode(p)).toEqual({ g, v, name: cleanName(name) });
        expect(link(g, v, name)).toContain('?startapp=' + p);
        expect(rules(g).text(v) + rules(g).show(v)).not.toMatch(/undefined|NaN/);
      }
  });
  it('нервы склоняются', () => {
    const show = rules('bill').show;
    expect([100, 2200, 6500, 1100, 950, -500].map(show)).toEqual([
      '1 нерв',
      '22 нерва',
      '65 нервов',
      '11 нервов',
      '9,5 нерва',
      '-5 нервов',
    ]);
  });
  it('без имени приглашает друг', () => expect(decode(encode('night', 240))).toEqual({ g: 'night', v: 240, name: 'Друг' }));
  it('чужой мусор в ссылке не проходит', () => {
    for (const p of [
      null,
      '',
      'night',
      'cats',
      'night-9999',
      'night-m10',
      'night-1e3',
      'cats-constructor',
      'cats-zzz',
      'phone-zzz',
      'noir-1',
      'constructor-1',
      'bill-99999999999',
      'night-240-',
      '<b>-1',
    ])
      expect(decode(p), p).toBe(null);
    expect(decode('night-240-!!!')).toBe(null);
    expect(decode('night-240-_____').name).toBe('Друг');
  });
  it('время смены: конец ночи это 06:00, а не полночь следующей', () => {
    const show = rules('night').show;
    expect(show(shift(0, 0))).toBe('ночь 1, 00:00');
    expect(show(shift(0, 4 / 6))).toBe('ночь 1, 04:00');
    expect(show(shift(0, 1))).toBe('ночь 1, 06:00');
    expect(show(shift(1, 0.5))).toBe('ночь 2, 03:00');
    expect(show(shift(4, 1.01))).toBe('ночь 5, 06:00');
  });
});
