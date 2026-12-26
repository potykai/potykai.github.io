// Отель: экран рассадки поверх города
import { $, $$ } from '../../core/dom.js';
import { snd } from '../../core/sound.js';
import { cat } from '../../shared/cat-svg.js';
import { COATS } from './coats.js';
import { make } from './puzzle.js';
const TH = {
  w: '<rect x="17" y="8" width="66" height="70" rx="5" fill="#fff"/><rect x="22" y="13" width="56" height="60" fill="#8ed0ee"/><circle cx="66" cy="25" r="6" fill="#ffe27a"/><path d="M50 13v60M22 43h56" stroke="#fff" stroke-width="4"/>',
  b: '<path d="M12 74h76v42H12z" fill="#cf9a5b"/><path d="M12 74 4 60h36l6 14zM88 74l8-14H60l-6 14z" fill="#e3b67d"/>',
  l: '<path d="M50 0v14" stroke="#7f3c1d" stroke-width="3"/><path d="M32 30c2-22 34-22 36 0z" fill="#d1335b"/><path d="M32 30h36l22 86H10z" fill="#ffe27a" opacity=".55"/>',
  x: '<path d="M50 96V46M50 78c-18 0-18-10-18-20M50 70c16 0 16-8 16-18" stroke="#2f8f58" stroke-width="15" stroke-linecap="round" fill="none"/><path d="M34 88h32l-5 28H39z" fill="#e0653a"/><circle cx="50" cy="37" r="6" fill="#d1335b"/>',
};
const PLACE = { w: 'Место у окна', b: 'Коробка', l: 'Место под лампой', x: 'Кактус, занято' };
export function createPuzzle(root) {
  let L,
    pos = {},
    sel = null,
    won = false,
    done = null,
    hints = 0,
    drag = null,
    level = 0;
  const seen = () => new Proxy(pos, { get: (o, k) => (o[k] === undefined ? NaN : o[k]) });
  const mood = (c) => (pos[c] === undefined ? 0 : L.r[c].every((r) => r[1](seen())) ? 1 : -1);
  const svg = (s, st = '') => `<svg viewBox="0 0 100 116" preserveAspectRatio="xMidYMax meet" aria-hidden="true"${st}>${s}</svg>`;
  function draw(just) {
    const by = Object.fromEntries(Object.entries(pos).map(([c, i]) => [i, +c]));
    $('#cb').className = 'r' + L.rows;
    $('#cb').innerHTML = L.f
      .map((f, i) => {
        const c = by[i];
        return `<button data-i="${i}" aria-label="${c !== undefined ? COATS[c].name : PLACE[f] || 'Пустое место'}">${svg(f === 'b' ? '' : TH[f] || '')}${c !== undefined ? cat(c, mood(c)).replace('class="cat"', `class="cat ${won ? 'joy' : mood(c) < 0 && just === c ? 'bye' : ''}"`) : ''}${f === 'b' ? svg(c !== undefined ? '<path d="M12 90h76v26H12z" fill="#cf9a5b"/>' : TH.b, ' style="pointer-events:none"') : ''}</button>`;
      })
      .join('');
    $('#ctr').innerHTML = L.cats
      .map(
        (c) =>
          `<button data-c="${c}" class="${sel === c ? 'sel ' : ''}${pos[c] === undefined ? '' : mood(c) > 0 ? 'yes' : 'no'}">${cat(c, mood(c))}<span><b>${COATS[c].name}</b>${L.r[c].map((r) => r[0]).join('. ')}</span></button>`,
      )
      .join('');
    $('#cwin').hidden = !won;
    $('#chelp').textContent = won ? '' : level < 2 ? 'Перетащи кота на полку. Рядом значит вплотную: слева, справа, сверху или снизу.' : '';
  }
  function put(c, i) {
    if (won || L.f[i] === 'x') return;
    const o = Object.keys(pos).find((k) => pos[k] === i),
      was = pos[c];
    if (o !== undefined && +o !== c) {
      if (was === undefined) delete pos[o];
      else pos[o] = was;
    }
    pos[c] = i;
    sel = null;
    won = L.cats.every((k) => pos[k] !== undefined && mood(k) > 0);
    if (won) {
      [523, 659, 784].forEach((f, q) => snd.tone(f, 0.3, { at: q * 0.1, v: 0.08 }));
      try {
        navigator.vibrate?.([30, 40, 30]);
      } catch {
        /* нет вибрации */
      }
    }
    draw(c);
  }
  function tap(c, b) {
    if (won) return;
    if (b !== null && sel !== null) return put(sel, b);
    if (c !== null) {
      sel = sel === c ? null : c;
      draw();
    }
  }
  const load = () => {
    L = make(level);
    pos = {};
    sel = null;
    won = false;
    draw();
  };
  const catAt = (i) => {
    const o = Object.keys(pos).find((k) => pos[k] === i);
    return o === undefined ? null : +o;
  };
  root.addEventListener('pointerdown', (e) => {
    const t = e.target.closest('#ctr button'),
      b = e.target.closest('#cb button');
    if (won || (!t && !b)) return;
    const i = b ? +b.dataset.i : null;
    drag = { c: t ? +t.dataset.c : catAt(i), b: i, x: e.clientX, y: e.clientY, g: null };
  });
  addEventListener('pointermove', (e) => {
    if (!drag || drag.c === null) return;
    if (!drag.g && Math.hypot(e.clientX - drag.x, e.clientY - drag.y) > 9) {
      drag.g = document.createElement('div');
      drag.g.id = 'ghost';
      drag.g.innerHTML = cat(drag.c);
      document.body.append(drag.g);
    }
    if (drag.g) {
      drag.g.style.left = e.clientX + 'px';
      drag.g.style.top = e.clientY + 'px';
      $$('#cb .aim').forEach((x) => x.classList.remove('aim'));
      document.elementFromPoint(e.clientX, e.clientY)?.closest?.('#cb button')?.classList.add('aim');
    }
  });
  addEventListener('pointerup', (e) => {
    if (!drag) return;
    const d = drag;
    drag = null;
    if (!d.g) return tap(d.c, d.b);
    d.g.remove();
    const o = document.elementFromPoint(e.clientX, e.clientY)?.closest?.('#cb button');
    if (o) put(d.c, +o.dataset.i);
    else {
      delete pos[d.c];
      draw();
    }
  });
  addEventListener('pointercancel', () => {
    drag?.g?.remove();
    drag = null;
  });
  root.addEventListener('keydown', (e) => {
    if (e.key !== 'Enter' && e.key !== ' ') return;
    const t = e.target.closest('#ctr button'),
      b = e.target.closest('#cb button');
    if (!t && !b) return;
    e.preventDefault();
    const i = b ? +b.dataset.i : null;
    tap(t ? +t.dataset.c : catAt(i), i);
  });
  $('#chint').onclick = () => {
    if (won) return;
    const c = L.cats.find((q) => pos[q] !== L.sol[q]);
    if (c !== undefined) {
      hints++;
      put(c, L.sol[c]);
    }
  };
  $('#cres').onclick = load;
  $('#cnext').onclick = () => {
    root.hidden = true;
    done(hints);
  };
  return {
    open(n, cb) {
      level = n;
      done = cb;
      hints = 0;
      root.hidden = false;
      root.scrollTop = 0;
      load();
    },
    close() {
      root.hidden = true;
    },
  };
}
