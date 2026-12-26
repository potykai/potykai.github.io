import { describe, it, expect } from 'vitest';
import { lines, sum } from '../src/games/bill/receipt.js';
import { I } from '../src/games/bill/goods.js';
const item = (k) => ({ k, v: I[k].v });
describe('чек', () => {
  it('итог сходится с товарами и пакетом', () => {
    const list = [item('meet'), item('meet'), item('cat')],
      L = lines(list, '2026-12-26', { time: '21:40', pay: 'НЕРВАМИ', bag: true });
    expect(sum(list)).toBe(16);
    expect(L.find((q) => q.l === 'ИТОГ').r).toBe('=17.00');
  });
  it('строка не шире ленты в 34 знака', () => {
    for (const k of Object.keys(I))
      for (const q of lines([item(k)], '2026-12-26', { time: '09:05', pay: 'СНОМ' })) {
        const s = q.c ?? (q.l ? q.l + (q.r ? ' ' + q.r : '') : '');
        expect(s.length, s).toBeLessThanOrEqual(34);
      }
  });
});
