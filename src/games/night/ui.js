// Экран ночного дежурства. Правила игры лежат в logic.js
import { $, $$, esc } from '../../core/dom.js';
import { store } from '../../core/store.js';
import { snd } from '../../core/sound.js';
import { rnd, pickOf, shuf } from '../../core/util.js';
import { nav } from '../../core/nav.js';
import { NIGHT } from './logic.js';
import { NOTE, DEAD, ALERT, CHAT, IDLE, EVIL, TALK, CMD, BADQ, HOOD, LOG, BUSY, OKQ, PODS, GOOD, ASK, USER, WHO } from './content.js';
import { FIG, fig, BG } from './art.js';
import { banner, versus, invite, CALL } from '../../duel/ui.js';
import { shift } from '../../duel/rules.js';
import { track } from '../../core/stats.js';
import { thankButton } from '../../thanks/ui.js';
import { gift, onGift } from '../../thanks/gift.js';
import { goldMug } from '../../thanks/art.js';
import { cat } from '../../shared/cat-svg.js';
$('#nof').innerHTML =
  `<defs><radialGradient id="ngl" cx=".5" cy=".62" r=".6"><stop offset="0" stop-color="#7fb6c9" stop-opacity=".5"/><stop offset="1" stop-color="#07060b" stop-opacity="0"/></radialGradient><clipPath id="cL"><path d="M0 120h84v300H0z"/></clipPath><clipPath id="cR"><path d="M306 120h84v300h-84z"/></clipPath></defs>
<path fill="#17131f" d="M0 0h390v520H0z"/><path d="M0 0h390v70H0z" fill="#100d16"/><path d="M130 0h130l-14 20H144z" fill="#3b3a2c"/><path d="M0 420h390v100H0z" fill="#0e0b13"/>
<rect x="116" y="104" width="160" height="66" fill="#e9e2d6"/><text x="196" y="130" text-anchor="middle" font-family="Onest,sans-serif" font-weight="900" font-size="15" fill="#17121f">Без инцидентов</text><text x="196" y="156" text-anchor="middle" font-family="Dela Gothic One,sans-serif" font-size="23" fill="#b3162b">0 дней</text><path d="M108 190h44v44h-44z" fill="#d8b93a"/><path d="M240 196h44v44h-44z" fill="#e58fa3"/><path d="M114 200h30M114 210h24M114 220h30M246 208h30M246 218h20" stroke="#17121f" stroke-width="2.5"/>
<g clip-path="url(#cL)"><path fill="#000" d="M0 120h84v300H0z"/><path d="M0 150l60 20v220L0 430z" fill="#0b0910"/><g class="mo" data-m="min">${fig('min', -54, 176, 0.86)}</g><g class="mo" data-m="legL">${fig('leg', -62, 170, 0.95)}</g><g class="dr up" id="dL"><path d="M0 110h84v312H0z" fill="#4c4a55"/><path d="M0 150h84M0 190h84M0 230h84M0 270h84M0 310h84M0 350h84M0 390h84" stroke="#33313b" stroke-width="5"/><path d="M0 404h84v18H0z" fill="#d8b93a"/><path d="M6 404l-12 18M26 404l-12 18M46 404l-12 18M66 404l-12 18M86 404l-12 18" stroke="#17121f" stroke-width="7"/></g></g><path d="M84 112v310M0 116h88" stroke="#2f2938" stroke-width="9"/>
<g clip-path="url(#cR)"><path fill="#000" d="M306 120h84v300h-84z"/><path d="M390 150l-60 20v220l60 40z" fill="#0b0910"/><g class="mo" data-m="jun">${fig('jun', 258, 170, 0.86)}</g><g class="mo" data-m="legR">${fig('leg', 250, 170, 0.95)}</g><g class="dr up" id="dR"><path d="M306 110h84v312h-84z" fill="#4c4a55"/><path d="M306 150h84M306 190h84M306 230h84M306 270h84M306 310h84M306 350h84M306 390h84" stroke="#33313b" stroke-width="5"/><path d="M306 404h84v18h-84z" fill="#d8b93a"/><path d="M312 404l-12 18M332 404l-12 18M352 404l-12 18M372 404l-12 18M392 404l-12 18" stroke="#17121f" stroke-width="7"/></g></g><path d="M306 112v310M302 116h88" stroke="#2f2938" stroke-width="9"/>
<ellipse cx="195" cy="360" rx="190" ry="150" fill="url(#ngl)"/><g transform="translate(150 218) scale(.9)">${cat(1, 0).replace(/<\/?svg[^>]*>/g, '')}</g>
<rect x="104" y="316" width="182" height="116" rx="8" fill="#0a0910"/><g class="scr2"><rect x="112" y="324" width="166" height="100" rx="3" fill="#0f2f3a"/><g id="nmon"></g></g><path d="M182 432h26v18h-26z" fill="#0a0910"/>
<path d="M40 450h310l40 70H0z" fill="#3a2a2a"/><path d="M40 450h310v6H40z" fill="#5a4040"/><path d="M130 470h130l10 26H120z" fill="#17131f"/><path d="M134 478h122M130 486h130" stroke="#3b3546" stroke-width="4" stroke-dasharray="9 3"/><g id="nmug"></g><path d="M0 0h390v520H0z" fill="#000" opacity="0" id="nblk"/>`;
// Кружка на столе. После «спасибо» золотая и с именем
const mug = (gold) => {
  $('#nmug').innerHTML = gold
    ? goldMug()
    : '<path d="M62 462h34v30a8 8 0 0 1-8 8H70a8 8 0 0 1-8-8z" fill="#e9e2d6"/><path d="M96 470h7a7 7 0 0 1 0 16h-7" stroke="#e9e2d6" stroke-width="5" fill="none"/>';
};
onGift(mug);
const POS = {
  min: { 4: [150, 176, 0.72], 1: [36, 190, 0.6], 3: [118, 120, 0.9] },
  jun: { 2: [150, 190, 0.75], 1: [220, 200, 0.62], 5: [120, 160, 0.85] },
};
let s = null,
  raf = 0,
  tl = 0,
  sayT = 0,
  night = store.get('night.n', 0),
  opt = store.get('night.opt', { js: true, snd: true }),
  drawn = '',
  lastTick = 0,
  lastB = 0,
  lastL = 0,
  logs = [],
  hum = null,
  D = null,
  tk = 0;
const msg = (t) => {
  $('#nsay').textContent = t;
  clearTimeout(sayT);
  sayT = setTimeout(() => ($('#nsay').textContent = ''), 3600);
};
const foot = (p, n = 3, v = 0.4) => {
  for (let i = 0; i < n; i++) snd.noise(0.16, { at: i * 0.42, f: 190, v, pan: p });
};
function humOn() {
  if (!snd.c || !snd.on || hum) return;
  const o = snd.c.createOscillator(),
    o2 = snd.c.createOscillator(),
    g = snd.c.createGain();
  o.frequency.value = 50;
  o2.frequency.value = 53;
  g.gain.value = 0.05;
  o.connect(g);
  o2.connect(g);
  g.connect(snd.c.destination);
  o.start();
  o2.start();
  hum = {
    stop() {
      o.stop();
      o2.stop();
    },
  };
}
const humOff = () => {
  hum?.stop();
  hum = null;
};
function menu(h, body, btns) {
  stopLoop();
  $('#ng').hidden = true;
  $('#nm').hidden = false;
  $('#nm').innerHTML = `<h2>${h}</h2>${body}`;
  for (const [t, f, alt] of btns) {
    const b = document.createElement('button');
    b.className = 'btn' + (alt ? ' alt' : '');
    b.textContent = t;
    b.onclick = f;
    $('#nm').append(b);
  }
  $('#a-night').scrollTop = 0;
}
const NAMES = ['Клиент', 'Счёт', 'Атака', 'Созвон', 'Агент'];
function title() {
  const mx = store.get('night.max', 0);
  menu(
    'Ночное дежурство',
    `${banner('night')}<p>Пять ночей в пустом офисе. Держи прод живым, а дверь закрытой. Лучше в наушниках: по шагам слышно, с какой стороны идут.</p><div class="brk">${NAMES.map((t, i) => `<span class="${i < mx ? 'on' : ''}">${i + 1}. ${i <= Math.max(mx, night) ? t : '???'}</span>`).join('')}</div><label><input type="checkbox" id="ojs" ${opt.js ? 'checked' : ''}>Скримеры</label><label><input type="checkbox" id="osn" ${opt.snd ? 'checked' : ''}>Звук</label>`,
    [
      [night ? 'Продолжить: ночь ' + (night + 1) : 'Начать смену', () => note(night)],
      ...(night ? [['С первой ночи', () => note(0), 1]] : []),
    ],
  );
  $('#ojs').onchange = (e) => {
    opt.js = e.target.checked;
    store.set('night.opt', opt);
  };
  $('#osn').onchange = (e) => {
    opt.snd = e.target.checked;
    store.set('night.opt', opt);
  };
}
function note(n) {
  night = n;
  store.set('night.n', n);
  snd.init();
  menu('Ночь ' + (n + 1) + '. ' + NAMES[n], `<div class="note">${NOTE[n]}</div>`, [['Заступить', begin]]);
}
function begin() {
  track('start', 'night', night + 1);
  mug(gift());
  snd.init();
  snd.on = opt.snd;
  s = NIGHT.make(night, store.get('night.soft', 0));
  drawn = '';
  D = null;
  logs = ['login: дежурная', 'смена: ' + (night + 1) + ' из 5', ...shuf(LOG[night])];
  $('#nm').hidden = true;
  $('#ng').hidden = false;
  $('#njs').hidden = true;
  $('#nblk').setAttribute('opacity', 0);
  $('#nn').textContent = 'Ночь ' + (night + 1);
  humOn();
  tl = performance.now();
  raf = requestAnimationFrame(loop);
}
function stopLoop() {
  cancelAnimationFrame(raf);
  humOff();
  clearTimeout(sayT);
  $('#nsay').textContent = '';
}
const EV = {
  stepL: () => foot(-0.7, 3, 0.22),
  stepR: () => foot(0.7, 4, 0.18),
  doorL: () => {
    foot(-1, 2, 0.7);
    msg('Слева: «Есть минутка?»');
    flick();
  },
  doorR: () => {
    foot(1, 2, 0.6);
    msg('Справа, шёпотом: «А можно в main?»');
    flick();
  },
  goneL: () => {
    foot(-0.6, 3, 0.15);
    msg('Слева ушёл. Дверь можно открыть.');
  },
  goneR: () => {
    foot(0.6, 3, 0.12);
    msg('Справа ушёл читать документацию.');
  },
  runL: () => run('слева', -1),
  runR: () => run('справа', 1),
  bangL: () => bang(-1),
  bangR: () => bang(1),
  alert: () => {
    deal();
    snd.tone(988, 0.16, { type: 'square', v: 0.06 });
  },
  missed: () => {
    msg('Инцидент висит слишком долго. Они услышали.');
    foot(-0.8, 3, 0.4);
    foot(0.8, 3, 0.4);
  },
  dark: () => {
    humOff();
    snd.tone(300, 1.4, { to: 30, type: 'sawtooth', v: 0.12 });
    $('#nblk').setAttribute('opacity', 0.93);
    msg('Батарея села.');
  },
};
const run = (w, p) => {
    for (let i = 0; i < 14; i++) snd.noise(0.09, { at: i * 0.25, f: 320, v: 0.25 + i * 0.04, pan: p });
    msg('Грохот ' + w + '. Легаси запустилось!');
  },
  bang = (p) => {
    for (let i = 0; i < 3; i++) snd.noise(0.3, { at: i * 0.3, f: 260, v: 0.9, pan: p });
    msg('Удар в дверь. Выдержала, но минус заряд.');
  };
const flick = () => {
  const v = $('#nv');
  v.classList.remove('flick');
  void v.offsetWidth;
  v.classList.add('flick');
};
// Раздать задание для текущего инцидента
function deal() {
  const t = s.inc.type;
  tk++;
  if (t === 'chat') {
    const c = pickOf(CHAT);
    D = { q: c[0], o: shuf([c[1], pickOf(c.slice(2))]), bad: [] };
  } else if (t === 'bill')
    D = {
      r: shuf([
        ...shuf(IDLE)
          .slice(0, 2)
          .map((r) => [...r, 1]),
        ...shuf(BUSY)
          .slice(0, 2)
          .map((r) => [...r, 0]),
      ]),
      off: [],
    };
  else if (t === 'hack') {
    const b = shuf(BADQ),
      o = shuf(OKQ);
    D = { r: shuf([1, 1, 1, 1, 0, 0, 0, 0, 0]).map((v) => [rnd(3), v ? b.pop() : o.pop(), v]), off: [] };
  } else if (t === 'oom') {
    const p = shuf(PODS).slice(0, 5),
      k = shuf([1, 1, 1, 0, 0]);
    D = { r: p.map((n, i) => [n, k[i] ? 100 : 25 + rnd(45), k[i]]), off: [] };
  } else if (t === 'atk')
    D = {
      r: shuf([
        ...shuf(EVIL)
          .slice(0, 2)
          .map((r) => [...r, 1]),
        ...shuf(GOOD)
          .slice(0, 2)
          .map((r) => [...r, 0]),
      ]),
      off: [],
    };
  else if (t === 'call') {
    const at = 1 + rnd(3);
    D = { l: shuf(TALK).slice(0, 5), at, i: -1 };
    D.l[at] = pickOf(ASK);
    D.w = D.l.map(() => rnd(6));
  } else D = { r: shuf([...shuf(CMD.filter((c) => c[2])).slice(0, 1), ...shuf(CMD.filter((c) => !c[2])).slice(0, 1)]), i: 0 };
}
const good = (v, m) => {
    NIGHT.solve(s, v);
    D = null;
    tk++;
    snd.tone(784, 0.12, { v: 0.08 });
    snd.tone(1047, 0.2, { at: 0.1, v: 0.08 });
    if (m) logs.push(m);
  },
  bad = (v, m) => {
    NIGHT.hit(s, -v);
    snd.tone(170, 0.35, { type: 'square', v: 0.08 });
    msg(m);
    tk++;
  };
function pcClick(e) {
  const b = e.target.closest('[data-x]');
  if (!b || !s?.inc || !D) return;
  const x = +b.dataset.x,
    t = s.inc.type;
  if (t === 'chat') {
    if (D.bad.includes(x)) return;
    D.o[x][1] ? good(8, 'chat: клиент поставил точку. Это хорошо') : (D.bad.push(x), bad(9, 'Клиент печатает. Долго.'));
  } else if (t === 'bill' || t === 'atk' || t === 'hack' || t === 'oom') {
    if (D.off.includes(x)) return;
    const r = D.r[x];
    D.off.push(x);
    if (r[r.length - 1]) {
      snd.tone(520, 0.08, { v: 0.07 });
      tk++;
      if (D.r.every((q, i) => !q[q.length - 1] || D.off.includes(i)))
        good(
          8,
          t === 'bill'
            ? 'cloud: лишнее погашено, финансы выдохнули'
            : t === 'oom'
              ? 'k8s: 3/3 Running. Надолго ли'
              : 'waf: чужие заблокированы',
        );
    } else
      bad(
        15,
        t === 'bill'
          ? 'Это был прод. Ну вот.'
          : t === 'oom'
            ? 'Этот под был здоров. Был.'
            : t === 'hack'
              ? 'Это был обычный пользователь. Он обиделся.'
              : 'Своих заблокировала. Они уже звонят.',
      );
  } else if (t === 'call') {
    D.i === D.at ? good(8, 'meet: «угу» засчитано за экспертное мнение') : bad(8, 'Тебя услышали. Все двенадцать.');
  } else {
    const c = D.r[D.i],
      ok = x === c[2];
    if (!ok) {
      if (c[0].startsWith('door')) {
        s.L = s.R = false;
        snd.noise(0.4, { f: 420, v: 0.6 });
      }
      bad(
        c[2] ? 6 : 20,
        c[2]
          ? 'Это было полезно, но поздно.'
          : c[0].startsWith('door')
            ? 'Двери открылись. Обе.'
            : 'Команда выполнена. Агент говорит спасибо.',
      );
    } else snd.tone(620, 0.08, { v: 0.07 });
    D.i++;
    tk++;
    if (D.i >= D.r.length) good(6, 'agent: я это запомнил');
  }
  draw();
}
function pc() {
  const t = s.inc?.type;
  let h;
  if (!t || !D) {
    h = `<div class="wn tm"><header><span>терминал</span><span>тихо</span></header><div class="in">${logs
      .slice(-13)
      .map((l) => `<div>${l.replace(/^([^:]+:)/, '<s>$1</s>')}</div>`)
      .join('')}<div>дежурная@prod:~$ _</div></div></div>`;
  } else if (t === 'chat')
    h = `<div class="wn"><header><span>Поддержка</span><span>клиент онлайн</span></header><div class="in"><div class="msg"><b>Клиент</b>${D.q}</div>${D.bad.length ? `<div class="msg"><b>Клиент</b>${D.bad.length > 1 ? 'Я ЗАПИСЫВАЮ ЭТОТ РАЗГОВОР' : 'ВЫ СЕЙЧАС СЕРЬЁЗНО???'}</div>` : ''}<span style="margin-top:auto">Твой ответ:</span>${D.o.map((o, i) => `<button data-x="${i}" class="${D.bad.includes(i) ? 'bad' : ''}">${o[0]}</button>`).join('')}</div></div>`;
  else if (t === 'bill')
    h = `<div class="wn"><header><span>Облако, счёт</span><span>месяц</span></header><div class="in"><div class="bl" id="nbl"></div><span>Погаси два, где CPU около нуля</span>${D.r.map((r, i) => `<button class="sv ${D.off.includes(i) ? 'bad' : ''}" data-x="${i}"><span>${r[0]}</span><b>${D.off.includes(i) ? 'stopped' : 'CPU ' + r[1] + '%'}</b><s><i style="width:${Math.max(2, r[1])}%"></i></s></button>`).join('')}</div></div>`;
  else if (t === 'oom')
    h = `<div class="wn"><header><span>kubectl get pods</span><span>упало: ${D.r.filter((r, i) => r[2] && !D.off.includes(i)).length}</span></header><div class="in"><span>Перезапусти те, что упали по памяти</span>${D.r
      .map((r, i) => {
        const o = r[2] && !D.off.includes(i);
        return `<button class="sv ${o ? 'oo' : ''} ${!r[2] && D.off.includes(i) ? 'bad' : ''}" data-x="${i}"><span>${r[0]}</span><b>${o ? 'OOMKilled' : D.off.includes(i) && !r[2] ? 'Terminating' : 'Running'}</b><s><i style="width:${o ? 100 : r[2] ? 34 : r[1]}%"></i></s></button>`;
      })
      .join('')}</div></div>`;
  else if (t === 'hack')
    h = `<div class="wn" style="background:#1b2129;color:#fff"><header><span>Кто стучится на сервер</span><span>чужих: ${D.r.filter((r, i) => r[2] && !D.off.includes(i)).length}</span></header><div class="in"><span>Нажимай на капюшоны</span><div class="hk">${D.r.map((r, i) => `<button data-x="${i}" class="${D.off.includes(i) ? 'bad' : ''}" aria-label="${r[2] ? 'чужой' : 'пользователь'}: ${esc(r[1])}"><svg viewBox="0 0 100 100" aria-hidden="true">${r[2] ? HOOD : USER(r[0])}</svg><small>${esc(r[1])}</small></button>`).join('')}</div></div></div>`;
  else if (t === 'atk')
    h = `<div class="wn tm"><header><span>Запросы, прямо сейчас</span><span>чужих: ${D.r.filter((r, i) => r[2] && !D.off.includes(i)).length}</span></header><div class="in" style="justify-content:flex-start;gap:7px"><span>Нажми, чтобы заблокировать</span>${D.r.map((r, i) => `<button class="rw ${D.off.includes(i) ? 'bad' : ''}" data-x="${i}" style="color:#15181d;grid-template-columns:minmax(0,1fr) auto"><span>${esc(r[0])}</span><u>${D.off.includes(i) ? 'блок' : r[1]}</u></button>`).join('')}</div></div>`;
  else if (t === 'call') {
    const l = D.i < 0 ? 'Подключаемся…' : D.l[D.i],
      w = D.i < 0 ? -1 : D.w[D.i];
    h = `<div class="wn" style="background:#1b2129;color:#fff"><header><span>Созвон про созвоны</span><span>03:00</span></header><div class="in"><div class="cg">${WHO.map((q, i) => `<div class="${i === w ? 'sp' : ''}">${q}</div>`).join('')}</div><div class="sub">${l}</div><div class="two2" style="grid-template-columns:1fr;margin-top:auto"><button class="y" data-x="1">Включить микрофон и сказать «угу»</button></div></div></div>`;
  } else {
    const c = D.r[D.i];
    h = `<div class="wn"><header><span>ИИ-агент</span><span>${D.i + 1} из ${D.r.length}</span></header><div class="in"><div class="msg"><b>Агент</b>${c[1]}</div><div class="cmd">${esc(c[0])}</div><span class="ai1">${s.L ? 'Вижу, ты закрыла левую дверь. Разумно.' : s.R ? 'Правая дверь закрыта. Он всё ещё там?' : 'Я рядом. Я всегда рядом.'}</span><div class="two2" style="margin-top:auto"><button class="n" data-x="0">Запретить</button><button class="y" data-x="1">Разрешить</button></div></div></div>`;
  }
  $('#npc').innerHTML = h;
}
// Экран монитора в комнате показывает тему ночи
const MON = [
  () =>
    `<path d="M122 336h70v18h-70zM196 362h72v18h-72zM122 388h54v18h-54z" fill="#e9e2d6"/><path d="M126 345h52M202 371h50" stroke="#b3162b" stroke-width="4"/>`,
  () =>
    `<text x="195" y="372" text-anchor="middle" font-family="Dela Gothic One,sans-serif" font-size="27" fill="#ff5a4e">$${(8400 + Math.floor(s.t * 37)).toLocaleString('ru-RU')}</text><path d="M124 410l30-6 30-2 30-14 26-6 24-18" stroke="#ff5a4e" stroke-width="4" fill="none"/>`,
  () =>
    `<path d="M126 344h92M126 356h120M126 368h70M126 380h132M126 392h88M126 404h110" stroke="#46c46a" stroke-width="4" stroke-dasharray="16 5 30 5"/><path d="M126 368h70M126 392h88" stroke="#ff5a4e" stroke-width="5"/>`,
  () =>
    `<path d="M120 332h48v40h-48zM171 332h48v40h-48zM222 332h48v40h-48zM120 376h48v40h-48zM171 376h48v40h-48zM222 376h48v40h-48z" fill="#2a4350"/><circle cx="144" cy="350" r="8" fill="#e9e2d6"/><circle cx="195" cy="350" r="8" fill="#e9e2d6"/><circle cx="246" cy="394" r="8" fill="#b3162b"/>`,
  () =>
    `<ellipse cx="195" cy="374" rx="52" ry="30" fill="#e9e2d6"/><circle cx="195" cy="374" r="22" fill="#2b5c8c"/><circle cx="195" cy="374" r="10" fill="#000"/><circle cx="201" cy="367" r="4" fill="#fff"/>`,
];
function draw() {
  const h = Math.floor(s.t / NIGHT.HOUR),
    mi = Math.floor(((s.t / NIGHT.HOUR) % 1) * 6) * 10;
  $('#nclk').textContent = '0' + h + ':' + String(mi).padStart(2, '0');
  const m1 = (t, v) => (v < 30 ? `<b>${t} ${Math.ceil(v)}%</b>` : `${t} ${Math.ceil(v)}%`);
  $('#npw').innerHTML = m1('Заряд', s.pw);
  $('#nup').innerHTML = m1('Прод', s.up);
  const at = (k) => (s.m[k].on ? s.m[k].path[s.m[k].i] : null),
    key = [
      s.L,
      s.R,
      s.cam,
      s.pc,
      s.room,
      at('min'),
      at('jun'),
      s.run > 0 && s.dir,
      Math.floor(s.rage * 3),
      s.pw > 0,
      s.inc?.type,
      tk,
      Math.floor(s.t / 3),
    ].join();
  const bl = $('#nbl');
  if (bl) bl.textContent = '$' + (8400 + Math.floor(s.t * 37)).toLocaleString('ru-RU');
  if (key === drawn) return;
  drawn = key;
  $('#nal').hidden = !s.inc || s.pc;
  if (s.inc) $('#nal').innerHTML = ALERT[s.inc.type] + '<br>Открыть комп';
  $('#np').classList.toggle('call', !!s.inc && !s.pc);
  $('#nmon').innerHTML = MON[s.n]();
  $('#nmon').setAttribute('class', s.inc ? 'hot' : '');
  $('#dL').setAttribute('class', 'dr' + (s.L ? '' : ' up'));
  $('#dR').setAttribute('class', 'dr' + (s.R ? '' : ' up'));
  $$('#nof .mo').forEach((g) =>
    g.classList.toggle(
      'on',
      { min: at('min') === 'L', jun: at('jun') === 'R', legL: s.run > 0 && s.dir === 'L', legR: s.run > 0 && s.dir === 'R' }[g.dataset.m],
    ),
  );
  for (const [id, on] of [
    ['#nl', s.L],
    ['#nr', s.R],
    ['#nc', s.cam],
    ['#np', s.pc],
  ]) {
    $(id).classList.toggle('on', on);
    $(id).setAttribute('aria-pressed', on);
  }
  $('#ncam').hidden = !s.cam;
  $('#npc').hidden = !s.pc;
  if (s.pc) pc();
  if (s.cam) {
    let fg = '';
    if (s.room === 0 && s.c.leg && !(s.run > 0))
      fg += fig(
        'leg',
        ...[
          [150, 230, 0.42],
          [128, 190, 0.62],
          [90, 120, 0.95],
        ][Math.min(2, Math.floor(s.rage * 3))],
      );
    for (const k of ['min', 'jun']) if (at(k) === s.room) fg += fig(k, ...POS[k][s.room]);
    $('#ncam svg').innerHTML =
      `<path fill="#091810" d="M0 0h390v520H0z"/>${BG[s.room]}<g style="filter:grayscale(.7) brightness(.85)">${fg}</g><path fill="#1d7a40" opacity=".16" d="M0 0h390v520H0z"/>`;
    $('.nm', $('#ncam')).textContent = NIGHT.ROOMS[s.room];
    $('#nmap').innerHTML = NIGHT.ROOMS.map((r, i) => `<button data-room="${i}" aria-pressed="${i === s.room}">${r}</button>`).join('');
  }
}
function stat() {
  const c = $('#nst'),
    x = c.getContext('2d'),
    im = x.createImageData(98, 130);
  for (let i = 0; i < im.data.length; i += 4) {
    im.data[i] = im.data[i + 1] = im.data[i + 2] = Math.random() * 255;
    im.data[i + 3] = 255;
  }
  x.putImageData(im, 0, 0);
}
function loop(n) {
  if (!s) return;
  const dt = Math.min(0.1, (n - tl) / 1000);
  tl = n;
  NIGHT.step(s, dt);
  for (const e of s.ev.splice(0)) EV[e]?.();
  if (s.inc?.type === 'call' && D) {
    const i = Math.floor((s.inc.t - 1.2) / 3);
    if (i !== D.i) {
      D.i = i;
      tk++;
      if (i >= 0 && i < 5)
        for (let q = 0; q < 5; q++) snd.tone((i === D.at ? 300 : 170) + rnd(60), 0.09, { at: q * 0.13, type: 'triangle', v: 0.09 });
      if (i >= 5) {
        bad(14, '«Дежурная молчит. Запишем как согласие».');
        s.inc = null;
        s.ni = s.c.ev;
        D = null;
      }
    }
  }
  if (n - lastL > 1900) {
    lastL = n;
    logs.push(pickOf(LOG[s.n]));
    if (s.pc && !s.inc) tk++;
  }
  if (s.inc && n - lastB > 1300) {
    lastB = n;
    snd.tone(880, 0.1, { type: 'square', v: 0.035 });
  }
  draw();
  if (s.cam && n - lastTick > 70) {
    lastTick = n;
    stat();
  }
  if (s.dead) return die(s.dead);
  if (s.won) return win();
  raf = requestAnimationFrame(loop);
}
function die(k) {
  stopLoop();
  store.set('night.soft', store.get('night.soft', 0) + 1);
  const f = k === 'bat' ? pickOf(['min', 'leg']) : k,
    d = DEAD[k],
    j = $('#njs'),
    me = s,
    v = shift(night, s.t / (NIGHT.HOUR * 6));
  track('end', 'night', v);
  const after = () => {
    if (s !== me || nav.cur !== 'night') return;
    j.hidden = true;
    menu(d[0], `${versus('night', v)}<p>${d[1]}</p><p style="color:#a79fb0">${d[2]} Следующая попытка будет чуть мягче.</p>`, [
      ['Ещё раз: ночь ' + (night + 1), begin],
      [CALL, (e) => invite('night', v, e.currentTarget), 1],
      ['Выйти в меню', title, 1],
    ]);
  };
  if (k === 'prod') {
    j.className = 'err';
    j.innerHTML = '<div><h2>502 Bad Gateway</h2><hr><p>nginx</p></div>';
    j.hidden = false;
    snd.tone(120, 1.6, { type: 'square', v: 0.07 });
    return void setTimeout(after, 2200);
  }
  j.className = opt.js ? '' : 'calm';
  j.innerHTML = `<svg viewBox="${f === 'leg' ? '20 10 180 180' : '40 20 140 160'}" aria-hidden="true">${FIG[f]}</svg>`;
  j.hidden = false;
  if (opt.js) {
    for (const f of [180, 233, 311, 467, 622]) snd.tone(f, 0.95, { type: 'sawtooth', v: 0.16, to: f * 1.6 });
    snd.noise(1, { ft: 'highpass', f: 1200, v: 0.5 });
    try {
      navigator.vibrate?.([200, 40, 300]);
    } catch {
      /* не критично */
    }
  } else snd.tone(90, 1, { v: 0.2 });
  setTimeout(after, opt.js ? 1050 : 1400);
}
function win() {
  stopLoop();
  [523, 659, 784, 1047].forEach((f, i) => snd.tone(f, 0.9, { at: i * 0.28, v: 0.12 }));
  const done = night + 1,
    v = shift(night, 1),
    call = [CALL, (e) => invite('night', v, e.currentTarget), 1];
  track('end', 'night', v);
  store.set('night.max', Math.max(done, store.get('night.max', 0)));
  if (done === 5) {
    night = 0;
    store.set('night.n', 0);
    store.set('night.soft', 0);
    return menu(
      '06:00. Смена сдана',
      `${versus('night', v)}<p>Ты выходишь на улицу. Светло. Телефон вибрирует, это рабочий чат:</p><div class="note">Всем привет! Нашу дежурную с сегодняшнего дня заменяет ИИ-агент. Он уже изучил её стиль.\n\n<b>Дежурная</b>: угу</div><p>Ты этого не писала.</p>${thankButton('night')}`,
      [['В меню', title], call],
    );
  }
  night = done;
  store.set('night.n', night);
  store.set('night.soft', 0);
  menu(
    '06:00',
    `${versus('night', v)}<p>${['Клиент наконец написал «спасибо». В 05:58. Но чат показывает, что он был офлайн всю ночь.', 'Серверы погашены, счёт замер. В списке остался один, который ты не создавала. Называется твоим именем. Нагрузка 100%.', 'Атака отбита. Адрес атакующего нашли быстро. Это была переговорка.', 'Созвон закончился. Пропуск на входе показал, что из офиса вышли двое.'][done - 1]}</p>${thankButton('night')}`,
    [['Дальше: ночь ' + (night + 1), () => note(night)], call, ['В меню', title, 1]],
  );
}
const door = (k) => {
    if (!s || s.pw <= 0) return;
    s[k] = !s[k];
    snd.noise(0.22, { f: 420, v: 0.5, pan: k === 'L' ? -0.8 : 0.8 });
  },
  tab = (k) => {
    if (!(s?.pw > 0)) return;
    const v = !s[k];
    s.cam = s.pc = false;
    s[k] = v;
    snd.noise(0.1, { ft: 'highpass', f: 2000, v: 0.12 });
  };
$('#nl').onclick = () => door('L');
$('#nr').onclick = () => door('R');
$('#nc').onclick = () => tab('cam');
$('#np').onclick = () => tab('pc');
$('#nal').onclick = () => tab('pc');
$('#npc').addEventListener('click', pcClick);
$('#nmap').onclick = (e) => {
  const b = e.target.closest('[data-room]');
  if (b) {
    s.room = +b.dataset.room;
    snd.noise(0.07, { ft: 'highpass', f: 2500, v: 0.1 });
  }
};
addEventListener('keydown', (e) => {
  if (nav.cur !== 'night' || $('#ng').hidden) return;
  if (e.key === 'ArrowLeft') door('L');
  if (e.key === 'ArrowRight') door('R');
  if (e.key === 'ArrowUp') tab('cam');
  if (e.key === 'ArrowDown') tab('pc');
});
export const mount = () => {
  night = store.get('night.n', 0);
  title();
};
export const leave = () => {
  stopLoop();
  s = null;
  snd.on = true;
  $('#njs').hidden = true;
};
/** Для тестов в браузере. */
export const lab = {
  set(f) {
    f(s);
    draw();
  },
  inc(t) {
    s.inc = { type: t, t: 1.3 };
    deal();
    draw();
  },
  begin(n) {
    night = n;
    begin();
  },
  get d() {
    return D;
  },
};
