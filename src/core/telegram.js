// Мини-приложение Telegram: развернуть окно, кнопка «Назад», прямые ссылки на игру
export const inside = () => /tgWebApp/.test(location.hash);
/** #night в адресе или ?startapp=night в ссылке на бота. С вызовом от друга строка длиннее, её разбирает duel/rules.js. */
export const startParam = () => {
  const q = new URLSearchParams(location.search);
  return q.get('tgWebAppStartParam') || q.get('go') || location.hash.slice(1);
};
/** Ссылка с меткой: night_insta откроет ночную игру и скажет, что человек пришёл из инсты. go_insta откроет главную. */
export function tagged(p) {
  const m = /^(go|cats|night|bill|phone|noir)_([a-z0-9]{1,16})$/.exec(p || '');
  return m && { game: m[1] === 'go' ? '' : m[1], from: m[2] };
}
/** ready: вызывается, когда Telegram ответил и известно, кто играет. */
export function connectTelegram(hub, ready) {
  if (!inside()) return;
  const s = document.createElement('script');
  s.src = 'https://telegram.org/js/telegram-web-app.js';
  s.onload = () => {
    const app = window.Telegram?.WebApp;
    if (!app) return;
    app.ready();
    app.expand();
    try {
      app.disableVerticalSwipes();
    } catch {
      /* старый клиент */
    }
    app.BackButton?.onClick(() => hub.close());
    hub.onChange((cur) => (cur ? app.BackButton?.show() : app.BackButton?.hide()));
    ready?.();
  };
  document.head.append(s);
}
