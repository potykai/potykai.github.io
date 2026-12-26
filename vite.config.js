import { defineConfig } from 'vite';
import { viteSingleFile } from 'vite-plugin-singlefile';
import { API } from './src/config.js';

// Что странице можно: свой код, скрипт Telegram, шрифты Google и наш сервер. Чужой скрипт браузер не выполнит.
const CSP = [
  "default-src 'none'",
  "script-src 'self' https://telegram.org",
  "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
  'font-src https://fonts.gstatic.com',
  "img-src 'self' data: blob:",
  `connect-src 'self' ${API}`,
  "base-uri 'none'",
  "form-action 'none'",
].join('; ');
const guard = {
  name: 'csp',
  apply: 'build',
  transformIndexHtml: (html) =>
    html.replace(
      '<meta charset="utf-8" />',
      `<meta charset="utf-8" />\n    <meta http-equiv="Content-Security-Policy" content="${CSP}" />`,
    ),
};

// base: './' чтобы сайт работал и в подпапке GitHub Pages, и с диска.
// mode single: всё в одном index.html (для артефакта Claude).
export default defineConfig(({ mode }) => ({
  base: './',
  plugins: mode === 'single' ? [viteSingleFile()] : [guard],
  build: { outDir: mode === 'single' ? 'dist-single' : 'dist', target: 'es2022' },
  test: { include: ['tests/**/*.test.js'] },
}));
