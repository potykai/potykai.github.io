// Люди: погрудные портреты в одной манере. Координаты 100×170, лицо около (50, 46).
const P = {
  hasan: {
    body: '#2f5a8c',
    skin: '#dfa27c',
    arm: '#26496f',
    over: '<path d="M22 108c4-14 14-20 28-20s24 6 28 20l4 62H18z" fill="#3a6a9e"/><path d="M50 90v80" stroke="#234366" stroke-width="2.5"/><path d="M36 84q14 12 28 0l4 10q-18 14-36 0z" fill="#e8ddc8"/><path d="M26 126h16v14H26zM58 126h16v14H58z" fill="none" stroke="#234366" stroke-width="2"/>',
    head: '<path d="M22 32c0-34 56-34 56 0z" fill="#c8452f"/><path d="M20 30h60v9H20z" rx="4" fill="#9c301f"/><path d="M30 12v16M40 8v20M50 7v21M60 8v20M70 12v16" stroke="#9c301f" stroke-width="2" opacity=".5"/><path d="M23 50c0 26 12 36 27 36s27-10 27-36c-4 8-10 10-14 10-4-5-22-5-26 0-4 0-10-2-14-10z" fill="#d8d2c8"/><path d="M34 60q16-9 32 0-3 8-16 6-13 2-16-6z" fill="#bdb6aa"/><path d="M43 68q7 5 14 0" stroke="#8a4a3a" stroke-width="2.5" fill="none" stroke-linecap="round"/>',
    brow: '#bdb6aa',
    mouth: 0,
  },
  elif: {
    body: '#fbf6ec',
    skin: '#efbd96',
    arm: '#efe6d6',
    over: '<path d="M30 104q20 10 40 0l6 66H24z" fill="#3c6e52"/><path d="M32 104l-4-18M68 104l4-18" stroke="#3c6e52" stroke-width="5"/><path d="M38 128h24v18H38z" fill="#2f5a42"/><path d="M42 134q3-4 5 0t5 0 5 0" stroke="#d9efe0" stroke-width="1.6" fill="none"/>',
    back: '<circle cx="50" cy="4" r="13" fill="#3a1f18"/><path d="M18 50C10-8 90-8 82 50q0 16-6 22H24q-6-6-6-22z" fill="#3a1f18"/>',
    head: '<path d="M22 44c0-32 56-32 56 0-6-14-18-20-30-19-12 0-22 7-26 19z" fill="#4a2a20"/><path d="M27 26q12-11 30-10" stroke="#6b4030" stroke-width="2" fill="none"/><circle cx="22" cy="56" r="2.6" fill="#e8b84a"/><circle cx="78" cy="56" r="2.6" fill="#e8b84a"/>',
    brow: '#3a1f18',
    mouth: 1,
    lash: 1,
  },
  meh: {
    body: '#d9983a',
    skin: '#e6ac86',
    arm: '#bd7f28',
    over: '<path d="M38 86l12 26 12-26 8 4 6 80H24l6-80z" fill="#e8ab4c"/><path d="M38 86l12 26 12-26-12 6z" fill="#fff"/><path d="M50 112v58" stroke="#b87a24" stroke-width="2.5"/><circle cx="55" cy="126" r="2.4" fill="#8a5a1c"/><circle cx="55" cy="144" r="2.4" fill="#8a5a1c"/>',
    head: '<path d="M20 48C14 10 40 4 52 6c20 0 32 14 28 42-3-10-7-16-12-20-12 4-26 4-36 0-6 4-10 10-12 20z" fill="#cfc9c0"/><path d="M34 63q16-10 32 0-2 7-16 5-14 2-16-5z" fill="#cfc9c0"/><path d="M30 46a9 9 0 1 0 18 0 9 9 0 1 0-18 0M52 46a9 9 0 1 0 18 0 9 9 0 1 0-18 0M48 45q2-2 4 0" stroke="#6b5a50" stroke-width="2" fill="none"/>',
    brow: '#cfc9c0',
    mouth: 0,
  },
  vet: {
    body: '#6fb0a8',
    skin: '#f2c4a0',
    arm: '#5a9890',
    over: '<path d="M38 86l12 18 12-18" fill="none" stroke="#4f8a82" stroke-width="4"/><path d="M34 88c-2 24 4 34 14 36M66 88c2 18-2 30-8 34" stroke="#3a4a5a" stroke-width="3" fill="none"/><circle cx="50" cy="126" r="6" fill="#c9d2d9" stroke="#3a4a5a" stroke-width="2.5"/><path d="M66 140h12M72 134v12" stroke="#fff" stroke-width="4"/>',
    back: '<path d="M16 60C8-8 92-8 84 60q2 18-6 26H22q-8-8-6-26z" fill="#a8452f"/>',
    head: '<path d="M22 46c-2-34 58-36 56 0-4-12-12-18-20-20-10 8-26 10-36 20z" fill="#b8523a"/>',
    brow: '#8a3a26',
    mouth: 1,
    lash: 1,
  },
  t1: {
    body: '#d1335b',
    skin: '#f3c9ab',
    arm: '#b32549',
    over: '<path d="M36 86q14 14 28 0l2 6q-16 14-32 0z" fill="#b32549"/>',
    back: '<path d="M18 80C6-10 94-10 82 80q-4 10-12 8H30q-8 2-12-8z" fill="#5a2f1c"/>',
    head: '<path d="M22 46c0-32 56-32 56 0-6-12-14-18-26-20-6 8-18 14-30 20z" fill="#6b3a24"/>',
    brow: '#4a2618',
    mouth: 1,
    lash: 1,
  },
  t2: {
    body: '#4a6a8c',
    skin: '#eab893',
    arm: '#3b5672',
    over: '<path d="M30 92h40M28 106h44M26 120h48M25 134h50" stroke="#dfe8ee" stroke-width="4"/>',
    head: '<path d="M20 42C18 4 82 4 80 42c-4-8-8-12-12-14-12 4-24 2-34-4-6 4-12 10-14 18z" fill="#2b1f1a"/><path d="M28 60q22 24 44 0l2 6c-8 18-40 18-48 0z" fill="#2b1f1a" opacity=".22"/>',
    brow: '#2b1f1a',
    mouth: 1,
  },
};
/**
 * o: mood (happy|sad|0), reach: рука тянется к коту (влево), hold: что в руке, back: спиной к нам (Хасан)
 */
export function man(k, x, y, s, o = {}) {
  const q = P[k],
    eye = (cx) =>
      o.mood === 'happy'
        ? `<path d="M${cx - 5} 48q5-6 10 0" stroke="#3a1520" stroke-width="2.8" fill="none" stroke-linecap="round"/>`
        : `<g class="p-eye" style="transform-origin:${cx}px 47px"><ellipse cx="${cx}" cy="47" rx="3.3" ry="4.2" fill="#2a1218"/><circle cx="${cx + 1.2}" cy="45.3" r="1.2" fill="#fff"/>${q.lash ? `<path d="M${cx - 4.5} 43.5q4.5-4 9 0" stroke="#3a1520" stroke-width="1.8" fill="none" stroke-linecap="round"/>` : ''}</g>`,
    br = o.mood === 'sad' ? [2, -3] : [0, 0],
    brow = `<path d="M${33} ${38 + br[0]}q7-4 13 ${br[1]}M${54} ${38 + br[1]}q6-4 13 ${-br[1]}" stroke="${q.brow}" stroke-width="3" fill="none" stroke-linecap="round"/>`;
  return `<g transform="translate(${x} ${y}) scale(${s})"><g class="p-body" style="transform-origin:50px 170px">${q.back || ''}<path d="M0 172c0-62 10-86 50-86s50 24 50 86z" fill="${q.body}"/><path d="M76 92c16 8 24 30 24 80H82c4-30 2-56-6-80z" fill="#1a0f12" opacity=".12"/>${q.over}<path d="M40 70h20v16q-10 9-20 0z" fill="${q.skin}"/><path d="M40 76q10 9 20 0v5q-10 9-20 0z" fill="#1a0f12" opacity=".13"/>
${
  o.back
    ? `<path d="M21 40c0-26 58-26 58 0 0 28-12 44-29 44S21 68 21 40z" fill="${q.hair || '#b8b0a6'}"/><path d="M22 32c0-34 56-34 56 0z" fill="#c8452f"/><path d="M20 30h60v9H20z" fill="#9c301f"/>`
    : `<ellipse cx="21" cy="50" rx="5" ry="7.5" fill="${q.skin}"/><ellipse cx="79" cy="50" rx="5" ry="7.5" fill="${q.skin}"/><path d="M22 42c0-24 56-24 56 0 0 26-12 40-28 40S22 68 22 42z" fill="${q.skin}"/><path d="M66 24c10 4 12 12 12 20 0 22-9 34-20 37 10-12 14-32 8-57z" fill="#1a0f12" opacity=".07"/>
<circle cx="32" cy="58" r="5.5" fill="#e0604a" opacity=".22"/><circle cx="68" cy="58" r="5.5" fill="#e0604a" opacity=".22"/>${eye(40)}${eye(60)}${brow}<path d="M49 49q-4 7 2 7.5" stroke="#8a4a3a" stroke-width="2.2" fill="none" stroke-linecap="round"/>${q.mouth ? (o.mood === 'sad' ? '<path d="M43 69q7-5 14 0" stroke="#8a3a34" stroke-width="2.6" fill="none" stroke-linecap="round"/>' : o.mood === 'happy' ? '<path d="M41 64q9 12 18 0z" fill="#8a2f34"/><path d="M43.5 65.5q6.5 2 13 0" stroke="#fff" stroke-width="2"/>' : '<path d="M42 65q8 7 16 0" stroke="#8a3a34" stroke-width="2.6" fill="none" stroke-linecap="round"/>') : ''}${q.head}`
}</g>
${o.reach ? `<g class="p-arm" style="transform-origin:16px 112px"><path d="M14 112C-8 120-22 128-40 ${o.reach}" stroke="${q.arm}" stroke-width="20" fill="none" stroke-linecap="round"/><path d="M-34 ${o.reach - 3}l-12 3" stroke="${q.skin}" stroke-width="14" stroke-linecap="round"/><path d="M-50 ${o.reach + 2}l-6 3M-50 ${o.reach - 3}l-8 0M-46 ${o.reach + 6}l-4 5" stroke="${q.skin}" stroke-width="5" stroke-linecap="round"/>${o.hold ? `<g transform="translate(-52 ${o.reach + 8})">${o.hold}</g>` : ''}</g>` : ''}</g>`;
}
/** Круглый портрет для полоски знакомых. */
export const face = (k) =>
  `<svg viewBox="14 0 72 72" aria-hidden="true"><rect x="14" width="72" height="72" fill="#ffd9a8"/>${man(k, 0, 0, 1)}</svg>`;
