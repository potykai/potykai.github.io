// Подарки за «спасибо»: одни и те же рисунки в игре, на плакате и в окне
import { catG } from '../shared/cat-svg.js';
import { esc } from '../core/dom.js';

/** Имя игрока из Telegram, коротко. */
export const myName = (d) => [...(window.Telegram?.WebApp?.initDataUnsafe?.user?.first_name || d).trim()].slice(0, 10).join('');
/** Именная кружка. Стоит на столе в ночной смене: x 48-105, y 456-501. */
export const goldMug = () => {
  const n = myName('Прод');
  return `<path d="M48 456h50v36a9 9 0 0 1-9 9H57a9 9 0 0 1-9-9z" fill="#f0b92e" stroke="#8a5a0c" stroke-width="1.6"/><path d="M98 465h7a8 8 0 0 1 0 19h-7" stroke="#8a5a0c" stroke-width="8" fill="none"/><path d="M97 465h8a8 8 0 0 1 0 19h-8" stroke="#f0b92e" stroke-width="5" fill="none"/><path d="M53 461v28" stroke="#ffe9a6" stroke-width="3" stroke-linecap="round"/><text x="74" y="484" text-anchor="middle" font-family="Onest,sans-serif" font-weight="900" font-size="${Math.min(15, Math.round(66 / [...n].length))}" fill="#3a2408">${esc(n)}</text>`;
};
/** Печать «свой человек», центр в (0, 0), радиус 50. */
export const stampArt =
  '<g fill="none" stroke="#263e96"><circle r="48" stroke-width="3.5"/><circle r="41" stroke-width="1.2"/></g><g fill="#263e96" text-anchor="middle" font-family="PT Mono,monospace"><text y="5" font-size="16" font-weight="700">СПАСИБО</text><text y="-13" font-size="8.5">ООО «НЕРВЫ»</text><text y="21" font-size="8.5">СВОЙ ЧЕЛОВЕК</text></g>';
/** Звезда с центром в (0, 0). */
export const star = (x, y, r, cls = '') =>
  `<g transform="translate(${x} ${y}) scale(${r / 10})"><path class="${cls}" d="M0-10l2.9 6.2 6.8.8-5 4.6 1.3 6.7L0 5l-6 3.3 1.3-6.7-5-4.6 6.8-.8z" fill="#fff" stroke="#fff" stroke-width="2.4" stroke-linejoin="round"/></g>`;

export const poster = () =>
  `<svg viewBox="0 0 390 310" preserveAspectRatio="xMaxYMax meet" aria-hidden="true"><path d="M194 268a118 118 0 1 1 188 0z" fill="#ffdc78"/>${star(196, 66, 9, 'tw')}${star(372, 42, 12, 'tw t2')}${star(352, 104, 6, 'tw t3')}${star(208, 128, 6, 'tw t3')}<g transform="translate(330 72) rotate(-12) scale(.62)"><circle r="54" fill="#fdfcfa"/>${stampArt}</g>${catG(0, 1, 226, 94, 1.58, { bell: 1 })}<g transform="translate(145 -209)">${goldMug()}</g></svg>`;

const tile = (box, art, t) => `<li><svg viewBox="${box}" aria-hidden="true">${art}</svg>${t}</li>`;
export const gifts = () =>
  `<ul class="gifts">${tile('4 4 92 92', catG(0, 1, 0, -2, 1, { bell: 1 }), 'Колокольчик коту')}${tile('34 436 82 82', goldMug(), 'Именная кружка')}${tile('-58 -58 116 116', `<circle r="54" fill="#fff"/><g transform="rotate(-12)">${stampArt}</g>`, 'Печать на чек')}</ul>`;
