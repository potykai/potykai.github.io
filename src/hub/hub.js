// Главная: плакаты, учёт времени и оценки
import { $, $$, say } from '../core/dom.js';
import { store } from '../core/store.js';
import { plural } from '../core/util.js';
import { nav } from '../core/nav.js';
import { track } from '../core/stats.js';
import { cat, catG } from '../shared/cat-svg.js';
const APPS = [
  { id: 'cats', n: 'Коты Стамбула', c: '#e0703c' },
  { id: 'phone', n: 'Чужой телефон', c: '#2f5aa8' },
  { id: 'noir', n: 'Кот-детектив', c: '#c9a52a' },
  { id: 'night', n: 'Ночное дежурство', c: '#8d3fae' },
  { id: 'bill', n: 'Чек дня', c: '#7a7a76' },
];
const stats = store.get('stats3', {});
const st = (id) => (stats[id] ??= { sec: 0, runs: 0, rate: null });
const RT = ['мимо', 'нормально', 'хочу ещё'];
const fmt = (s) => (s < 60 ? s + ' с' : Math.floor(s / 60) + ' мин' + (s % 60 ? ' ' + (s % 60) + ' с' : ''));

/** games: {id: {mount, leave}} */
export function createHub(games) {
  $('#hubcats').innerHTML = catG(3, 1, 206, 170, 0.74) + catG(0, 0, 276, 146, 0.95) + catG(1, -1, 346, 182, 0.63);
  $('#hubnoir').innerHTML = cat(1).replace('class="cat"', 'class="cat" x="186" y="78" width="196" height="222"');
  function results() {
    const max = Math.max(60, ...APPS.map((a) => st(a.id).sec));
    $('#rows').innerHTML = APPS.map((a) => {
      const s = st(a.id);
      return `<div class="row"><h3>${a.n}<small>${s.runs ? fmt(s.sec) + ', ' + s.runs + ' ' + plural(s.runs, 'запуск', 'запуска', 'запусков') : 'ещё не открыто'}</small></h3><div class="bar"><i style="width:${(s.sec / max) * 100}%;background:${a.c}"></i></div><div class="seg" role="group" aria-label="Оценка: ${a.n}">${['Мимо', 'Нормально', 'Хочу ещё'].map((t, r) => `<button data-rate="${a.id}" data-v="${r}" aria-pressed="${s.rate === r}">${t}</button>`).join('')}</div></div>`;
    }).join('');
    const pl = APPS.filter((a) => st(a.id).runs);
    if (pl.length > 1) {
      const sc = (a) => {
          const s = st(a.id);
          return s.sec + s.runs * 30 + (s.rate ?? 1) * 60;
        },
        b = [...pl].sort((x, y) => sc(y) - sc(x))[0];
      $('#verdict').textContent = 'Пока впереди «' + b.n + '»: по времени, повторным запускам и твоей оценке.';
    }
  }

  const listeners = [];
  function open(id) {
    nav.cur = id;
    $('#home').inert = true;
    $('#a-' + id).hidden = false;
    $('#a-' + id).scrollTop = 0;
    st(id).runs++;
    store.set('stats3', stats);
    games[id].mount();
    listeners.forEach((f) => f(id));
  }
  function close() {
    const id = nav.cur;
    if (!id) return;
    games[id].leave();
    $('#a-' + id).hidden = true;
    $('#home').inert = false;
    nav.cur = null;
    results();
    listeners.forEach((f) => f(null));
    const s = st(id);
    if (s.rate === null && s.sec >= 15) {
      $('#ask').hidden = false;
      $('#ask').dataset.id = id;
      $('#ask nav button').focus();
    }
  }
  $$('[data-open]').forEach((b) => (b.onclick = () => open(b.dataset.open)));
  document.addEventListener('click', (e) => {
    if (e.target.closest('[data-back]')) close();
  });
  addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (!$('#ask').hidden) $('#ask').hidden = true;
      else close();
    }
  });
  $('#ask').onclick = (e) => {
    const b = e.target.closest('[data-r]');
    if (b) {
      st($('#ask').dataset.id).rate = +b.dataset.r;
      track('rate', $('#ask').dataset.id, +b.dataset.r);
      store.set('stats3', stats);
      results();
    }
    if (b || e.target.id === 'ask') $('#ask').hidden = true;
  };
  $('#rows').onclick = (e) => {
    const b = e.target.closest('[data-rate]');
    if (b) {
      const s = st(b.dataset.rate),
        v = +b.dataset.v;
      s.rate = s.rate === v ? null : v;
      if (s.rate !== null) track('rate', b.dataset.rate, v);
      store.set('stats3', stats);
      results();
    }
  };
  $('#copy').onclick = (e) =>
    say(
      e.currentTarget,
      'Мои итоги\n' +
        APPS.map((a) => {
          const s = st(a.id);
          return a.n + ': ' + fmt(s.sec) + ', запусков ' + s.runs + ', оценка: ' + (s.rate === null ? 'нет' : RT[s.rate]);
        }).join('\n'),
    );
  setInterval(() => {
    if (nav.cur && !document.hidden) {
      st(nav.cur).sec++;
      store.set('stats3', stats);
    }
  }, 1000);

  results();
  return {
    games,
    open,
    close,
    onChange(f) {
      listeners.push(f);
      f(nav.cur);
    },
  };
}
