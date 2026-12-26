// Карта города: между главами кот идёт от места к месту
import { catG } from '../../shared/cat-svg.js';
import { palette, weather } from './backdrops.js';
import { nazar, tea, tulip, flag, sign, cart, wash, galata } from './decor.js';
/** Где на карте что, в процентах. */
export const SPOT = {
  pier: [12, 50],
  bridge: [50, 45],
  balat: [17, 72],
  bins: [17, 72],
  cafe: [83, 74],
  roof: [86, 34],
  yard: [50, 88],
  home: [50, 66],
};
const tram = (x, y, s) =>
  `<g transform="translate(${x} ${y}) scale(${s})"><path d="M0-30h74a5 5 0 0 1 5 5V0H-5v-25a5 5 0 0 1 5-5z" fill="#c81e2c"/><path d="M-5-10h84v4H-5z" fill="#f0e2c4"/><path d="M2-25h12v12H2zM18-25h12v12H18zM34-25h12v12H34zM50-25h12v12H50zM65-25h10v12H65z" fill="#cfe9f2"/><path d="M34-30v-9M26-39h18" stroke="#3a2a22" stroke-width="2"/><circle cx="12" cy="1" r="5" fill="#3a2a22"/><circle cx="62" cy="1" r="5" fill="#3a2a22"/></g>`;
export function mapSVG(l, time = 'day') {
  const P = palette(l.season, time),
    I = '#3a1520',
    snow = l.season === 3,
    land = snow ? '#e3e8ec' : '#d9a878';
  return `<svg viewBox="0 0 390 510" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs><linearGradient id="ms" x2="0" y2="1"><stop stop-color="${P.s1}"/><stop offset="1" stop-color="${P.s2}"/></linearGradient><linearGradient id="mw" x2="0" y2="1"><stop stop-color="${P.w2}"/><stop offset=".3" stop-color="${P.w}"/></linearGradient></defs><path fill="url(#ms)" d="M0 0h390v180H0z"/><circle cx="256" cy="52" r="26" fill="${P.lit ? '#fff3cf' : '#fff6d8'}"/>
<path fill="${P.far}" d="M0 150c40-14 70-16 104-14V80l3-13 3 13v44h10c0-22 20-32 30-36l2-9 2 9c10 4 30 14 30 36h10V80l3-13 3 13v56c20 0 30-6 40-6V96l2-9 2 9v24h6c0-12 10-18 16-20l1-6 1 6c6 2 16 8 16 20h8V96l2-9 2 9v36c34 2 60 6 92 14v34H0z"/><path d="M-10 146Q70 96 150 146" stroke="${P.far}" stroke-width="2.5" fill="none" opacity=".7"/><path d="M22 150V108M118 150V108" stroke="${P.far}" stroke-width="5" opacity=".7"/><path d="M290 172c20-22 60-34 104-32v36z" fill="${land}"/>${galata(336, 160, 0.86, '#c98a72', P.win)}
<path fill="url(#mw)" d="M0 168h390v190H0z"/><path d="M20 190h44M100 204h60M230 192h70M320 214h50M40 236h50M260 246h60" stroke="#fff" stroke-opacity=".44" stroke-width="3" stroke-linecap="round"/>
<g class="fer"><path d="M0 212h84l-9 18H9z" fill="#fff"/><path d="M12 200h56v12H12z" fill="#fff"/><path d="M12 205h56" stroke="#3a5a6a" stroke-width="4" stroke-dasharray="6 4"/><path d="M36 184h12v16H36z" fill="#e0502e"/><path d="M36 188h12" stroke="#ffcf5c" stroke-width="4"/><path d="M3 219h78" stroke="#c81e2c" stroke-width="4"/>${flag(6, 202, 0.62)}</g><g class="gull" stroke="#fff" stroke-width="3.5" fill="none" stroke-linecap="round"><path d="M150 40q8-8 14 0q6-8 14 0M210 58q6-6 11 0q5-6 11 0M60 60q6-6 11 0q5-6 11 0"/></g>
<g class="trm">${tram(0, 259, 0.82)}</g><path d="M0 262h390v13H0z" fill="#8a7a78"/><path d="M0 275h390v22H0z" fill="#6b5c5e"/><path d="M14 297h26v44H14zM94 297h26v44H94zM174 297h26v44h-26zM254 297h26v44h-26zM334 297h26v44h-26z" fill="#6b5c5e"/><path d="M0 248h390" stroke="#4b3e42" stroke-width="3"/>${Array.from({ length: 13 }, (_, i) => `<path d="M${10 + i * 30} 248v14" stroke="#4b3e42" stroke-width="2.5"/>`).join('')}
${[
  [60, '#2f5a8c'],
  [112, '#c8452f'],
  [250, '#3c6e52'],
  [300, '#7a4a8c'],
  [346, '#2f5a8c'],
]
  .map(
    ([x, c]) =>
      `<path d="M${x} 262v-26q9-10 18 0v26z" fill="${c}"/><circle cx="${x + 9}" cy="224" r="7" fill="#e8b08c"/><path d="M${x + 1} 222q8-12 16 0z" fill="${I}"/><path d="M${x + 16} 240l26-34" stroke="${I}" stroke-width="2"/>`,
  )
  .join('')}
<path d="M0 340c90-18 300-18 390 0v170H0z" fill="${land}"/><path d="M0 356c90-16 300-16 390 0" stroke="#1a0f12" stroke-opacity=".12" stroke-width="4" fill="none"/>
<path d="M0 330h40v90H0z" fill="#e87a5a"/><path d="M40 314h42v106H40z" fill="#f2c14a"/><path d="M82 334h40v86H82z" fill="#5fa8b0"/><path d="M36 314h50l-8-12H44zM-4 330h48l-8-11H0zM78 334h48l-8-11H86z" fill="${snow ? '#fff' : '#a8452f'}"/><path d="M10 348h12v18H10zM50 330h10v16H50zM64 330h10v16H64zM94 350h12v18H94z" fill="${P.win}"/><path d="M8 388h16v32H8zM54 388h14v32H54zM94 388h16v32H94z" fill="#6b3a30"/>${sign(2, 372, 'BALAT', '#1d4f8c', 0.86)}${cart(196, 398, 0.62, l.season)}${snow ? '' : [236, 246, 254].map((q, i) => tulip(q, 402 + (i % 2) * 4, ['#d8202f', '#f2c14a', '#c2458c'][i], 0.62)).join('')}${nazar(268, 378, 0.6)}
<path d="M262 318h128v102H262z" fill="#fff1d9"/><path d="M256 342h134v18H256z" fill="#c8452f"/><path d="M272 342h16v18h-16zM304 342h16v18h-16zM336 342h16v18h-16zM368 342h16v18h-16z" fill="#fff"/><path d="M276 370h40v34h-40zM330 370h26v50h-26z" fill="${P.win}"/><text x="326" y="336" text-anchor="middle" font-family="Onest,sans-serif" font-weight="900" font-size="13" fill="${I}">KAHVE &amp; ÇAY</text>${tea(372, 396, 0.5)}
<path d="M150 446v-26h30v26zM212 446v-26h30v26z" fill="#e8b06a"/><path d="M144 422l21-17 21 17zM206 422l21-17 21 17z" fill="${snow ? '#fff' : '#c8452f'}"/><path d="M158 446v-12a7 7 0 0 1 14 0v12zM220 446v-12a7 7 0 0 1 14 0v12z" fill="${P.lit ? '#ffcf70' : I}"/>${wash(42, 326, 122, 340)}${weather(snow ? 'snow' : l.season === 2 ? 'leaves' : '')}${P.lit ? '<path d="M0 0h390v510H0z" fill="#14123a" opacity=".22"/>' : ''}</svg>`;
}
export const token = (l, look) =>
  `<svg viewBox="4 6 92 92" aria-hidden="true"><rect x="4" y="6" width="92" height="92" fill="#ffd9a8"/>${catG(l.cat, 0, 0, 6, 1, look)}</svg>`;
