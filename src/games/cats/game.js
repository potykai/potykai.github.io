// Коты Стамбула: ведёт историю по главам, показывает кадры, выборы, дела и финал
import { $, $$, esc } from '../../core/dom.js';
import { store } from '../../core/store.js';
import { snd } from '../../core/sound.js';
import { clamp } from '../../core/util.js';
import { CATS, cat, catG } from '../../shared/cat-svg.js';
import { newLife, say, doors, verdict, endTitle, isGirl, ENDS, SEASONS, NAMES } from './life.js';
import { SC, frame, homeScene, lookOf, WHO } from './scenes.js';
import { CHAPTERS, ARCS, EVE, WELCOME, LAST } from './story.js';
import { mapSVG, token, SPOT } from './map.js';
import { face, man } from './people.js';
import { play, endQuest } from './quests.js';
import { createPuzzle } from './puzzle-ui.js';
import { albumHTML, albumImage } from './album.js';
import { saveImage, canSave } from '../../core/save.js';
import { ambience, meow, purr, sfx } from './audio.js';
import { banner, versus, invite, caption, CALL } from '../../duel/ui.js';
import { track } from '../../core/stats.js';
import { thankButton } from '../../thanks/ui.js';

const KEY = 'cats3.life';
const pashaFace =
  '<svg viewBox="4 6 92 92" aria-hidden="true"><rect x="4" y="6" width="92" height="92" fill="#ffd9a8"/>' +
  catG(3, 0, 0, 6, 1, { ear: 1, scar: 1 }) +
  '</svg>';
const portrait = (k) => (k === 'pasha' ? pashaFace : face(k));

export function createCats() {
  const V = $('#iv'),
    puz = createPuzzle($('#puz'));
  let l = null,
    run = 0,
    open = false,
    spot = 'pier',
    clean = [];
  const ends = () => store.get('life.ends', []);
  /** Ждать события, но бросить всё, если игрок ушёл из истории. */
  const wait = (f) => {
    const id = run;
    return new Promise((ok) =>
      f((v) => {
        if (id === run) ok(v);
      }),
    );
  };
  const sleep = (ms) => wait((ok) => setTimeout(ok, ms));
  const swipe = () => {
    clean.splice(0).forEach((f) => f());
    purr(false);
  };

  // ─── кадр ───
  function shell(cls = '') {
    swipe();
    V.className = cls;
    V.innerHTML = '<div class="stage" id="cs"></div><div class="talk" id="ct"></div>';
  }
  function paint(S, anim = 'in') {
    if (!$('#cs')) shell();
    const el = document.createElement('div');
    el.className = 'fr ' + anim;
    el.innerHTML = frame(l, S);
    $('#cs').append(el);
    const old = $$('#cs .fr').slice(0, -1);
    setTimeout(() => old.forEach((o) => o.remove()), 500);
    el.addEventListener('click', (e) => {
      const h = e.target.closest('.hero');
      if (!h) return;
      e.stopPropagation();
      snd.init();
      meow('happy');
      h.classList.remove('hop');
      void h.getBoundingClientRect();
      h.classList.add('hop');
    });
  }
  const text = (t) => `<p class="say">${esc(say(l, t))}</p>`;
  const memo = (key, cap) => {
    if (cap) l.log.push({ k: key, cap: say(l, cap), s: { season: l.season, cat: l.cat, love: l.love, f: { ...l.f }, rel: { ...l.rel } } });
  };
  const SOUND = {
    shout: () => meow('happy'),
    g_hiss: () => meow('mad'),
    b_got: sfx.eat,
    c_got: sfx.eat,
    g_gull: sfx.gull,
    boat: sfx.horn,
    ferry2: sfx.horn,
    first: () => meow('kit'),
    s_sick: () => snd.tone(170, 1.4, { to: 90, v: 0.05 }),
    s_call: () => snd.tone(520, 0.3, { v: 0.05 }),
    h_kitten: () => meow('kit'),
    c_floor: sfx.crash,
    r_war: () => meow('mad'),
  };
  const api = {
    async beat(key, t, cap = null, btn = 'Дальше') {
      faces();
      paint(SC[key]);
      SOUND[key]?.();
      memo(key, cap);
      $('#ct').innerHTML = text(t) + `<button class="btn" data-n>${btn}</button>`;
      await tapNext();
    },
    async pick(key, t, opts) {
      faces();
      paint(SC[key]);
      SOUND[key]?.();
      const o = opts.map((q) => (typeof q === 'string' ? { t: q, ok: true } : q));
      $('#ct').innerHTML =
        text(t) +
        o
          .map(
            (q, i) =>
              `<button class="btn${i ? ' alt' : ''}${q.ok ? '' : ' shut'}" data-o="${i}" ${q.ok ? '' : 'disabled'}>${esc(say(l, q.t))}${q.ok ? '' : `<small>${esc(q.why)}</small>`}</button>`,
          )
          .join('');
      return wait((ok) => {
        $('#ct').onclick = (e) => {
          const b = e.target.closest('[data-o]');
          if (b && !b.disabled) {
            $('#ct').onclick = null;
            snd.init();
            sfx.tap();
            ok(+b.dataset.o);
          }
        };
      });
    },
    async quest(name) {
      swipe();
      V.className = 'quest';
      faces();
      const r = await wait((ok) => play(name, l, V).then(ok));
      shell();
      return r;
    },
    async seat() {
      const n = store.get('cats.n', 0),
        lv = Math.min(4, n < 2 ? n : 2 + (n % 3));
      const h = await wait((ok) => puz.open(lv, ok));
      store.set('cats.n', n + 1);
      return h > 2 ? 0 : h ? 1 : 2;
    },
    async goal(t) {
      swipe();
      V.className = 'goal';
      V.innerHTML = `<div class="gl"><svg viewBox="0 0 130 122" aria-hidden="true">${catG(l.cat, 3, 4, 4, 1, { pose: 'sleep', kit: 1 })}</svg><p>${esc(t)}</p><h2>Найди его</h2><button class="btn" data-n>Искать</button></div>`;
      await tapNext();
      shell();
    },
    async title(t) {
      swipe();
      V.className = 'mapv';
      V.innerHTML = `<div class="map" id="cmap">${mapSVG(l)}${tok(spot)}<h2 class="sea">${t}</h2></div>`;
      sfx.chime();
      await sleep(1700);
    },
    async travel(name, t) {
      swipe();
      faces();
      const to = CHAPTERS[l.step].spot || spot;
      V.className = 'mapv';
      V.innerHTML = `<div class="map" id="cmap">${mapSVG(l)}${tok(spot)}<div class="sgn">${name}</div></div><div class="talk">${text(t)}<button class="btn" data-n>Идти</button></div>`;
      await sleep(350);
      const k = $('#ctok');
      if (k) {
        k.style.left = SPOT[to][0] + '%';
        k.style.top = SPOT[to][1] + '%';
        k.classList.add('go');
      }
      spot = to;
      await tapNext();
      shell();
    },
    /** Свободный вечер: выбрать, к кому зайти. */
    async evening(t, list) {
      swipe();
      faces();
      V.className = 'mapv eve';
      V.innerHTML = `<div class="map" id="cmap">${mapSVG(l, 'dusk')}${tok(spot)}${list.map((k) => `<button class="pin" data-k="${k}" style="left:${SPOT[k][0]}%;top:${SPOT[k][1]}%"><i>${portrait(EVE[k][2])}</i><b>${EVE[k][0]}</b><small>${EVE[k][1]}</small></button>`).join('')}</div><div class="talk">${text(t)}</div>`;
      const k = await wait((ok) => {
        $('#cmap').onclick = (e) => {
          const b = e.target.closest('[data-k]');
          if (b) {
            snd.init();
            sfx.tap();
            ok(b.dataset.k);
          }
        };
      });
      spot = k;
      const m = $('#ctok');
      m.style.left = SPOT[k][0] + '%';
      m.style.top = SPOT[k][1] + '%';
      $$('.pin').forEach((p) => p.classList.toggle('off', p.dataset.k !== k));
      await sleep(900);
      shell();
      const n = Math.min(2, l.arc[k]);
      l.arc[k]++;
      await ARCS[k][n](l, api);
    },
    ending,
  };
  const tok = (s) => `<div class="tok" id="ctok" style="left:${SPOT[s][0]}%;top:${SPOT[s][1]}%">${token(l, lookOf(l))}</div>`;
  const tapNext = () =>
    wait((ok) => {
      const go = (e) => {
        if (!e.target.closest('[data-n],.stage')) return;
        V.onclick = null;
        snd.init();
        sfx.tap();
        ok();
      };
      setTimeout(() => {
        V.onclick = go;
      }, 220);
    });
  /** Знакомые наверху: лицо и сердечки. */
  function faces() {
    $('#cfr').innerHTML = l
      ? Object.keys(l.rel)
          .filter((k) => l.rel[k] > 0)
          .map(
            (k) =>
              `<span aria-label="${NAMES[k]}, доверие ${l.rel[k]} из 4">${portrait(k === 'bins' ? 'pasha' : WHO[k])}<em>${'♥'.repeat(l.rel[k])}</em></span>`,
          )
          .join('')
      : '';
  }

  // ─── финал ───
  async function ending() {
    await api.beat('w_snow', 'Снег. Паромы встали, город затих. Эту ночь надо провести там, где твоё место.', 'Первый снег');
    const D = doors(l);
    swipe();
    faces();
    V.className = 'doors';
    const F = { hasan: 'hasan', elif: 'elif', gang: 'pasha', hotel: 'meh', abroad: 't1', adopt: 'vet' };
    V.innerHTML = `<div class="talk">${text('В окнах горит свет. Одно из них моё.')}</div><div class="wins">${D.map((d) => `<button data-h="${d.id}" ${d.ok ? '' : 'disabled'} class="${d.ok ? 'lit' : ''}"><i>${d.id === 'free' ? '<svg viewBox="0 0 72 72" aria-hidden="true"><path d="M0 0h72v72H0z" fill="#2c2a5c"/><circle cx="50" cy="20" r="9" fill="#fff3cf"/><path d="M0 52l36-20 36 20v20H0z" fill="#a8452f"/><path d="M0 52l36-20 36 20-4 4-32-17L4 56z" fill="#fff"/></svg>' : d.ok ? portrait(F[d.id]) : ''}</i><b>${d.t}</b>${d.ok ? '' : '<small>Темно. Не сложилось</small>'}</button>`).join('')}</div>`;
    l.home = await wait((ok) => {
      $('.wins').onclick = (e) => {
        const b = e.target.closest('[data-h]');
        if (b && !b.disabled) {
          snd.init();
          sfx.tap();
          ok(b.dataset.h);
        }
      };
    });
    shell();
    const s = await api.quest('snow'),
      v = verdict(l),
      H = l.home,
      W = WELCOME[H];
    if (!s)
      await api.beat(
        'w_walk',
        '{Заблудился|Заблудилась}. Сел в сугроб. А свет сам подошёл ко мне.'.replace('Сел', isGirl(l) ? 'Села' : 'Сел'),
      );
    // дверь
    swipe();
    V.className = 'door';
    const who = H === 'gang' || H === 'free' ? null : F[H];
    V.innerHTML = `<svg viewBox="0 0 390 560" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><path d="M0 0h390v560H0z" fill="#12122e"/><defs><clipPath id="dc"><rect class="dopen" x="105" y="110" width="180" height="340"/></clipPath><linearGradient id="dl" x2="0" y2="1"><stop stop-color="#ffdc8a"/><stop offset="1" stop-color="#ffb35c"/></linearGradient></defs><path d="M96 100h198v352H96z" fill="#2a2850"/><g clip-path="url(#dc)"><path d="M105 110h180v340H105z" fill="url(#dl)"/>${who ? man(who, 118, 214, 1.55, { mood: 'happy' }) : H === 'gang' ? catG(l.cat === 3 ? 6 : 3, 1, 118, 262, 1.62, { ear: 1, scar: 1 }) : '<circle cx="240" cy="170" r="24" fill="#fff"/><path d="M105 340l60-40 40 24 80-50v176H105z" fill="#d9776a"/>'}</g><path class="beam" d="M105 450h180l90 110H15z" fill="#ffcf70" opacity=".35"/><g fill="#0b0b20" style="filter:brightness(0)" class="walker">${catG(l.cat, 0, 118, 424, 1.02, { pose: 'walk' })}</g></svg><div class="snowf">${'<i></i>'.repeat(26)}</div><div class="dt"><h2>${esc(W[0])}</h2>${text(W[1])}<button class="btn" data-n>Войти</button></div>`;
    snd.noise(0.5, { f: 300, v: 0.2 });
    setTimeout(() => sfx.chime(), 900);
    await sleep(1200);
    await tapNext();
    // оба глаза
    shell();
    paint(homeScene(l, H, 'sleep'));
    $('#ct').innerHTML = text('Один глаз ещё дежурит. По привычке.') + '<button class="hold" id="cpet">Погладить</button>';
    ambience(false);
    await wait((ok) => {
      let n = 0;
      const pet = $('#cpet'),
        hit = () => {
          if (n > 3) return;
          n++;
          snd.init();
          purr(true, 0.1 + n * 0.03);
          burst(n);
          try {
            navigator.vibrate?.(30);
          } catch {
            /* нет вибрации */
          }
          $('.say').textContent = ['', 'Кто-то гладит.', 'Тепло. Никто не гонит.', 'Можно, наверное, и второй…', ''][n];
          if (n === 4) ok();
        };
      pet.onclick = hit;
      $('#cs').onclick = (e) => {
        if (!e.target.closest('button')) hit();
      };
    });
    l.slept = true;
    $('#cs').onclick = null;
    paint(homeScene(l, H, 'sleep'), 'soft');
    $('#ct').innerHTML = `<p class="say big">${esc(say(l, 'Вот теперь оба.'))}</p>`;
    await sleep(2600);
    $('#ct').innerHTML += '<button class="btn" data-n>Дальше</button>';
    await tapNext();
    purr(false);
    ambience(true);
    // год спустя
    const was = l.season;
    l.grown = true;
    track('end', 'cats', Object.keys(ENDS).indexOf(v));
    const e = ends();
    if (!e.includes(v)) store.set('life.ends', [...e, v]);
    store.set(KEY, null);
    shell('fin');
    paint(homeScene(l, H, 'year'));
    sfx.chime();
    $('#cs').insertAdjacentHTML('beforeend', '<span class="yr">Год спустя</span>');
    $('#ct').innerHTML =
      `<h2 class="fate">${esc(endTitle(l, v))}</h2>${text(LAST[v])}${versus('cats', v)}<button class="btn" data-n>Вся моя жизнь</button><button class="btn alt" id="cduel">${CALL}</button>`;
    $('#cduel').onclick = (e) => invite('cats', v, e.currentTarget);
    await tapNext();
    l.season = was;
    album(v);
  }
  const burst = (n) => {
    const b = $('#cs');
    for (let i = 0; i < 4 + n; i++)
      b.insertAdjacentHTML(
        'beforeend',
        `<b class="hh" style="left:${30 + Math.random() * 40}%;top:${50 + Math.random() * 20}%;animation-delay:${i * 0.07}s">♥</b>`,
      );
    setTimeout(() => $$('#cs .hh').forEach((q) => q.remove()), 1700);
  };
  function album(v) {
    swipe();
    V.className = 'alb';
    const e = ends();
    V.innerHTML =
      albumHTML(l, v) +
      `<div class="talk">${canSave() ? '<button class="btn alt" id="asave">Альбом картинкой</button>' : ''}<button class="btn alt" id="aduel">${CALL}</button><button class="btn" id="anew">Прожить другую жизнь</button>${thankButton('cats')}<p class="cnt">Открыто судеб: ${e.length} из ${Object.keys(ENDS).length}</p></div>`;
    $('#a-cats').scrollTop = 0;
    const mine = l;
    $('#aduel').onclick = (q) => invite('cats', v, q.currentTarget);
    if ($('#asave'))
      $('#asave').onclick = async (q) => {
        const b = q.currentTarget;
        b.disabled = true;
        try {
          track('photo', 'cats');
          await saveImage('kot-stambul.png', await albumImage(mine, v), caption('cats', v));
        } catch {
          b.textContent = 'Не сохранилось';
        }
        b.disabled = false;
      };
    $('#anew').onclick = () => {
      run++;
      l = null;
      menu();
    };
  }

  // ─── меню и ход ───
  function menu() {
    run++;
    swipe();
    endQuest();
    puz.close();
    faces();
    const sv = load(),
      e = ends();
    let c = sv?.cat ?? 1;
    V.className = 'menu';
    const demo = () => ({ ...newLife(c) });
    const draw = () => {
      V.innerHTML = `<div class="stage"><div class="fr">${frame(demo(), SC.boat)}</div></div><div class="talk"><h2 class="fate">Коты Стамбула</h2><p class="say">Стамбул: город возможностей для котов. Найди в нём своё место.</p>${banner('cats')}${sv ? `<button class="btn" id="mgo">Продолжить: ${CATS[sv.cat][0]}, ${SEASONS[sv.season].toLowerCase()}</button>` : ''}<div class="who" role="group" aria-label="Выбери кота">${CATS.map((q, i) => `<button data-c="${i}" aria-pressed="${i === c}">${cat(i, 0)}${q[0]}</button>`).join('')}</div><button class="btn${sv ? ' alt' : ''}" id="mnew">Новая жизнь: ${CATS[c][0]}</button><button class="lnk" id="mpuz">Домики без конца, уровень ${store.get('cats.n', 0) + 1}</button>${
        e.length
          ? `<p class="cnt">Открыто судеб: ${e.length} из ${Object.keys(ENDS).length}</p><div class="ends">${Object.entries(ENDS)
              .map(([k, t]) => `<span class="${e.includes(k) ? '' : 'no'}">${e.includes(k) ? t : '?'}</span>`)
              .join('')}</div>`
          : ''
      }</div>`;
      if (sv)
        $('#mgo').onclick = () => {
          l = sv;
          story();
        };
      $('#mnew').onclick = () => {
        l = newLife(c);
        spot = 'pier';
        story();
      };
      $('#mpuz').onclick = endless;
      $('.who').onclick = (q) => {
        const b = q.target.closest('[data-c]');
        if (b) {
          c = +b.dataset.c;
          const y = $('#a-cats').scrollTop;
          draw();
          $('#a-cats').scrollTop = y;
          snd.init();
          meow('short');
        }
      };
    };
    draw();
    $('#a-cats').scrollTop = 0;
  }
  function endless() {
    const n = store.get('cats.n', 0);
    puz.open(clamp(n, 0, 4) === n ? n : 2 + (n % 60), (h) => {
      if (h < 0) return;
      store.set('cats.n', n + 1);
      endless();
    });
  }
  const load = () => {
    const s = store.get(KEY, null);
    return s && s.v === 3 && CATS[s.cat] && CHAPTERS[s.step] ? s : null;
  };
  async function story() {
    const id = ++run;
    track('start', 'cats');
    snd.init();
    ambience(true);
    shell();
    if (l.step) spot = [...CHAPTERS.slice(0, l.step)].reverse().find((c) => c.spot)?.spot || 'pier';
    if (spot === 'balat') spot = 'bins';
    while (l && l.step < CHAPTERS.length) {
      const c = CHAPTERS[l.step];
      l.season = c.season;
      store.set(KEY, l);
      track('step', 'cats', l.step);
      $('#a-cats').scrollTop = 0;
      await c.run(l, api);
      if (id !== run) return;
      if (c.id === 'win') return;
      l.step++;
    }
  }
  addEventListener('keydown', (e) => {
    if (open && e.key === 'Enter' && $('#puz').hidden && e.target.tagName !== 'BUTTON') $('[data-n]', V)?.click();
  });
  function mount() {
    open = true;
    store.drop('cats2.life', 'cats2.kits', 'cats2.ends', 'cats.album', 'life'); // следы прежних версий
    l = null;
    menu();
  }
  function leave() {
    open = false;
    run++;
    swipe();
    endQuest();
    puz.close();
    ambience(false);
    l = null;
    faces();
  }
  return {
    mount,
    leave,
    lab: {
      get l() {
        return l;
      },
      set l(v) {
        l = v;
      },
      api,
      story,
      menu,
      album,
      frame,
      SC,
      shell,
      paint,
    },
  };
}
