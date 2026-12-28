import './layout.js';
import { createHub } from './hub/hub.js';
import * as night from './games/night/ui.js';
import * as bill from './games/bill/ui.js';
import { createCats } from './games/cats/game.js';
import { createPhone } from './games/detective/phone.js';
import { createNoir } from './games/detective/noir.js';
import { connectTelegram, startParam, tagged, inside } from './core/telegram.js';
import { begin, track } from './core/stats.js';
import { receive } from './duel/ui.js';
import { startThanks } from './thanks/ui.js';

const cats = createCats(),
  phone = createPhone(),
  noir = createNoir();
const hub = createHub({ cats, phone, noir, night, bill });
connectTelegram(hub, startThanks);
const param = startParam(),
  tag = tagged(param),
  call = receive(param),
  first = tag?.game || call || param;
begin(tag?.from || (call ? 'friend' : inside() ? 'tg' : 'web'));
hub.onChange((id) => id && track('play', id));
if (Object.hasOwn(hub.games, first)) hub.open(first);
if (import.meta.env.DEV || location.hash === '#lab')
  window.lab = { cats: cats.lab, night: night.lab, bill: bill.lab, phone: phone.lab, noir: noir.lab, hub };
