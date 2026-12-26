export const $ = (s, r = document) => r.querySelector(s);
export const $$ = (s, r = document) => [...r.querySelectorAll(s)];
export const esc = (s) => String(s).replace(/[&<>"']/g, (c) => '&#' + c.charCodeAt(0) + ';');
/** Копирует текст и на секунду меняет подпись кнопки. */
export async function say(btn, text) {
  const was = btn.textContent;
  try {
    await navigator.clipboard.writeText(text);
    btn.textContent = 'Скопировано';
  } catch {
    btn.textContent = 'Не вышло скопировать';
  }
  setTimeout(() => {
    btn.textContent = was;
  }, 1600);
}
