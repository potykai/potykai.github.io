import { describe, it, expect } from 'vitest';
import { NIGHT } from '../src/games/night/logic.js';
const run = (n, act, soft = 0) => {
  const s = NIGHT.make(n, soft);
  for (let i = 0; i < 9000 && !s.dead && !s.won; i++) {
    act?.(s, i * 0.05);
    NIGHT.step(s, 0.05);
    s.ev.length = 0;
  }
  return s;
};
describe('ночное дежурство', () => {
  it('если ничего не делать, вторую ночь не пережить', () => expect(run(1).dead).toBeTruthy());
  it('внимательный игрок проходит каждую ночь', () => {
    for (let n = 0; n < 5; n++) {
      let wins = 0;
      for (let k = 0; k < 20; k++) {
        const s = run(n, (q) => {
          for (const m of ['min', 'jun']) {
            const a = q.m[m].path[q.m[m].i];
            if (typeof a === 'string') q[a] = true;
            else q[m === 'min' ? 'L' : 'R'] = q.run > 0 && q.dir === (m === 'min' ? 'L' : 'R');
          }
          q.cam = q.rage > 0.5;
          q.room = 0;
          if (q.inc && q.inc.t > 5) NIGHT.solve(q, 8);
        });
        wins += s.won;
      }
      expect(wins, `ночь ${n + 1}`).toBeGreaterThan(13);
    }
  });
});
