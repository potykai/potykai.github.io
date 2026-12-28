// «Кот-детектив»: чёрно-белый Стамбул, три ночи и синяя бусина
import { snd } from '../../core/sound.js';
import { createStage, tick, hit } from './stage.js';
import { NOIR } from './ends.js';
import { cat, catG } from '../../shared/cat-svg.js';
import { BG, palette, bucket, crate, weather } from '../cats/backdrops.js';
import { man } from '../cats/people.js';
import { meow, sfx } from '../cats/audio.js';

const F = 392;
const c = (i, x, mood, s, o = {}) => catG(i, mood, x, F - (o.up || 0) - 113 * s, s, o);
const bead = (x, y, r = 7) =>
  `<g transform="translate(${x} ${y}) scale(${r / 7})"><circle r="7" fill="#1d6fe0"/><circle r="4.4" fill="#fff"/><circle r="2.3" fill="#10131f"/></g>`;
/** Сажа и её двойник: единственный цвет в кадре, глаза и бусина. */
const blk = (x, o = {}, s = 1.45) => {
  const y = F - (o.up || 0) - 113 * s;
  return c(1, x, 0, s, o) + (o.pose === 'walk' ? bead(x + 92 * s, y + 67 * s, 6) : bead(x + 50 * s, y + 71 * s, 6));
};
const gull = (x, y, s) =>
  `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-6 44v22M8 44v22M-14 66h12M2 66h12" stroke="#d98a2a" stroke-width="4"/><path d="M-40 26C-30-4 6-14 24-6c8-24 40-22 40 2 0 26-22 52-58 52-24 0-44-8-46-22z" fill="#f4f4f4"/><path d="M-52 34C-30 0 0-2 16 10 2 34-26 40-52 34z" fill="#8f97a3"/><path d="M62-6l24 8-24 6z" fill="#e8a02a"/><circle cx="50" cy="-8" r="3.4"/><path d="M42-16l14 3" stroke="#222" stroke-width="3"/></g>`;
const kids = (x) =>
  [0, 1, 2, 3]
    .map((i) => c([3, 0, 5, 1][i], x + i * 36, i % 2, 0.55, { kit: 1, up: -14 + (i % 2) * 6, pose: i === 2 ? 'loaf' : 'sit' }))
    .join('');
const bowl = (x, y, full) =>
  `<path d="M${x - 24} ${y}h48l-7 17q-17 5-34 0z" fill="#b8bcc4"/><ellipse cx="${x}" cy="${y}" rx="24" ry="6" fill="#e9ebef"/><ellipse cx="${x}" cy="${y + 1}" rx="18" ry="3.6" fill="${full ? '#6a6f7a' : '#a4a9b3'}"/>`;
const hook =
  '<path d="M352 392V278q0-14-14-14h-24" stroke="#565b66" stroke-width="8" fill="none"/><path d="M314 264v16q0 11-10 11t-10-9" stroke="#e9ebef" stroke-width="6" fill="none"/>';
const ring = (S) =>
  S.map(
    ([x, y], i) =>
      `<g class="spot" data-s="${i}" transform="translate(${x} ${y})"><circle r="34" fill="#000" opacity="0"/><circle class="ring" r="17"/></g>`,
  ).join('');
const fog = (y, o, d) =>
  `<g class="fog" style="animation-delay:-${d}s" fill="#c9ced8" opacity="${o}"><ellipse cx="80" cy="${y}" rx="150" ry="26"/><ellipse cx="300" cy="${y + 14}" rx="170" ry="30"/></g>`;
const scene = (bg, people, me, w = '', time = 'night') =>
  `<svg viewBox="0 0 390 420" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><g class="bw">${BG[bg](palette(0, time))}<path d="M0 0h390v420H0z" fill="#0a0a14" opacity="${time === 'night' ? 0.42 : 0.08}"/>${people}</g><g>${me}</g>${w === 'fog' ? fog(300, 0.2, 0) + fog(388, 0.32, 5) : w ? `<g class="bw">${weather(w)}</g>` : ''}<path d="M0 0h390v420H0z" fill="url(#ngv)"/><defs><radialGradient id="ngv" cx=".5" cy=".55" r=".75"><stop offset=".55" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".75"/></radialGradient></defs></svg>`;
const dream = (extra) =>
  `<svg viewBox="0 0 390 420" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><path fill="#0b0c12" d="M0 0h390v420H0z"/>${fog(330, 0.16, 0)}<g class="ghost">${c(2, 110, 0, 1.7, { up: 20 })}</g>${extra}${fog(392, 0.3, 4)}${fog(250, 0.08, 7)}</svg>`;
const PASHA = { ear: 1, scar: 1 };
const hasan = man('hasan', 236, 128, 1.62);
const white = (x, o = {}, s = 1.3) =>
  c(2, x, 0, s, { pose: 'loaf', ...o }) +
  `<path d="M${x + 38 * s} ${F - (o.up || 0) - 20 * s}q${14 * s} ${8 * s} ${28 * s} 0" stroke="#c81e2c" stroke-width="3" fill="none"/>` +
  bead(x + 52 * s, F - (o.up || 0) - 15 * s, 6);
const SHOT = {
  start: () => scene('bridge', hasan, blk(20), 'rain'),
  neck: () =>
    `<svg viewBox="0 0 390 420" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><path fill="#0b0c12" d="M0 0h390v420H0z"/>${blk(10, { up: -150 }, 3.7)}</svg>`,
  crime: () =>
    scene(
      'bridge',
      hook + crate(196, 350, 84, 44) + bucket(316, 396, 0),
      blk(6, { pose: 'walk' }, 1.25) + `<g class="glint">${bead(240, 402, 8)}</g>`,
      'rain',
    ),
  hasan: () => scene('bridge', hasan, blk(20), 'rain'),
  bowls: () =>
    scene(
      'bridge',
      hasan +
        `<g transform="rotate(8 300 330)"><path d="M284 306h34v40h-34z" fill="#fff"/><path d="M290 312h22v22h-22z" fill="#8d929c"/><circle cx="301" cy="323" r="7" fill="#fff"/></g>` +
        bowl(60, 388, 1) +
        bowl(150, 388, 0),
      blk(-60, {}, 1.2),
    ),
  bins: () => scene('balat', c(3, 214, 0, 1.55, PASHA), blk(20), 'rain'),
  bins2: () => scene('balat', c(3, 224, 2, 1.35, PASHA), blk(20), 'rain'),
  cafe: () => scene('cafe', c(0, 214, 1, 1.5), blk(30)),
  roof: () => scene('roof', gull(270, 300, 1.35), blk(40)),
  stake: () => scene('bridge', hook + bucket(270, 396, 3), blk(20), 'fog'),
  paws: () =>
    `<svg viewBox="0 0 390 420" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><path fill="#1c1e25" d="M0 0h390v420H0z"/><path fill="#3a3d46" d="M0 330h390v90H0z"/><path d="M-10 0h410v120Q195 190-10 120z" fill="#07080c"/>${[60, 110, 230, 278].map((x, i) => `<g transform="translate(${x} 0)"><path d="M0 120h28v212H0z" fill="${i < 2 ? '#8d9196' : '#101116'}"/><ellipse cx="14" cy="336" rx="22" ry="12" fill="${i < 2 ? '#b9bcbf' : '#101116'}"/></g>`).join('')}<path d="M160 230h44l-6 104h-32z" fill="#d9dce2"/></svg>`,
  above: () =>
    scene('street', bucket(200, 396, 3) + c(3, 236, 0, 0.8, { ...PASHA, pose: 'walk' }), c(1, 96, 0, 0.8, { pose: 'walk' }), 'fog'),
  inside: () =>
    '<svg viewBox="0 0 390 420" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><path fill="#050608" d="M0 0h390v420H0z"/><ellipse cx="195" cy="150" rx="150" ry="58" fill="#30343e"/><path d="M330 60l-22 60" stroke="#9aa0ac" stroke-width="7"/><g fill="#d9c43a"><path d="M112 300q26-34 56 0-28 24-56 0zM222 300q28-34 56 0-28 24-56 0z"/></g><ellipse cx="141" cy="299" rx="8" ry="13"/><ellipse cx="249" cy="299" rx="8" ry="13"/><path d="M40 380c30-26 70-26 96 0l22-16v36l-22-14c-28 24-70 20-96-6zM210 396c30-26 70-26 96 0l22-16v36l-22-14c-28 24-70 20-96-6z" fill="#5a606c"/></svg>',
  double: () => scene('bridge', '', blk(8) + `<g transform="translate(390 0) scale(-1 1)">${blk(8, { scar: 1 })}</g>`, 'fog'),
  arch: () => scene('street', '', `<g class="ghost">${blk(210, { pose: 'walk', scar: 1 }, 1)}</g>` + blk(-40, { pose: 'walk' }), 'fog'),
  dream: () => dream(''),
  dream2: () => dream(`<g class="glint">${[0, 1, 2].map((i) => bead(130 + i * 62, 380, 13)).join('')}</g>`),
  shawl: () =>
    scene(
      'bridge',
      hook +
        bucket(214, 396, 3) +
        '<path d="M262 396q-6-30 24-32 40-4 60 12 16 18-2 22z" fill="#7a7f8a"/><path d="M270 384l70 6M284 368l44 24M320 366l-40 28" stroke="#c9ced8" stroke-width="3"/>',
      blk(20),
    ),
  yard: () =>
    scene('yard', c(3, 104, 0, 1.05, { ...PASHA, up: 34 }) + kids(210), white(196, { up: 34 }, 1.25) + blk(-46, {}, 1.35), 'rain'),
  sister: () => scene('yard', kids(230), white(210, { up: 34 }, 1.25) + blk(-30, {}, 1.3) + blk(94, { scar: 1 }, 1.3), ''),
  judge: () => scene('bridge', hasan, blk(20), '', 'dusk'),
};
const NIGHT = ['', 'Ночь первая', 'Ночь вторая', 'Ночь третья'];
const PLACE = {
  balat: 'Балат, банда Паши',
  cafe: 'Кафе, рыжий с усами',
  roof: 'Крыша, чайка Марта',
  hasan: 'Мост, присмотреться к Хасану',
  balat2: 'Балат, ещё раз к Паше',
};
/** Что можно не успеть узнать: вопрос, где искать, чем открывается. */
const RIDDLES = [
  ['Чьи это бусины?', 'Не спеши называть вора. Ответ приходит на третью ночь.', ['pay']],
  ['Кто вторая, чёрная?', 'Во вторую ночь она стоит прямо напротив. Паша тоже кое-что знает.', ['kids', 'sis']],
  ['Почему ведро стоит на земле?', 'Во вторую ночь присмотрись к самому Хасану.', ['bowl', 'told']],
  ['Кого звали Инджи?', 'Поищи фотографию. Или спроси чайку про бусину.', ['white']],
];
/** Короткий мотив бусины. */
const motif = () => [880, 831, 659, 622].forEach((f, i) => snd.tone(f, 0.7, { v: 0.05, at: i * 0.28, type: 'triangle' }));

function play({ app, $, finish }) {
  let night = 1,
    left = 0,
    typing = 0;
  const K = new Set(),
    been = new Set();
  app.className = 'det noi';
  app.innerHTML = '<div id="sc"></div><div class="tx"><div id="st"></div><p id="say"></p><div id="op"></div></div>';
  const stat = () =>
    ($('#st').innerHTML = NIGHT[night] + '<i class="bead"></i>'.repeat(1 + K.has('bead') + (night > 1 && K.has('second'))));
  function tell(shot, text, opts, keep) {
    if (shot) $('#sc').innerHTML = SHOT[shot]();
    if (!keep) $('#sc').onclick = null;
    stat();
    const el = $('#say'),
      op = $('#op'),
      id = ++typing;
    let i = 0;
    op.className = 'hush';
    op.innerHTML = opts.map((o, j) => `<button data-o="${j}">${o[0]}</button>`).join('');
    op.onclick = (e) => {
      const b = e.target.closest('button');
      if (!b) return;
      e.stopPropagation();
      tick();
      opts[b.dataset.o][1]();
    };
    const done = () => {
      typing++;
      el.textContent = text;
      op.className = '';
    };
    // место под текст и кнопки занято сразу, картинка не прыгает
    const go = () => {
      if (id !== typing || !el.isConnected) return;
      i += 2;
      el.innerHTML = `${text.slice(0, i)}<i>${text.slice(i)}</i>`;
      if (i % 6 === 0) snd.noise(0.02, { ft: 'highpass', f: 2500, v: 0.02 });
      if (i >= text.length) return done();
      setTimeout(go, 26);
    };
    app.onclick = () => app.classList.contains('noi') && id === typing && i > 4 && done();
    go();
  }
  /** Осмотр: тыкаешь в отмеченные места, пока не увидишь все. */
  function look(shot, text, spots, next) {
    const was = new Set();
    tell(shot, text, [], 1);
    const sc = $('#sc');
    $('svg', sc).insertAdjacentHTML('beforeend', ring(spots));
    sc.onclick = (e) => {
      const g = e.target.closest('.spot');
      if (!g) return;
      e.stopPropagation();
      const [, , t, k, f] = spots[g.dataset.s];
      was.add(g.dataset.s);
      g.classList.add('done');
      tick();
      if (k) K.add(k);
      f?.();
      tell(null, t, was.size === spots.length ? [['Дальше', next]] : [], 1);
    };
  }
  const say = (t, next, shot = null) => tell(shot, t, [['Дальше', next]]);

  // ---- ночь первая
  const intro = () =>
    tell(
      'start',
      'Четвёртый час ночи. Дождь. У рыбака Хасана третий раз пропадает ведро ставриды. Он нанял меня. Меня зовут Сажа, беру сардинами.',
      [
        [
          'Взяться за дело',
          () => (
            meow('ask'),
            tell('neck', 'На шее у меня синяя бусина. Откуда она, не знаю. Она со мной дольше, чем я себя помню.', [
              ['Осмотреть мост', crime],
            ])
          ),
        ],
      ],
    );
  const crime = () =>
    look(
      'crime',
      'Место преступления. Дождь смывает следы, у меня минута. Посмотрю на всё, что светится.',
      [
        [316, 372, 'Ведро пустое. Ни одной чешуйки мимо. Так аккуратно не воруют.'],
        [306, 282, 'Крюк. Хасан всегда вешает ведро на него. Сегодня оно стояло на земле. Третий раз подряд.', 'low'],
        [240, 400, 'Бусина. Синяя. Лежит ровно там, где было ведро. Точно такая же, как у меня на шее.', 'bead', motif],
      ],
      () =>
        tell('hasan', '«Нашла что-нибудь?» спрашивает Хасан.', [
          [
            'Показать бусину',
            () =>
              say('«Третья, — говорит он. — Каждый раз оставляют». И достаёт из кармана ещё две. Рука у него дрожит. Не от холода.', city),
          ],
          ['Соврать, что ничего', () => say('«Чешую», говорю я. Он кивает. Но смотрит не в глаза. Он смотрит на мою шею.', city)],
        ]),
    );
  const city = () => ((left = 2), map('Город спит. До рассвета успею в два места.'));
  function map(t) {
    if (!left) return night === 1 ? dawn1() : dawn2();
    const list = (night === 1 ? ['balat', 'cafe', 'roof'] : ['hasan', 'balat2', 'cafe', 'roof']).filter((k) => !been.has(k));
    tell(
      null,
      t || 'Успею ещё в одно место.',
      list.map((k) => [PLACE[k], () => (been.add(k), left--, V[k]())]),
    );
  }
  const nx = () => map();
  const V = {
    balat: () => {
      meow('mad');
      tell('bins', 'Паша. Полтора уха, весь район. Увидел мою бусину и замолчал на полуслове.', [
        [
          '«Где рыба, Паша?»',
          () => say('«Серый был, один, я его не знаю». Серый здесь только он. И про рыбу он ответил слишком быстро.', nx),
        ],
        [
          'Показать вторую бусину',
          () => (
            K.add('yard'),
            motif(),
            say('«Выбрось, — говорит он тихо. — И не ходи за мечеть». Я туда и не собиралась. До этой минуты.', nx)
          ),
        ],
      ]);
    },
    cafe: () => {
      meow('short');
      tell('cafe', 'Рыжий. Сытый, гладкий, на усах чешуя. «Я всю ночь спал. Спроси кого хочешь».', [
        [
          'Понюхать усы',
          () => (K.add('clean'), say('Лосось. А у Хасана пропала ставрида. Рыжий врёт, но про своё: он ворует у хозяйки.', nx)),
        ],
        [
          'Спросить, кого он видел',
          () => (
            K.add('double'),
            hit(),
            say(
              night === 1
                ? '«Тебя и видел. Чёрная, глаза жёлтые, тащит ведро к Балату». Я в это время спала. Кажется.'
                : '«Опять тебя. Ты что, раздвоилась?» Он смеётся. Я нет.',
              nx,
            )
          ),
        ],
      ]);
    },
    roof: () => {
      sfx.gull();
      tell('roof', 'Чайка Марта. Видит весь город сверху. За каждое слово берёт рыбой.', [
        [
          'Пообещать ей долю',
          () => (
            K.add('debt'),
            K.add('double'),
            say('«Их двое. Один серый. А вторая…» Она смотрит на меня одним глазом. «Смешно, что спрашиваешь именно ты».', nx)
          ),
        ],
        [
          'Спросить про бусину',
          () => (
            K.add('white'),
            motif(),
            say('«Такие носила белая. Один глаз голубой, другой жёлтый. Жила на мосту у старика. Весной ушла и не вернулась».', nx)
          ),
        ],
      ]);
    },
    hasan: () =>
      look(
        'bowls',
        'Хасан ловит дальше. Для ограбленного он слишком спокоен. Смотрю внимательнее.',
        [
          [150, 384, 'Две миски. Одна моя. Вторая пустая и чистая. Её моют каждый день, и каждый день никто не приходит.', 'bowl'],
          [301, 326, 'Из кармана торчит фотография. Белая кошка с разными глазами. На обороте одно слово: «Инджи».', 'white', motif],
          [330, 226, 'Он не злится на вора. Совсем. Он смотрит в темноту так, как смотрят на дверь.', 'calm'],
        ],
        nx,
      ),
    balat2: () =>
      tell('bins2', 'Паша один. Рёбра наружу. Вор, который каждую ночь уносит полное ведро, а сам голодный.', [
        [
          '«Кто она, вторая?»',
          () => (
            K.add('sis'),
            say('«Она тебя искала. Всю прошлую весну. Потом перестала». Паша отворачивается. Паша, который не отворачивается никогда.', nx)
          ),
        ],
        [
          '«Для кого рыба?»',
          () => (K.add('yard'), say('«Для той, кто сама уже не дойдёт. Больше не спрашивай. Захочешь, сходишь и увидишь».', nx)),
        ],
      ]),
  };
  const early = (t, next) => [
    [t, next],
    ['Назвать Хасану имя вора сейчас', judge],
  ];
  const dawn1 = () =>
    tell(
      'dream',
      'Под утро мне снится белая кошка в тумане. Она зовёт меня. Не Сажей. Каким-то другим именем, и я на него оборачиваюсь.',
      early('Проснуться. Ждать следующей ночи', () => ((night = 2), stake())),
    );

  // ---- ночь вторая
  const stake = () =>
    tell('stake', 'Туман. Хасан ставит новое ведро. Опять на землю, мимо крюка. Я сажусь в засаду. Где?', [
      ['Под перевёрнутой лодкой', () => say('Видно только лапы. Две серые, тяжёлые. Две чёрные. Ступают точно как мои.', seen, 'paws')],
      [
        'На фонаре',
        () => say('Сверху видно всё, кроме лиц. Серый тянет за ручку, чёрная толкает сзади. Молча, как давно привыкли.', seen, 'above'),
      ],
      [
        'Прямо в ведре',
        () =>
          say(
            'Темно и ставрида. Меня поднимают и несут. «Тяжёлое сегодня», говорит голос Паши. Второй голос смеётся. Это мой голос.',
            seen,
            'inside',
          ),
      ],
    ]);
  const seen = () => {
    K.add('double');
    K.add('second');
    hit();
    tell('double', 'Она оборачивается. Чёрная. Жёлтые глаза. Синяя бусина на шее. Это я. Только у неё шрам, которого у меня нет.', [
      [
        '«Ты кто?»',
        () => (
          K.add('name'),
          after('«Тень, — отвечает она. — А ты, значит, живая». И пропадает раньше, чем я успеваю спросить, почему это её удивило.')
        ),
      ],
      [
        'Молча пойти за ней',
        () => (K.add('yard'), after('Три поворота, арка, запах молока и лекарств. За мечетью я её теряю. Но место запомнила.', 'arch')),
      ],
    ]);
  };
  const after = (t, shot) =>
    say(t, () => ((left = 2), map('Возвращаюсь на мост. Ведра нет, на его месте новая бусина. До рассвета два места.')), shot);
  const dawn2 = () => {
    motif();
    tell(
      'dream2',
      'Снова тот же сон. Белая кошка катает лапой синие бусины. Одну вешает на шею мне. Вторую кому-то рядом со мной, такому же чёрному.',
      early('Проснуться. Осталась одна ночь', () => ((night = 3), last())),
    );
  };

  // ---- ночь третья
  const last = () =>
    tell('shawl', 'Ведро снова на земле. Рядом Хасан положил старый шерстяной платок. Рыбе платок не нужен.', [
      [K.has('yard') ? 'Идти во двор за мечетью' : 'Идти по запаху ставриды', yard],
      ['Хватит. Я знаю, кто вор', judge],
    ]);
  const yard = () => {
    K.add('kids');
    look(
      'yard',
      'Двор за мечетью. Паша чистит рыбу четырём мокрым котятам и сам не ест. А рядом лежит она. Белая.',
      [
        [262, 344, 'Красная нитка. Когда-то на ней было семь бусин. Осталась одна. За каждое ведро она платила.', 'pay', motif],
        [262, 294, 'Один глаз голубой, другой жёлтый. Жёлтый я уже видела. В лужах, когда смотрю вниз.', 'eye'],
        [
          342,
          366,
          'Один из котят чёрный. Он кусает меня за хвост так, будто имеет на это право. Кажется, имеет.',
          'kit',
          () => meow('kit'),
        ],
      ],
      () =>
        tell(
          'sister',
          'Тень садится рядом. «Мама болеет с весны. Не хочет, чтобы старик её такой видел. Потому и платит. Чтобы не просить».',
          [
            [
              '«Он ставит ведро на землю. Нарочно»',
              () => (
                K.add('told'),
                say(
                  'Белая кошка поднимает голову. «Мимо крюка?» — «Мимо крюка». Она долго молчит. «Вот старый дурак», — говорит она совсем не сердито.',
                  judge,
                )
              ),
            ],
            [
              'Молча лечь рядом',
              () => (K.add('lay'), say('Она пахнет ставридой и чем-то, что я знала раньше собственного имени. Дождь кончается.', judge)),
            ],
          ],
        ),
    );
  };

  function judge() {
    const kin = K.has('kids');
    const o = kin
      ? [
          ['«Идём. Она недалеко»', () => end('home')],
          ['«Никто. Рыба сама уплыла»', () => end('quiet')],
          ['«Это была я»', () => end('me')],
          ['«Паша. Серый, с рваным ухом»', () => end('pasha')],
        ]
      : [
          ['«Паша. Серый, с рваным ухом»', () => end('pasha')],
          ['«Чайка Марта»', () => end('gull')],
          ['«Рыжий из кафе»', () => end('ginger')],
          ...(K.has('double') ? [['«Чёрная, глаза жёлтые. Похоже, я»', () => end('me')]] : []),
          ['Сначала к Паше. За своей долей', () => end('share')],
        ];
    tell('judge', 'Рассвет. Хасан сматывает удочку и не смотрит на меня. «Ну что, сыщик? Кто?»', o);
  }
  function end(k) {
    const kin = K.has('kids');
    const E = {
      home: [
        `<div class="bloom">${scene('yard', man('hasan', 226, 128, 1.62) + c(3, 330, 1, 0.8, { ...PASHA, up: -6 }), white(120, { up: 6 }, 1.15) + blk(-26, {}, 1.2) + c(1, 236, 1, 0.55, { kit: 1, up: -14 }), '', 'day')}</div>`,
        [
          'Хасан идёт за мной и впервые за сорок лет забывает на мосту удочку.',
          'Она видит его и пытается встать. Он снимает шапку, садится прямо в лужу и молчит. Она тоже.',
          'Утром на мосту восемь мисок. Моя третья слева. Паша делает вид, что зашёл случайно.',
          'И город, оказывается, цветной.',
        ],
      ],
      quiet: [
        scene('bridge', hook + bucket(214, 396, 3) + bowl(290, 384, 1), blk(20), '', 'dusk'),
        [
          '«Уплыла, говоришь». Хасан долго смотрит на мою бусину. «Бывает».',
          'И ставит на землю ещё одно ведро. Мимо крюка.',
          K.has('told')
            ? 'Ночью платок с моста исчезает. А утром вторая миска пуста. Кто-то приходил сам.'
            : 'Он всё понял. Она тоже. Встретятся, когда смогут. К весне, наверное.',
        ],
      ],
      me: [
        scene('bridge', hasan, blk(20), '', 'dusk'),
        [
          '«Врёшь, — говорит Хасан и чешет меня за ухом. — У той шрам».',
          'Он знал. Все эти ночи он не спал и смотрел, как они уносят ведро.',
          kin
            ? '«Покажешь дорогу, когда она разрешит?» Я киваю. Сыщики умеют ждать.'
            : '«А бусину береги. Их было семь». Откуда он знает, сколько их было, я спросить не успела.',
        ],
      ],
      pasha: [
        scene('balat', '', blk(120), 'rain'),
        [
          'Хасан кивает и отсыпает мне пять сардин. Честно заработала.',
          'Пашу в Балате больше не видели. Вёдра больше не пропадают.',
          kin
            ? 'Во двор за мечетью рыбу теперь носит одна Тень. Со мной она не здоровается.'
            : 'Только ведро каждое утро стоит на мосту полное. И Хасан смотрит на него так, будто ждал совсем не этого.',
        ],
      ],
      gull: [
        scene('pier', gull(260, 250, 1.5), blk(30), '', 'dusk'),
        [
          'Чайку гонят с моста всем рынком. Она орёт моё имя.',
          'К вечеру пропадает мой ужин. И завтрак. И миска.' + (K.has('debt') ? ' «Долю я запомнила», доносится сверху.' : ''),
          'В гнезде у неё нашли чайную ложку, серёжку и чей-то ключ. Ни одной бусины.',
        ],
      ],
      ginger: [
        scene('street', c(0, 214, 2, 1.4), blk(20), 'rain'),
        [
          'Рыжего выставляют из кафе под дождь.' +
            (K.has('clean') ? ' На усах у него был лосось. Я знала. И всё равно сказала.' : ' Он не понимает за что. Почти.'),
          'Через ночь ведро пропадает снова.',
          'На его месте лежит синяя бусина.',
        ],
      ],
      share: [
        scene('roof', c(3, 250, 0, 1.2, PASHA), blk(60, { fish: 1 }), '', 'night'),
        [
          'Паша отдаёт половину. «Она говорила, что ты придёшь. Не говорила, что за этим».',
          'Рыба вкусная. Кто «она», я не спросила.',
          'Ночью мне снова снится белая кошка. Она смотрит на меня и больше не зовёт.',
        ],
      ],
    }[k];
    finish(k, E[0], E[1], { missed: RIDDLES.filter((q) => !q[2].some((x) => K.has(x))).map((q) => [q[0], q[1]]) });
  }
  intro();
}

export const createNoir = () =>
  createStage(
    'noir',
    NOIR,
    {
      title: 'Кот-детектив',
      text: 'Три ночи в Стамбуле. Кто-то уносит рыбу и оставляет синюю бусину. Точно такую же носит сыщик.',
      go: 'Взять дело',
      art: () => cat(1),
    },
    play,
  );
