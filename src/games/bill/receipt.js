// Чек: строки и рисунок
import qrcode from 'qrcode-generator';
import { I } from './goods.js';
export const real = (a) => (a || []).filter((x) => x && !String(x.n).startsWith('Сервисный сбор'));
export const def = (x) => I[x.k] || { v: +x.v || 0, s: x.n, r: String(x.n || 'ПОЗИЦИЯ').toUpperCase(), c: '' };
export const f2 = (v) => (v < 0 ? '-' : '') + Math.abs(v).toFixed(2);
export const sum = (a) => -a.reduce((s, x) => s + (+x.v || 0), 0);
// Чек. Сначала строки, потом рисунок: 34 знака в ряд
const W = 34;
/** Строки чека за день d. list: что пробито, m: оплата и пакет. */
export function lines(list, d, m) {
  const a = real(list),
    g = [];
  for (const x of a) {
    const e = g.find((q) => (x.k ? q.x.k === x.k : q.x.n === x.n && q.x.v === x.v));
    e ? e.c++ : g.push({ x, c: 1 });
  }
  if (m.bag) g.push({ x: { n: 'Пакет для эмоций большой', v: -1 }, c: 1 });
  const buy = g.filter((q) => q.x.v < 0),
    ret = g.filter((q) => q.x.v >= 0),
    t = sum(a) + (m.bag ? 1 : 0),
    B = buy.reduce((s, q) => s - q.x.v * q.c, 0),
    dt = new Date(d + 'T12:00'),
    no = Math.floor((dt - new Date(dt.getFullYear(), 0, 0)) / 864e5),
    L = [],
    c = (s, o = {}) => L.push({ c: s, ...o }),
    r = (l, q, o = {}) => L.push({ l, r: q, ...o }),
    hr = () => L.push({ hr: 1 }),
    cut = (s) => {
      const o = [];
      let l = '';
      for (const w of s.split(' ')) {
        if (l && (l + ' ' + w).length > W) {
          o.push(l);
          l = w;
        } else l = l ? l + ' ' + w : w;
      }
      o.push(l);
      return o;
    };
  c('ООО «НЕРВЫ»', { b: 1, z: 1.35 });
  c('МАГАЗИН «У СЕБЯ ДОМА»');
  c('УЛ. ВНУТРЕННЯЯ, Д. 1');
  L.push({ gap: 0.5 });
  c('КАССОВЫЙ ЧЕК', { b: 1 });
  r('ЧЕК № ' + String(no).padStart(4, '0'), 'СМЕНА ' + no);
  r(d.split('-').reverse().join('.'), m.time);
  r('КАССИР', 'ГОЛОС ВНУТРЕННИЙ');
  hr();
  const put = (q, i, neg) => {
    cut(i + '. ' + def(q.x).r).forEach((s) => r(s, ''));
    r('   ' + q.c + ' X ' + Math.abs(q.x.v).toFixed(2), (neg ? '-' : '=') + (Math.abs(q.x.v) * q.c).toFixed(2));
  };
  buy.forEach((q, i) => put(q, i + 1));
  if (ret.length) {
    if (buy.length) L.push({ gap: 0.4 });
    c('ВОЗВРАТ');
    ret.forEach((q, i) => put(q, buy.length + i + 1, 1));
  }
  hr();
  r('ИТОГ', '=' + f2(t), { b: 1, z: 1.55 });
  r('В Т.Ч. ЧУЖИЕ ПРОБЛЕМЫ 12%', '=' + ((B * 12) / 112).toFixed(2));
  r('СКИДКА ЗА ТЕРПЕНИЕ', '=0.00');
  L.push({ gap: 0.4 });
  r('ОПЛАТА', m.pay);
  r('ОСТАТОК НЕРВОВ', f2(100 - t) + ' ИЗ 100');
  hr();
  cut('НЕРВЫ НАДЛЕЖАЩЕГО КАЧЕСТВА ОБМЕНУ И ВОЗВРАТУ НЕ ПОДЛЕЖАТ').forEach((s) => c(s));
  c(100 - t < 0 ? 'ЗАДОЛЖЕННОСТЬ СПИШЕТСЯ ВО СНЕ' : 'СОХРАНЯЙТЕ ЧЕК ДО УТРА');
  L.push({ qr: `Остаток нервов: ${f2(100 - t)} из 100. ${100 - t < 30 ? 'Рекомендуем лечь спать.' : 'Можно жить.'} ООО «Нервы»` });
  if (m.vip) c('ПОСТОЯННЫЙ ПОКУПАТЕЛЬ', { b: 1 });
  c('СПАСИБО ЗА ПОКУПКУ');
  c('ВАШ ЧЕК ПРОБЬЮТ В @potykai_bot');
  return L;
}
export const PW = 720,
  FS = 32,
  LH = 43,
  FF = '"PT Mono",Menlo,monospace';
/** Круглая печать синими чернилами: подарок за «спасибо». */
function stamp(x, cx, cy) {
  x.save();
  x.translate(cx, cy);
  x.rotate(-0.24);
  x.strokeStyle = x.fillStyle = 'rgba(38,62,150,.62)';
  for (const [r, w] of [
    [98, 6],
    [84, 2],
  ]) {
    x.lineWidth = w;
    x.beginPath();
    x.arc(0, 0, r, 0, 7);
    x.stroke();
  }
  x.textAlign = 'center';
  x.font = 'bold 30px ' + FF;
  x.fillText('СПАСИБО', 0, 10);
  x.font = '17px ' + FF;
  x.fillText('ООО «НЕРВЫ»', 0, -28);
  x.fillText('СВОЙ ЧЕЛОВЕК', 0, 42);
  x.restore();
}
export function paper(list, d, m) {
  const L = lines(list, d, m),
    h = (q) => (q.qr ? 250 : q.gap ? LH * q.gap : q.hr ? LH * 0.75 : LH * (q.z || 1)),
    H = Math.ceil(L.reduce((s, q) => s + h(q), 0)) + 150,
    c = document.createElement('canvas');
  c.width = PW;
  c.height = H;
  const x = c.getContext('2d');
  // отрывной край
  x.beginPath();
  x.moveTo(0, 8);
  for (let i = 0; i <= 72; i++) x.lineTo(i * 10, i % 2 ? 0 : 8);
  x.lineTo(PW, H - 8);
  for (let i = 72; i >= 0; i--) x.lineTo(i * 10, H - (i % 2 ? 0 : 8));
  x.closePath();
  const g = x.createLinearGradient(0, 0, PW, 0);
  g.addColorStop(0, '#efeeea');
  g.addColorStop(0.06, '#fbfaf7');
  g.addColorStop(0.6, '#fdfcfa');
  g.addColorStop(1, '#f0efeb');
  x.fillStyle = g;
  x.fill();
  x.save();
  x.clip();
  let y = 72;
  const S = 43;
  for (const q of L) {
    const hh = h(q);
    if (q.hr) {
      x.fillStyle = '#333';
      x.font = FS + 'px ' + FF;
      x.textAlign = 'left';
      x.fillText('-'.repeat(33), S, y - 6);
    } else if (q.qr) code(x, q.qr, y - 16);
    else if (!q.gap) {
      const z = q.z || 1;
      x.fillStyle = q.b ? '#161616' : '#2c2c2c';
      x.font = FS * z + 'px ' + FF;
      const dr = (s, px, al) => {
        x.textAlign = al;
        x.fillText(s, px, y + (z - 1) * FS * 0.7);
        if (q.b) x.fillText(s, px + 1.2, y + (z - 1) * FS * 0.7);
      };
      q.c !== undefined ? dr(q.c, PW / 2, 'center') : (dr(q.l, S, 'left'), dr(q.r, PW - S, 'right'));
    }
    y += hh;
  }
  if (m.vip) stamp(x, PW * 0.81, H - 330);
  // термопечать: бледные полосы и точки, где краска не легла
  x.globalCompositeOperation = 'lighten';
  let s = H * 7 + 3;
  const R = () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296;
  for (let i = 0; i < 9; i++) {
    x.fillStyle = `rgba(251,250,247,${0.06 + R() * 0.13})`;
    x.fillRect(0, R() * H, PW, 20 + R() * 90);
  }
  x.fillStyle = 'rgba(251,250,247,.5)';
  for (let i = 0; i < H * 2.2; i++) x.fillRect(R() * PW, R() * H, 1 + R() * 1.6, 1);
  x.fillStyle = 'rgba(251,250,247,.3)';
  x.fillRect(PW * 0.71, 0, 2, H);
  // сгиб
  x.globalCompositeOperation = 'multiply';
  const fy = H * 0.56,
    f = x.createLinearGradient(0, fy - 34, 0, fy + 26);
  f.addColorStop(0, 'rgba(0,0,0,0)');
  f.addColorStop(0.55, 'rgba(60,58,50,.10)');
  f.addColorStop(0.58, 'rgba(0,0,0,0)');
  x.fillStyle = f;
  x.fillRect(0, fy - 34, PW, 60);
  x.restore();
  return c;
}
function code(x, t, y) {
  {
    try {
      qrcode.stringToBytes = (text) => [...new TextEncoder().encode(text)]; // кириллица в UTF-8
      const q = qrcode(0, 'L');
      q.addData(t);
      q.make();
      const n = q.getModuleCount(),
        z = Math.floor(212 / n),
        o = Math.round((PW - n * z) / 2);
      x.fillStyle = '#1d1d1d';
      for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) if (q.isDark(i, j)) x.fillRect(o + j * z, y + i * z, z, z);
      return;
    } catch {
      /* не критично */
    }
  }
  x.fillStyle = '#1d1d1d';
  let s = 99,
    px = 150;
  while (px < 570) {
    s = (s * 1103515245 + 12345) >>> 0;
    const w = 2 + ((s >>> 16) % 7);
    x.fillRect(px, y + 20, w, 150);
    px += w + 3 + ((s >>> 20) % 6);
  }
}
// Картинка на сохранение: чек лежит на столе
export function photo(p) {
  const c = document.createElement('canvas'),
    H = Math.max(1350, p.height + 240);
  c.width = 1080;
  c.height = H;
  const x = c.getContext('2d'),
    g = x.createLinearGradient(0, 0, 1080, H);
  g.addColorStop(0, '#c9c6c0');
  g.addColorStop(1, '#a9a6a0');
  x.fillStyle = g;
  x.fillRect(0, 0, 1080, H);
  let s = 5;
  const R = () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296;
  for (let i = 0; i < 26000; i++) {
    x.fillStyle = R() > 0.5 ? 'rgba(255,255,255,.05)' : 'rgba(0,0,0,.05)';
    x.fillRect(R() * 1080, R() * H, 2, 2);
  }
  x.translate(540, H / 2);
  x.rotate(-0.016);
  x.shadowColor = 'rgba(0,0,0,.42)';
  x.shadowBlur = 34;
  x.shadowOffsetX = 12;
  x.shadowOffsetY = 18;
  x.drawImage(p, -PW / 2, -p.height / 2);
  return c;
}
