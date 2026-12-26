// Стамбульские мелочи в SVG: назар, чай, симит, лампы, тюльпаны, килимы
const FONT = 'Onest,Arial,sans-serif';
export const nazar = (x, y, s = 1) =>
  `<g transform="translate(${x} ${y}) scale(${s})"><path d="M0-30V-12" stroke="#7a5a3a" stroke-width="1.6"/><circle r="12" fill="#173f9c"/><circle r="8" fill="#fff"/><circle r="5.2" fill="#5fb6ea"/><circle r="2.6" fill="#10131f"/><circle cx="-4" cy="-6" r="1.8" fill="#fff" opacity=".7"/></g>`;
export const tea = (x, y, s = 1) =>
  `<g transform="translate(${x} ${y}) scale(${s})"><ellipse cy="22" rx="17" ry="4" fill="#fff"/><ellipse cy="21" rx="11" ry="2.4" fill="#d8322f"/><path d="M-8-12c0 9 4 12 3.5 17-.4 5-4.5 8-3 13q1 3 7.5 3t7.5-3c1.5-5-2.6-8-3-13C4-1 8-3 8-12z" fill="#b8391a"/><path d="M-8-12c0 4 .8 6.5 1.8 9H6.2C7.2-5.5 8-8 8-12z" fill="#fff" opacity=".55"/><path d="M-5-8c0 6 2 9 2 14" stroke="#fff" stroke-width="1.4" opacity=".6" fill="none"/></g>`;
export const lamp = (x, y, c, s = 1) =>
  `<g transform="translate(${x} ${y}) scale(${s})"><path d="M0-40V-14" stroke="#8a6a2a" stroke-width="2"/><path d="M-7-14h14l3 5h-20z" fill="#c9962e"/><path d="M0-10c16 0 19 10 19 17S11 24 0 24-19 14-19 7-16-10 0-10z" fill="${c}"/><path d="M-17 2H17M-17 12H17M-10-7q-6 14 0 29M10-7q6 14 0 29M0-10v34" stroke="#ffe9a8" stroke-width="1.6" fill="none" opacity=".8"/><circle cx="-5" cy="7" r="3" fill="#ffe27a"/><circle cx="7" cy="7" r="3" fill="#7fe0d8"/><path d="M-5 24H5L0 34z" fill="#c9962e"/></g>`;
export const tulip = (x, y, c, s = 1) =>
  `<g transform="translate(${x} ${y}) scale(${s})"><path d="M0 0V-20M0-4q-9-4-9-14M0-6q8-3 9-11" stroke="#3f8a4a" stroke-width="2.6" fill="none" stroke-linecap="round"/><path d="M-7-32l3.5 4L0-34l3.5 6L7-32c2 8-1 14-7 14s-9-6-7-14z" fill="${c}"/><path d="M0-34l3.5 6L7-32c2 8-1 14-7 14z" fill="#000" opacity=".12"/></g>`;
export const flag = (x, y, s = 1) =>
  `<g transform="translate(${x} ${y}) scale(${s})"><path d="M0 0v-26" stroke="#5a4a40" stroke-width="2"/><path d="M1-26q8-3 14 0t13 0v15q-7 3-13 0t-14 0z" fill="#d8202f"/><circle cx="11" cy="-18" r="4.6" fill="#fff"/><circle cx="12.6" cy="-18" r="3.7" fill="#d8202f"/><path d="M19-21l.9 2h2.1l-1.7 1.3.6 2-1.9-1.2-1.8 1.2.6-2L16.2-19h2.1z" fill="#fff"/></g>`;
export const ring = (x, y, s = 1) =>
  `<g transform="translate(${x} ${y}) scale(${s})"><circle r="7" fill="none" stroke="#b86a24" stroke-width="5"/><circle r="7" fill="none" stroke="#f3d9a4" stroke-width="1.6" stroke-dasharray="1.5 3"/></g>`;
export const sign = (x, y, t, c = '#1d4f8c', s = 1) => {
  const w = t.length * 8.2 + 16;
  return `<g transform="translate(${x} ${y}) scale(${s})"><rect width="${w}" height="20" rx="3" fill="${c}"/><rect x="1.5" y="1.5" width="${w - 3}" height="17" rx="2" fill="none" stroke="#fff" opacity=".7"/><text x="${w / 2}" y="14.4" text-anchor="middle" font-family="${FONT}" font-weight="700" font-size="12" fill="#fff">${t}</text></g>`;
};
export const cart = (x, y, s, season = 0) => {
  const K = [
    ['SİMİT', [-22, -9, 10, 23].map((q, i) => ring(q, -34 - (i % 2) * 7, 0.72)).join('')],
    [
      'KARPUZ',
      [-20, -2, 17]
        .map(
          (q) =>
            `<circle cx="${q}" cy="-35" r="9" fill="#3f8a4a"/><path d="M${q - 5}-42q-3 7 0 14M${q}-44v18M${q + 5}-42q3 7 0 14" stroke="#1f5a2c" stroke-width="1.6" fill="none"/>`,
        )
        .join(''),
    ],
    [
      'KESTANE',
      [-22, -12, -2, 8, 18, -17, -7, 3, 13]
        .map((q, i) => `<ellipse cx="${q + 2}" cy="${i < 5 ? -30 : -37}" rx="5" ry="4" fill="#5a2f1c"/>`)
        .join(''),
    ],
    [
      'SALEP',
      '<path d="M-14-28v-14h28v14z" fill="#c9962e"/><path d="M-9-42q9-9 18 0z" fill="#e8b84a"/><path d="M14-36h7v8" stroke="#c9962e" stroke-width="3" fill="none"/>',
    ],
  ][season];
  return `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-34-26h68v26h-68z" fill="#c81e2c"/><path d="M-34-26h68v5h-68z" fill="#f2c14a"/><path d="M-30-52h60v26h-60z" fill="#e6f4f8" opacity=".85"/><path d="M-30-52v26M30-52v26M0-52v26" stroke="#c9962e" stroke-width="2"/><path d="M-37-60h74l-5 9h-64z" fill="#c81e2c"/><path d="M0-26h34v26H0z" fill="#000" opacity=".1"/><text y="-7" text-anchor="middle" font-family="${FONT}" font-weight="900" font-size="12" fill="#fff">${K[0]}</text>${K[1]}<circle cx="-20" cy="3" r="8" fill="#3a2a22"/><circle cx="20" cy="3" r="8" fill="#3a2a22"/><circle cx="-20" cy="3" r="3" fill="#f2c14a"/><circle cx="20" cy="3" r="3" fill="#f2c14a"/></g>`;
};
export const kilim = (x, y, w, h) =>
  `<g transform="translate(${x} ${y})"><path d="M0 0h${w}v${h}H0z" fill="#a8262c"/><path d="M4 3h${w - 8}v${h - 6}H4z" fill="none" stroke="#f2c14a" stroke-width="2"/>${Array.from({ length: Math.floor(w / 26) }, (_, i) => `<path d="M${13 + i * 26} ${h * 0.18}l9 ${h * 0.32}-9 ${h * 0.32}-9-${h * 0.32}z" fill="${i % 2 ? '#1d4f8c' : '#f0e2c4'}"/><path d="M${13 + i * 26} ${h * 0.34}l4 ${h * 0.16}-4 ${h * 0.16}-4-${h * 0.16}z" fill="${i % 2 ? '#f2c14a' : '#a8262c'}"/>`).join('')}<path d="M0 0v${h}M${w} 0v${h}" stroke="#f0e2c4" stroke-width="3" stroke-dasharray="1.5 2"/></g>`;
export const wash = (x1, y1, x2, y2) => {
  const o = ['#fff', '#d8322f', '#5fa8b0', '#f2c14a', '#fff', '#7a4a8c'],
    k = Math.hypot(x2 - x1, y2 - y1) / 150;
  return (
    `<path d="M${x1} ${y1}Q${(x1 + x2) / 2} ${(y1 + y2) / 2 + 26} ${x2} ${y2}" stroke="#6b5a50" stroke-width="1.8" fill="none"/>` +
    o
      .map((c, i) => {
        const t = (i + 1) / 7,
          x = x1 + (x2 - x1) * t,
          y = y1 + (y2 - y1) * t + 52 * t * (1 - t);
        return `<g transform="translate(${x} ${y}) scale(${1.5 * Math.min(1.25, k)})">${i % 2 ? `<path d="M-6 0h12v16h-12z" fill="${c}"/>` : `<path d="M-6 0l3-1h6l3 1 3 6-3 1v10h-12v-10l-3-1z" fill="${c}"/>`}<path d="M0 0h6v16H0z" fill="#000" opacity=".08"/></g>`;
      })
      .join('')
  );
};
export const galata = (x, y, s, c, w = '#ffe27a') =>
  `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-15 0v-62h30V0z" fill="${c}"/><path d="M-19-62h38v-7h-38zM-16-69v-13h32v13zM-19-82h38v-4h-38z" fill="${c}"/><path d="M-17-86L0-124l17 38z" fill="${c}"/><path d="M0-124v-9" stroke="${c}" stroke-width="2"/><path d="M4-62h11V0H4zM0-124l17 38H5z" fill="#000" opacity=".16"/><path d="M-10-80h4v8h-4zM-2-80h4v8h-4zM6-80h4v8H6zM-4-48h7v11h-7zM-4-26h7v11h-7z" fill="${w}"/></g>`;
