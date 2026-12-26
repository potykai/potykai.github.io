// Места Стамбула. Все задники 390×420, пол около y = 330, кот стоит на y = 384.
import { nazar, tea, lamp, tulip, flag, sign, cart, kilim, wash, galata } from './decor.js';

const DAY = [
  { s1: '#bfe6f2', s2: '#ffe9c4', far: '#d99a8a', w: '#3fa3b8', w2: '#a9dfe6', win: '#8a5a4a', leaf: ['#7fb25a', '#5f9548'], gr: 1 },
  { s1: '#7fd0ee', s2: '#fff0b8', far: '#e0a07a', w: '#2f9fc0', w2: '#8fdcec', win: '#8a5a4a', leaf: ['#6a9a54', '#4f8042'], gr: 1 },
  { s1: '#c9a0a8', s2: '#ffc08a', far: '#b0705a', w: '#4a7f92', w2: '#d8b79a', win: '#ffd98a', leaf: ['#e08a3a', '#c2602a'], gr: 1 },
  { s1: '#8fa3bd', s2: '#dfe8ef', far: '#8d93a8', w: '#4f7690', w2: '#c9dbe6', win: '#ffe27a', leaf: ['#a89a8a', '#8a7a6a'], gr: 0 },
];
const DUSK = { s1: '#6a4a8c', s2: '#ff9a6b', far: '#7a3f63', w: '#3a5a8c', w2: '#ffb37a', win: '#ffe27a' },
  NIGHT = { s1: '#1b1a44', s2: '#4a4684', far: '#2c2a5c', w: '#1f3560', w2: '#4a5a90', win: '#ffd05a' };
/** time: day | dusk | night */
export const palette = (season, time = 'day') => ({
  ...DAY[season],
  ...(time === 'night' ? NIGHT : time === 'dusk' ? DUSK : {}),
  season,
  time,
  id: time[0] + (time === 'day' ? season : ''),
  lit: time !== 'day',
});

const mosque = (x, y, s, c) =>
  `<g transform="translate(${x} ${y}) scale(${s})" fill="${c}"><path d="M-70 0v-28h16v-50l3-13 3 13v50h12c0-26 18-38 32-43l3-10 3 10c14 5 32 17 32 43h12v-50l3-13 3 13v50h16V0z"/><path d="M2-71c14 5 32 17 32 43V0H2z" fill="#000" opacity=".06"/><path d="M-56-66h9M47-66h9" stroke="#000" stroke-opacity=".08" stroke-width="3"/></g>`;
function sky(P, hor = 200) {
  const sun =
      P.time === 'night'
        ? '<g><circle cx="318" cy="66" r="24" fill="#fff3cf"/><circle cx="328" cy="59" r="21" fill="' + P.s1 + '"/></g>'
        : `<circle cx="300" cy="${P.time === 'dusk' ? 150 : 70}" r="${P.time === 'dusk' ? 38 : 27}" fill="${P.time === 'dusk' ? '#ffd98a' : '#fff6d8'}"/>`,
    stars =
      P.time === 'night'
        ? Array.from(
            { length: 26 },
            (_, i) =>
              `<circle class="${i % 3 ? '' : 'tw'}" cx="${(i * 83) % 390}" cy="${(i * 47) % 150}" r="${i % 4 ? 1 : 1.8}" fill="#fff" opacity=".8"/>`,
          ).join('')
        : '',
    cloud = (x, y, s) =>
      `<path transform="translate(${x} ${y}) scale(${s})" d="M0 0h70a13 13 0 0 0-4-25 20 20 0 0 0-37-6A16 16 0 0 0 4-20 11 11 0 0 0 0 0z" fill="#fff" opacity="${P.time === 'night' ? 0.07 : 0.55}"/>`;
  return `<defs><linearGradient id="gs${P.id}" x2="0" y2="1"><stop stop-color="${P.s1}"/><stop offset="1" stop-color="${P.s2}"/></linearGradient><linearGradient id="gw${P.id}" x2="0" y2="1"><stop stop-color="${P.w2}"/><stop offset=".35" stop-color="${P.w}"/></linearGradient><linearGradient id="gd" x2="0" y2="1"><stop stop-color="#1a0f12" stop-opacity=".26"/><stop offset="1" stop-color="#1a0f12" stop-opacity="0"/></linearGradient></defs><path fill="url(#gs${P.id})" d="M0 0h390v${hor + 40}H0z"/>${stars}${sun}<g class="drift">${cloud(36, 84, 1)}${cloud(212, 48, 0.7)}</g>`;
}
const gulls =
  '<g class="gull" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round"><path d="M120 60q8-8 14 0q6-8 14 0M190 94q6-6 11 0q5-6 11 0M52 118q6-6 11 0q5-6 11 0"/></g>';
const skyline = (P, y) =>
  `<path d="M0 ${y}c50-22 110-24 180-16s140-4 210-14v40H0z" fill="${P.far}" opacity=".7"/>${mosque(98, y + 8, 1.05, P.far)}${mosque(236, y + 6, 0.72, P.far)}${galata(338, y + 10, 0.92, P.far, P.win)}<path d="M0 ${y - 4}h26v-14h18v14h20v18H0zM160 ${y - 6}h16v-10h20v16h14v14h-50zM282 ${y - 8}h18v-10h14v26h-32zM360 ${y - 14}h30v30h-30z" fill="${P.far}"/>`;
const sea = (y, h, P) =>
  `<path fill="url(#gw${P.id})" d="M0 ${y}h390v${h}H0z"/><g class="waves" stroke="#fff" stroke-opacity=".45" stroke-width="3" stroke-linecap="round"><path d="M20 ${y + 20}h44M108 ${y + 34}h60M236 ${y + 22}h70M320 ${y + 44}h50M40 ${y + 62}h50M196 ${y + 66}h64${h > 90 ? `M60 ${y + 96}h70M260 ${y + 104}h70` : ''}"/></g>${P.time === 'night' ? `<path d="M296 ${y + 8}h40M304 ${y + 20}h26M300 ${y + 34}h34" stroke="#ffe9a8" stroke-width="3" opacity=".55" stroke-linecap="round"/>` : ''}`;
const snowCap = (P, d) => (P.season === 3 ? `<path d="${d}" fill="#fff"/>` : '');
const stones = (y, P, c) => {
  const b = P.season === 3 ? '#e6ebef' : c;
  let s = `<path fill="${b}" d="M0 ${y}h390v${420 - y}H0z"/><path fill="url(#gd)" d="M0 ${y}h390v16H0z"/>`;
  for (let r = 0; r < 4; r++) {
    const Y = y + 10 + r * (20 + r * 3);
    if (Y > 416) break;
    s += `<path d="M0 ${Y}h390" stroke="#1a0f12" stroke-opacity=".1" stroke-width="2"/>`;
    for (let i = 0; i < 9; i++)
      s += `<path d="M${i * 48 + (r % 2) * 24 - r * 5} ${Y}l${-4 + i} ${20 + r * 3}" stroke="#1a0f12" stroke-opacity=".1" stroke-width="2"/>`;
  }
  return s;
};
function win(P, x, y, w, h, i = 0, pots = 0) {
  const on = P.lit ? i % 3 !== 1 : false;
  return `<path d="M${x - 4} ${y - 4}h${w + 8}v${h + 8}h-${w + 8}z" fill="#fff4e2"/><path d="M${x} ${y}h${w}v${h}h-${w}z" fill="${on ? P.win : P.lit ? '#4a4266' : '#9ccbd9'}"/><path d="M${x} ${y}h${w * 0.5}l-${w * 0.35} ${h}H${x}z" fill="#fff" opacity="${on ? 0.12 : 0.28}"/><path d="M${x + w / 2} ${y}v${h}M${x} ${y + h * 0.42}h${w}" stroke="#fff4e2" stroke-width="3"/><path d="M${x - 7} ${y + h + 4}h${w + 14}v5h-${w + 14}z" fill="#fff4e2"/>${P.season === 3 ? `<path d="M${x - 7} ${y + h + 1}h${w + 14}v4h-${w + 14}z" fill="#fff"/>` : pots ? `<path d="M${x - 2} ${y + h - 3}h${w + 4}v9h-${w + 4}z" fill="#a8562f"/>` + [0.2, 0.5, 0.8].map((k, j) => tulip(x + w * k, y + h - 2, ['#d8202f', '#f2c14a', '#c2458c'][(j + i) % 3], 0.5)).join('') : ''}`;
}
function house(P, x, y, w, h, c, o = {}) {
  let s = `<path d="M${x} ${y}h${w}v${h}h-${w}z" fill="${c}"/><path d="M${x + w * 0.72} ${y}h${w * 0.28}v${h}h-${w * 0.28}z" fill="#1a0f12" opacity=".09"/><path d="M${x} ${y}h${w}v12h-${w}z" fill="url(#gd)"/>`;
  const cols = o.cols || 2,
    rows = o.rows || 3,
    ww = o.ww || 24,
    wh = o.wh || 36,
    gap = (w - cols * ww) / (cols + 1);
  for (let r = 0; r < rows; r++)
    for (let i = 0; i < cols; i++)
      s += win(P, x + gap + i * (ww + gap), y + 26 + r * (wh + 34), ww, wh, r * 2 + i + (o.k || 0), o.pots && (r + i) % 2 === 0);
  s += `<path d="M${x - 7} ${y}h${w + 14}l-9-15H${x + 2}z" fill="#a8452f"/><path d="M${x - 7} ${y}h${w + 14}" stroke="#7f2f1f" stroke-width="4"/>${snowCap(P, `M${x - 4} ${y - 5}l8-12h${w - 8}l8 12q-${w * 0.12} 6-${w * 0.25} 0t-${w * 0.25} 0-${w * 0.25} 0-${w * 0.25} 0z`)}`;
  if (o.door !== undefined)
    s += `<path d="M${o.door - 4} ${y + h - 70}h42v70h-42z" fill="#fff4e2"/><path d="M${o.door} ${y + h - 66}h34v66h-34z" fill="${o.doorC || '#2f5a4a'}"/><path d="M${o.door + 5} ${y + h - 60}h10v24h-10zM${o.door + 19} ${y + h - 60}h10v24h-10z" fill="#1a0f12" opacity=".2"/><circle cx="${o.door + 28}" cy="${y + h - 30}" r="2.5" fill="#e8b84a"/>`;
  return s;
}
const lampPost = (x, y, h, P) =>
  `<path d="M${x} ${y}v-${h}" stroke="#2f3a3a" stroke-width="6"/><path d="M${x - 9} ${y}h18l-4-13h-10z" fill="#2f3a3a"/><path d="M${x - 10} ${y - h}h20l5-24h-30z" fill="${P.lit ? '#ffe9a0' : '#e8efe8'}"/><path d="M${x - 17} ${y - h - 24}h34l-17-13z" fill="#2f3a3a"/>${P.lit ? `<circle cx="${x}" cy="${y - h - 12}" r="62" fill="#ffdc8a" opacity=".2"/><circle cx="${x}" cy="${y - h - 12}" r="32" fill="#ffdc8a" opacity=".28"/>` : ''}`;
const tree = (x, y, s, P) =>
  `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-7 0q5-50-2-100h13q-3 50 6 100z" fill="#6b4a30"/><path d="M0-84q-24-14-40-36M2-88q22-18 38-44" stroke="#6b4a30" stroke-width="7" fill="none" stroke-linecap="round"/>${P.season === 3 ? '<path d="M-46-124q8-7 16 0M30-138q9-7 18 0M-10-102q8-6 15 0" stroke="#fff" stroke-width="6" stroke-linecap="round" fill="none"/>' : `<circle cx="-36" cy="-128" r="32" fill="${P.leaf[1]}"/><circle cx="34" cy="-138" r="36" fill="${P.leaf[1]}"/><circle cx="0" cy="-160" r="40" fill="${P.leaf[1]}"/><circle cx="-8" cy="-166" r="30" fill="${P.leaf[0]}"/><circle cx="30" cy="-146" r="24" fill="${P.leaf[0]}"/><circle cx="-40" cy="-134" r="21" fill="${P.leaf[0]}"/>`}</g>`;
export const box = (x, y, s = 1, front = 0) =>
  front
    ? `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-58-46h116V0H-58z" fill="#d9a562"/><path d="M-58-46h116v8H-58z" fill="#1a0f12" opacity=".12"/><path d="M-58-46l-16 18 4 7 12-9zM58-46l16 18-4 7-12-9z" fill="#c08a48"/><text y="-12" text-anchor="middle" font-family="Onest,Arial,sans-serif" font-weight="900" font-size="20" fill="#7a4a1c">SİMİT</text></g>`
    : `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-58-60h116v60H-58z" fill="#a8763e"/><path d="M-58-60h116v14H-58z" fill="#1a0f12" opacity=".15"/></g>`;
export const crate = (x, y, w, h) =>
  `<path d="M${x} ${y}h${w}v${h}h-${w}z" fill="#b98a52"/><path d="M${x} ${y + h / 3}h${w}M${x} ${y + (h * 2) / 3}h${w}" stroke="#7f5a30" stroke-width="2.5"/><path d="M${x} ${y}h7v${h}h-7zM${x + w - 7} ${y}h7v${h}h-7z" fill="#96703e"/>`;
export const bucket = (x, y, n = 3) =>
  `<g transform="translate(${x} ${y})">${n ? '<path d="M-12-40q4-24 13-7 6-20 15 5" fill="#7fa8b8" stroke="#4a7a8c" stroke-width="2"/>' : ''}<path d="M-26-40h52l-7 40h-38z" fill="#e8e0d0"/><path d="M-26-40h52l-1.5 8h-49z" fill="#c8bca8"/></g>`;
const ferry = (x, y, s) =>
  `<g transform="translate(${x} ${y}) scale(${s})"><path d="M0-36h250l-24 52H20z" fill="#fff"/><path d="M4-24h242l-6 12H10z" fill="#c81e2c"/><path d="M16 4h214l-6 12H20z" fill="#2f3a4a"/><path d="M24-76h190v40H24z" fill="#fff"/><path d="M34-66h170" stroke="#3a5a6a" stroke-width="16" stroke-dasharray="14 8"/><path d="M50-104h120v28H50z" fill="#f4efe6"/><path d="M58-94h104" stroke="#3a5a6a" stroke-width="10" stroke-dasharray="12 7"/><path d="M96-146h28v42H96z" fill="#e0502e"/><path d="M96-138h28" stroke="#ffcf5c" stroke-width="8"/>${flag(222, -36, 1.2)}</g>`;

export const BG = {
  boat: (P) =>
    `${sky(P, 210)}${gulls}${skyline(P, 196)}${sea(204, 130, P)}<path d="M0 316c120-14 270-14 390 0v104H0z" fill="#a8693c"/><path d="M0 316c120-14 270-14 390 0v12c-120-14-270-14-390 0z" fill="#fff"/><path d="M0 348h390M0 380h390" stroke="#7f4a26" stroke-width="3"/><path d="M20 258v62M96 250v62M294 250v62M370 258v62" stroke="#fff" stroke-width="6"/><path d="M0 262c120-16 270-16 390 0" stroke="#fff" stroke-width="6" fill="none"/>${flag(346, 250, 1.7)}<circle cx="60" cy="290" r="19" fill="none" stroke="#e0502e" stroke-width="10"/><circle cx="60" cy="290" r="19" fill="none" stroke="#fff" stroke-width="10" stroke-dasharray="15 15"/>`,
  pier: (P) =>
    `${sky(P, 210)}${gulls}${skyline(P, 188)}${sea(198, 120, P)}${ferry(-76, 294, 0.92)}${stones(312, P, '#c9b3a0')}<path d="M0 306h390v10H0z" fill="#8a7a78"/><path d="M238 184h152v128H238z" fill="#f4e6cc"/><path d="M228 184h162v-26H246z" fill="#3f6a78"/><path d="M238 184h152v10H238z" fill="url(#gd)"/>${win(P, 256, 214, 30, 46, 0)}${win(P, 302, 214, 30, 46, 2)}${win(P, 348, 214, 30, 46, 3)}${sign(262, 190, 'VAPUR İSKELESİ', '#1d4f8c', 0.95)}${cart(196, 326, 1.05, P.season)}<path d="M126 312v-24M214 312v-24" stroke="#3a3a3a" stroke-width="0"/><path d="M150 318v-26a9 9 0 0 1 18 0v26z" fill="#4a4a4a"/>`,
  bridge: (P) =>
    `${sky(P, 200)}${gulls}<path d="M-10 172Q70 100 160 172" stroke="${P.far}" stroke-width="3" fill="none" opacity=".7"/>${skyline(P, 178)}${sea(188, 130, P)}${ferry(206, 236, 0.4)}<path d="M0 250h390" stroke="#4b3e42" stroke-width="8"/><path d="M14 250v70M62 250v70M110 250v70M158 250v70M206 250v70M254 250v70M302 250v70M350 250v70" stroke="#4b3e42" stroke-width="5"/><path d="M0 304h390" stroke="#4b3e42" stroke-width="5"/>${stones(316, P, '#b8a69c')}${snowCap(P, 'M0 246q60-8 130-1t130 0 130 1v6H0z')}${flag(14, 250, 1)}${sign(24, 270, 'BALIK EKMEK', '#c81e2c', 0.9)}${lampPost(368, 330, 150, P)}`,
  cafe: (P) =>
    `<path fill="#f2c69a" d="M0 0h390v420H0z"/><path fill="#e9b684" d="M0 230h390v110H0z"/><path d="M40 230v110M100 230v110M160 230v110M220 230v110M280 230v110M340 230v110" stroke="#d49c66" stroke-width="3"/><path fill="#c8452f" d="M0 0h390v34H0z"/><path d="M0 34h390v26q-16 14-32 0t-33 0-32 0-33 0-32 0-33 0-32 0-33 0-32 0-33 0-32 0-33 0z" fill="#fff"/><path d="M0 34h390v26q-16 14-32 0t-33 0-32 0-33 0-32 0-33 0-32 0-33 0-32 0-33 0-32 0-33 0z" fill="#c8452f" opacity=".82"/><path fill="#fff" d="M26 92h142v124H26z"/><path fill="${P.s1}" d="M35 101h124v106H35z"/><path fill="${P.far}" d="M35 180c30-20 40-10 62-15v-20l3-9 3 9v18c30-2 40 4 56 10v34H35z"/><path d="M97 101v106M35 150h124" stroke="#fff" stroke-width="6"/>${lamp(216, 124, '#1d6fb8', 1.25)}${lamp(262, 104, '#c2352c', 1.05)}${lamp(300, 132, '#3c8f5a', 1.15)}${nazar(188, 128, 1)}${sign(222, 10, 'TÜRK KAHVESİ', '#6b3a30', 1.2)}<path d="M212 196h170v9H212z" fill="#8a5a34"/><path d="M224 196v-22h14v22zM246 196v-16a8 8 0 0 1 16 0v16zM274 196v-26h12v26zM296 196v-14h20v14zM328 196v-24h12v24zM350 196v-18h18v18z" fill="#fff"/><path d="M328 180h12M224 184h14M274 180h12" stroke="#c8452f" stroke-width="4"/><path fill="#a8562f" d="M0 336h390v84H0z"/><path d="M0 362h390M0 392h390M70 336l-20 84M170 336l-8 84M270 336l8 84M350 336l20 84" stroke="#8f4524" stroke-width="3"/>${kilim(30, 372, 330, 36)}`,
  balat: (P) =>
    `${sky(P, 200)}${house(P, -14, 96, 112, 226, '#e87a5a', { pots: 1, k: 1 })}${house(P, 98, 140, 96, 182, '#5fa8b0', { rows: 2, pots: 1 })}${house(P, 300, 70, 104, 252, '#f2c14a', { pots: 1, k: 2, rows: 3 })}<path d="M194 204h106v118H194z" fill="#c98f74"/><path d="M188 196h118v12H188z" fill="#a8452f"/>${snowCap(P, 'M188 192q30-6 60-1t58 0v7H188z')}${wash(96, 122, 302, 92)}${sign(312, 250, 'BALAT SK.', '#1d4f8c', 0.95)}${stones(320, P, '#a3918a')}<path d="M204 246h84v80h-84z" fill="#4c5a50"/><path d="M212 262h30v22h-30zM250 262h30v22h-30z" fill="#dfe6df" opacity=".35"/><path d="M196 234h100v16H196z" fill="#2f3a34"/>${snowCap(P, 'M194 232q26-7 52-1t52 0v5H194z')}${sign(224, 292, 'ÇÖP', '#2f3a34', 1)}<path d="M176 328c-8-18 2-28 12-28s18 12 12 28zM292 328c-4-14 6-24 16-22s16 10 10 22z" fill="#3b3040"/><path d="M182 302l6-6 5 6M300 306l6-6 5 6" stroke="#e0502e" stroke-width="3" fill="none"/>`,
  yard: (P) =>
    `${sky(P, 200)}${house(P, -20, 104, 118, 218, P.season === 3 ? '#b8a0a8' : '#d9a59a', { pots: 1, k: 1, rows: 3 })}${house(P, 292, 80, 118, 242, '#c98f7a', { pots: 1, k: 2, rows: 3 })}${tree(120, 326, 1.02, P)}${nazar(92, 232, 0.8)}${nazar(142, 222, 0.7)}${stones(320, P, '#c9a878')}${[
      [166, '#e8b06a', '#c8452f'],
      [234, '#8fc0c8', '#2f6a8c'],
    ]
      .map(
        ([x, c, r]) =>
          `<path d="M${x} 262h60v64h-60z" fill="${c}"/><path d="M${x + 42} 262h18v64h-18z" fill="#1a0f12" opacity=".1"/><path d="M${x - 11} 266l41-37 41 37z" fill="${r}"/>${snowCap(P, `M${x - 10} 263l40-37 40 37q-10 4-20-4t-20-6-20 6-20 4z`)}<path d="M${x + 14} 326v-28a16 16 0 0 1 32 0v28z" fill="${P.lit ? '#ffcf70' : '#3a1520'}"/>`,
      )
      .join(
        '',
      )}${sign(182, 196, 'KEDİ EVİ', '#1d4f8c', 1.2)}<path d="M190 218v14M262 218v14" stroke="#7f5a30" stroke-width="4"/>${P.season === 3 ? '' : [306, 320, 334, 348].map((q, i) => tulip(q, 336, ['#d8202f', '#f2c14a', '#c2458c', '#fff'][i], 1)).join('')}`,
  roof: (P) =>
    `${sky(P, 260)}<g transform="translate(0 36)">${skyline(P, 212)}</g><path d="M0 262h60v-18h40v18h70v-26h30v26h90v-14h40v14h60v60H0z" fill="${P.far}"/>${P.lit ? '<path d="M14 276h8v11h-8zM70 254h8v11h-8zM118 276h8v11h-8zM180 248h8v11h-8zM232 276h8v11h-8zM302 258h8v11h-8zM356 276h8v11h-8zM264 284h8v11h-8z" fill="#ffd05a"/>' : ''}<path fill="#a8452f" d="M0 318h390v102H0z"/>${[0, 1, 2, 3].map((r) => `<path d="M${r % 2 ? -14 : 0} ${318 + r * 27}${Array.from({ length: 15 }, () => 'q14 15 28 0').join('')}" fill="none" stroke="#7f2f1f" stroke-width="4"/>`).join('')}<path d="M0 312h390v9H0z" fill="#7f2f1f"/>${snowCap(P, 'M0 306q40-8 90 0t100-2 100 3 100-3v14H0z')}<path d="M328 312v-64h34v64z" fill="#b8674a"/><path d="M322 240h46v10h-46z" fill="#7f2f1f"/><path class="smoke" d="M345 236c-10-12 8-18 0-32s8-18 2-30" stroke="#fff" stroke-width="7" fill="none" opacity=".35" stroke-linecap="round"/><path d="M30 312v-30M12 268a20 20 0 0 0 32-20z" stroke="#d8d2dc" stroke-width="3.5" fill="#efeaf2"/>${flag(74, 314, 1.3)}`,
  street: (P) =>
    `${sky(P, 200)}${house(P, -16, 60, 132, 262, '#c98f7a', { rows: 3, k: 1 })}${house(P, 116, 96, 118, 226, '#8f9aa8', { rows: 3, k: 2 })}${house(P, 234, 50, 172, 272, '#d9b27a', { rows: 3, cols: 3, k: 0 })}${stones(320, P, '#8f8288')}${lampPost(196, 332, 168, P)}<g transform="translate(262 344)"><circle cx="-34" cy="0" r="17" fill="#2a2430"/><circle cx="44" cy="0" r="17" fill="#2a2430"/><circle cx="-34" cy="0" r="7" fill="#b9b3bd"/><circle cx="44" cy="0" r="7" fill="#b9b3bd"/><path d="M-44-14q10-10 30-6l8 14h26l6-36q20-6 32 6l6 30h-22l-4 4h-60z" fill="#c8452f"/><path d="M-6-34h38l-2 10H-4z" fill="#2a2430"/><path d="M-34-14l-8-46 14-4" stroke="#2a2430" stroke-width="5" fill="none" stroke-linecap="round"/></g>`,
  clinic: (P) =>
    `<path fill="#d9ece8" d="M0 0h390v420H0z"/><path d="M0 210h390v120H0z" fill="#c2deda"/><path d="M0 250h390M0 290h390M50 210v120M130 210v120M210 210v120M290 210v120M370 210v120" stroke="#aed0cb" stroke-width="2.5"/><path fill="#fff" d="M30 60h120v112H30z"/><path fill="${P.s1}" d="M39 69h102v94H39z"/><path d="M39 140q40-20 102-6v29H39z" fill="${P.far}"/><path d="M90 69v94M39 114h102" stroke="#fff" stroke-width="6"/><path d="M196 70h150v84H196z" fill="#fff"/><path d="M252 88h16v16h16v16h-16v16h-16v-16h-16v-16h16z" fill="#e0502e"/>${sign(196, 164, 'BELEDİYE VETERİNERİ', '#2f7a72', 0.86)}<path fill="#b9a690" d="M0 330h390v90H0z"/><path d="M30 334h330v18H30z" fill="#fff"/><path d="M44 352h12v58H44zM334 352h12v58h-12z" fill="#c9d2d2"/>`,
  room: (P) =>
    `<path fill="#f0c9a0" d="M0 0h390v420H0z"/><path d="M30 0v330M90 0v330M150 0v330M210 0v330M270 0v330M330 0v330" stroke="#e6b888" stroke-width="10" opacity=".45"/><path fill="#fff" d="M36 58h136v136H36z"/><path fill="${P.s1}" d="M46 68h116v116H46z"/>${P.lit ? '<circle cx="136" cy="94" r="10" fill="#fff3cf"/>' : ''}<path fill="${P.far}" d="M46 152c40-26 60-10 60-14v-18l3-9 3 9v18c20-2 34 0 50 6v40H46z"/><path d="M104 68v116M46 126h116" stroke="#fff" stroke-width="7"/><path d="M26 48h156v8H26z" fill="#8a5a34"/><path d="M28 54q26 60 6 150H20V54zM180 54q-26 60-6 150h16V54z" fill="#fff" opacity=".75"/><path d="M200 210h176a20 20 0 0 1 20 20v112H180V230a20 20 0 0 1 20-20z" fill="#c8452f"/><path d="M200 276h170v44H200z" fill="#e87a5a"/><path d="M170 342v-54a15 15 0 0 1 30 0v54z" fill="#b03a26"/><path fill="#a8562f" d="M0 336h390v84H0z"/><path d="M0 362h390M0 392h390" stroke="#8f4524" stroke-width="3"/><path d="M0 330h390v8H0z" fill="#fff4e2"/>${lamp(244, 74, '#c2352c', 1.3)}${lamp(290, 100, '#1d6fb8', 1)}${nazar(204, 150, 1)}<path d="M100 278h62v8h-62zM108 286h6v50h-6zM148 286h6v50h-6z" fill="#6b3a30"/>${tea(118, 252, 0.9)}<path d="M136 278v-16h20v16zM139 262v-14h15v14z" fill="#b9c2c9"/>${kilim(20, 366, 350, 40)}`,
  abroad: () =>
    `<path fill="#d3e2ea" d="M0 0h390v420H0z"/><path fill="#fff" d="M30 44h210v166H30z"/><path fill="#c3d8e6" d="M40 54h190v146H40z"/><path fill="#8fa9ba" d="M40 200v-58h26v-26h26v30h24V98l12-20 12 20v52h28v-40h34v46h28v44z"/><path d="M135 54v146M40 128h190" stroke="#fff" stroke-width="7"/><path d="M272 62h88v70h-88z" fill="#fff"/><path d="M279 69h74v56h-74z" fill="#ffe9c4"/>${galata(316, 124, 0.42, '#c98a72')}<path d="M296 86c-5-4-4-8-1-8 1 0 2 1 2 2 0-1 1-2 3-2 3 0 3 4-4 8z" fill="#d8202f"/><path d="M20 236h130v90H20z" fill="#fff"/><path d="M32 236v90M46 236v90M60 236v90M74 236v90M88 236v90M102 236v90M116 236v90M130 236v90" stroke="#c9d6dd" stroke-width="5"/><path fill="#cbbba6" d="M0 330h390v90H0z"/><path d="M0 324h390v8H0z" fill="#fff"/><ellipse cx="190" cy="384" rx="160" ry="26" fill="#a9b8a0"/>${nazar(256, 176, 1)}`,
};
/** Погода поверх картинки. */
export function weather(kind) {
  if (kind === 'rain')
    return `<g class="rain" stroke="#dfeaf5" stroke-width="2" stroke-linecap="round" opacity=".6">${Array.from({ length: 44 }, (_, i) => `<path d="M${(i * 53) % 410} ${((i * 97) % 440) - 20}l-6 20"/>`).join('')}</g>`;
  if (kind === 'snow')
    return `<g class="snow" fill="#fff">${Array.from({ length: 40 }, (_, i) => `<circle cx="${(i * 61) % 390}" cy="${((i * 103) % 430) - 10}" r="${1.6 + (i % 4) * 0.9}" opacity=".9"/>`).join('')}</g>`;
  if (kind === 'leaves')
    return `<g class="snow">${Array.from({ length: 14 }, (_, i) => `<path d="M${(i * 83) % 390} ${(i * 71) % 420}q8-7 14 0-6 7-14 0z" fill="${['#e08a3a', '#c2602a', '#e8b03c'][i % 3]}"/>`).join('')}</g>`;
  return '';
}
