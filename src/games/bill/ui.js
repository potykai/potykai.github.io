// Экран кассы
import { banner, versus, invite, caption } from '../../duel/ui.js';
import { $, esc, say } from '../../core/dom.js';
import { store } from '../../core/store.js';
import { snd } from '../../core/sound.js';
import { pickOf, day } from '../../core/util.js';
import { nav } from '../../core/nav.js';
import { track } from '../../core/stats.js';
import { thankButton } from '../../thanks/ui.js';
import { gift } from '../../thanks/gift.js';
import { saveImage, canSave } from '../../core/save.js';
import { I } from './goods.js';
import { real, def, f2, sum, lines, paper, photo, FS, LH } from './receipt.js';
const HI = ['Здравствуйте. Что сегодня?', 'Следующий. Выкладывайте.', 'Добрый вечер. Как обычно?'],
  GEN = [
    'Такого давно не брали.',
    'Дата нормальная? Бывает и хуже.',
    'Пробиваю. Не смотрите так.',
    'У нас это берут все.',
    'Последняя штука. К счастью.',
  ],
  AGA = ['Второй? Ваше право.', 'Ещё одно. Вы стойкая.', 'Оптом скидок нет.'],
  BACK = ['Оформляю возврат. Приятно.', 'Это к нам редко носят.'];
let all = store.get('bill', {}),
  k = day(),
  busy = 0,
  rc = null,
  meta = null;
const items = () => real(all[k]);
const talk = (t) => ($('#ksay').innerHTML = '<b>Кассир</b>' + esc(t));
const show = (id) => ['kshop', 'kask', 'kprw'].forEach((q) => ($('#' + q).hidden = q !== id));
function list() {
  const a = items();
  $('#kl').innerHTML = a
    .map(
      (x, i) =>
        `<li><span>${esc(def(x).r)}</span><span>${f2(-x.v)}</span><button data-del="${i}" aria-label="Убрать: ${esc(def(x).s)}">×</button></li>`,
    )
    .join('');
  $('#kl3').textContent = f2(sum(a));
  $('#kps').textContent = f2(sum(a));
  $('#kpb').disabled = !a.length;
  $('#kpb').style.opacity = a.length ? 1 : 0.4;
  const p = Object.keys(all)
    .filter((d) => d !== k && real(all[d]).length)
    .sort()
    .reverse()
    .slice(0, 14);
  $('#kar').hidden = !p.length;
  $('#karc').innerHTML = p
    .map((d) => `<button data-d="${esc(d)}">${esc(d.split('-').reverse().slice(0, 2).join('.'))}  ${f2(sum(real(all[d])))}</button>`)
    .join('');
}
let begun = false;
function ring(x) {
  k = day();
  if (!begun) track('start', 'bill');
  begun = true;
  const d = def(x),
    same = items().some((q) => (x.k ? q.k === x.k : q.n === x.n)),
    b = $('#kblt');
  b.classList.remove('go');
  void b.offsetWidth;
  $('i', b).textContent = d.r;
  b.classList.add('go');
  snd.init();
  const id = ++busy;
  setTimeout(() => {
    if (id !== busy && nav.cur !== 'bill') return;
    snd.tone(2100, 0.11, { type: 'square', v: 0.05 });
    all[k] = [...items(), x];
    store.set('bill', all);
    list();
    $('#kl1').textContent = d.r;
    $('#kl2').textContent = f2(-x.v);
    talk(same ? pickOf(AGA) : d.c || (x.v > 0 ? pickOf(BACK) : pickOf(GEN)));
  }, 560);
}
const btn = (q, d) => `<button data-k="${q}">${d.s}</button>`;
$('#km').innerHTML = Object.entries(I)
  .filter((e) => e[1].v < 0)
  .map((e) => btn(...e))
  .join('');
$('#kp').innerHTML = Object.entries(I)
  .filter((e) => e[1].v > 0)
  .map((e) => btn(...e))
  .join('');
for (const q of ['#km', '#kp'])
  $(q).onclick = (e) => {
    const b = e.target.closest('button');
    if (b) {
      ring({ k: b.dataset.k, v: I[b.dataset.k].v });
      $('#a-bill').scrollTo({ top: 0, behavior: 'smooth' });
    }
  };
let pend = '',
  back = false;
$('#kf').onsubmit = (e) => {
  e.preventDefault();
  const t = $('#kin').value.trim();
  if (!t) {
    $('#kin').focus();
    return;
  }
  const low = t.toLowerCase(),
    hit = Object.keys(I).find((q) => new RegExp('(^|[^а-яё])(' + I[q].w + ')').test(low));
  $('#kin').value = '';
  $('#kin').blur();
  if (hit && (hit === 'nosl' || !/(^|\s)(не|без) /.test(low))) return ring({ k: hit, v: I[hit].v });
  pend = t;
  back = false;
  wv();
  $('#kw').hidden = false;
  talk('Штрихкода нет. Кладите на весы.');
};
const wv = () => {
  $('#kwn').textContent = (+$('#kwr').value).toFixed(2);
  $('#kwb').setAttribute('aria-pressed', !back);
  $('#kwv').setAttribute('aria-pressed', back);
};
$('#kwr').oninput = wv;
$('#kwb').onclick = () => {
  back = false;
  wv();
};
$('#kwv').onclick = () => {
  back = true;
  wv();
};
$('#kwo').onclick = () => {
  $('#kw').hidden = true;
  ring({ n: pend, v: (back ? 1 : -1) * $('#kwr').value });
};
$('#kl').onclick = (e) => {
  const b = e.target.closest('[data-del]');
  if (!b) return;
  const a = items();
  a.splice(+b.dataset.del, 1);
  all[k] = a;
  store.set('bill', all);
  list();
  talk('Галя, отмена.');
};
$('#karc').onclick = (e) => {
  const b = e.target.closest('[data-d]');
  if (b) print(b.dataset.d, store.get('bill.meta', {})[b.dataset.d] || { pay: 'НЕРВАМИ', time: '23:59' });
};
// Оплата
function ask(q, o) {
  show('kask');
  $('#kask').innerHTML =
    `<div class="kask"><p style="font-size:14px;color:#6d6d6a">Кассир</p><h2>${q}</h2>${o.map((x, i) => `<button class="btn${i ? ' alt' : ''}" data-o="${i}">${x[0]}</button>`).join('')}</div>`;
  $('#kask').onclick = (e) => {
    const b = e.target.closest('[data-o]');
    if (b) o[+b.dataset.o][1]();
  };
}
$('#kpb').onclick = () => {
  if (!items().length) return;
  const d = new Date(),
    m = { time: String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0'), bag: false };
  ask('Пакет для эмоций нужен?', [
    ['Нет, понесу в себе', () => pay(m)],
    [
      'Да, большой',
      () => {
        m.bag = true;
        pay(m);
      },
    ],
  ]);
};
const pay = (m) =>
  ask('Чем платите?', [
    ['Нервами', () => done(m, 'НЕРВАМИ')],
    ['Сном', () => done(m, 'СНОМ')],
    ['В долг, до выходных', () => done(m, 'В ДОЛГ ДО ВЫХОДНЫХ')],
  ]);
const done = (m, p) => {
  m.pay = p;
  const a = store.get('bill.meta', {});
  a[k] = m;
  store.set('bill.meta', a);
  track('end', 'bill', sum(items()) * 100);
  print(k, m);
};
let tmr = 0;
async function print(d, bought) {
  const m = { ...bought, vip: gift() };
  show('kprw');
  $('#krd').hidden = true;
  $('#kroll').innerHTML = '';
  $('#kroll').style.height = '0px';
  $('#a-bill').scrollTop = 0;
  await Promise.race([document.fonts.load(FS + 'px "PT Mono"', 'ЧЕК 1'), new Promise((r) => setTimeout(r, 2500))]).catch(() => {});
  rc = paper(all[d], d, m);
  meta = [d, m];
  $('#kroll').append(rc);
  rc.setAttribute('role', 'img');
  rc.setAttribute('aria-label', text());
  const full = () => ($('#kroll').clientWidth * rc.height) / rc.width;
  let i = 0;
  const n = Math.ceil(rc.height / LH);
  clearInterval(tmr);
  const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const end = () => {
    clearInterval(tmr);
    $('#kroll').style.height = 'auto';
    rc.style.marginTop = '0';
    $('#rsave').hidden = !canSave();
    $('#rvs').innerHTML = versus('bill', total());
    $('#rthx').innerHTML = thankButton('bill');
    $('#krd').hidden = false;
    snd.noise(0.22, { ft: 'highpass', f: 1800, v: 0.35 });
  };
  if (calm) return end();
  tmr = setInterval(() => {
    if (nav.cur !== 'bill') return clearInterval(tmr);
    i++;
    const H = full(),
      h = (H * i) / n;
    $('#kroll').style.height = h + 'px';
    rc.style.marginTop = -(H - h) + 'px';
    snd.noise(0.05, { ft: 'bandpass', f: 3200, v: 0.13 });
    if (i >= n) end();
  }, 95);
}
const text = () =>
  lines(all[meta[0]], ...meta)
    .map((q) => (q.c !== undefined ? q.c : q.l !== undefined ? q.l + (q.r ? ' ' + q.r : '') : q.hr ? '---' : ''))
    .filter(Boolean)
    .join('\n');
/** То же число, что в строке ИТОГ: пакет для эмоций тоже стоит нерв. */
const total = () => Math.round((sum(real(all[meta[0]])) + (meta[1].bag ? 1 : 0)) * 100);
$('#rduel').onclick = (e) => invite('bill', total(), e.currentTarget);
$('#rcopy').onclick = (e) => say(e.currentTarget, text());
$('#kback').onclick = () => {
  show('kshop');
  list();
  talk('Что-то забыли?');
};
$('#rsave').onclick = async (e) => {
  const b = e.currentTarget;
  b.disabled = true;
  try {
    track('photo', 'bill');
    await saveImage('chek-' + meta[0] + '.png', photo(rc), caption('bill', total()));
  } catch {
    b.textContent = 'Не сохранилось';
    setTimeout(() => (b.textContent = 'Кинуть чек другу'), 1800);
  }
  b.disabled = false;
};
export const mount = () => {
  begun = false;
  k = day();
  $('#kduel').innerHTML = banner('bill');
  show('kshop');
  $('#kw').hidden = true;
  $('#kl1').textContent = 'Касса свободна';
  $('#kl2').textContent = '';
  list();
  talk(items().length ? 'Продолжаем. Что ещё?' : pickOf(HI));
};
export const leave = () => clearInterval(tmr);
/** Для тестов в браузере. */
export const lab = { photo: () => photo(rc) };
