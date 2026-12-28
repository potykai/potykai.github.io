// Разметка и стили. Подключается первой: модули игр ищут свои элементы сразу при загрузке
import './core/base.css';
import './hub/hub.css';
import './games/night/night.css';
import './games/bill/bill.css';
import './games/cats/cats.css';
import hub from './hub/hub.html?raw';
import night from './games/night/night.html?raw';
import bill from './games/bill/bill.html?raw';
import cats from './games/cats/cats.html?raw';

const app = (id, html) => `<section class="app" id="a-${id}" hidden>${html}</section>`;
const det = '<button class="back" data-back>‹ Назад</button><div class="det"></div>';
document.body.insertAdjacentHTML(
  'afterbegin',
  hub + app('night', night) + app('bill', bill) + app('cats', cats) + app('phone', det) + app('noir', det),
);
