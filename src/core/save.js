// Сохранение картинок. В Claude через его API; снаружи «Поделиться», скачивание или картинка на весь экран (Telegram не умеет скачивать)
let artifact = null;
const claude = typeof window === 'undefined' ? null : window.claude;
claude
  ?.use?.('downloads')
  .then((d) => {
    artifact = d;
  })
  .catch(() => {});
export const canSave = () => !claude?.use || !!artifact;

const isAbort = (e) => e?.name === 'AbortError';
/** Картинка на весь экран. «Поделиться» открывает системное меню: там и чаты, и «Сохранить изображение». */
function fullscreen(file, caption) {
  const url = URL.createObjectURL(file),
    can = !!navigator.canShare?.({ files: [file] }),
    d = document.createElement('div');
  d.className = 'shot-view';
  d.innerHTML = `<img alt="Картинка"><p>${can ? 'Чтобы осталась в галерее, жми «Сохранить» и выбери «Сохранить изображение»' : 'Зажми картинку пальцем, чтобы сохранить. Не выходит? Сделай скриншот'}</p><nav>${can ? `${caption ? '<button class="btn" data-s="1">Отправить с подписью</button>' : ''}<button class="btn" data-s="0">Сохранить</button>` : ''}<button class="btn alt">Закрыть</button></nav>`;
  d.querySelector('img').src = url;
  d.onclick = async (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    if (!b.dataset.s) {
      d.remove();
      URL.revokeObjectURL(url);
      return;
    }
    // меню открывается только сразу по нажатию, поэтому картинка готова заранее
    try {
      await navigator.share(b.dataset.s === '1' ? { files: [file], text: caption } : { files: [file] });
    } catch (e) {
      if (!isAbort(e)) d.querySelector('p').textContent = 'Телефон не дал отправить. Зажми картинку пальцем или сделай скриншот';
    }
  };
  document.body.append(d);
}
/** caption: подпись, с которой картинку можно отправить в чат. */
export async function saveImage(filename, canvas, caption = '') {
  const data = await new Promise((r) => canvas.toBlob(r, 'image/png'));
  if (artifact) return artifact.save({ filename, data });
  const tg = /tgWebApp/.test(location.hash + location.search) || !!window.Telegram?.WebApp?.initData;
  if (tg || matchMedia('(pointer:coarse)').matches) return fullscreen(new File([data], filename, { type: 'image/png' }), caption);
  const url = URL.createObjectURL(data),
    a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 5000);
  return undefined;
}
