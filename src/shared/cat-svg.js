// Кот одной SVG-картинкой: главный герой, гости отеля, плакат, офис.
// Порода и окрас: [имя, светлый, основной, тёмный, глаза, тип]
export const CATS = [
  ['Рыжик', '#f3b06a', '#dd8a3f', '#a9561d', '#d9a42c', 'tabby'],
  ['Сажа', '#4a454c', '#2b272d', '#151217', '#c9c43a', 'solid'],
  ['Пломбир', '#ffffff', '#f4efe6', '#cfc4b4', '#6fb7e0', 'angora'],
  ['Дымок', '#b9bcbf', '#8d9196', '#50555b', '#8fae4a', 'tabby'],
  ['Буся', '#f6ead6', '#e3cfae', '#4a342a', '#5aa7e0', 'point'],
  ['Ириска', '#ffffff', '#f7f1e8', '#cdbfae', '#b5a13a', 'calico'],
  ['Граф', '#4b474d', '#302c32', '#161318', '#8fb04a', 'tux'],
];
/** Градиенты. Нужны и на странице, и внутри картинки, которую сохраняют в файл. */
export const catDefs =
  '<defs>' +
  CATS.map(
    (c, i) =>
      `<linearGradient id="fur-cb${i}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${c[1]}"/><stop offset=".55" stop-color="${c[2]}"/><stop offset="1" stop-color="${c[2]}"/></linearGradient><radialGradient id="fur-ch${i}" cx=".4" cy=".3" r=".8"><stop offset="0" stop-color="${c[1]}"/><stop offset=".75" stop-color="${c[2]}"/></radialGradient><radialGradient id="fur-ce${i}" cx=".5" cy=".6" r=".6"><stop offset="0" stop-color="#fff" stop-opacity=".55"/><stop offset=".5" stop-color="${c[4]}"/><stop offset="1" stop-color="${c[4]}"/></radialGradient>`,
  ).join('') +
  '<radialGradient id="fur-amber"><stop offset="0" stop-color="#f7dc8a"/><stop offset="1" stop-color="#d9a02c"/></radialGradient></defs>';
if (typeof document !== 'undefined')
  document.body.insertAdjacentHTML('afterbegin', `<svg width="0" height="0" style="position:absolute" aria-hidden="true">${catDefs}</svg>`);

const mir = (s) => `<g transform="translate(100 0) scale(-1 1)">${s}</g>`;
/** Штрихи окраса. */
const pen =
  (D) =>
  (p, w = 2, o = 0.75, c = D) =>
    `<path d="${p}" stroke="${c}" stroke-width="${w}" stroke-linecap="round" fill="none" opacity="${o}"/>`;

/**
 * Голова. Центр около (50, 42).
 * mood: 1 доволен, 0 смотрит, -1 сердит, 2 спит, 3 спит с одним открытым глазом
 */
function head(i, mood, lk) {
  const [, L, C, D, , k] = CATS[i],
    S = pen(D),
    tb = k === 'tabby',
    pt = k === 'point',
    pale = tb ? L : '#fff',
    ink = '#1d1518',
    ol = k === 'angora' || k === 'calico' ? ' stroke="#c9b8a4" stroke-width=".9"' : '';
  const ear = (torn) =>
    `<path d="${torn ? 'M27 35C25 28 24 22 25 17l5 2 2-6c5 3 9 6 12 10z' : 'M27 35C24 23 22 12 24 4c8 4 16 10 20 18z'}" fill="${pt ? D : C}"${ol}/>${
      torn
        ? ''
        : `<path d="M29 29c-2-7-2-13-1-18 5 3 9 7 12 11z" fill="${k === 'solid' || k === 'tux' || pt ? '#7a5a5e' : '#e7b3a8'}"/><path d="M31 28c0-5 0-9-1-12M34 27c0-4-1-7-3-10M28.5 27l-3-8" stroke="${pale}" stroke-width=".9" opacity=".75" fill="none" stroke-linecap="round"/>`
    }`;
  const closed = (d) => `<path d="${d}" stroke="${ink}" stroke-width="2" fill="none" stroke-linecap="round"/>`;
  const eye = (odd, side) => {
    const iris = odd ? 'url(#fur-amber)' : `url(#fur-ce${i})`;
    if (mood === 1) return closed('M32 42.5q7-6.5 14 0');
    if (mood === 2 || (mood === 3 && side)) return closed('M32 41q7 5.5 14 0');
    if (mood === -1)
      return `<path d="M32 38.5q8-1 14 4.5-8 3.5-14-4.5z" fill="${iris}"/><ellipse cx="39.5" cy="41" rx="1.5" ry="2.6" fill="#0d090b"/><path d="M31 37.5q9-1 15.5 5.5" stroke="${ink}" stroke-width="2" fill="none" stroke-linecap="round"/>`;
    const lid =
      mood === 3
        ? `<path d="M30 40.5q8-12 17 0z" fill="${pt ? '#6a4c3e' : C}"/>${closed('M31 40.3q8-1.5 15.2 .3')}`
        : `<path class="c-lid" opacity="0" d="M30 42.5q8-15 17 0-8 7-17 0z" fill="${pt ? '#6a4c3e' : C}"/>`;
    return `<g transform="translate(39 41) scale(1.05 1.2) translate(-39 -41)"><path d="M29.5 42q8-14.5 18-.5-9 11-18 .5z" fill="${pale}" opacity="${tb ? 0.55 : 0.18}"/><path d="M31.2 41.6q6.6-11 15-.6-6.8 8.6-15 .6z" fill="${iris}"/><ellipse cx="39" cy="40.4" rx="3.1" ry="4.6" fill="#0d090b"/><circle cx="40.8" cy="38" r="1.5" fill="#fff"/><circle cx="37.6" cy="42.6" r=".7" fill="#fff" opacity=".7"/><path d="M30.8 42q7-12 15.8-.8" stroke="${ink}" stroke-width="1.2" fill="none" stroke-linecap="round"/>${lid}</g>`;
  };
  const muzzle = pt ? '#6a4c3e' : k === 'solid' ? L : '#fff',
    op = tb ? 0.8 : k === 'solid' ? 0.6 : 0.95,
    back = (s, e) => (mood < 0 ? `<g transform="rotate(-9 34 26)">${s}</g>` : `<g class="${e}">${s}</g>`);
  return `<g${lk.kit ? ' transform="translate(-15 -9) scale(1.3)"' : ''}>${back(ear(lk.ear), 'c-ear')}${mir(back(ear(0), ''))}
${lk.tag ? '<circle cx="71" cy="17" r="3.6" fill="#ffd23f" stroke="#6b4a10" stroke-width=".8"/>' : ''}
<path d="M50 17c13 0 24 8 25.5 21 1 4 4 6 5 9-3 0-4 1-5 2 1 1 2 3 2 4-3-1-4 0-6 2-5 8-13.5 11-21.5 11s-16.5-3-21.5-11c-2-2-3-3-6-2 0-1 1-3 2-4-1-1-2-2-5-2 1-3 4-5 5-9 1.5-13 12.5-21 25.5-21z" fill="url(#fur-ch${i})"${ol}/>
${pt ? `<path d="M50 28c10 0 15 8 15 18s-7 18-15 18-15-8-15-18 5-18 15-18z" fill="${D}" opacity=".82"/>` : ''}
${k === 'calico' ? '<path d="M50 17c-13 0-24 8-25 21 5 6 14 6 19 0 4-6 5-14 6-21z" fill="#d98238"/><path d="M58 18c10 3 16 10 17 20-6 5-13 3-15-3-2-6-3-11-2-17z" fill="#3a2c2a"/><path d="M34 22l3 7M41 19l2 8" stroke="#a9561d" stroke-width="1.8" stroke-linecap="round" opacity=".7"/>' : ''}
${k === 'tux' ? '<path d="M50 30c3 8 6 14 14 21-1 9-8 14-14 14s-13-5-14-14c8-7 11-13 14-21z" fill="#fff"/>' : ''}
${tb ? S('M50 18v10M44 19l2 9M56 19l-2 9M38 22l3 7M62 22l-3 7', 2.2, 0.85) + S('M26 44l7 2M25.5 49l8 1M27.5 54l6-1M74 44l-7 2M74.5 49l-8 1M72.5 54l-6-1', 1.8, 0.7) + S('M33 33q3-4 7-4M67 33q-3-4-7-4', 1.6, 0.55) : ''}
<path d="M28 56q-4 5-1 8M72 56q4 5 1 8M31 60l-2 5M69 60l2 5" stroke="${pale}" stroke-width="1.1" opacity=".5" fill="none" stroke-linecap="round"/>
<ellipse cx="44" cy="54.5" rx="8" ry="6" fill="${muzzle}" opacity="${op}"/><ellipse cx="56" cy="54.5" rx="8" ry="6" fill="${muzzle}" opacity="${op}"/><ellipse cx="50" cy="61" rx="5.5" ry="3.5" fill="${muzzle}" opacity="${tb ? 0.75 : 0.6}"/>
${eye(0, 0)}${mir(eye(k === 'angora', 1))}
<path d="M46 47.5q4-1.5 8 0-1.2 4-4 5-2.8-1-4-5z" fill="${k === 'solid' || pt || k === 'tux' ? '#4a3236' : '#d98a86'}"/><path d="M48 48.3q2-.7 4 0" stroke="#fff" stroke-width=".8" opacity=".5" fill="none"/>
${lk.mouth ? `<path d="M44.5 56q5.5-3 11 0-.5 9-5.5 9t-5.5-9z" fill="#7a2730"/><path d="M46.5 56l1 3 1.2-3.4M53.5 56l-1 3-1.2-3.4" fill="#fff"/><path d="M47.5 62q2.5-2.5 5 0-1 2.5-2.5 2.5t-2.5-2.5z" fill="#e58a8a"/>` : `<path d="M50 52.5v3M50 55.5q-3.5 4-8 1.5M50 55.5q3.5 4 8 1.5" stroke="${ink}" stroke-width="1.1" fill="none" stroke-linecap="round" opacity=".8"/>`}
<path d="M41 53l-24-5M41 55l-25 1M42 57l-22 7M59 53l24-5M59 55l25 1M58 57l22 7" stroke="${k === 'solid' || k === 'tux' || tb ? '#fff' : '#6b5a55'}" stroke-width=".7" opacity=".8" stroke-linecap="round"/>
<path d="M41.5 53.5h.1M41 56.2h.1M43 58.4h.1M58.4 53.5h.1M58.9 56.2h.1M56.9 58.4h.1" stroke="${ink}" stroke-width="1" opacity=".4" stroke-linecap="round"/>
${lk.fish ? '<g transform="translate(50 61)"><path d="M-19 1c8-9 22-9 30 0l8-6v13l-8-6c-8 8-22 8-30-1z" fill="#7fa8b8" stroke="#4a7a8c" stroke-width="1.2"/><circle cx="-11" cy="0" r="1.5" fill="#1d1518"/><path d="M-4-4q3 4 0 8M2-4q3 4 0 8" stroke="#4a7a8c" stroke-width="1" fill="none"/></g>' : ''}
${lk.scar ? '<path d="M65 28l-7 25M60 35l7 3M57.5 45l7 3" stroke="#c98a80" stroke-width="1.8" stroke-linecap="round"/>' : ''}</g>`;
}

const collar = (x, y) =>
  `<path d="M${x - 17} ${y}q17 10 34 0" stroke="#c81e2c" stroke-width="4.5" fill="none" stroke-linecap="round"/><circle cx="${x}" cy="${y + 8.5}" r="4" fill="#1d5fb8"/><circle cx="${x}" cy="${y + 8.5}" r="2.5" fill="#fff"/><circle cx="${x}" cy="${y + 8.5}" r="1.3" fill="#1a1a2a"/>`;
/** Золотой колокольчик: подарок тем, кто сказал спасибо. */
const bell = (x, y) =>
  `<circle cx="${x}" cy="${y - 6}" r="2" fill="none" stroke="#8a5a0c" stroke-width="1.4"/><path d="M${x} ${y - 5}c4.6 0 5.4 4 5.8 8l1.6 2.6h-14.8l1.6-2.6c.4-4 1.2-8 5.8-8z" fill="#f6c02c" stroke="#8a5a0c" stroke-width="1"/><path d="M${x - 2.8} ${y + 1}q.4-3 2.2-4" stroke="#fff3c0" stroke-width="1.3" fill="none" stroke-linecap="round"/><circle cx="${x}" cy="${y + 7}" r="1.9" fill="#8a5a0c"/>`;
const neck = (lk, y = lk.kit ? 73 : 63.5) =>
  (lk.collar
    ? collar(50, y)
    : lk.bell || lk.band
      ? `<path d="M33 ${y}q17 10 34 0" stroke="#7a2f1c" stroke-width="3.6" fill="none" stroke-linecap="round"/>`
      : '') + (lk.bell ? bell(50, y + 12) : '');
const shadow = (x, w, y = 113.5) => `<ellipse cx="${x}" cy="${y}" rx="${w}" ry="2.8" fill="#1a0f12" opacity=".22"/>`;

const POSE = {
  /** Сидит вполоборота: голова к нам, спина уходит вправо, хвост обёрнут. */
  sit(i, mood, lk) {
    const [, L, C, D, , k] = CATS[i],
      S = pen(D),
      tb = k === 'tabby',
      wht = k === 'tux' || k === 'calico',
      pt = k === 'point',
      leg = pt ? D : wht ? '#fff' : `url(#fur-cb${i})`,
      ol = k === 'angora' || k === 'calico' ? ' stroke="#c9b8a4" stroke-width=".9"' : '';
    return `${shadow(56, 36)}
<g class="c-tail" style="transform-origin:84px 106px"><path d="M80 107c12 3 20-4 17-14-2-6-8-6-8-1" stroke="${pt || k === 'calico' ? D : C}" stroke-width="8" fill="none" stroke-linecap="round"/>${tb ? '<path d="M80 107c12 3 20-4 17-14-2-6-8-6-8-1" stroke="' + D + '" stroke-width="8" stroke-dasharray="4 6" fill="none" opacity=".6"/>' : ''}${k === 'calico' ? S('M89 92q0-5 5-3', 7, 1, '#3a2c2a') : ''}</g>
<g class="c-body" style="transform-origin:56px 113px"><path d="M38 56C31 66 29 84 31 113h45c11 0 14-9 12.5-19C86.5 78 76 63 64 55z" fill="url(#fur-cb${i})"${ol}/>
${lk.belly ? `<ellipse cx="62" cy="94" rx="31" ry="19.5" fill="url(#fur-cb${i})"/><path d="M38 100q22 14 46-2" stroke="#000" stroke-width="1.2" opacity=".14" fill="none"/>` : ''}
${k === 'calico' ? '<path d="M66 62c10 5 17 15 20 28-8 3-17-1-20-10-2-7-2-13 0-18z" fill="#d98238"/><path d="M78 92c6-2 10 2 10 9s-5 10-10 8-6-14 0-17z" fill="#3a2c2a"/><path d="M58 74c4-2 7 1 6 6s-5 5-7 2 0-7 1-8z" fill="#3a2c2a"/>' : ''}
<path d="M58 113c-3-14 3-27 15-27s18 12 14 27z" fill="${pt ? '#d8c09a' : `url(#fur-cb${i})`}"${ol}/><path d="M59 111c-2-13 4-24 14-24" stroke="#000" stroke-width="1.4" opacity=".2" fill="none"/>
${tb ? S('M70 64q6 4 8 9M76 72q5 5 7 11M64 60q4 2 6 5', 2.6) + S('M66 92q7-3 13 1M65 99q8-3 16 1M67 106q8-2 15 1', 2.4) : ''}
<path d="M54 113c0-4 5-6 12-6s11 2 11 6z" fill="${pt ? D : wht || tb ? (tb ? L : '#fff') : C}"${ol}/><path d="M61 113v-3M66 113v-3" stroke="#1d1518" stroke-width=".9" opacity=".45"/>
<path d="M36 72c-2 14-1.5 28-2 39.5H45.5L46.5 78zM60 72c1 14-1 28-1.5 39.5H47L46.5 78z" fill="${leg}"/><path d="M46.5 82v29.5" stroke="#000" stroke-width="1.1" opacity=".28"/><path d="M60 74c2 12 .5 26-.5 38" stroke="#000" stroke-width="1.4" opacity=".18" fill="none"/>
${tb ? S('M36 89h7M35.5 95.5h8M35 102h8M50 89h8M49.5 95.5h8M49 102h8', 1.7, 0.6) : ''}
<path d="M32 113c0-5 3-6.5 7-6.5s7 1.5 7 6.5zM46.5 113c0-5 3-6.5 7-6.5s7 1.5 7 6.5z" fill="${pt ? D : wht || tb ? (tb ? L : '#fff') : C}"${ol}/><path d="M36.5 113v-3M41 113v-3M51 113v-3M55.5 113v-3" stroke="#1d1518" stroke-width=".9" opacity=".5"/>
<path d="M33 59q17 11 33 0l1 11-5-2-1 8-4-5-2 10-4-8-3 13-4-13-3 8-3-10-4 5-1-8-3 3z" fill="${wht || k === 'angora' ? '#fff' : L}" opacity="${k === 'solid' ? 0.35 : 0.92}"/>
${tb ? S('M37 68q5 4 9 4M60 68q-4 4-9 4', 1.8, 0.45) : ''}<path d="M70 66l4 5M75 77l3 6M33 74l-1 5M31.5 84l-1 5" stroke="${L}" stroke-width=".9" opacity=".6" stroke-linecap="round"/></g>
${head(i, mood, lk)}${neck(lk)}`;
  },
  /** Идёт вправо. */
  walk(i, mood, lk) {
    const [, L, C, D, , k] = CATS[i],
      S = pen(D),
      tb = k === 'tabby',
      wht = k === 'tux' || k === 'calico',
      pt = k === 'point',
      foot = pt ? D : wht ? '#fff' : tb ? L : C,
      far = pt ? '#3a2820' : k === 'angora' || k === 'calico' ? '#d8cdbd' : D,
      leg = (x, c, cls) =>
        `<g class="${cls}" style="transform-origin:${x}px 84px"><path d="M${x - 8} 80q9-6 16 0 1 9-3 15l-1 15h-8l1-14q-5-7-5-16z" fill="${c}"/><path d="M${x - 7} 113c0-5 3-6 7-6s8 1 8 6z" fill="${c === far ? far : foot}"/></g>`;
    return `${shadow(50, 44)}<g class="c-tail" style="transform-origin:10px 74px"><path d="M12 80C-6 76-10 56 0 40" stroke="${pt || k === 'calico' ? D : C}" stroke-width="8" fill="none" stroke-linecap="round"/>${tb ? '<path d="M12 80C-6 76-10 56 0 40" stroke="' + D + '" stroke-width="8" stroke-dasharray="4 7" fill="none" opacity=".6"/>' : ''}</g>
${leg(24, far, 'c-l1')}${leg(76, far, 'c-l2')}<g class="c-body" style="transform-origin:50px 100px"><path d="M7 82c0-17 13-23 30-21 13 1.5 22 0 32-9l18-12 16 14c0 10-7 16-9 26-2 11-13 15-26 14-20-1-28 4-43 2C12 95 7 91 7 82z" fill="url(#fur-cb${i})"${k === 'angora' || k === 'calico' ? ' stroke="#c9b8a4" stroke-width=".9"' : ''}/>
${k === 'calico' ? '<path d="M20 61c10-3 18 0 18 9s-10 13-18 9-8-15 0-18z" fill="#d98238"/><path d="M50 59c8-2 15 1 14 8s-9 9-14 6-6-12 0-14z" fill="#3a2c2a"/>' : ''}${wht ? '<path d="M72 52q12-4 24 6-4 10-6 22-3 9-12 13-10-16-6-41z" fill="#fff"/>' : ''}
${tb ? S('M22 61q-2 9 2 17M33 60q-2 10 2 18M44 60q-1 10 2 18M55 59q0 9 3 17M66 57q0 8 3 15', 2.8) : ''}<path d="M16 92q28 5 60-1" stroke="#000" stroke-width="2" opacity=".12" fill="none"/></g>
${leg(18, pt ? D : wht ? '#fff' : C, 'c-l2')}${leg(70, pt ? D : wht ? '#fff' : C, 'c-l1')}<g transform="translate(46 0) scale(.92)">${head(i, mood, lk)}${neck(lk)}</g>`;
  },
  /** Свернулся клубком. Голова на лапах, хвост поверх. */
  sleep(i, mood, lk) {
    const [, L, C, D, , k] = CATS[i],
      S = pen(D),
      tb = k === 'tabby',
      wht = k === 'tux' || k === 'calico',
      pt = k === 'point',
      ol = k === 'angora' || k === 'calico' ? ' stroke="#c9b8a4" stroke-width=".9"' : '';
    return `${shadow(56, 50)}<g class="c-breath" style="transform-origin:60px 113px"><path d="M10 104C6 78 26 56 58 56s52 22 48 44c-2 10-12 13.5-28 13.5H26c-10 0-15-3-16-9.5z" fill="url(#fur-cb${i})"${ol}/>
${k === 'calico' ? '<path d="M62 57c18 2 32 12 38 26-10 8-26 4-34-6-5-7-6-14-4-20z" fill="#d98238"/><path d="M88 88c8-2 16 2 17 10s-6 13-13 13-12-20-4-23z" fill="#3a2c2a"/>' : ''}
${tb ? S('M60 58q2 9-1 18M72 60q4 9 1 18M84 66q5 8 3 17M94 76q5 7 3 15M48 58q0 8-4 15', 3) : ''}<path d="M64 112c-4-16 6-28 20-28 12 0 19 8 20 18" stroke="#000" stroke-width="1.5" opacity=".18" fill="none"/>${wht ? '<path d="M18 92q14-8 34 2l2 19H26q-10-4-8-21z" fill="#fff"/>' : ''}</g>
<g transform="translate(-6 39) rotate(-7 50 42) scale(.92)">${head(i, mood, lk)}${neck({ ...lk, bell: 0, band: lk.bell })}</g>
<path d="M104 100c4 14-22 13.5-44 12-9-.6-16-1-20-4" stroke="${pt || k === 'calico' ? D : C}" stroke-width="9" fill="none" stroke-linecap="round"/><path d="M102 104c-4 9-26 7-42 6" stroke="${L}" stroke-width="1.2" opacity=".5" fill="none"/>${tb ? '<path d="M104 100c4 14-22 13.5-44 12-9-.6-16-1-20-4" stroke="' + D + '" stroke-width="9" stroke-dasharray="4 7" fill="none" opacity=".55"/>' : ''}
<path d="M16 111c0-5 4-6 9-6s9 1.5 9 6z" fill="${pt ? D : wht ? '#fff' : tb ? L : C}"${ol}/>${lk.bell ? bell(47, 104) : ''}`;
  },
  /** Лежит буханкой: лапы под себя, голова поднята. */
  loaf(i, mood, lk) {
    const [, L, C, D, , k] = CATS[i],
      S = pen(D),
      tb = k === 'tabby',
      wht = k === 'tux' || k === 'calico',
      ol = k === 'angora' || k === 'calico' ? ' stroke="#c9b8a4" stroke-width=".9"' : '';
    return `${shadow(62, 48)}<g class="c-body" style="transform-origin:62px 113px"><path d="M24 113c-6-20 4-38 26-42 26-4 52 4 57 26 2 10-2 16-12 16z" fill="url(#fur-cb${i})"${ol}/>${k === 'calico' ? '<path d="M70 71c16 2 30 10 35 24-10 5-24 1-31-8-4-6-6-11-4-16z" fill="#d98238"/>' : ''}${tb ? S('M68 71q4 8 2 17M80 73q5 8 3 17M91 79q5 7 4 15M100 88q4 6 3 12', 3) : ''}${wht ? '<path d="M30 86q18 10 38 0-2 20-6 27H32q-4-12-2-27z" fill="#fff"/>' : ''}
<path d="M30 113c0-6 6-8 13-8s12 2 12 8zM52 113c0-6 6-8 13-8s12 2 12 8z" fill="${k === 'point' ? D : wht ? '#fff' : tb ? L : C}"${ol}/></g><path d="M104 108c10 4 14-4 10-12" class="c-tail" style="transform-origin:104px 108px" stroke="${k === 'point' || k === 'calico' ? D : C}" stroke-width="8" fill="none" stroke-linecap="round"/>
<g transform="translate(2 22)">${head(i, mood, lk)}${neck(lk)}</g>`;
  },
};
/** lk: pose, kit, ear, scar, tag, collar, bell, belly, mouth, fish */
export const cat = (i, mood = 0, lk = {}) =>
  `<svg class="cat" viewBox="0 0 100 116" preserveAspectRatio="xMidYMax meet" aria-hidden="true">${POSE[lk.pose || 'sit'](i, mood, lk)}</svg>`;
export const catG = (i, m, x, y, s, lk = {}) => `<g transform="translate(${x} ${y}) scale(${s})">${POSE[lk.pose || 'sit'](i, m, lk)}</g>`;
