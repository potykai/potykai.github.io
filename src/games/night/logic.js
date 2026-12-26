// Ночное дежурство: логика отдельно от рисования, чтобы её можно было прогнать без экрана
export const NIGHT = {
  HOUR: 12,
  ROOMS: ['Серверная', 'Опенспейс', 'Кухня', 'Левый коридор', 'Переговорка', 'Правый коридор'],
  // min, jun: секунды между переходами; wait: сколько стоит у открытой двери; leg: секунд до пробуждения Легаси; ev: пауза между инцидентами; dr: сколько прода уходит в секунду; mix: какие беды на компе
  LV: [
    { min: 8.4, jun: 0, wait: 5.6, leg: 0, ev: 11, dr: 1.6, mix: ['chat'] },
    { min: 8.4, jun: 9.6, wait: 5.4, leg: 0, ev: 11, dr: 1.7, mix: ['bill', 'oom', 'chat'] },
    { min: 9.4, jun: 10.4, wait: 5.2, leg: 32, ev: 12, dr: 1.8, mix: ['hack', 'hack', 'oom'] },
    { min: 8.2, jun: 9, wait: 4.9, leg: 28, ev: 11, dr: 2, mix: ['call', 'oom', 'call', 'hack'] },
    { min: 6.6, jun: 7.2, wait: 4.4, leg: 23, ev: 10, dr: 2.2, mix: ['ai', 'hack', 'ai', 'atk'] },
  ],
  make(n, soft = 0) {
    const z = 1 + 0.12 * Math.min(3, soft),
      b = this.LV[n],
      c = { ...b, min: b.min * z, jun: b.jun * z, wait: b.wait * z, leg: b.leg * z, ev: b.ev * z, dr: b.dr / z };
    return {
      n,
      c,
      t: 0,
      pw: 100,
      up: 100,
      L: false,
      R: false,
      cam: false,
      pc: false,
      room: 1,
      dead: null,
      won: false,
      ev: [],
      inc: null,
      ni: n ? 6 : 7,
      k: 0,
      rage: 0,
      run: 0,
      dir: 'L',
      dark: 0,
      m: {
        min: { path: [4, 1, 3, 'L'], i: 0, next: c.min * 1.2, w: 0, cl: 0, on: !!c.min },
        jun: { path: [2, 1, 5, 'R'], i: 0, next: c.jun * 1.4, w: 0, cl: 0, on: !!c.jun },
      },
    };
  },
  step(s, dt) {
    if (s.dead || s.won) return;
    s.t += dt;
    if (s.t >= this.HOUR * 6) {
      s.won = true;
      return;
    }
    if (s.pw > 0) {
      s.pw -= dt * (0.55 + (s.L ? 2 : 0) + (s.R ? 2 : 0) + (s.cam ? 1 : 0) + (s.pc ? 0.25 : 0));
      if (s.pw <= 0) {
        s.pw = 0;
        s.L = s.R = s.cam = s.pc = false;
        s.inc = null;
        s.dark = 5 + Math.random() * 7;
        s.ev.push('dark');
      }
    } else {
      s.dark -= dt;
      if (s.dark <= 0) s.dead = 'bat';
      return;
    }
    if (s.inc) {
      s.inc.t += dt * (s.pc && s.inc.type !== 'call' ? 0.4 : 1);
      s.up -= dt * s.c.dr * (s.pc ? 0.4 : 1);
      if (s.inc.t > 13 && !s.inc.loud) {
        s.inc.loud = true;
        for (const k of ['min', 'jun']) {
          const m = s.m[k];
          if (m.on && m.i < 2) m.i++;
        }
        s.ev.push('missed');
      }
    } else {
      s.up = Math.min(100, s.up + dt * 0.8);
      s.ni -= dt;
      if (s.ni <= 0) {
        s.inc = { type: s.c.mix[s.k++ % s.c.mix.length], t: 0 };
        s.ev.push('alert');
      }
    }
    if (s.up <= 0) {
      s.up = 0;
      s.dead = 'prod';
      return;
    }
    for (const k of ['min', 'jun']) {
      const m = s.m[k];
      if (!m.on) continue;
      const at = m.path[m.i],
        door = typeof at === 'string';
      if (door) {
        if (s[at]) {
          m.cl += dt;
          if (m.cl > 1.7) {
            m.i = 0;
            m.w = m.cl = 0;
            m.next = s.c[k] * (1.1 + Math.random() * 0.6);
            s.ev.push('gone' + at);
          }
        } else {
          m.cl = 0;
          m.w += dt;
          if (m.w > s.c.wait) {
            s.dead = k;
            return;
          }
        }
      } else {
        if (s.cam && s.room === at) continue;
        m.next -= dt * (s.pc ? 0.7 : 1);
        if (m.next <= 0) {
          m.i++;
          m.next = s.c[k] * (0.75 + Math.random() * 0.6);
          const to = m.path[m.i];
          s.ev.push(typeof to === 'string' ? 'door' + to : 'step' + (k === 'min' ? 'L' : 'R'));
        }
      }
    }
    if (s.c.leg) {
      if (s.run > 0) {
        s.run -= dt;
        if (s.run <= 0) {
          if (s[s.dir]) {
            s.pw = Math.max(1, s.pw - 6);
            s.rage = 0;
            s.ev.push('bang' + s.dir);
          } else {
            s.dead = 'leg';
            return;
          }
        }
      } else if (s.cam && s.room === 0) s.rage = Math.max(0, s.rage - dt * 0.42);
      else {
        s.rage += dt / s.c.leg;
        if (s.rage >= 1) {
          s.dir = Math.random() < 0.5 ? 'L' : 'R';
          s.run = 3.8;
          s.ev.push('run' + s.dir);
        }
      }
    }
  },
  hit(s, v) {
    s.up = Math.max(0.5, Math.min(100, s.up + v));
  },
  solve(s, v) {
    this.hit(s, v);
    s.inc = null;
    s.ni = s.c.ev * (0.75 + Math.random() * 0.5);
  },
};
