// Кадры истории. Кадр = функция от состояния жизни; те же кадры потом ложатся в альбом.
import { catG, catDefs } from '../../shared/cat-svg.js';
import { BG, palette, weather, box, crate, bucket } from './backdrops.js';
import { man } from './people.js';
import { mateCoat, isGirl } from './life.js';
import { gift } from '../../thanks/gift.js';

const FLOOR = 392;
/** Размер растёт с сезонами: весной котёнок, зимой взрослый. */
const SIZE = [1.06, 1.32, 1.48, 1.54];
export const lookOf = (l) => ({
  ear: l.f.ear,
  scar: l.f.scar,
  tag: l.f.tag,
  collar: l.f.collar,
  belly: l.f.belly,
  bell: gift(),
  kit: l.season === 0 && !l.grown,
});
/** Кот игрока. x: левый край, pose, mood, up: насколько выше пола. */
const me = (l, x, mood = 0, o = {}) => {
  const s = (o.s || 1) * (l.grown ? 1.5 : SIZE[Math.min(3, l.season)]);
  return `<g class="hero ${o.cls || ''}">${catG(l.cat, mood, x, FLOOR - (o.up || 0) - 113 * s, s, { ...lookOf(l), ...o })}</g>`;
};
const mate = (l, x, mood = 0, o = {}) => catG(mateCoat(l), mood, x, FLOOR - (o.up || 0) - 113 * (o.s || 1.25), o.s || 1.25, o);
const other = (c, x, mood, s = 1, o = {}) => catG(c, mood, x, FLOOR - (o.up || 0) - 113 * s, s, o);
const pasha = (l) => (l.cat === 3 ? 6 : 3);
const PASHA = { ear: 1, scar: 1 };
const gang = (l) => [1, 6, 5].filter((c) => c !== l.cat && c !== pasha(l));
const kids = (l, xs, s = 0.62) =>
  l.f.kids
    ? xs
        .slice(0, l.f.k4 ? 4 : 3)
        .map(
          (x, i) =>
            `<g class="kid k${i}">${other(i % 2 ? l.cat : mateCoat(l), x, i % 2, s, { kit: 1, up: -14, pose: i === 2 ? 'loaf' : 'sit' })}</g>`,
        )
        .join('')
    : '';
const heart = (x, y, s = 1, d = 0) =>
  `<path class="hrt" style="animation-delay:${d}s" transform="translate(${x} ${y}) scale(${s})" d="M0 14C-14 4-13-9-5-9-2-9 0-7 0-4 0-7 3-9 5-9 13-9 14 4 0 14z" fill="#e0502e"/>`;
const bubble = (x, y, t, side = 1) => {
  const w = t.length * 10.5 + 26;
  return `<g class="bub"><path d="M${x + 14 * side} ${y + 22}l${-4 * side} 18 ${18 * side}-12z" fill="#fff"/><rect x="${side > 0 ? x - 10 : x - w + 10}" y="${y - 14}" width="${w}" height="38" rx="17" fill="#fff"/><text x="${side > 0 ? x - 10 + w / 2 : x + 10 - w / 2}" y="${y + 11}" text-anchor="middle" font-family="Onest,Arial,sans-serif" font-weight="700" font-size="18" fill="#3a1520">${t}</text></g>`;
};
const fish = (x, y, s = 1) =>
  `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-26 1C-14-13 14-13 26 0l14-10v22L26 2C14 14-14 14-26 1z" fill="#7fa8b8" stroke="#4a7a8c" stroke-width="2"/><circle cx="-15" cy="-1" r="2.2" fill="#1d1518"/></g>`;
const rod =
  '<path d="M2-6L-34-190" stroke="#5a3a24" stroke-width="5" stroke-linecap="round"/><path d="M-34-190L-70-20" stroke="#fff" stroke-width="1.4"/>';
const lantern =
  '<path d="M0-2v14" stroke="#3a2a22" stroke-width="3"/><path d="M-10 12h20l3 26h-26z" fill="#ffe9a0"/><path d="M-13 38h26v5h-26zM-11 8h22v5h-22z" fill="#3a2a22"/><circle cy="25" r="70" fill="#ffdc8a" opacity=".22"/><circle cy="25" r="34" fill="#ffdc8a" opacity=".3"/>';
const kedi = (l, x, mood = 0, s = 0.92, o = {}) => other(l.f.simit ? 0 : 0, x, mood, s, { kit: 1, ...o });

/** Кадр: [место, время, погода, рисунок]. */
export const SC = {
  // Пролог
  boat: ['boat', 'day', '', (l) => box(196, 384, 1.12) + me(l, 140, 0, { up: 10 }) + box(196, 394, 1.12, 1)],
  pier: [
    'pier',
    'day',
    '',
    (l) =>
      man('t2', -22, 150, 1.5) +
      man('elif', 292, 168, 1.35, { mood: 'happy' }) +
      box(196, 384, 1.12) +
      me(l, 140, 0, { up: 10 }) +
      box(196, 394, 1.12, 1) +
      bubble(100, 118, 'Pisi pisi!'),
  ],
  shout: [
    'pier',
    'day',
    '',
    (l) =>
      man('t1', -26, 158, 1.45, { mood: 'happy' }) +
      man('t2', 286, 158, 1.45, { mood: 'happy' }) +
      me(l, 136, 0, { mouth: 1 }) +
      bubble(236, 236, 'МЯУ!'),
  ],
  watch: ['pier', 'day', '', (l) => box(196, 384, 1.12) + me(l, 140, 0, { up: -14 }) + box(196, 398, 1.2, 1)],
  first: [
    'pier',
    'night',
    'rain',
    (l) => box(196, 384, 1.25) + me(l, 132, 3, { pose: 'sleep', up: 6, kit: 0, s: 1.15 }) + box(196, 398, 1.25, 1),
  ],
  // Мост
  b_in: ['bridge', 'day', '', (l) => bucket(300, 384, 3) + me(l, 60, 0, { pose: 'walk', cls: 'walkin' })],
  b_meet: ['bridge', 'day', '', (l) => man('hasan', 246, 128, 1.62, { reach: 128, hold: rod }) + bucket(212, 398, 3) + me(l, 34, 0)],
  b_got: ['bridge', 'day', '', (l) => man('hasan', 268, 128, 1.62) + me(l, 70, 1, { fish: 1 })],
  b_half: [
    'bridge',
    'day',
    '',
    (l) => man('hasan', 262, 122, 1.68, { mood: 'happy' }) + crate(26, 352, 104, 44) + fish(78, 346, 1.1) + me(l, 134, 0),
  ],
  b_sit: [
    'bridge',
    'dusk',
    '',
    (l) =>
      man('hasan', 236, 120, 1.7, { mood: 'happy', reach: 150 }) +
      crate(46, 350, 116, 46) +
      me(l, 48, 1, { up: 42 }) +
      heart(178, 210, 1.2),
  ],
  b_run: ['bridge', 'dusk', '', (l) => man('hasan', 284, 132, 1.55) + me(l, 40, 1, { pose: 'walk', fish: 1 })],
  b_night: ['bridge', 'night', '', (l) => crate(128, 350, 136, 46) + me(l, 126, 3, { pose: 'sleep', up: 42, kit: 0, s: 1.15 })],
  b_cap: [
    'bridge',
    'day',
    '',
    (l) =>
      man('hasan', 262, 124, 1.66, { mood: 'sad' }) +
      '<g class="cap" transform="translate(76 366) rotate(-24)"><path d="M-34 8c0-34 60-36 62 0z" fill="#c8452f"/><path d="M-38 8h70v11h-70z" fill="#9c301f"/></g>' +
      me(l, 112, 0),
  ],
  b_capok: [
    'bridge',
    'day',
    '',
    (l) => man('hasan', 238, 120, 1.7, { mood: 'happy', reach: 156 }) + me(l, 44, 1) + heart(58, 196, 1.1) + heart(168, 170, 1.3, 0.5),
  ],
  b_capno: [
    'bridge',
    'dusk',
    '',
    (l) =>
      '<g transform="translate(250 226) scale(.7)"><path d="M-34 8c0-34 60-36 62 0z" fill="#c8452f"/><path d="M-38 8h70v11h-70z" fill="#9c301f"/></g>' +
      me(l, 60, 0),
  ],
  b_empty: ['bridge', 'day', '', (l) => crate(210, 350, 116, 46) + bucket(352, 396, 0) + me(l, 60, 0)],
  b_wait: ['bridge', 'dusk', 'rain', (l) => crate(120, 350, 126, 46) + me(l, 118, 0, { up: 42, pose: 'loaf' })],
  b_back: [
    'bridge',
    'day',
    '',
    (l) => man('hasan', 224, 116, 1.74, { mood: 'happy', reach: 160 }) + me(l, 30, 1) + heart(170, 176, 1.4) + heart(60, 200, 1, 0.6),
  ],
  b_quiet: [
    'bridge',
    'dusk',
    '',
    (l) => man('hasan', 244, 124, 1.66, { mood: 'happy' }) + crate(60, 350, 150, 46) + fish(182, 342, 0.9) + me(l, 48, 1, { up: 42 }),
  ],
  // Балат
  g_in: ['balat', 'day', '', (l) => me(l, 40, 0, { pose: 'walk', cls: 'walkin' }) + other(1, 306, 0, 0.92)],
  g_got: ['balat', 'day', '', (l) => me(l, 118, 1, { fish: 1 })],
  g_gull: [
    'balat',
    'day',
    '',
    (l) =>
      '<g transform="translate(286 236) scale(1.7)"><path d="M-26 0c0-16 14-18 22-20 0-12 18-12 18 0 0 22-14 28-22 28s-18 0-18-8z" fill="#fff"/><path d="M14-20l12 4-12 4z" fill="#ffb03c"/><circle cx="8" cy="-22" r="2.4" fill="#3a1520"/><path d="M-28 0c6-12 18-12 26-8-6 10-16 14-26 8z" fill="#98a3b3"/></g>' +
      me(l, 60, -1),
  ],
  g_pasha: [
    'balat',
    'dusk',
    '',
    (l) =>
      gang(l)
        .map((c, i) => other(c, 292 - i * 262, -1, 0.95, { up: 22 }))
        .join('') +
      other(pasha(l), 208, -1, 1.55, PASHA) +
      me(l, 34, 0),
  ],
  g_share: ['balat', 'dusk', '', (l) => fish(196, 384, 1.1) + other(pasha(l), 224, 1, 1.5, PASHA) + me(l, 40, 0)],
  g_hiss: ['balat', 'dusk', '', (l) => other(pasha(l), 224, 0, 1.5, PASHA) + me(l, 36, -1, { mouth: 1 }) + bubble(160, 208, 'Ш-ш-ш!')],
  g_night: [
    'balat',
    'night',
    '',
    (l) =>
      other(1, 252, 3, 0.95, { pose: 'sleep' }) +
      me(l, 156, 3, { pose: 'sleep', up: 150, kit: 0, s: 1.02 }) +
      other(pasha(l), 6, 3, 1.25, { pose: 'sleep', ...PASHA }),
  ],
  g_job: ['balat', 'dusk', '', (l) => other(pasha(l), 206, 0, 1.5, PASHA) + me(l, 40, 0) + bubble(276, 178, 'Дело есть', -1)],
  g_look: [
    'balat',
    'night',
    '',
    (l) =>
      me(l, 40, 0) +
      gang(l)
        .map((c, i) => other(c, 214 + i * 72, 0, 1, { pose: 'walk', fish: 1 }))
        .join(''),
  ],
  g_scar: ['balat', 'night', '', (l) => crate(248, 344, 90, 50) + me(l, 90, 1, { fish: 1, scar: 1 })],
  g_old: ['balat', 'dusk', 'leaves', (l) => other(pasha(l), 206, 2, 1.45, { pose: 'sleep', ...PASHA }) + me(l, 40, 0)],
  g_boss: [
    'balat',
    'dusk',
    'leaves',
    (l) =>
      me(l, 180, 0, { up: 140, s: 0.95 }) +
      other(pasha(l), 6, 1, 1.05, PASHA) +
      gang(l)
        .map((c, i) => other(c, 292 - i * 70, 0, 0.92))
        .join(''),
  ],
  g_warm: [
    'balat',
    'night',
    'leaves',
    (l) => other(pasha(l), 190, 2, 1.4, { pose: 'sleep', ...PASHA }) + me(l, 62, 3, { pose: 'sleep' }) + heart(210, 236, 1.2),
  ],
  g_place: ['balat', 'dusk', '', (l) => other(pasha(l), 214, 1, 1.45, PASHA) + me(l, 50, 1)],
  // Кафе
  ferry2: ['boat', 'day', '', (l) => man('t1', 282, 152, 1.45, { mood: 'happy' }) + me(l, 96, 1)],
  c_in: ['cafe', 'day', '', (l) => me(l, 36, 0, { pose: 'walk', cls: 'walkin' })],
  c_meet: [
    'cafe',
    'day',
    '',
    (l) => man('elif', 234, 132, 1.66) + me(l, 44, 0) + '<path d="M206 392l12-10 8 12zM226 396l14-4 4 8zM196 400l10-4 2 7z" fill="#fff"/>',
  ],
  c_got: [
    'cafe',
    'day',
    '',
    (l) =>
      man('elif', 252, 132, 1.6, { mood: 'happy' }) +
      '<ellipse cx="214" cy="394" rx="42" ry="9" fill="#fff"/><path d="M190 392q12-20 48-3z" fill="#ff8a5c"/>' +
      me(l, 50, 1),
  ],
  c_no: ['cafe', 'day', '', (l) => man('t2', 246, 138, 1.6) + me(l, 50, 0)],
  c_fame: [
    'cafe',
    'day',
    '',
    (l) =>
      man('elif', 252, 130, 1.62) +
      '<g transform="translate(38 104)"><rect width="116" height="150" rx="6" fill="#fff"/><rect x="8" y="8" width="100" height="104" fill="#ffcf5c"/>' +
      catG(l.cat, 1, 8, 6, 0.94, lookOf(l)) +
      '<path d="M22 130C10 121 12 112 18 112c2 0 4 2 4 4 0-2 2-4 4-4 6 0 8 9-4 18z" fill="#e0502e"/><text x="38" y="129" font-family="Onest,Arial,sans-serif" font-weight="900" font-size="17" fill="#3a1520">300 000</text></g>' +
      me(l, 60, 0, { s: 0.95 }),
  ],
  c_collar: ['cafe', 'day', '', (l) => man('elif', 246, 130, 1.62, { mood: 'happy' }) + me(l, 60, 0, { collar: 1 })],
  c_free: ['cafe', 'day', '', (l) => man('elif', 232, 128, 1.66, { mood: 'happy', reach: 150 }) + me(l, 40, 1) + heart(170, 190, 1.2)],
  c_night: ['street', 'night', '', (l) => me(l, 30, 3, { pose: 'sleep' })],
  c_tour: [
    'cafe',
    'day',
    '',
    (l) =>
      man('t1', -30, 150, 1.35, { mood: 'happy' }) +
      man('t2', 62, 146, 1.35, { mood: 'happy' }) +
      man('elif', 292, 138, 1.45, { mood: 'sad' }) +
      '<g transform="translate(38 392)"><path d="M-30-62h84a10 10 0 0 1 10 10V0h-104v-52a10 10 0 0 1 10-10z" fill="#d1335b"/><path d="M-30-48h60v40h-60z" fill="#3a1520"/><path d="M-20-48v40M-8-48v40M4-48v40M16-48v40" stroke="#d1335b" stroke-width="4"/><path d="M-4-62v-13h32v13" stroke="#3a1520" stroke-width="6" fill="none"/></g>' +
      me(l, 146, 0),
  ],
  c_elif: [
    'cafe',
    'day',
    '',
    (l) => man('elif', 206, 122, 1.72, { mood: 'happy', reach: 156 }) + me(l, 22, 1) + heart(150, 178, 1.4) + heart(40, 196, 1, 0.5),
  ],
  c_bag: [
    'cafe',
    'day',
    '',
    (l) =>
      '<g transform="translate(250 392) scale(1.5)"><path d="M-40-62h84a10 10 0 0 1 10 10V0h-104v-52a10 10 0 0 1 10-10z" fill="#d1335b"/><path d="M-40-48h60v40h-60z" fill="#3a1520"/><path d="M-30-48v40M-18-48v40M-6-48v40M6-48v40" stroke="#d1335b" stroke-width="4"/></g>' +
      me(l, 50, 0),
  ],
  c_floor: [
    'cafe',
    'dusk',
    '',
    (l) =>
      man('elif', 210, 196, 1.5, { mood: 'sad' }) +
      '<path d="M176 400l12-10 8 12zM196 404l14-4 4 8zM160 406l10-4 2 7z" fill="#fff"/>' +
      me(l, 34, 0),
  ],
  c_lap: [
    'cafe',
    'dusk',
    '',
    (l) => man('elif', 150, 128, 1.85, { mood: 'happy' }) + me(l, 178, 2, { pose: 'sleep', s: 0.95 }) + heart(140, 170, 1.2),
  ],
  c_saucer: [
    'cafe',
    'dusk',
    '',
    (l) =>
      man('elif', 246, 132, 1.6, { mood: 'happy' }) +
      '<ellipse cx="210" cy="396" rx="34" ry="8" fill="#fff"/><ellipse cx="210" cy="394" rx="22" ry="4" fill="#f4ead8"/>' +
      me(l, 60, 1),
  ],
  // Крыша
  r_mate: ['roof', 'dusk', '', (l) => mate(l, 206, 0, { s: 1.3 }) + me(l, 40, 0)],
  r_love: ['roof', 'night', '', (l) => mate(l, 188, 1, { s: 1.3 }) + me(l, 66, 1) + heart(196, 206, 1.4) + heart(226, 178, 0.9, 0.6)],
  r_nod: ['roof', 'dusk', '', (l) => mate(l, 250, 0, { s: 1.2 }) + me(l, 16, 0, { pose: 'walk' })],
  r_war: [
    'roof',
    'night',
    '',
    (l) => other(6, 208, -1, 1.35) + other(1, 300, -1, 1.02, { up: 6 }) + other(3, 160, -1, 0.92, { up: 26 }) + me(l, 14, -1),
  ],
  r_win: ['roof', 'night', '', (l) => (l.love ? mate(l, 222, 1, { s: 1.2 }) : '') + me(l, l.love ? 70 : 120, 1)],
  r_lose: ['roof', 'night', 'rain', (l) => (l.love ? mate(l, 214, 0, { s: 1.2 }) : '') + me(l, l.love ? 70 : 120, 0)],
  r_night: [
    'roof',
    'night',
    '',
    (l) => (l.love ? mate(l, 206, 2, { pose: 'sleep', s: 1.2 }) : '') + me(l, l.love ? 44 : 110, 3, { pose: 'sleep' }),
  ],
  // Двор
  h_in: ['yard', 'day', 'rain', (l) => me(l, 36, 0, { pose: 'walk', cls: 'walkin' })],
  h_meet: [
    'yard',
    'day',
    'rain',
    (l) => man('meh', 250, 132, 1.62, { mood: 'sad' }) + other(5, 170, 0, 0.8) + other(2, 128, 0, 0.72, { up: 14 }) + me(l, 6, 0),
  ],
  h_ok: [
    'yard',
    'day',
    '',
    (l) =>
      man('meh', 246, 130, 1.64, { mood: 'happy' }) +
      `<g transform="translate(170 292)"><rect width="52" height="38" rx="4" fill="#fff"/>${catG(l.cat, 1, 9, 1, 0.33, lookOf(l))}</g>` +
      me(l, 40, 1),
  ],
  h_kitten: ['yard', 'night', 'rain', (l) => me(l, 30, 0, { pose: 'loaf' }) + kedi(l, 252, 0, 0.86)],
  h_simit: [
    'yard',
    'night',
    'rain',
    (l) => me(l, 70, 3, { pose: 'sleep' }) + kedi(l, 226, 2, 0.8, { pose: 'sleep' }) + heart(214, 246, 1.1),
  ],
  h_away: ['yard', 'day', '', (l) => man('t1', 250, 140, 1.55, { mood: 'happy' }) + kedi(l, 238, 0, 0.62, { up: 76 }) + me(l, 40, 0)],
  h_park: [
    'yard',
    'day',
    '',
    (l) =>
      man('meh', -30, 146, 1.4, { mood: 'sad' }) +
      man('t2', 288, 146, 1.4) +
      '<path d="M120 384h160l14 18H106z" fill="#8a5a34"/><path d="M150 380h40v6h-40zM204 380h46v6h-46z" fill="#fff"/>' +
      me(l, 132, 0, { s: 0.9, up: 60 }),
  ],
  h_sit: [
    'yard',
    'day',
    '',
    (l) =>
      man('meh', -30, 142, 1.42, { mood: 'happy' }) +
      man('t2', 288, 146, 1.4) +
      '<path d="M96 372h200l16 24H80z" fill="#8a5a34"/><path d="M120 366h60v8h-60zM216 366h56v8h-56z" fill="#fff"/>' +
      me(l, 128, 1, { up: 22 }),
  ],
  h_feed: ['yard', 'day', '', (l) => man('meh', 252, 132, 1.6, { mood: 'happy' }) + me(l, 60, 1)],
  h_name: ['yard', 'dusk', '', (l) => man('meh', 256, 132, 1.58, { mood: 'happy' }) + other(5, 176, 1, 0.8) + me(l, 40, 1)],
  // Болезнь
  s_sick: ['street', 'night', 'rain', (l) => me(l, 40, 2, { pose: 'sleep' })],
  s_call: [
    'street',
    'night',
    'rain',
    (l) => {
      const w = friends(l),
        X = w.length === 1 ? [140] : w.length === 2 ? [40, 236] : [-14, 132, 278];
      return (
        w
          .map((k, i) =>
            k === 'bins' ? other(pasha(l), X[i] - 10, 0, 1.45, { ...PASHA, mouth: 1 }) : man(WHO[k], X[i], 176, 1.36, { mood: 'sad' }),
          )
          .join('') +
        `<g transform="translate(${X[0] + 98} 318)">${lantern}</g>` +
        bubble(X[w.length - 1] + (w.length === 3 ? 20 : 50), 108, 'Kedi! Neredesin?', w.length === 1 ? 1 : -1)
      );
    },
  ],
  s_alone: ['street', 'night', 'rain', (l) => man('vet', 238, 132, 1.6, { mood: 'sad' }) + me(l, 30, 2, { pose: 'sleep' })],
  s_found: [
    'street',
    'night',
    'rain',
    (l) => {
      const k = friends(l)[0];
      return k === 'bins'
        ? other(pasha(l), 214, 0, 1.5, PASHA) + me(l, 36, 3, { pose: 'sleep' })
        : man(WHO[k], 226, 124, 1.72, { mood: 'happy', reach: 150 }) +
            me(l, 14, 3, { pose: 'sleep' }) +
            `<g transform="translate(372 300)">${lantern}</g>`;
    },
  ],
  s_vet: ['clinic', 'day', '', (l) => man('vet', 240, 132, 1.62, { mood: 'happy' }) + me(l, 46, 0, { tag: 1, up: 58, s: 0.92 })],
  // Семья
  f_mate: ['roof', 'dusk', 'leaves', (l) => mate(l, 200, 0, { s: 1.3, belly: 1 }) + me(l, 40, 1) + heart(198, 210, 1.2)],
  f_me: ['roof', 'dusk', 'leaves', (l) => mate(l, 210, 0, { s: 1.3, fish: 1 }) + me(l, 40, 0, { belly: 1 })],
  f_yard: [
    'yard',
    'dusk',
    'leaves',
    (l) =>
      mate(l, 236, 1, { pose: 'loaf', s: 1.15 }) +
      me(l, 20, 1, { pose: isGirl(l) ? 'loaf' : 'sit', belly: 0 }) +
      kids(l, [104, 156, 206, 60]),
  ],
  f_box: [
    'bridge',
    'dusk',
    '',
    (l) =>
      man('hasan', 262, 122, 1.62, { mood: 'happy' }) +
      crate(20, 350, 230, 46) +
      me(l, 6, 1, { pose: 'loaf', up: 40, belly: 0 }) +
      kids(l, [128, 170, 208, 60]),
  ],
  f_alone: [
    'street',
    'night',
    '',
    (l) => mate(l, 236, 0, { s: 1.15 }) + me(l, 20, 1, { pose: isGirl(l) ? 'loaf' : 'sit', belly: 0 }) + kids(l, [116, 166, 210, 60]),
  ],
  f_gone: ['pier', 'dusk', '', (l) => me(l, 40, 0, { pose: 'walk' })],
  // Зима
  w_snow: ['roof', 'day', 'snow', (l) => me(l, 120, 0)],
  w_walk: ['street', 'night', 'snow', (l) => me(l, 90, 0, { pose: 'walk' })],
};
export const WHO = { bridge: 'hasan', cafe: 'elif', yard: 'meh' };
/** К кому привязался сильнее всего. */
export const friends = (l) =>
  ['bridge', 'cafe', 'yard', 'bins']
    .filter((k) => l.rel[k] > 0)
    .sort((a, b) => l.rel[b] - l.rel[a])
    .slice(0, 3);

// Дом. Для каждого места: где, кто открыл дверь, как спит, как живут год спустя
const HOMES = {
  hasan: { bg: 'room', who: 'hasan', at: [262, 126, 1.6] },
  elif: { bg: 'cafe', who: 'elif', at: [262, 128, 1.6] },
  hotel: { bg: 'yard', who: 'meh', at: [268, 130, 1.58] },
  adopt: { bg: 'room', who: 'vet', at: [262, 126, 1.6] },
  abroad: { bg: 'abroad', who: 't1', at: [276, 128, 1.5] },
  gang: { bg: 'balat' },
  free: { bg: 'roof' },
};
export function homeScene(l, h, step) {
  const H = HOMES[h],
    fam = l.f.kids && !l.f.away && h !== 'abroad',
    love = (l.love >= 2 || fam) && h !== 'abroad',
    man_ = (o) => (H.who ? man(H.who, ...H.at, o) : '');
  if (step === 'sleep')
    return [
      H.bg,
      'night',
      h === 'free' || h === 'gang' ? 'snow' : '',
      () =>
        (h === 'gang' ? other(pasha(l), 250, 2, 1.1, { pose: 'sleep', ...PASHA }) : '') +
        `<ellipse cx="190" cy="384" rx="140" ry="26" fill="#c2458c"/><ellipse cx="190" cy="376" rx="126" ry="20" fill="#e58fb4"/>` +
        me(l, 92, l.slept ? 2 : 3, { pose: 'sleep', s: 1.18, up: 10 }),
    ];
  // год спустя, весна
  return [
    H.bg,
    'day',
    '',
    () => {
      const X = H.who ? { me: 84, mate: 0 } : { me: 120, mate: 6 };
      return (
        (h === 'abroad' ? man('t2', 190, 134, 1.4, { mood: 'happy' }) : '') +
        man_({ mood: 'happy', reach: h === 'hotel' || h === 'gang' ? 0 : 154 }) +
        (h === 'gang'
          ? other(pasha(l), 246, 1, l.f.boss ? 1.15 : 1.5, { pose: l.f.boss ? 'loaf' : 'sit', ...PASHA }) +
            gang(l)
              .map((c, i) => other(c, i ? 330 : -16, 0, 0.85, { up: 16 }))
              .join('')
          : '') +
        (love ? mate(l, X.mate, 1, { s: 1.12 }) : '') +
        me(l, love ? X.me + 6 : X.me - 28, 1) +
        (l.f.simit ? kedi(l, h === 'gang' ? 206 : 226, 1, 0.92, { kit: 0, up: -10 }) : '') +
        kids(l, [18, 168, 112, 216], 0.56) +
        heart(178, 176, 1.3) +
        heart(204, 146, 0.9, 0.7)
      );
    },
  ];
}
const inner = (l, S) => {
  const P = palette(l.grown ? 0 : l.season, S[1]);
  return BG[S[0]](P) + (S[1] === 'night' ? '<path d="M0 0h390v420H0z" fill="#14123a" opacity=".26"/>' : '') + S[3](l) + weather(S[2]);
};
/** Кадр целиком. alone: с градиентами внутри, чтобы жить отдельным файлом. */
export const frame = (l, S, alone) =>
  `<svg class="shot" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 390 420" preserveAspectRatio="xMidYMax slice" ${alone ? 'width="780" height="840"' : ''} aria-hidden="true">${alone ? catDefs : ''}${inner(l, S)}</svg>`;
