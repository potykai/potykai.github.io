// Логика рассадки: уровни генерируются по номеру, решение всегда одно
import { COATS } from './coats.js';
const WITH = ['Рыжиком', 'Сажей', 'Пломбиром', 'Дымком', 'Бусей', 'Ириской', 'Графом'];
export const near = (a, b) => Math.abs(((a / 3) | 0) - ((b / 3) | 0)) + Math.abs((a % 3) - (b % 3)) === 1;
/** Все верные утверждения про кота c в расстановке p. f: w окно, b коробка, l лампа, x кактус. */
function rules(c, p, L) {
  const at = p[c],
    others = L.cats.filter((x) => x !== c),
    R = [],
    last = L.rows - 1,
    row = (at / 3) | 0,
    f = L.f[at];
  if (f === 'w') R.push(['Хочет у окна', (q) => L.f[q[c]] === 'w']);
  if (f === 'b') R.push(['Хочет в коробку', (q) => L.f[q[c]] === 'b']);
  if (f === 'l') R.push(['Хочет под лампу', (q) => L.f[q[c]] === 'l']);
  if (row === 0) R.push(['Только на верхнюю полку', (q) => q[c] < 3]);
  if (row === last) R.push(['Только на нижнюю полку', (q) => ((q[c] / 3) | 0) === last]);
  R.push(at % 3 === 1 ? ['Только в середине полки', (q) => q[c] % 3 === 1] : ['Только с краю полки', (q) => q[c] % 3 !== 1]);
  for (const x of others) {
    R.push(near(at, p[x]) ? ['Рядом с ' + WITH[x], (q) => near(q[c], q[x])] : ['Не рядом с ' + WITH[x], (q) => !near(q[c], q[x])]);
    if (((at / 3) | 0) === ((p[x] / 3) | 0)) R.push(['На одной полке с ' + WITH[x], (q) => ((q[c] / 3) | 0) === ((q[x] / 3) | 0)]);
  }
  if (!others.some((x) => near(at, p[x]))) R.push(['Без соседей рядом', (q) => !others.some((x) => near(q[c], q[x]))]);
  return R;
}
export function solve(L, cap = 2) {
  const free = [...Array(L.rows * 3).keys()].filter((i) => L.f[i] !== 'x'),
    p = {},
    used = new Set(),
    sol = [];
  (function go(k) {
    if (sol.length >= cap) return;
    if (k === L.cats.length) {
      if (L.cats.every((c) => L.r[c].every((r) => r[1](p)))) sol.push({ ...p });
      return;
    }
    for (const i of free)
      if (!used.has(i)) {
        used.add(i);
        p[L.cats[k]] = i;
        go(k + 1);
        used.delete(i);
      }
  })(0);
  return sol;
}
export function make(n) {
  let s = n * 7919 + 13;
  const R = () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296;
  const mix = (a) => {
    a = [...a];
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(R() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  };
  const count = n < 2 ? 3 : 4,
    rows = n < 3 ? 2 : 3;
  for (let t = 0; t < 900; t++) {
    const L = { cats: mix(COATS.map((_, i) => i)).slice(0, count), rows, f: Array(rows * 3).fill(''), r: {} };
    mix([...Array(rows * 3).keys()])
      .slice(0, n < 3 ? 2 : 4)
      .forEach((c, i) => {
        L.f[c] = ['w', 'b', 'l', 'x'][i];
      });
    const free = mix(L.f.map((_, i) => i).filter((i) => L.f[i] !== 'x')),
      p = {};
    L.cats.forEach((c, i) => {
      p[c] = free[i];
    });
    for (const c of L.cats) L.r[c] = mix(rules(c, p, L)).slice(0, t > 300 || R() < 0.35 ? 2 : 1);
    if (solve(L).length === 1) return { ...L, sol: p };
  }
  return null;
}
