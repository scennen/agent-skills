#!/usr/bin/env node
/**
 * diagram-skeleton — генератор каркаса Mermaid-диаграммы по типу.
 *
 * Использование:
 *   node diagram-skeleton.mjs --type flowchart|sequence|er|state|gantt [--title "Заголовок"] [--out file.md]
 *   node diagram-skeleton.mjs --selftest
 *
 * Коды выхода: 0 — ок; 1 — ошибка; 2 — ошибка использования.
 */
const TYPES = ['flowchart', 'sequence', 'er', 'state', 'gantt'];

export function skeleton(type, title) {
  const t = title || 'Untitled';
  switch (type) {
    case 'flowchart':
      return `flowchart LR\n  A[${t}: вход] -->|действие| B[Что происходит]\n  B --> C[(Результат)]\n  B -->|отказ| D[Что покажем]`;
    case 'sequence':
      return `sequenceDiagram\n  autonumber\n  participant U as Пользователь\n  participant S as Сервис\n  participant R as Хранилище\n  U->>S: ${t} (запрос)\n  S->>R: read/write\n  R-->>S: ответ\n  S-->>U: результат`;
    case 'er':
      return `erDiagram\n  ENTITY_A ||--o{ ENTITY_B : "${t}"\n  ENTITY_A {\n    string id PK\n  }\n  ENTITY_B {\n    string id PK\n    string entity_a_id FK\n  }`;
    case 'state':
      return `stateDiagram-v2\n  [*] --> initial\n  initial --> in_progress: старт (${t})\n  in_progress --> done: успех\n  in_progress --> failed: ошибка\n  done --> [*]`;
    case 'gantt':
      return `gantt\n  title ${t}\n  dateFormat YYYY-MM-DD\n  section Этап 1\n  Задача 1: a1, 2026-11-16, 3d\n  section Этап 2\n  Задача 2: after a1, 4d`;
    default:
      throw new Error(`неизвестный тип «${type}» (доступны: ${TYPES.join(', ')})`);
  }
}

if (process.argv.includes('--selftest')) {
  try {
    for (const type of TYPES) {
      const out = skeleton(type, 'Тест');
      if (!out || out.length < 40) throw new Error(`${type}: слишком короткий скелет`);
    }
    console.log('DIAGRAM-SKELETON selftest: ok (5/5 типов)');
    process.exit(0);
  } catch (e) { console.error(`DIAGRAM-SKELETON selftest FAIL: ${e.message}`); process.exit(1); }
}
import fs from 'node:fs';
const args = process.argv.slice(2);
const get = f => { const i = args.indexOf(f); return i !== -1 ? args[i + 1] : undefined; };
const type = get('--type'), title = get('--title') || 'Заголовок';
if (!type || !TYPES.includes(type)) { console.error(`Использование: diagram-skeleton.mjs --type ${TYPES.join('|')} [--title "..."] [--out file.md]`); process.exit(2); }
const out = '```mermaid\n' + skeleton(type, title) + '\n```\n';
const outFile = get('--out');
if (outFile) { fs.writeFileSync(outFile, out); console.log(`Готово: ${outFile}`); } else process.stdout.write(out);
