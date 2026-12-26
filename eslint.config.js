import js from '@eslint/js';
import globals from 'globals';

export default [
  { ignores: ['dist', 'dist-single', 'server/.wrangler'] },
  js.configs.recommended,
  {
    languageOptions: { globals: { ...globals.browser, ...globals.worker } },
    rules: { 'no-unused-vars': ['error', { argsIgnorePattern: '^_' }], 'no-sparse-arrays': 'off' },
  },
];
