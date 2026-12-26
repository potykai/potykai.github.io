// Альбом: кадры прожитой жизни по сезонам
import { esc } from '../../core/dom.js';
import { CATS } from '../../shared/cat-svg.js';
import { SEASONS, endTitle } from './life.js';
import { SC, frame, homeScene } from './scenes.js';

const TILT = [-2, 1.5, -1, 2.2, -1.6, 1];
const shot = (q) => ({ ...q.s, log: [] });
export function albumHTML(l, v) {
  let i = 0;
  const card = (svg, cap, cls = '') =>
    `<figure class="${cls}" style="rotate:${TILT[i % 6]}deg;animation-delay:${Math.min(i++, 12) * 0.09}s">${svg}<figcaption>${esc(cap)}</figcaption></figure>`;
  const by = SEASONS.map((t, s) => [t, l.log.filter((q) => q.s.season === s)]).filter((q) => q[1].length);
  return `<h2 class="fate">${CATS[l.cat][0]}. Моя жизнь</h2>${by.map(([t, a]) => `<h3>${t}</h3><div class="ag">${a.map((q) => card(frame(shot(q), SC[q.k]), q.cap)).join('')}</div>`).join('')}<h3>Год спустя</h3><div class="ag">${card(frame(l, homeScene(l, l.home, 'year')), endTitle(l, v), 'big')}</div>`;
}
const load = (svg) =>
  new Promise((ok, no) => {
    const im = new Image();
    im.onload = () => ok(im);
    im.onerror = no;
    im.src = 'data:image/svg+xml,' + encodeURIComponent(svg);
  });
/** Одна картинка на память: финал крупно, вокруг главные кадры. */
export async function albumImage(l, v) {
  const n = Math.min(9, l.log.length),
    pick = Array.from({ length: n }, (_, i) => l.log[Math.round((i * (l.log.length - 1)) / Math.max(1, n - 1))]),
    W = 1080,
    M = 50,
    cw = (W - M * 2 - 40) / 3,
    ch = cw * 1.2,
    top = 190,
    big = 760,
    rows = Math.ceil(n / 3),
    H = top + big + 110 + rows * (ch + 28) + 40,
    c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  const x = c.getContext('2d');
  await document.fonts?.ready;
  x.fillStyle = '#ffe3c4';
  x.fillRect(0, 0, W, H);
  x.fillStyle = '#3a1520';
  x.font = '400 62px "Dela Gothic One",Onest,sans-serif';
  x.fillText(endTitle(l, v), M, 104, W - M * 2);
  x.font = '700 32px Onest,sans-serif';
  x.fillText(`${CATS[l.cat][0]}, Стамбул. Год спустя`, M, 154);
  const put = async (svg, X, Y, w, h, cap, r) => {
    const im = await load(svg);
    x.save();
    x.translate(X + w / 2, Y + h / 2);
    x.rotate(r);
    x.shadowColor = 'rgba(58,21,32,.28)';
    x.shadowBlur = 20;
    x.shadowOffsetY = 8;
    x.fillStyle = '#fff';
    x.fillRect(-w / 2, -h / 2, w, h);
    x.shadowColor = 'transparent';
    const p = 14,
      iw = w - p * 2,
      ih = h - p * 2 - (cap ? 40 : 0),
      k = im.height / im.width,
      sh = Math.min(im.height, (ih / iw) * im.width);
    x.drawImage(im, 0, im.height - sh, im.width, sh, -w / 2 + p, -h / 2 + p, iw, ih);
    if (cap) {
      x.fillStyle = '#3a1520';
      x.font = '700 24px Onest,sans-serif';
      x.textAlign = 'center';
      x.fillText(cap, 0, h / 2 - 20, w - 20);
    }
    x.restore();
    void k;
  };
  await put(frame(l, homeScene(l, l.home, 'year'), true), M, top, W - M * 2, big, '', -0.008);
  for (const [i, q] of pick.entries())
    await put(
      frame(shot(q), SC[q.k], true),
      M + (i % 3) * (cw + 20),
      top + big + 60 + Math.floor(i / 3) * (ch + 28),
      cw,
      ch,
      q.cap,
      [0.016, -0.014, 0.01][i % 3],
    );
  return c;
}
