// Дела кота: небольшие игры. Каждая возвращает обещание с оценкой: 0 мимо, 1 хорошо, 2 отлично.
import { $ } from '../../core/dom.js';
import { snd } from '../../core/sound.js';
import { clamp, shuf } from '../../core/util.js';
import { catG } from '../../shared/cat-svg.js';
import { BG, palette, weather, bucket } from './backdrops.js';
import { tulip, kilim, cart, nazar } from './decor.js';
import { man } from './people.js';
import { lookOf } from './scenes.js';
import { say } from './life.js';

const S = [0.95, 1.1, 1.2, 1.24];
/** Поле игры: рисунок, таймеры и уборка за собой. */
function arena(el, l, html) {
  el.innerHTML = html;
  const off = [];
  let raf = 0,
    over = false,
    last = performance.now();
  return {
    look: lookOf(l),
    size: S[Math.min(3, l.season)],
    hard: 1 + l.season * 0.06,
    hero: (m, x = 0, y = 0, k = 1, o = {}) => catG(l.cat, m, x, y, S[Math.min(3, l.season)] * k, { ...lookOf(l), ...o }),
    after: (f, ms) => {
      const t = setTimeout(f, ms);
      off.push(() => clearTimeout(t));
    },
    on: (t, e, f) => {
      t.addEventListener(e, f);
      off.push(() => t.removeEventListener(e, f));
    },
    loop: (f) => {
      last = performance.now();
      raf = requestAnimationFrame(function step(n) {
        if (over) return;
        const dt = Math.min(0.05, (n - last) / 1000);
        last = n;
        f(dt, n);
        if (!over) raf = requestAnimationFrame(step);
      });
    },
    stop: () => {
      over = true;
      cancelAnimationFrame(raf);
      off.splice(0).forEach((f) => f());
    },
  };
}
const head = (t) => `<div class="qh"><h2>${t}</h2><b id="qn"></b></div>`;
const good = () => {
    snd.tone(660, 0.14, { v: 0.08 });
    snd.tone(880, 0.2, { at: 0.09, v: 0.08 });
  },
  bad = () => snd.tone(200, 0.28, { to: 110, type: 'square', v: 0.07 });

/** Мост: красться к ведру, пока рыбак смотрит на воду. */
function bridge(el, l, done, A) {
  const a = A(
    `${head('Стащи рыбу')}<svg class="qs" viewBox="0 70 390 350" preserveAspectRatio="xMidYMax slice" aria-hidden="true">${BG.bridge(palette(l.season))}<g id="fb">${man('hasan', 262, 126, 1.6, { back: 1 })}</g><g id="ff" style="display:none">${man('hasan', 262, 126, 1.6)}</g><text id="fq" x="342" y="112" text-anchor="middle" font-family="Dela Gothic One,sans-serif" font-size="52" fill="#e0502e" style="display:none">?</text>${bucket(232, 404, 3)}<g id="kc"></g></svg><div class="qb"><i id="kbar"></i></div><p class="qt" id="kt">Держи кнопку, чтобы красться. Обернулся: отпусти и замри.</p><button class="hold" id="kh">Красться</button>`,
  );
  let p = 0,
    on = false,
    st = 0,
    left = 1.6,
    miss = 0,
    t = 24,
    mood = null;
  const h = a.hard * (1 + l.arc.bridge * 0.05),
    b = $('#kh'),
    up = () => {
      on = false;
    },
    floor = 398 - 113 * a.size;
  b.onpointerdown = (e) => {
    e.preventDefault();
    on = true;
  };
  b.oncontextmenu = (e) => e.preventDefault();
  a.on(window, 'pointerup', up);
  a.on(window, 'pointercancel', up);
  b.onkeydown = (e) => {
    if (e.key === ' ' || e.key === 'Enter') {
      e.preventDefault();
      on = true;
    }
  };
  b.onkeyup = up;
  b.onblur = up;
  const set = (n) => {
    st = n;
    left = n === 0 ? (1.1 + Math.random() * 1.7) / h : n === 1 ? 0.5 / h : 0.9 + Math.random() * 0.7;
    $('#fb').style.display = n === 2 ? 'none' : '';
    $('#ff').style.display = n === 2 ? '' : 'none';
    $('#fq').style.display = n === 1 ? '' : 'none';
    if (n === 1) snd.tone(420, 0.12, { v: 0.08 });
  };
  const draw = (m, w) => {
    const k = m + (w ? 'w' : 's');
    if (k === mood) return;
    mood = k;
    $('#kc').innerHTML = `<g>${a.hero(m, 0, floor, 1, { pose: w ? 'walk' : 'sit' })}</g>`;
  };
  a.loop((dt, n) => {
    t -= dt;
    if ((left -= dt) <= 0) set((st + 1) % 3);
    if (on && st < 2) p += dt / 5;
    draw(st === 2 ? 0 : 0, on && st < 2);
    if (on && st === 2) {
      miss++;
      p = Math.max(0, p - 0.3);
      on = false;
      bad();
      $('#kt').textContent = 'Заметил! Назад. Идти можно, только пока он смотрит на воду.';
      if (miss >= 3) return done(0);
    }
    $('#kbar').style.width = p * 100 + '%';
    $('#qn').textContent = Math.ceil(t) + ' с';
    $('#kc').setAttribute('transform', `translate(${-6 + p * 112} ${on ? -Math.abs(Math.sin(n / 90)) * 4 : 0})`);
    if (p >= 1) return done(miss ? 1 : 2);
    if (t <= 0) done(0);
  });
}
/** Кафе: остановить бегунок в зоне, три раза. */
function cafe(el, l, done, A) {
  const T = [
    ['Посмотреть грустно', 'Смотрит.', '«Ой, какой взгляд!»', 'Отвлеклась на телефон.'],
    ['Боднуть ногу', 'Почесала за ухом.', 'Уже снимает тебя на видео.', 'Это был стул.'],
    ['Мяукнуть один раз', 'Подвинула тарелку.', 'Отдала лосося и половину сердца.', 'Получился режим сирены.'],
  ];
  const a = A(
    `${head('Растопи сердце')}<svg class="qs" viewBox="0 70 390 350" preserveAspectRatio="xMidYMax slice" aria-hidden="true">${BG.cafe(palette(l.season))}<g id="ce"></g><ellipse cx="206" cy="398" rx="44" ry="9" fill="#fff"/><path d="M182 396q12-22 50-3z" fill="#ff8a5c"/><g id="cc"></g><path id="ch0" opacity="0" d="M200 190c-22-16-20-36-6-36 5 0 8 3 9 8 1-5 5-8 9-8 14 0 16 20-12 36z" fill="#e0502e"/></svg><div class="eye"><u id="cz"></u><s id="cz2"></s><i id="cx"></i></div><p class="qt" id="ct0">Останови бегунок в жёлтом. В красном ещё лучше.</p><button class="hold" id="cb0"></button>`,
  );
  let i = 0,
    sc = 0,
    x = 0,
    dir = 1,
    z,
    wd,
    stop = false;
  const floor = 398 - 113 * a.size,
    pose = (m, o) => {
      $('#cc').innerHTML = a.hero(m, 24, floor, 1, o);
      $('#ce').innerHTML = man('elif', 246, 130, 1.62, { mood: m === 1 ? 'happy' : 0 });
    };
  pose(0);
  const next = () => {
    wd = (0.3 - i * 0.05) / a.hard;
    z = 0.08 + Math.random() * (0.84 - wd);
    $('#cz').style.cssText = `left:${z * 100}%;width:${wd * 100}%`;
    $('#cz2').style.cssText = `left:${(z + wd * 0.36) * 100}%;width:${wd * 28}%`;
    $('#qn').textContent = i + 1 + ' из 3';
    $('#cb0').textContent = T[i][0];
    stop = false;
    pose(0);
  };
  const hit = () => {
    if (stop) return;
    stop = true;
    const q0 = (x - z) / wd,
      q = q0 > 0.36 && q0 < 0.64 ? 2 : q0 >= 0 && q0 <= 1 ? 1 : 0;
    sc += q;
    $('#ct0').textContent = T[i][q === 2 ? 2 : q ? 1 : 3];
    $('#ch0').setAttribute('opacity', q / 2);
    pose(q ? 1 : -1, i === 2 ? { mouth: 1 } : {});
    if (q) good();
    else bad();
    i++;
    a.after(() => (i < 3 ? next() : done(sc >= 5 ? 2 : sc >= 2 ? 1 : 0)), 1050);
  };
  $('#cb0').onpointerdown = (e) => {
    e.preventDefault();
    hit();
  };
  $('#cb0').onkeydown = (e) => {
    if (e.key === ' ' || e.key === 'Enter') hit();
  };
  next();
  a.loop((dt) => {
    if (stop) return;
    x += dir * dt * (0.62 + i * 0.2) * a.hard;
    if (x > 1) {
      x = 1;
      dir = -1;
    }
    if (x < 0) {
      x = 0;
      dir = 1;
    }
    $('#cx').style.left = x * 100 + '%';
  });
}
const SACK =
    '<svg viewBox="0 0 60 56"><path d="M12 54C0 40 14 24 24 20l-6-12h24l-6 12c10 4 24 20 12 34z" fill="#3b3040"/><path d="M40 24c10 6 18 18 8 30h-8c6-10 6-20 0-30z" fill="#1a0f12" opacity=".25"/><path d="M22 20h16" stroke="#e0502e" stroke-width="5" stroke-linecap="round"/><path d="M18 36q4-8 10-9" stroke="#6b5a70" stroke-width="4" fill="none" stroke-linecap="round"/></svg>',
  GULL =
    '<svg viewBox="0 0 60 56"><path d="M10 40c0-18 16-20 24-22 0-12 18-12 18 0 0 24-14 28-22 28s-20 2-20-6z" fill="#fff"/><path d="M51 16l9 4-9 4z" fill="#ffcf5c"/><circle cx="45" cy="16" r="2.5" fill="#3a1520"/><path d="M39 11l8 2" stroke="#3a1520" stroke-width="2"/><path d="M8 40c6-12 18-12 26-8-6 10-16 14-26 8z" fill="#98a3b3"/><path d="M26 46v8M34 46v8" stroke="#ffcf5c" stroke-width="3"/></svg>';
/** Мусорки: рыться дальше или уйти с добычей. */
function bins(el, l, done, A) {
  const G = shuf([
    ['Хвост ставриды', 9],
    ['Корка сыра', 7],
    ['Полкебаба', 15],
    ['Крем с торта', 8],
    ['Кусок бёрека', 10],
    ['Шпрота', 6],
    ['чайка'],
    ['чайка'],
    ['Целая камбала!', 22],
  ]);
  const a = A(
    `${head('Ужин в Балате')}<p class="qt">В двух пакетах сидят чайки, они отберут всё. Уйти можно в любой момент.</p><div class="bags">${G.map((q, i) => `<button data-i="${i}" aria-label="Пакет ${i + 1}">${SACK}</button>`).join('')}</div><div class="qc"><svg viewBox="-20 -8 180 130" aria-hidden="true"><g id="gc"></g></svg><button class="btn" id="gx" disabled>Уйти</button></div>`,
  );
  let sum = 0,
    op = 0,
    over = false;
  const pose = (m, o) => {
    $('#gc').innerHTML = catG(l.cat, m, 0, 0, 1, { ...a.look, ...o });
  };
  pose(0);
  $('#qn').textContent = '0 в зубах';
  const leave = () => {
    if (over || !op) return;
    over = true;
    done(sum >= 40 ? 2 : sum >= 16 ? 1 : 0);
  };
  $('.bags', el).onclick = (e) => {
    const b = e.target.closest('button');
    if (!b || over || b.className) return;
    const q = G[+b.dataset.i];
    if (!q[1]) {
      over = true;
      b.className = 'gl';
      b.innerHTML = GULL;
      pose(-1);
      snd.noise(0.4, { ft: 'bandpass', f: 1800, v: 0.4 });
      snd.tone(1200, 0.4, { to: 700, type: 'sawtooth', v: 0.07 });
      a.after(() => done(0), 1300);
      return;
    }
    op++;
    sum += q[1];
    b.className = 'op';
    b.innerHTML = `<b>+${q[1]}</b>${q[0]}`;
    pose(1, { fish: 1 });
    snd.noise(0.14, { ft: 'bandpass', f: 1500, v: 0.2 });
    $('#qn').textContent = sum + ' в зубах';
    $('#gx').disabled = false;
    if (op === 7) leave();
  };
  $('#gx').onclick = leave;
}
/** Драка: замахнулся — уворачивайся, зажмурился — бей. */
function fight(el, l, done, A) {
  const foe = l.cat === 6 ? 3 : 6,
    a = A(
      `${head('Драка за крышу')}<svg class="qs" viewBox="0 70 390 350" preserveAspectRatio="xMidYMax slice" aria-hidden="true">${BG.roof(palette(l.season, 'night'))}<g id="fm"></g><g id="fh0"></g><g id="fp" style="display:none"><path d="M236 330q-46-60-78-26" stroke="#302c32" stroke-width="24" fill="none" stroke-linecap="round"/><path d="M160 302q-6 0-8 5" stroke="#fff" stroke-width="22" stroke-linecap="round" fill="none"/><path d="M148 300l-10-14M161 291l-3-17M176 291l6-16" stroke="#fff" stroke-width="4.5" stroke-linecap="round"/></g></svg><div class="qb"><i id="ft" style="background:#e0502e"></i></div><p class="qt" id="fx">Замахнулся: уворачивайся. Зажмурился: бей.</p><div class="two"><button id="fa">Бить</button><button id="fd">Увернуться</button></div>`,
    );
  let i = 0,
    ok = 0,
    want = '',
    t0 = 0,
    lim = 1,
    live = false;
  const floor = 400 - 113 * a.size,
    m0 = (m, x = 24) => {
      $('#fm').innerHTML = a.hero(m, x, floor);
    },
    h0 = (m) => {
      $('#fh0').innerHTML = catG(foe, m, 208, 400 - 113 * 1.42, 1.42, { scar: 1 });
    };
  m0(-1);
  h0(-1);
  const round = () => {
    if (i >= 5) return done(ok >= 5 ? 2 : ok >= 3 ? 1 : 0);
    live = false;
    $('#qn').textContent = i + 1 + ' из 5';
    $('#fp').style.display = 'none';
    h0(-1);
    a.after(
      () => {
        want = Math.random() < 0.5 ? 'hit' : 'dodge';
        live = true;
        t0 = performance.now();
        lim = (1150 / a.hard) * (l.f.brave ? 1.15 : 1);
        if (want === 'dodge') {
          $('#fp').style.display = '';
          $('#fx').textContent = 'Лапа!';
          snd.noise(0.18, { ft: 'highpass', f: 1500, v: 0.25 });
        } else {
          h0(2);
          $('#fx').textContent = 'Зажмурился!';
          snd.tone(500, 0.1, { v: 0.08 });
        }
      },
      600 + Math.random() * 900,
    );
  };
  const act = (w) => {
    if (!live) return;
    live = false;
    i++;
    const y = w === want;
    if (y) ok++;
    $('#fx').textContent = y ? (w === 'hit' ? 'Есть!' : 'Мимо!') : w ? 'Ай. Не то.' : 'Ай. Поздно.';
    if (y) good();
    else snd.noise(0.2, { f: 500, v: 0.5 });
    m0(y ? 1 : -1, y && w === 'dodge' ? -6 : 24);
    if (y && w === 'hit') h0(1);
    a.after(round, 650);
  };
  for (const [id, w] of [
    ['#fa', 'hit'],
    ['#fd', 'dodge'],
  ]) {
    $(id).onpointerdown = () => act(w);
    $(id).onkeydown = (e) => {
      if (e.key === 'Enter' || e.key === ' ') act(w);
    };
  }
  a.loop((dt, n) => {
    if (!live) return;
    const q = (n - t0) / lim;
    $('#ft').style.width = Math.max(0, 1 - q) * 100 + '%';
    if (q >= 1) act('');
  });
  round();
}
/** Общее поле, где кота ведут пальцем. */
function field(el, l, A, { title, hint, back, over = '', secs }, tick) {
  const a = A(
    `${head(title)}<svg class="qs tall" id="ya" viewBox="0 0 390 420" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${back}<g id="yo"></g><g id="yc"></g>${over}</svg><div class="qb"><i id="yp"></i></div><p class="qt">${hint}</p>`,
  );
  let x = 195,
    y = 280,
    tx = x,
    ty = y,
    t = 0,
    on = false,
    mood = null,
    side = null;
  const el0 = $('#ya');
  const pt = (e) => {
    const m = el0.getScreenCTM().inverse(),
      q = new DOMPoint(e.clientX, e.clientY).matrixTransform(m);
    tx = clamp(q.x, 34, 356);
    ty = clamp(q.y, 170, 404);
    on = true;
  };
  el0.onpointerdown = (e) => {
    el0.setPointerCapture?.(e.pointerId);
    pt(e);
  };
  el0.onpointermove = (e) => {
    if (e.buttons || e.pointerType === 'touch') pt(e);
  };
  a.on(window, 'keydown', (e) => {
    const d = { ArrowLeft: [-44, 0], ArrowRight: [44, 0], ArrowUp: [0, -44], ArrowDown: [0, 44] }[e.key];
    if (d) {
      e.preventDefault();
      tx = clamp(tx + d[0], 34, 356);
      ty = clamp(ty + d[1], 170, 404);
      on = true;
    }
  });
  const pose = (m) => {
    const w = Math.hypot(tx - x, ty - y) > 26,
      k = m + (w ? 'w' : 's');
    side = tx < x ? -1 : 1;
    if (k !== mood) {
      mood = k;
      $('#yc').innerHTML = `<g>${catG(l.cat, m, w ? -46 : -48, -100, 0.92, { ...a.look, pose: w ? 'walk' : 'sit' })}</g>`;
    }
    $('#yc').firstElementChild?.setAttribute('transform', w && side < 0 ? 'scale(-1 1)' : '');
  };
  a.loop((dt) => {
    if (on) t += dt;
    const k = Math.min(1, dt * 6);
    x += (tx - x) * k;
    y += (ty - y) * k;
    $('#yc').setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)})`);
    $('#qn').textContent = Math.max(0, Math.ceil(secs - t)) + ' с';
    tick({ t, dt: on ? dt : 0, x, y, end: t >= secs, pose, h: a.hard });
  });
}
const courtyard = (l) => {
  const P = palette(l.season);
  return `<g transform="translate(0 -150)">${BG.yard(P)}</g><path d="M0 168h390v252H0z" fill="${l.season === 3 ? '#e6ebef' : '#c9a878'}"/>${Array.from({ length: 5 }, (_, i) => `<path d="M0 ${190 + i * 48}h390" stroke="#1a0f12" stroke-opacity=".1" stroke-width="2"/>`).join('')}${Array.from({ length: 24 }, (_, i) => `<path d="M${(i % 6) * 72 + (Math.floor(i / 6) % 2) * 36} ${190 + Math.floor(i / 6) * 48}v48" stroke="#1a0f12" stroke-opacity=".08" stroke-width="2"/>`).join('')}${kilim(18, 384, 130, 28)}${cart(346, 196, 0.7, l.season)}${[24, 38, 52].map((q, i) => tulip(q, 184, ['#d8202f', '#f2c14a', '#c2458c'][i], 0.9)).join('')}${nazar(196, 130, 0.6)}`;
};
/** Место под солнцем: держаться в светлом пятне. */
function sun(el, l, done, A) {
  let got = 0;
  const T = 16;
  field(
    el,
    l,
    A,
    {
      title: 'Место под солнцем',
      hint: 'Веди кота пальцем за солнечным пятном: он лечится теплом.',
      back:
        courtyard(l) +
        '<ellipse id="su" rx="70" ry="42" fill="#fff0a8" opacity=".9"/><ellipse id="su2" rx="92" ry="58" fill="#fff0a8" opacity=".35"/>',
      secs: T,
    },
    ({ t, dt, x, y, end, pose, h }) => {
      const w = t * (0.62 + t * 0.012) * h,
        sx = 195 + 126 * Math.sin(w * 1.1),
        sy = 296 + 82 * Math.sin(w * 1.7 + 1),
        inn = ((x - sx) / 78) ** 2 + ((y - sy) / 54) ** 2 < 1;
      for (const q of ['#su', '#su2']) {
        $(q).setAttribute('cx', sx);
        $(q).setAttribute('cy', sy);
      }
      if (inn) got += dt;
      pose(inn ? 1 : 0);
      $('#yp').style.width = Math.min(100, (got / T / 0.7) * 100) + '%';
      if (end) done(got / T >= 0.6 ? 2 : got / T >= 0.33 ? 1 : 0);
    },
  );
}
/** Соседка вынесла еду: ловить рыбу и сыр, обходить воду. */
function feed(el, l, done, A) {
  let it = [],
    ok = 0,
    nx = 0,
    m = 0,
    mt = 0;
  const T = 17,
    K = {
      f: '<path d="M-15 0q13-13 26 0l9-8v16l-9-8q-13 13-26 0z" fill="#5a8fb0"/><circle cx="-7" cy="-2" r="2" fill="#fff"/>',
      c: '<path d="M-13 8L-13-4 13-9V8z" fill="#ffd05a"/><circle cx="-3" cy="3" r="2.5" fill="#e0a020"/><circle cx="7" cy="0" r="2" fill="#e0a020"/>',
      w: '<path d="M0-16c9 12 12 17 12 22a12 12 0 0 1-24 0c0-5 3-10 12-22z" fill="#3aa0e0"/>',
    };
  field(
    el,
    l,
    A,
    { title: 'Соседка вынесла еду', hint: 'Лови рыбу и сыр. Капли обходи: сверху поливают цветы.', back: courtyard(l), secs: T },
    ({ t, dt, x, y, end, pose, h }) => {
      if (dt && t > nx && t < T - 1.6) {
        nx = t + 0.72 / h;
        const k = Math.random() < 0.27 ? 'w' : Math.random() < 0.6 ? 'f' : 'c';
        it.push({ k, x: 45 + Math.random() * 300, y: 120, v: (125 + t * 3.5) * h });
      }
      mt -= dt;
      if (mt <= 0) m = 0;
      for (const o of it) {
        o.y += o.v * dt;
        if (!o.d && Math.abs(o.x - x) < 42 && Math.abs(o.y - (y - 44)) < 42) {
          o.d = 1;
          mt = 0.5;
          if (o.k === 'w') {
            ok--;
            m = -1;
            snd.noise(0.15, { ft: 'highpass', f: 1500, v: 0.25 });
          } else {
            ok++;
            m = 1;
            snd.tone(700 + ok * 25, 0.1, { v: 0.08 });
          }
        }
      }
      it = it.filter((o) => !o.d && o.y < 430);
      pose(m);
      $('#yo').innerHTML = it.map((o) => `<g transform="translate(${o.x.toFixed(1)} ${o.y.toFixed(1)}) scale(1.3)">${K[o.k]}</g>`).join('');
      $('#yp').style.width = clamp((ok / 11) * 100, 0, 100) + '%';
      if (end) done(ok >= 11 ? 2 : ok >= 5 ? 1 : 0);
    },
  );
}
/** Метель: идти в свете фонаря. */
function snow(el, l, done, A) {
  let got = 0;
  const T = 15;
  field(
    el,
    l,
    A,
    {
      title: 'Метель',
      hint: 'Темно. Держись в свете фонаря, он ведёт домой.',
      back: `${BG.street(palette(3, 'night'))}<path d="M0 320h390v100H0z" fill="#e6ebef" opacity=".5"/>`,
      over: `${weather('snow')}<defs><radialGradient id="lg"><stop offset="0" stop-color="#000"/><stop offset=".62" stop-color="#000" stop-opacity=".85"/><stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient><mask id="lm"><path d="M0 0h390v420H0z" fill="#fff"/><circle id="lc" r="104" fill="url(#lg)"/></mask></defs><path d="M0 0h390v420H0z" fill="#0b0b2c" opacity=".7" mask="url(#lm)"/><circle id="lh" r="74" fill="#ffdc8a" opacity=".16"/>`,
      secs: T,
    },
    ({ t, dt, x, y, end, pose, h }) => {
      const w = t * (0.66 + t * 0.012) * Math.min(h, 1.12),
        sx = 195 + 128 * Math.sin(w * 1.05),
        sy = 300 + 74 * Math.sin(w * 1.6 + 1),
        inn = Math.hypot(x - sx, y - 44 - sy + 30) < 76;
      $('#lc').setAttribute('cx', sx);
      $('#lc').setAttribute('cy', sy);
      $('#lh').setAttribute('cx', sx);
      $('#lh').setAttribute('cy', sy);
      if (inn) got += dt;
      pose(0);
      $('#yp').style.width = Math.min(100, (got / T / 0.7) * 100) + '%';
      if (end) done(got / T >= 0.6 ? 2 : got / T >= 0.33 ? 1 : 0);
    },
  );
}
const Q = { bridge, cafe, bins, fight, sun, feed, snow };
let stop = null;
/** Запустить дело. el: куда рисовать. */
export const play = (name, l, el) =>
  new Promise((ok) => {
    snd.init();
    endQuest();
    let a,
      fin = false;
    Q[name](
      el,
      l,
      (score) => {
        if (fin) return;
        fin = true;
        endQuest();
        (score ? good : bad)();
        ok(score);
      },
      (html) => {
        a = arena(el, l, say(l, html));
        stop = a.stop;
        return a;
      },
    );
  });
export const endQuest = () => {
  stop?.();
  stop = null;
};
