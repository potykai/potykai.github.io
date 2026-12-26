import { describe, it, expect } from 'vitest';
import { readdirSync, readFileSync } from 'node:fs';

// Все игры живут на одной странице. Одинаковый id в двух местах молча ломает кнопку:
// обработчик достаётся первому элементу с этим id, а не нужному.
const files = readdirSync('src', { recursive: true }).filter((f) => /\.(js|html)$/.test(f));
describe('страница', () =>
  it('id не повторяются в разных файлах', () => {
    const where = {};
    for (const f of files)
      for (const [, id] of readFileSync('src/' + f, 'utf8').matchAll(/\bid="([^"]+)"/g)) (where[id] ??= new Set()).add(f);
    // id из шаблона вроде fur-cb${i} не должен совпасть с обычным id: cb0 однажды отобрал нажатия у кнопки
    const esc = (t) => t.replace(/[.*+?^()|[\]\\]/g, '\\$&');
    for (const t of Object.keys(where).filter((id) => id.includes('${'))) {
      const like = new RegExp(
        '^' +
          t
            .split(/\$\{[^}]*\}/)
            .map(esc)
            .join('[\\w-]+') +
          '$',
      );
      expect(
        Object.keys(where).filter((id) => id !== t && !id.includes('${') && like.test(id)),
        t,
      ).toEqual([]);
    }
    expect(
      Object.entries(where)
        .filter(([, s]) => s.size > 1)
        .map(([id, s]) => `${id}: ${[...s].join(', ')}`),
    ).toEqual([]);
  }));
