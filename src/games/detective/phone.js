// «Чужой телефон»: телефон на весь экран. Каждая новая находка приближает того, кто ищет
import { snd } from '../../core/sound.js';
import { createStage, tick } from './stage.js';
import { PHONE } from './ends.js';

const START = 26;
const ICON = {
  sms: ['Сообщения', '#2fb45a', '<path d="M8 12h28v18H20l-7 7v-7H8z" fill="#fff"/>'],
  pic: ['Фото', '#f4f4f6', '<circle cx="22" cy="14" r="6" fill="#f2a53a"/><path d="M6 34l10-13 8 9 5-6 9 10z" fill="#3a86c8"/>'],
  note: ['Заметки', '#ffd84d', '<path d="M11 14h22M11 22h22M11 30h14" stroke="#6b5200" stroke-width="3" stroke-linecap="round"/>'],
  map: [
    'Карта',
    '#e6efe0',
    '<path d="M8 34L20 12l8 12 8-14" stroke="#4a86d8" stroke-width="4" fill="none"/><circle cx="20" cy="12" r="5" fill="#e0402e"/>',
  ],
  web: [
    'Поиск',
    '#f4f4f6',
    '<circle cx="19" cy="19" r="10" fill="none" stroke="#4a86d8" stroke-width="5"/><path d="M27 27l9 9" stroke="#e0402e" stroke-width="6" stroke-linecap="round"/>',
  ],
  tel: ['Телефон', '#2fb45a', '<path d="M12 10l6-2 4 8-4 4c2 4 4 6 8 8l4-4 7 5-2 6c-14 3-26-11-23-25z" fill="#fff"/>'],
  rec: [
    'Диктофон',
    '#1c1c20',
    '<path d="M8 22h3M14 16v12M20 10v24M26 15v14M32 19v6M37 22h1" stroke="#ff5a4a" stroke-width="3" stroke-linecap="round"/>',
  ],
};
const NAME = {
  artem: 'Артём',
  mama: 'Мама (новый номер)',
  liza: 'Лиза',
  neigh: 'Дом 14, подъезд 2',
  mom: 'Мама ❤️',
  taxi: 'Такси',
  bank: 'Служба безопасности',
  owl: 'Сова, испанский',
};
/** Пять вопросов дела: чем открывается, ответ, где искать. */
const CASE = [
  [
    'Что с мамой Ники?',
    ['nyear', 'pmom', 'cmom'],
    'Она умерла год назад, 28 декабря. Ника до сих пор пишет ей в старый чат.',
    'Ответ был в сообщениях, в старом чате «Мама ❤️».',
  ],
  [
    'Кто пишет с «нового номера мамы»?',
    ['man', 'm3'],
    'Артём. Он хочет узнать адрес Лизы. Выдают две точки в конце каждой фразы и рация в трубке.',
    'Можно было позвонить на этот номер и послушать, кто ответит.',
  ],
  [
    'Опасен ли Артём?',
    ['rec', 'cneigh', 'web', 'pfridge'],
    'Да. Он полицейский, следит за каждым её шагом, и жаловаться на него приходится ему же.',
    'Об этом знали диктофон, история поиска и чат соседей.',
  ],
  [
    'Почему телефон ехал в такси?',
    ['nlock', 'ctaxi'],
    'Ника оставила его нарочно. Артём едет за точкой на карте, а точка едет не туда.',
    'Заметка под паролем. Или сообщения от такси.',
  ],
  [
    'Где Ника сейчас?',
    ['pticket', 'nlock'],
    'На Северном вокзале. В 6:40 у неё поезд в одну сторону.',
    'Стоило внимательнее посмотреть фотографии.',
  ],
];
const WEB = [
  ['Октябрь', ['47 пропущенных за вечер это любовь', 'как понять что он читает мои сообщения']],
  [
    'Ноябрь',
    [
      'метка в подкладке сумки как выглядит',
      'куда жаловаться на полицейского если он твой парень',
      'куда жаловаться если по жалобе приезжает он сам',
    ],
  ],
  [
    'Эта неделя',
    [
      '«Исчезнувшая» чем кончилось',
      'исчезнуть но чтобы без убийства',
      'можно ли кота в электричку',
      'как Шерлок выжил после прыжка',
      'телефон выключен его видно на карте?',
      'а если телефон поедет без меня',
    ],
  ],
];

const pic = {
  self: [
    'Мы с Артёмом, 14 февраля',
    '<path fill="#5a7fa8" d="M0 0h200v200H0z"/><path fill="#e9c65a" d="M0 140h200v60H0z"/><path d="M96 200c0-52 14-66 44-66s50 14 50 66z" fill="#22335a"/><path d="M112 146l18-8 12 14 12-14 18 8" stroke="#c9a23a" stroke-width="4" fill="none"/><rect x="150" y="162" width="36" height="13" rx="2" fill="#f2f2f2"/><text x="168" y="172" font-size="9" font-weight="700" text-anchor="middle" fill="#111">ГРОМОВ</text><ellipse cx="141" cy="96" rx="25" ry="30" fill="#e6b592"/><path d="M112 88c0-46 58-46 58 0l-6-10h-46z" fill="#22335a"/><path d="M110 82h62v9h-62z" fill="#111a33"/><path d="M134 76h14l-7 9z" fill="#e8c65a"/><path d="M131 113h20" stroke="#8a4a3a" stroke-width="3"/><circle cx="132" cy="99" r="3"/><circle cx="150" cy="99" r="3"/><path d="M14 200c0-44 12-56 40-56s42 12 42 56z" fill="#b8406a"/><path d="M26 150c-10-90 70-90 58 0z" fill="#6b3a24"/><ellipse cx="55" cy="112" rx="21" ry="26" fill="#f0c6a6"/><path d="M34 104c4-26 40-26 42 0-12-4-20-12-24-16-4 8-10 14-18 16z" fill="#6b3a24"/><circle cx="47" cy="114" r="2.6"/><circle cx="64" cy="114" r="2.6"/><path d="M50 127h11" stroke="#8a4a3a" stroke-width="2.5"/>',
  ],
  ticket: [
    'Вчера, 13:20',
    '<path fill="#3a3330" d="M0 0h200v200H0z"/><g transform="rotate(-6 100 100)"><path d="M18 46h164v108H18z" fill="#f6ead2"/><path d="M18 46h164v24H18z" fill="#c0402e"/><text x="28" y="63" font-size="12" font-weight="900" fill="#fff">ПРИГОРОДНЫЙ ПОЕЗД</text><text x="28" y="92" font-size="13" font-weight="700">Северный вокзал</text><text x="28" y="126" font-size="30" font-weight="900">06:40</text><text x="124" y="108" font-size="9">платформа</text><text x="140" y="130" font-size="22" font-weight="900">2</text><text x="28" y="145" font-size="10">28 декабря. В одну сторону</text></g>',
  ],
  tag: [
    'Нашла в подкладке сумки',
    '<path fill="#8a6a4a" d="M0 0h200v200H0z"/><path d="M0 60q100 30 200 0v140H0z" fill="#6f5238"/><path d="M50 92q50-30 100 0l-10 52q-40 20-80 0z" fill="#2a1d14"/><path d="M50 92l8 8M70 82l6 9M96 77l1 10M122 80l-5 9M146 90l-8 8" stroke="#e8d8b8" stroke-width="3"/><circle cx="100" cy="120" r="24" fill="#f4f4f6"/><circle cx="100" cy="120" r="15" fill="#c9ccd2"/><circle cx="100" cy="120" r="3" fill="#e0402e"/>',
  ],
  scr: [
    'Снимок экрана',
    '<path fill="#f2f2f6" d="M0 0h200v200H0z"/><text x="100" y="34" font-size="15" font-weight="900" text-anchor="middle">Кто видит, где вы</text><rect x="16" y="56" width="168" height="44" rx="10" fill="#fff"/><circle cx="40" cy="78" r="13" fill="#22335a"/><text x="62" y="83" font-size="14" font-weight="700">Артём</text><text x="172" y="83" font-size="12" text-anchor="end" fill="#888">всегда</text><rect x="16" y="112" width="168" height="44" rx="10" fill="#fff"/><text x="100" y="139" font-size="13" text-anchor="middle" fill="#b8b8bf">Отключить нельзя</text>',
  ],
  bill: [
    'Среда. Смешное приложение',
    '<path fill="#d9c7b4" d="M0 0h200v200H0z"/><g transform="rotate(3 100 100)"><path d="M38 14h124v172l-10-6-10 6-11-6-10 6-11-6-10 6-11-6-10 6-11-6-10 6-11-6-13 6z" fill="#fff"/><g font-size="11" font-weight="700"><text x="100" y="36" text-anchor="middle" font-size="15" font-weight="900">ЧЕК ДНЯ</text><text x="48" y="62">Улыбалась</text><text x="152" y="62" text-anchor="end">12</text><text x="48" y="82">«Нормально»</text><text x="152" y="82" text-anchor="end">15</text><text x="48" y="102">Отчёт, где была</text><text x="152" y="102" text-anchor="end">20</text></g><path d="M48 114h104" stroke="#111" stroke-width="2" stroke-dasharray="4 3"/><text x="48" y="136" font-size="13" font-weight="900">ИТОГО</text><text x="152" y="136" font-size="13" font-weight="900" text-anchor="end">47</text><text x="100" y="160" font-size="9" text-anchor="middle">нервы не возвращаем</text></g>',
  ],
  fridge: [
    'Холодильник. Так каждое утро',
    '<path fill="#e6eaee" d="M0 0h200v200H0z"/><path d="M0 24h200" stroke="#c4cbd2" stroke-width="4"/><path d="M182 50v90" stroke="#9aa3ad" stroke-width="9" stroke-linecap="round"/><g transform="rotate(-3 90 110)"><path d="M22 52h134v112H22z" fill="#fff7c9"/><g font-size="15" font-weight="700" fill="#22335a"><text x="34" y="80">Где была вчера</text><text x="34" y="102">с 18:02 до 18:40.</text><text x="34" y="124">Подробно..</text><text x="34" y="150">Целую</text></g></g><circle cx="86" cy="52" r="9" fill="#e0402e"/><path d="M14 170c0-10 8-16 16-16s16 6 16 16c0 12-16 22-16 22s-16-10-16-22z" fill="#d9708c"/>',
  ],
  cat: [
    'Тиша. Уже у Лизы',
    '<path fill="#d8c3a0" d="M0 0h200v200H0z"/><path d="M30 120h140l-10 70H40z" fill="#4a7a6a"/><path d="M42 124h116v18H42z" fill="#2f5a4c"/><path d="M62 124c-2-50 8-64 14-74l16 14h18l16-14c8 12 16 30 12 74z" fill="#e8a04a"/><circle cx="88" cy="88" r="5"/><circle cx="114" cy="88" r="5"/><path d="M97 98h8l-4 5z" fill="#a0452a"/><path d="M60 98l20 2M60 108l20-2M142 98l-20 2M142 108l-20-2" stroke="#fff" stroke-width="2"/>',
  ],
  mom: [
    '28 декабря, прошлый год',
    '<path fill="#e4dcd2" d="M0 0h200v200H0z"/><path fill="#9a7a5a" d="M0 160h200v40H0z"/><path d="M60 44h74v98H60z" fill="#2a2426"/><path d="M68 52h58v82H68z" fill="#b9c4cc"/><path d="M76 134c0-26 8-32 21-32s21 6 21 32z" fill="#6a7f8c"/><ellipse cx="97" cy="86" rx="14" ry="17" fill="#e8c4a8"/><path d="M82 84c-2-28 32-28 30 0-6-8-22-8-30 0z" fill="#8f8a88"/><path d="M112 134l18-26v26z" fill="#111"/><rect x="148" y="128" width="12" height="32" fill="#f6f0e2"/><path d="M154 126c-7-8 0-14 0-19 0 5 7 11 0 19z" fill="#f2a53a"/><g fill="#d9708c"><circle cx="30" cy="124" r="13"/><circle cx="46" cy="134" r="11"/><circle cx="24" cy="142" r="11"/></g><path d="M32 140v22M42 142l-6 20" stroke="#4a7a4a" stroke-width="3"/>',
  ],
};
const NOTES = {
  buy: ['Купить', 'Новую симку\nБилет, только за наличные\nКорм Тише\nПионы маме\nНе забыть шапку'],
  year: ['28-е', 'Год, как мамы нет.\nОтвезти ей пионы. Если успею до поезда.'],
  irony: [
    'План «С лёгким паром»',
    '31-го он всегда засыпает на «Иронии судьбы», ещё до самолёта. Можно было бы уйти под песню.\n\nНо до 31-го я не дотяну.\nЗначит, 27-е.',
  ],
  lock: [
    'Тому, кто нашёл',
    'Я не потеряла телефон. Я его оставила.\n\nАртём видит эту точку и едет за ней. Пока она движется, он едет не туда.\n\nПожалуйста, не отдавайте его и не выключайте. Если станет страшно, позвоните Лизе и скажите слово, которое она мне прислала.\n\nНика',
  ],
};

function play({ app, $, later, wait, finish }) {
  let left = START,
    clock = 23 * 60 + 41,
    screen = 'lock',
    over = false,
    busy = false;
  const seen = new Set(),
    unread = new Set(['artem', 'mama']),
    f = {};
  const T = {
    artem: [
      ['d', 'Среда'],
      ['i', 'Почему ты в сети в два ночи..', '02:20'],
      ['i', 'С кем ты там шепчешься..', '02:21'],
      ['d', 'Сегодня'],
      ['i', 'Ты где..', '18:02'],
      ['i', 'Вижу, что на Северном вокзале. Зачем..', '18:03'],
      ['m', 'Провожаю Лизу', '18:40'],
      ['i', 'Лиза уехала в среду..', '18:41'],
      ['i', 'Ника.', '22:15'],
      ['i', 'Ну хорошо..', '23:20'],
    ],
    mama: [
      ['d', 'Вчера'],
      ['i', 'Доча, это мама. Старый номер потеряла, пиши теперь сюда..', '21:10'],
      ['i', 'Ты у Лизы сейчас? Какой у неё адрес..', '21:12'],
    ],
    liza: [
      ['d', 'Вчера'],
      ['x', 'Сообщение удалено'],
      ['x', 'Сообщение удалено'],
      ['i', 'Купила. Тишу забрала', '13:31'],
      ['i', 'И не отвечай тому «маминому» номеру. Мама бы сначала спросила про шапку', '13:33'],
      ['x', 'Сообщение удалено'],
      ['i', '🍊', '13:40'],
      ['i', 'Запомни. Это вместо пароля', '13:40'],
      ['m', 'Спасибо тебе за всё', '13:52'],
    ],
    neigh: [
      ['d', 'Среда. В чате 214 человек'],
      ['i', '<b>Кв. 31</b>Чья белая машина третий день на газоне???', '01:58'],
      ['i', '<b>Кв. 35</b>У 34-й опять кричат. Может, вызвать кого-нибудь?', '02:06'],
      ['i', '<b>Кв. 31</b>Вызывали в прошлый раз. Приехал он сам, в форме', '02:07'],
      ['i', '<b>Громов, кв. 34</b>Это телевизор. Спите..', '02:09'],
      ['i', '<b>Кв. 12</b>Какой телевизор, у вас её голос', '02:10'],
      ['i', '<b>Кв. 40</b>Так чья машина на газоне', '08:15'],
    ],
    mom: [
      ['d', 'Прошлый год, 20 декабря'],
      ['i', 'Шапку надела?', '08:02'],
      ['m', 'Мам, мне 27', '08:03'],
      ['i', 'Тем более', '08:03'],
      ['d', 'Март'],
      ['m', 'Мам, сделала твой пирог. Получился не твой', '19:40'],
      ['x', 'Не доставлено'],
      ['d', 'Вчера'],
      ['m', 'Мам, я от него ухожу. Шапку надела', '23:15'],
      ['x', 'Не доставлено'],
    ],
    taxi: [
      ['d', 'Сегодня'],
      ['i', 'Машина 417 подана: Северный вокзал', '22:50'],
      ['i', 'Маршрут: Северный вокзал → Аэропорт. Оплачено заранее', '22:51'],
      ['i', 'Ваш комментарий водителю: «Если что-то забуду в салоне, не возвращайтесь, пожалуйста»', '22:51'],
    ],
  };
  const time = () => String(Math.floor(clock / 60) % 24).padStart(2, '0') + ':' + String(clock % 60).padStart(2, '0');
  const bat = () => Math.max(1, Math.round((left / START) * 21) + 2);
  const buzz = () => {
    snd.tone(150, 0.16, { type: 'square', v: 0.035 });
    snd.tone(150, 0.16, { type: 'square', v: 0.035, at: 0.24 });
    navigator.vibrate?.(60);
  };
  const ding = () => {
    snd.tone(1180, 0.12, { v: 0.06 });
    snd.tone(1570, 0.2, { v: 0.05, at: 0.1 });
  };

  app.className = 'det ph';
  app.innerHTML =
    '<div class="stb"><span id="clk"></span><span id="bt"></span></div><div id="scr"></div><button id="hm" aria-label="На главный экран"></button><button id="got" data-go="case" hidden></button><button id="toast" hidden></button>';
  const S = $('#scr'),
    bar = () => {
      $('#clk').textContent = time();
      $('#bt').innerHTML = `${bat()}% <i class="${bat() < 9 ? 'low' : ''}"><u style="width:${bat()}%"></u></i>`;
    };
  /** Новая находка: минута прошла, он ближе. */
  function spend(id, n = 1) {
    if (seen.has(id)) return;
    seen.add(id);
    learn();
    step(n);
  }
  /** Ответы на вопросы дела: что уже ясно из найденного. */
  const open = (c) => c[1].some((k) => seen.has(k));
  let known = 0;
  function learn() {
    const c = CASE.filter(open);
    if (c.length <= known) return;
    known = c.length;
    later(500, () => {
      const g = $('#got');
      if (!g) return;
      g.innerHTML = `Стало понятнее: <b>${known} из ${CASE.length}</b>`;
      g.hidden = false;
      snd.tone(660, 0.12, { v: 0.05 });
      snd.tone(990, 0.2, { v: 0.05, at: 0.1 });
      later(3000, () => (g.hidden = true));
    });
  }
  function step(n = 1) {
    if (over) return;
    left = Math.max(0, left - n);
    clock += n;
    bar();
    if (left <= START - 4 && !f.a0) {
      f.a0 = 1;
      push('artem', 'Кто взял этот телефон? Он моей девушки. Она пропала..');
    }
    if (left <= START - 7 && !f.m0) {
      f.m0 = 1;
      push('mama', 'Здравствуйте! Вы нашли телефон Ники? Я её мама. Очень переживаю, привезите мне его, пожалуйста..');
    }
    if (left <= START - 11 && !f.owl) {
      f.owl = 1;
      T.owl = [];
      push('owl', 'Ника, ты пропустила урок испанского! Я знаю, где ты живёшь 🦉');
    }
    if (left <= START - 15 && !f.bank) {
      f.bank = 1;
      T.bank = [];
      push('bank', 'Ника Андреевна, это служба безопасности вашего банка. Замечена подозрительная активность');
    }
    if (left <= 9 && !f.a7) {
      f.a7 = 1;
      push('artem', 'Вы едете в машине 417. Попросите водителя остановиться..');
    }
    if (left <= 3 && !f.a3) {
      f.a3 = 1;
      push('artem', 'Вижу ваши фары..');
    }
    if (left <= 0) {
      over = true;
      later(1700, () => end('caught'));
    }
  }
  function push(who, text, delay = 1100) {
    later(delay, () => {
      T[who].push(['i', text, time()]);
      buzz();
      if (screen === 'chat:' + who) return chat(who);
      unread.add(who);
      if (screen === 'home' || screen === 'sms') show(screen);
      const t = $('#toast');
      t.innerHTML = `<b>${NAME[who]}</b>${text}`;
      t.hidden = false;
      t.onclick = () => {
        t.hidden = true;
        chat(who);
      };
      const mark = (t.dataset.n = String(Math.random()));
      later(5200, () => t.dataset.n === mark && (t.hidden = true));
    });
  }
  const go = (name, html) => {
    screen = name;
    S.className = 's-' + name.split(':')[0];
    S.innerHTML = html;
    S.scrollTop = 0;
    bar();
  };
  const head = (t, back = 'home') => `<div class="hdr"><button data-go="${back}" aria-label="Назад">‹</button><b>${t}</b></div>`;

  function show(name) {
    if (name === 'home')
      go(
        'home',
        `<div class="apps">${Object.entries(ICON)
          .map(
            ([k, [t, c, i]]) =>
              `<button data-go="${k}"><i style="background:${c}"><svg viewBox="0 0 44 44" aria-hidden="true">${i}</svg>${k === 'sms' && unread.size ? `<em>${unread.size}</em>` : ''}</i>${t}</button>`,
          )
          .join(
            '',
          )}</div>${seen.size ? `<button class="act cs" data-go="case">Что известно: ${CASE.filter(open).length} из ${CASE.length}</button>` : '<p class="tip">Чей это телефон? Посмотри всё, что покажется важным</p>'}`,
      );
    if (name === 'sms')
      go(
        'sms',
        head('Сообщения') +
          Object.keys(T)
            .map((k) => {
              const m = T[k].findLast((x) => x[0] !== 'd');
              return `<button class="lrow ${unread.has(k) ? 'new' : ''}" data-chat="${k}"><i class="av ${k}">${NAME[k][0]}</i><span><b>${NAME[k]}</b>${m[1].replace(/<b>(.*?)<\/b>/, '$1: ')}</span></button>`;
            })
            .join(''),
      );
    if (name === 'pic')
      go(
        'pic',
        head('Фото') +
          `<div class="grid">${Object.entries(pic)
            .map(
              ([k, [, a]]) =>
                `<button data-pic="${k}" class="${seen.has('p' + k) ? 'seen' : ''}"><svg viewBox="0 0 200 200" aria-hidden="true">${a}</svg></button>`,
            )
            .join('')}</div>`,
      );
    if (name === 'note')
      go(
        'note',
        head('Заметки') +
          `<button class="lrow" data-note="buy"><span><b>Купить</b>Новую симку…</span></button><button class="lrow" data-note="year"><span><b>28-е</b>Год, как…</span></button><button class="lrow" data-note="irony"><span><b>План «С лёгким паром»</b>31-го он всегда…</span></button><button class="lrow" data-note="lock"><span><b>${f.open ? 'Тому, кто нашёл' : '🔒 Под паролем'}</b>${f.open ? 'Я не потеряла телефон…' : 'Подсказка: во сколько мой поезд'}</span></button>`,
      );
    if (name === 'case')
      go(
        'case',
        head('Что известно') +
          `<div class="qa">${CASE.map((c) => `<div class="${open(c) ? 'ok' : ''}"><b>${c[0]}</b><p>${open(c) ? c[2] : 'Пока неясно'}</p></div>`).join('')}</div>`,
      );
    if (name === 'web') {
      spend('web');
      go(
        'web',
        head('Поиск') + `<div class="hist">${WEB.map(([d, q]) => `<h2>${d}</h2>${q.map((t) => `<p>${t}</p>`).join('')}`).join('')}</div>`,
      );
    }
    if (name === 'map') {
      spend('map');
      const k = 1 - left / START,
        me = [150 + 190 * k, 250 - 130 * k],
        far = (left / START) * 17,
        he = [me[0] - 18 - far * 13, me[1] + 14 + far * 8];
      go(
        'map',
        head('Карта') +
          `<svg class="city" viewBox="0 0 390 380" aria-hidden="true"><path fill="#e9ecdf" d="M0 0h390v380H0z"/><path d="M-10 90L400 40M-10 200L400 150M40-10L110 390M190-10L250 390M320-10L370 390" stroke="#fff" stroke-width="13"/><path d="M0 330q120-60 200-20t190-30v100H0z" fill="#a9cfe0"/><path d="M40 330L150 250 260 175 400 78" stroke="#ffcf5a" stroke-width="16" fill="none"/><text x="20" y="362" font-size="13" font-weight="700" fill="#4a5a50">Северный вокзал</text><text x="306" y="66" font-size="13" font-weight="700" fill="#4a5a50">Аэропорт</text><g class="dot" transform="translate(${me[0]} ${me[1]})"><circle r="22" fill="#2f7ae0" opacity=".2"/><circle r="9" fill="#2f7ae0" stroke="#fff" stroke-width="3"/></g><g class="dot he" transform="translate(${Math.max(16, he[0])} ${Math.min(364, he[1])})"><circle r="22" fill="#e0402e" opacity=".2"/><circle r="9" fill="#e0402e" stroke="#fff" stroke-width="3"/></g></svg><div class="info"><p><b class="you">Ты</b> едешь в такси в аэропорт.</p><p><b class="him">Артём</b> едет следом. Между вами минут: ${left}.</p><button class="act" data-leave>Попросить остановить и выйти, телефон оставить в машине</button></div>`,
      );
    }
    if (name === 'tel')
      go(
        'tel',
        head('Телефон') +
          [
            ['liza', 'Лиза', 'Вчера, 13:52'],
            ['artem', 'Артём', 'Пропущенных: 47'],
            ['mama', 'Мама (новый номер)', 'Ни одного звонка'],
            ['cop', 'Полиция, 102', 'Экстренный вызов'],
          ]
            .map(
              ([k, t, d]) =>
                `<button class="lrow" data-call="${k}"><i class="av ${k}">${k === 'cop' ? '!' : t[0]}</i><span><b>${t}</b>${d}</span></button>`,
            )
            .join(''),
      );
    if (name === 'rec')
      go(
        'rec',
        head('Диктофон') +
          `<button class="lrow" data-rec><span><b>Запись без названия</b>Среда, 02:14. 0:16</span></button><div id="wave"></div>`,
      );
  }

  // ---- переписка
  const REPLY = {
    artem: () => {
      if (!f.a0) return [];
      if (!f.a1)
        return [
          ['Он лежал в такси', () => (f.a1 = 1), 'Спасибо вам огромное. Никуда не уходите, я уже еду..'],
          ['Она пропала?', () => (f.a1 = 1), 'Ушла из дома вечером. Она болеет, ей нельзя одной. Помогите мне её найти..'],
          ['Откуда вы знаете, что его взяли?', () => (f.a1 = 1), 'Вижу, что экран включён..'],
        ];
      if (!f.a2)
        return [
          ['Где мне вас ждать?', () => (f.a2 = 1), 'Круглосуточная аптека на кольце. Через пять минут. Никому больше не пишите..'],
          ['Не буду я вас ждать', () => (f.a2 = 2), 'Тогда я сам вас догоню..'],
        ];
      if (f.a2 === 1)
        return [
          ['Хорошо, я выйду у аптеки', () => bad('gave')],
          ['Нет, не выйду', () => (f.a2 = 2), 'Не надо так..'],
        ];
      return [];
    },
    mama: () => {
      if (!f.m0) return [];
      const o = [];
      if (!f.m2) o.push(['Конечно, говорите адрес', () => (f.m2 = 1), 'Аптека на кольце, круглосуточная. Я в красном пальто..']);
      if (f.m2 === 1) o.push(['Выхожу у аптеки', () => bad('gave')]);
      if (!f.m1) o.push(['Докажите, что вы её мама', () => (f.m1 = 1), 'Кота зовут Тиша. Шрам у неё на левом колене. Ну что, поверили..']);
      if (!f.m3 && open(CASE[0]))
        o.push([
          'Её мамы нет уже год',
          () => {
            f.m3 = 1;
            seen.add('m3');
            learn();
            f.m2 = 2;
            step(2);
            push('artem', 'Умная..', 4200);
          },
          '..',
        ]);
      return o;
    },
    liza: () => (f.l1 ? [] : [['Это не Ника. Её телефон у меня', () => (f.l1 = 1), 'Писать не буду. Позвоните и скажите слово']]),
    taxi: () => [],
    mom: () => [],
    owl: () => [],
    bank: () => (f.b1 ? [] : [['Меня уже есть кому проверять', () => (f.b1 = 1), 'Извините. Всего вам доброго']]),
    neigh: () =>
      seen.has('rec')
        ? [
            [
              'Переслать сюда запись с диктофона',
              () => {
                over = true;
                ['<b>Кв. 35</b>Это же Ника', '<b>Кв. 12</b>Телевизор, говорите?', '<b>Кв. 31</b>Так. Всем проснуться'].forEach((t, i) =>
                  later(1000 + i * 1300, () => {
                    $('.msgs', S)?.insertAdjacentHTML('beforeend', `<p class="i">${t}</p>`);
                    S.scrollTop = 1e6;
                    ding();
                  }),
                );
                later(5600, () => end('chat'));
                return 'end';
              },
            ],
          ]
        : [],
  };
  function chat(who) {
    if (busy) return;
    unread.delete(who);
    spend('c' + who, who === 'bank' || who === 'owl' ? 0 : 1);
    const opts = over ? [] : REPLY[who]();
    go(
      'chat:' + who,
      head(NAME[who], 'sms') +
        `<div class="msgs">${T[who].map(([k, t, h]) => (k === 'd' ? `<p class="day">${t}</p>` : `<p class="${k}">${t}${h ? `<small>${h}</small>` : ''}</p>`)).join('')}</div>${opts.length ? `<div class="opts">${opts.map((o, i) => `<button data-r="${i}">${o[0]}</button>`).join('')}</div>` : ''}`,
    );
    S.scrollTop = 1e6;
    S.querySelectorAll('[data-r]').forEach(
      (b) =>
        (b.onclick = async () => {
          const [t, act, ans] = opts[b.dataset.r];
          tick();
          busy = true;
          T[who].push(['m', t, time()]);
          $('.opts', S).remove();
          $('.msgs', S).insertAdjacentHTML('beforeend', `<p class="m">${t}</p>`);
          S.scrollTop = 1e6;
          if (act() === 'end') return;
          if (ans) {
            await wait(500);
            if (screen === 'chat:' + who) $('.msgs', S)?.insertAdjacentHTML('beforeend', '<p class="i typ"><i></i><i></i><i></i></p>');
            S.scrollTop = 1e6;
            await wait(1300);
            T[who].push(['i', ans, time()]);
            ding();
          }
          busy = false;
          if (screen === 'chat:' + who) chat(who);
          step(1);
        }),
    );
  }
  const bad = (id) => {
    over = true;
    later(900, () => end(id));
    return 'end';
  };

  // ---- звонки
  async function call(who) {
    if (over || busy) return;
    busy = true;
    const nm = { liza: 'Лиза', artem: 'Артём', mama: 'Мама (новый номер)', cop: 'Полиция, 102' }[who];
    go(
      'call',
      `<i class="av huge ${who}">${who === 'cop' ? '!' : nm[0]}</i><b>${nm}</b><p id="phst">вызов…</p><div id="phln"></div><div class="opts" id="co"></div>`,
    );
    const line = async (t, ms = 1500) => {
      $('#phln').insertAdjacentHTML('beforeend', `<p>${t}</p>`);
      snd.noise(0.12, { ft: 'bandpass', f: 1700, v: 0.05 });
      await wait(ms);
    };
    const ask = (o) =>
      new Promise((ok) => {
        $('#co').innerHTML = o.map((t, i) => `<button data-i="${i}">${t}</button>`).join('');
        $('#co').onclick = (e) => {
          const b = e.target.closest('button');
          if (!b) return;
          tick();
          $('#co').innerHTML = '';
          ok(+b.dataset.i);
        };
      });
    const rings = who === 'artem' ? 0 : 2;
    for (let i = 0; i < rings; i++) {
      snd.tone(425, 0.8, { v: 0.05 });
      await wait(1300);
    }
    $('#phst').textContent = 'на связи';
    const done = (n = 1) => {
      busy = false;
      show('tel');
      step(n);
    };
    if (who === 'artem') {
      await line('Снял трубку сразу, без гудка.', 1300);
      await line('«Не отключайтесь. Оставайтесь там, где сидите».', 1600);
      await ask(['Положить трубку']);
      return done(2);
    }
    if (who === 'mama') {
      await line('Кто-то дышит в трубку.', 1500);
      await line('«…Алло?»', 900);
      await line('Голос мужской. На фоне рация: «Громов, ответь базе».', 2200);
      await ask(['Положить трубку']);
      seen.add('man');
      learn();
      done(1);
      return push('artem', 'Зачем вы туда звоните..');
    }
    if (who === 'cop') {
      await line('«Дежурная часть. Громов, слушаю».', 1300);
      const i = await ask(['Девушка пропала, у меня её телефон', 'Извините, случайно нажалось']);
      if (i === 0) {
        over = true;
        await line('«Да что вы. Говорите, где вы, я сейчас сам подъеду».', 2300);
        return end('police');
      }
      await line('«Бывает..»', 900);
      done(1);
      return push('artem', 'Не надо никуда звонить. Я уже рядом..');
    }
    if (f.l9) {
      await line('Абонент недоступен.', 1000);
      return done(0);
    }
    await line('«Ника? …Кто это?»', 1000);
    await line('«Слово».', 500);
    const i = await ask(['«Солнце»', '«Мандарин»', '«Тиша»', '«Я не знаю никакого слова»']);
    if (i !== 1) {
      f.l9 = 1;
      await line('Гудки.', 1200);
      return done(1);
    }
    await line('«…Слава богу».', 1300);
    await line('«Она уезжает в 6:40. Он должен быть в другом конце города. Напишите ему что-нибудь. Сейчас».', 1200);
    const j = await ask([
      '«Девушка вышла у Южного автовокзала»',
      '«Девушка осталась на Северном вокзале»',
      'Ничего не писать, просто выйти из машины',
    ]);
    over = true;
    if (j === 0) return end('train');
    if (j === 1) return end('gave', 1);
    seen.add('nlock');
    return end('decoy');
  }

  // ---- концовки
  const night =
    '<path fill="#0d1226" d="M0 0h390v300H0z"/>' +
    Array.from(
      { length: 24 },
      (_, i) => `<circle cx="${(i * 83) % 390}" cy="${(i * 37) % 120}" r="${i % 4 ? 1 : 1.8}" fill="#fff" opacity=".7"/>`,
    ).join('');
  const roadArt = (a, b) =>
    `<svg viewBox="0 0 390 300" preserveAspectRatio="xMidYMid slice">${night}<path d="M0 210h390v90H0z" fill="#1c2136"/><path class="dash" d="M-40 255h470" stroke="#ffd84d" stroke-width="4" stroke-dasharray="26 22"/>${a ? `<g class="${a}"><path d="M0 236l10-24q2-6 9-6h44q7 0 11 6l12 22 20 4v18H0z" fill="#f2c53a"/><path d="M22 214h18v16H14zM45 214h16l9 16H45z" fill="#26304f"/><circle cx="24" cy="256" r="9"/><circle cx="82" cy="256" r="9"/><path d="M104 240l70-14v34z" fill="#fff3b0" opacity=".5"/><text x="50" y="248" font-size="12" font-weight="900" text-anchor="middle">417</text></g>` : ''}${b ? `<g class="${b}"><path d="M0 236l10-24q2-6 9-6h44q7 0 11 6l12 22 20 4v18H0z" fill="#22335a"/><path d="M22 214h18v16H14zM45 214h16l9 16H45z" fill="#0b1020"/><circle cx="24" cy="256" r="9"/><circle cx="82" cy="256" r="9"/><path d="M104 240l70-14v34z" fill="#fff" opacity=".35"/><path d="M34 198h20v8H34z" class="flash" fill="#e0402e"/></g>` : ''}</svg>`;
  const railway =
    '<svg viewBox="0 0 390 300" preserveAspectRatio="xMidYMid slice"><defs><linearGradient id="phdawn" y2="1" x2="0"><stop stop-color="#5a6fa8"/><stop offset="1" stop-color="#ffc49a"/></linearGradient></defs><path fill="url(#phdawn)" d="M0 0h390v300H0z"/><circle cx="300" cy="170" r="34" fill="#fff0c0"/><path d="M0 190q100-30 200-8t190-12v130H0z" fill="#4a5478"/><path d="M0 252h390v48H0z" fill="#2f3350"/><g class="train"><path d="M0 150h300q34 0 44 60v34H0z" fill="#c0402e"/><path d="M0 206h342v10H0z" fill="#fff"/><path d="M20 164h44v28H20zM84 164h44v28H84zM148 164h44v28h-44zM212 164h44v28h-44zM280 164h20q14 4 20 28h-40z" fill="#ffe9a0"/><path d="M160 192c0-14 5-18 11-18s11 4 11 18z" fill="#3a2a4a"/><circle cx="171" cy="170" r="6" fill="#3a2a4a"/><circle cx="50" cy="248" r="10"/><circle cx="110" cy="248" r="10"/><circle cx="230" cy="248" r="10"/><circle cx="300" cy="248" r="10"/></g><text x="24" y="60" font-size="40" font-weight="900" fill="#fff">06:40</text></svg>';
  const seat =
    '<svg viewBox="0 0 390 300" preserveAspectRatio="xMidYMid slice"><path fill="#14161f" d="M0 0h390v300H0z"/><path d="M0 0h390v120H0z" fill="#1d2338"/><g class="lamps" fill="#ffcf6a"><circle cx="60" cy="50" r="10" opacity=".7"/><circle cx="190" cy="34" r="8" opacity=".6"/><circle cx="320" cy="58" r="11" opacity=".7"/></g><path d="M0 120q195 40 390 0v180H0z" fill="#3a2d2a"/><path d="M0 200q195 30 390 0v100H0z" fill="#4a3a35"/><g transform="rotate(-12 195 230)"><rect x="150" y="186" width="92" height="50" rx="8" fill="#05060a"/><rect class="flash" x="155" y="191" width="82" height="40" rx="5" fill="#2f5aa8"/></g></svg>';
  const block = `<svg viewBox="0 0 390 300" preserveAspectRatio="xMidYMid slice">${night}<path d="M50 40h290v230H50z" fill="#2b3150"/>${Array.from({ length: 40 }, (_, i) => `<rect class="win" style="animation-delay:${((i * 7) % 40) * 0.09}s" x="${68 + (i % 8) * 33}" y="${56 + ((i / 8) | 0) * 40}" width="21" height="25" fill="#ffd76a"/>`).join('')}<path d="M0 268h390v32H0z" fill="#26382c"/><path d="M286 262l8-16q2-5 8-5h30q6 0 9 5l9 14 12 3v13h-76z" fill="#f4f4f4"/><circle cx="304" cy="277" r="7"/><circle cx="346" cy="277" r="7"/></svg>`;
  function end(id, alt) {
    const knew = seen.has('nlock');
    if (id === 'decoy' && !knew) id = 'left';
    const E = {
      train: [
        railway,
        [
          'Артём отвечает: «Спасибо, вы очень помогли..» И разворачивается на юг.',
          'В 6:40 поезд уходит с Северного вокзала. Точно по расписанию.',
          'В 6:52 тебе приходит сообщение с незнакомого номера: «Мандарины с меня. Н.»',
        ],
      ],
      chat: [
        block,
        [
          'О парковке этот дом спорил три года. О записи договорился за четыре минуты.',
          'К полуночи её услышали все двести человек. Двое работают в прокуратуре, один ведёт канал на весь город.',
          'Красная точка на карте останавливается. У Артёма впервые сорок семь пропущенных.',
          'Машину с газона так и не убрали.',
        ],
      ],
      decoy: [
        roadArt('carA', 'carB'),
        [
          'Ты выходишь на светофоре. Телефон едет дальше, в аэропорт.',
          'Красная точка проносится мимо тебя, даже не притормозив.',
          'Утром в новостях ничего. Это лучшая новость, какая могла быть.',
        ],
      ],
      left: [
        seat,
        [
          'Не твоё дело. Ты выходишь, телефон остаётся на сиденье.',
          'Мимо, без мигалки, проезжает тёмная машина. Следом за такси.',
          'И никто не расскажет тебе, что это был правильный поступок.',
        ],
      ],
      gave: alt
        ? [
            roadArt('', 'carC'),
            [
              'Артём отвечает мгновенно: «Спасибо..»',
              'Лиза в трубке молчит. Потом говорит: «Что вы наделали».',
              'До поезда ещё шесть часов. Ехать ему двадцать минут.',
            ],
          ]
        : [
            roadArt('', 'carC'),
            [
              'У аптеки никого в красном пальто. Только мужчина в форме.',
              'Он забирает телефон, открывает заметки и вводит 0640. С первого раза.',
              '«Спасибо, — говорит он. — Дальше я сам..»',
            ],
          ],
      police: [
        roadArt('', 'carC'),
        [
          'Через четыре минуты такси прижимают к обочине.',
          'На куртке у него нашивка: «ГРОМОВ». Она уже была на фото, рядом с Никой.',
          'Он улыбается: «Хорошо, что вы позвонили именно мне..»',
        ],
      ],
      caught: [
        roadArt('carD', 'carB'),
        [
          '1%. Экран гаснет, и в нём отражаются фары сзади.',
          'Водитель смотрит в зеркало: «Там мигают. Останавливаюсь?»',
          knew ? 'Ты знаешь, кто это. Ника не узнает, что ей пытались помочь.' : 'Кого надо было бояться, стало ясно слишком поздно.',
        ],
      ],
    }[id];
    finish(id, E[0], E[1], {
      known: CASE.filter(open).map((c) => [c[0], c[2]]),
      missed: CASE.filter((c) => !open(c)).map((c) => [c[0], c[3]]),
    });
  }

  // ---- нажатия
  app.onclick = async (e) => {
    const b = e.target.closest('button');
    if (!b || !app.classList.contains('ph')) return;
    if (busy && screen !== 'call') return;
    const d = b.dataset;
    if (b.id === 'hm') {
      if (screen !== 'lock' && screen !== 'call' && !over) (tick(), show('home'));
      return;
    }
    if (over) return;
    if (d.go) (tick(), show(d.go));
    if (d.chat) (tick(), chat(d.chat));
    if (d.pic) {
      const [t, a] = pic[d.pic];
      tick();
      go('one', head('Фото', 'pic') + `<svg viewBox="0 0 200 200" aria-hidden="true">${a}</svg><p>${t}</p>`);
      spend('p' + d.pic);
    }
    if (d.note) {
      if (d.note === 'lock' && !f.open) return pin();
      tick();
      go('text', head(NOTES[d.note][0], 'note') + `<p>${NOTES[d.note][1].replace(/\n/g, '<br>')}</p>`);
      spend('n' + d.note);
    }
    if ('rec' in d) listen();
    if (d.call) call(d.call);
    if ('leave' in d) bad('decoy');
  };
  function pin() {
    let v = '';
    go(
      'pin',
      head('Пароль', 'note') +
        `<p>Во сколько мой поезд</p><div id="pv">····</div><div class="keys">${[1, 2, 3, 4, 5, 6, 7, 8, 9, '', 0, '⌫'].map((k) => (k === '' ? '<span></span>' : `<button data-k="${k}">${k}</button>`)).join('')}</div>`,
    );
    $('.keys').onclick = (e) => {
      const k = e.target.dataset.k;
      if (!k) return;
      tick();
      v = k === '⌫' ? v.slice(0, -1) : (v + k).slice(0, 4);
      $('#pv').textContent = v.padEnd(4, '·');
      if (v.length < 4) return;
      if (v === '0640') {
        f.open = 1;
        ding();
        go('text', head(NOTES.lock[0], 'note') + `<p>${NOTES.lock[1].replace(/\n/g, '<br>')}</p>`);
        spend('nlock');
      } else {
        snd.tone(140, 0.3, { type: 'square', v: 0.05 });
        $('#pv').className = 'bad';
        later(450, () => {
          v = '';
          if ($('#pv')) (($('#pv').textContent = '····'), ($('#pv').className = ''));
        });
      }
    };
  }
  async function listen() {
    if (busy) return;
    busy = true;
    const W = $('#wave');
    W.innerHTML = `<div class="wv">${Array.from({ length: 34 }, (_, i) => `<i style="height:${10 + ((i * 37) % 46)}px;animation-delay:${i * 0.17}s"></i>`).join('')}</div>`;
    for (const t of ['(шёпотом) «…он сказал, что в полиции мне никто не поверит».', '«Потому что полиция это он».']) {
      for (let i = 0; i < 5; i++) snd.noise(0.2, { at: i * 0.32, ft: 'bandpass', f: 2300, v: 0.05 });
      W.insertAdjacentHTML('beforeend', `<p>${t}</p>`);
      await wait(2100);
    }
    busy = false;
    spend('rec');
  }
  go(
    'lock',
    `<button data-un><b>${time()}</b><i>Воскресенье, 27 декабря</i><span class="nt"><b>Артём</b>Ну хорошо..</span><span class="nt"><b>Мама (новый номер)</b>Ты у Лизы сейчас? Какой у неё адрес..</span><em>Ты едешь в аэропорт. Телефон лежал на заднем сиденье такси. Нажми, он без пароля</em></button>`,
  );
  $('[data-un]').onclick = (e) => {
    e.stopPropagation();
    ding();
    show('home');
  };
}

const ART =
  '<svg viewBox="0 0 160 170" aria-hidden="true"><g transform="rotate(9 80 85)"><rect x="42" y="8" width="84" height="158" rx="14" fill="#05060a" stroke="#3a4152" stroke-width="3"/><rect x="48" y="16" width="72" height="142" rx="8" fill="#16233f"/><text x="84" y="50" text-anchor="middle" font-size="22" font-weight="700" fill="#fff">23:41</text><rect x="54" y="68" width="60" height="26" rx="6" fill="#ffffff2e"/><rect x="54" y="99" width="60" height="26" rx="6" fill="#ffffff2e"/><path d="M60 77h24M60 85h44M60 108h20M60 116h36" stroke="#fff" stroke-width="3" stroke-linecap="round"/></g></svg>';
export const createPhone = () =>
  createStage(
    'phone',
    PHONE,
    {
      title: 'Чужой телефон',
      text: 'Он лежал в такси, без пароля. Хозяйка пропала, и на экран как раз приходит сообщение.',
      go: 'Разблокировать',
      art: () => ART,
    },
    play,
  );
