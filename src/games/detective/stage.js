// Общее для двух детективов: обложка, таймеры, финал с концовками и списком упущенного
import './detective.css';
import { store } from '../../core/store.js';
import { snd } from '../../core/sound.js';
import { track } from '../../core/stats.js';
import { banner, versus, invite, CALL } from '../../duel/ui.js';
import { thankButton } from '../../thanks/ui.js';

export const tick = () => snd.tone(900, 0.05, { v: 0.05 });
export const hit = () => {
  snd.tone(98, 1.1, { type: 'sawtooth', v: 0.09, to: 62 });
  snd.tone(147, 0.9, { type: 'triangle', v: 0.09, to: 92 });
};
/**
 * id: phone или noir. all: названия концовок. card: {title, text, go, art()}. play(st): сама игра.
 * Возвращает то, чего ждёт главная: mount и leave.
 */
export function createStage(id, all, card, play) {
  const page = document.getElementById('a-' + id),
    app = page.querySelector('.det'),
    $ = (s, r = app) => r.querySelector(s),
    keys = Object.keys(all),
    opened = () => store.get(id + '.ends', []).filter((k) => keys.includes(k));
  let run = 0;
  const clear = () => {
    run++;
    app.onclick = null;
    page.scrollTop = 0;
  };
  /** Таймеры текущей партии: при выходе все гаснут. */
  const later = (ms, f) => {
    const r = run;
    setTimeout(() => r === run && f(), ms);
  };
  const st = {
    app,
    $,
    later,
    wait: (ms) => new Promise((ok) => later(ms, ok)),
    /** end: ключ концовки. missed: [вопрос, где искать] про то, что осталось загадкой. known: [вопрос, ответ]. */
    finish(end, art, lines, { known = [], missed = [] } = {}) {
      clear();
      const v = keys.indexOf(end),
        got = new Set(opened()),
        fresh = !got.has(end);
      got.add(end);
      store.set(id + '.ends', [...got]);
      track('end', id, v);
      const at = (i) => `style="animation-delay:${0.7 + i * 1.3}s"`;
      const facts = known.length
        ? `<h3>Что удалось выяснить</h3>${known.map(([q, a]) => `<div class="ok"><b>${q}</b><p>${a}</p></div>`).join('')}`
        : '';
      const holes = missed.length
        ? `<h3>Осталось загадкой</h3>${missed.map(([q, where]) => `<div><b>${q}</b><p>${where}</p></div>`).join('')}`
        : '';
      app.className = 'det dfin';
      app.innerHTML = `<div class="art">${art}</div><div class="ftx"><h2>${all[end]}</h2>${lines.map((l, i) => `<p class="ln1" ${at(i)}>${l}</p>`).join('')}
<div class="late" ${at(lines.length)}>${versus(id, end)}${facts || holes ? `<div class="qa fq">${facts}${holes}</div>` : ''}<div class="lst"><b>${fresh ? 'Новая концовка' : 'Эта концовка уже была'}: ${got.size} из ${keys.length}</b><ul>${keys.map((k) => `<li class="${got.has(k) ? 'on' : ''}">${got.has(k) ? all[k] : '???'}</li>`).join('')}</ul></div>
<nav><button class="btn" data-a="again">Ещё раз</button><button class="btn alt" data-a="call">${CALL}</button>${thankButton(id)}<button class="btn alt" data-a="menu">В меню</button></nav></div></div>`;
      hit();
      $('[data-a=again]').onclick = begin;
      $('[data-a=menu]').onclick = title;
      $('[data-a=call]').onclick = (e) => invite(id, end, e.currentTarget);
    },
  };
  function begin() {
    clear();
    tick();
    track('start', id);
    play(st);
  }
  function title() {
    clear();
    const n = opened().length;
    app.className = 'det dttl';
    app.innerHTML = `<div class="pic">${card.art()}</div><h2>${card.title}</h2><p>${card.text}</p>${banner(id)}<button class="btn" data-a="go">${card.go}</button><small>${n ? `Концовок открыто: ${n} из ${keys.length}` : `Концовок: ${keys.length}. Лучше со звуком`}</small>`;
    $('[data-a=go]').onclick = begin;
  }
  page.addEventListener('pointerdown', () => snd.init(), true);
  return {
    mount: title,
    leave() {
      clear();
      app.innerHTML = '';
    },
    lab: { begin, title },
  };
}
