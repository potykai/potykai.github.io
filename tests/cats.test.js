import { describe, it, expect } from 'vitest';
import { newLife, apply, doors, verdict, endTitle, say, ENDS } from '../src/games/cats/life.js';
import { CHAPTERS, ARCS, WELCOME, LAST, EVE } from '../src/games/cats/story.js';
import { SC, frame, homeScene } from '../src/games/cats/scenes.js';
import { make, solve } from '../src/games/cats/puzzle.js';

/** Прожить жизнь без экрана: выборы и удача случайны, кадры проверяются на лету. */
async function live(cat, rnd) {
  const l = newLife(cat),
    seen = [],
    pickOne = (n) => Math.floor(rnd() * n);
  const check = (key, text) => {
    expect(SC[key], key).toBeTruthy();
    expect(frame(l, SC[key])).not.toMatch(/undefined|NaN/);
    expect(say(l, text)).not.toMatch(/[{|}]|undefined|%/);
    seen.push(key);
  };
  const api = {
    async beat(k, t, cap) {
      check(k, t);
      if (cap) {
        expect(say(l, cap)).not.toMatch(/[{|}]/);
        l.log.push({ k });
      }
    },
    async pick(k, t, o) {
      check(k, t);
      const ok = o.map((q, i) => (q.ok === false || (q.ok !== undefined && !q.ok) ? -1 : i)).filter((i) => i >= 0);
      return ok[pickOne(ok.length)];
    },
    quest: async () => pickOne(3),
    seat: async () => pickOne(3),
    goal: async () => {},
    title: async () => {},
    travel: async (n, t) => expect(t).toBeTruthy(),
    async evening(t, list) {
      const k = list[pickOne(list.length)];
      expect(EVE[k]).toBeTruthy();
      const n = Math.min(2, l.arc[k]);
      l.arc[k]++;
      await ARCS[k][n](l, api);
    },
    async ending() {
      const d = doors(l).filter((q) => q.ok);
      l.home = d[pickOne(d.length)].id;
      const v = verdict(l);
      expect(ENDS[v], v).toBeTruthy();
      expect(LAST[v]).toBeTruthy();
      expect(WELCOME[l.home]).toBeTruthy();
      for (const s of ['sleep', 'year']) expect(frame(l, homeScene(l, l.home, s))).not.toMatch(/undefined|NaN/);
    },
  };
  for (const c of CHAPTERS) {
    l.season = c.season;
    await c.run(l, api);
    l.step++;
  }
  return { l, seen, v: verdict(l) };
}
const seeded = (s) => () => (s = (s * 1664525 + 1013904223) % 4294967296) / 4294967296;

describe('жизнь кота', () => {
  it('300 случайных жизней доходят до финала, и все тринадцать судеб достижимы', async () => {
    const all = new Set(),
      keys = new Set();
    for (let i = 0; i < 300; i++) {
      const r = await live(i % 7, seeded(i * 7919 + 1));
      all.add(r.v);
      r.seen.forEach((k) => keys.add(k));
      expect(r.l.log.length).toBeGreaterThan(5);
    }
    expect([...all].sort()).toEqual(Object.keys(ENDS).sort());
    expect(Object.keys(SC).filter((k) => !keys.has(k) && !['w_snow', 'w_walk', 's_alone'].includes(k))).toEqual([]);
  });
  it('внимательному игроку зимой открыто больше одной двери', () => {
    const l = newLife(0);
    apply(l, { rel: { bridge: 2, cafe: 2 } });
    expect(
      doors(l)
        .filter((d) => d.ok)
        .map((d) => d.id),
    ).toEqual(['hasan', 'elif', 'free']);
  });
  it('если друзей нет, больного кота находит врач', async () => {
    const l = newLife(0);
    l.season = 2;
    const keys = [];
    await CHAPTERS.find((c) => c.id === 'sick').run(l, { beat: async (k) => void keys.push(k), quest: async () => 1 });
    expect(keys).toContain('s_alone');
    expect(l.f.tag).toBe(true);
  });
  it('без друзей остаётся крыша', () => {
    const l = newLife(1);
    expect(
      doors(l)
        .filter((d) => d.ok)
        .map((d) => d.id),
    ).toEqual(['free']);
    l.home = 'free';
    expect(verdict(l)).toBe('free');
  });
  it('котята меняют финал', () => {
    const l = newLife(0);
    l.home = 'hasan';
    expect(verdict(l)).toBe('hasan');
    apply(l, { flag: 'kids' });
    expect(verdict(l)).toBe('hasank');
    l.f.away = true;
    expect(verdict(l)).toBe('hasan');
  });
  it('род подставляется по коту', () => {
    expect(say(newLife(0), '{Поймал|Поймала}')).toBe('Поймал');
    expect(say(newLife(1), '{Поймал|Поймала}')).toBe('Поймала');
    expect(endTitle(newLife(1), 'adopt')).toBe('Кошка из клиники');
  });
});
describe('домики', () =>
  it('у ста уровней ровно одно решение и не больше четырёх котов', () => {
    for (let n = 0; n < 100; n++) {
      const L = make(n);
      expect(solve(L, 3)).toHaveLength(1);
      expect(L.cats.length).toBeLessThanOrEqual(4);
    }
  }));
