#!/usr/bin/env node

/**
 * agent-skills: генератор каркаса нового скилла.
 *
 * Использование:
 *   node new-skill.mjs <имя-скилла> --description "Фокус и назначение скилла"
 *   node new-skill.mjs <имя-скилла> --description "..." --with-data
 *
 * Результат:
 *   skills/<имя-скилла>/
 *     SKILL.md      — манифест с frontmatter по регламенту коллекции
 *     README.md     — документация скилла
 *     scripts/      — (опция) байт-в-байт копия канонического поисковика
 *     data/         — (опция) каталог CSV с демо-каталогом
 *     references/   — модули базы знаний (создаются по мере работы)
 *
 * После генерации запустите валидацию: node skills/skill-forge/scripts/validate.mjs
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '../../..');
const SKILLS_DIR = path.join(ROOT_DIR, 'skills');
const CANONICAL_SEARCH = path.join(SKILLS_DIR, 'skill-forge/scripts/lib/search.mjs');

const args = process.argv.slice(2);
const name = args.find(arg => !arg.startsWith('--'));
const descIdx = args.indexOf('--description');
const description = descIdx !== -1 ? args[descIdx + 1] : null;
const withData = args.includes('--with-data');
const withSearch = args.includes('--with-search');

if (!name) {
  console.log(`
Генератор каркаса нового скилла (Skill Forge)

Использование:
  node new-skill.mjs <имя-скилла> --description "Фокус и назначение скилла"
  node new-skill.mjs <имя-скилла> --description "..." --with-data
  node new-skill.mjs <имя-скилла> --description "..." --with-data --with-search

Флаги:
  --with-data      создать data/ с демонстрационным CSV-каталогом (пример формата)
  --with-search    скопировать канонический поисковик scripts/search.mjs (требует data/)

Правила naming:
  - kebab-case, латиница, только строчные буквы, цифры и дефис;
  - имя будущего скилла = имя директории = поле name в frontmatter.
`);
  process.exit(0);
}

if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(name)) {
  console.error(`❌ Имя "${name}" не проходит регламент kebab-case (строчные, цифры, дефис).`);
  process.exit(1);
}

const targetDir = path.join(SKILLS_DIR, name);
if (fs.existsSync(targetDir)) {
  console.error(`❌ Скилл "${name}" уже существует: ${path.relative(ROOT_DIR, targetDir)}`);
  process.exit(1);
}

if (!description || description.trim().length < 40) {
  console.error('❌ Опишите фокус скилла флагом --description (минимум 40 символов).');
  console.error('   Описание работает как триггер активации скилла у агента.');
  process.exit(1);
}

/**
 * Первый заголовок секции в SKILL.md: имя в человеческом регистре.
 */
function humanName(slug) {
  return slug.split('-').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ');
}

const today = new Date().toISOString().slice(0, 10);

const skillMd = `---
name: ${name}
version: 0.1.0
description: >-
  ${description.trim()}
---

# ${humanName(name)}

Скилл отвечает за вопрос: **укажите центральный вопрос, на который отвечает скилл**. Он не берет на себя Neighbor-домены других скиллов коллекции.

---

## 🚫 Анти-манифест (чего скилл не допускает)

1. Сформулируйте 3–5 запретов, которые отсекают дешевые решения в вашей области.
2. Каждый запрет — проверяемое утверждение, а не вкусовщина.
3. Здесь же закрепите один закон скилла: главный принцип области.

---

## 🧭 Навигатор скилла

| Задача | Материал |
| :--- | :--- |
| Заполните таблицу навигации реальными модулями | создайте references/01-<тема>.md и добавьте ссылку |

Правило состава: модули references/ отвечают за решение задачи, data/ — за факты и каталоги, templates/ — за готовые артефакты. Одна тема — один модуль.

---

## ⚙️ Быстрый старт

1. Опишите протокол первых шагов агента при активации скилла.
2. Приведите команды инструментов, если скилл их использует:

\`\`\`bash
${withSearch ? 'node scripts/search.mjs "<запрос>" --domain <домен>' : '# добавьте команды начального шага агента'}
\`\`\`

---

## 🤝 Связь с другими скиллами

* Сосед 1 — что он отдает этому скиллу.
* Сосед 2 — что получает от этого скилла.
* Мастер \`web-ultimate-builder\` — как скилл встает в его полный пайплайн.

---

## 🚦 Критерии готовности результата

Скилл сдает работу только после самопроверки:

1. Проверяемые критерии качества — без них результат не принят.
2. Каждая проверка формулируется вопросом с ответом «да».
`;

const readmeMd = `# ${humanName(name)}

> Короткая аннотация: в чем заключена экспертиза скилла и когда его активирует агент.

## Фокус скилла

**Один параграф:** скилл решает узкую задачу на уровне мастер-скилла \`web-ultimate-builder\`, но глубже и с собственными инструментами.

## Когда активировать

Показывайте триггеры активации — фразы пользователя, при которых агент обязан открыть этот скилл.

## Состав директории

\`\`\`
${name}/
├── SKILL.md        # манифест: описание, навигатор, критерии готовности
├── README.md       # этот документ
├── references/     # модули базы знаний
├── data/           # CSV-каталоги фактов
├── templates/      # готовые артефакты (CSS-токены, шаблоны)
└── scripts/        # инструменты без зависимостей
\`\`\`

## Инструменты${withSearch ? `

\`\`\`bash
node scripts/search.mjs "<запрос>" --domain <домен>
\`\`\`
` : `

Скилл пока работает без исполняемых инструментов; добавьте их через Skill Forge.
`}

## Регламент коллекции

Скилл соблюдает общие регламенты коллекции:

1. Craft Floor — планка качества из \`AGENTS.md\`.
2. ASD-STE100 — стандарты текстов.
3. Без заглушек: \`validate.mjs\` из \`skill-forge\` ловит маркеры незавершенной работы.

Проверка скилла:

\`\`\`bash
node skills/skill-forge/scripts/validate.mjs
\`\`\`
`;

fs.mkdirSync(targetDir, { recursive: true });
fs.mkdirSync(path.join(targetDir, 'references'), { recursive: true });
fs.mkdirSync(path.join(targetDir, 'templates'), { recursive: true });
fs.mkdirSync(path.join(targetDir, 'examples'), { recursive: true });
fs.writeFileSync(path.join(targetDir, 'SKILL.md'), skillMd);
fs.writeFileSync(path.join(targetDir, 'README.md'), readmeMd);

if (withSearch || withData) {
  fs.mkdirSync(path.join(targetDir, 'data'), { recursive: true });
  const demoCsv = `Term,Category,Definition,Example,See Also
${humanName(name)},Example,Заполните определения вашего домена понятными формулировками.,Сходится с references/ по терминологии.,
`;
  fs.writeFileSync(path.join(targetDir, 'data', 'glossary.csv'), demoCsv);
}

if (withSearch) {
  if (fs.existsSync(CANONICAL_SEARCH)) {
    fs.mkdirSync(path.join(targetDir, 'scripts'), { recursive: true });
    fs.copyFileSync(CANONICAL_SEARCH, path.join(targetDir, 'scripts', 'search.mjs'));
  } else {
    console.error('⚠️ Канонический поисковик не найден; скрипт не скопирован.');
  }
}

console.log('✅ Каркас скилла создан:\n');
console.log(`   ${path.relative(ROOT_DIR, targetDir)}`);
console.log('     SKILL.md / README.md / references/ / templates/ / examples/');
if (withData) console.log('     data/ + демо-CSV glossary.csv');
if (withSearch) console.log('     scripts/search.mjs — байт-в-байт копия канонического поисковика');
console.log('\nДальше по регламенту Skill Forge:');
console.log('   1. Заполните навигатор SKILL.md реальными модулями references/.');
console.log('   2. Обновите версию скилла при наполнении (0.1.0 → 1.0.0 после наполнения).');
console.log('   3. Пропишите связь с соседями по коллекции.');
console.log('   4. Проверьте коллекцию: node skills/skill-forge/scripts/validate.mjs');
console.log(`   Дата создания: ${today}`);
