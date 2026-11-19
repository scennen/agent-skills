#!/usr/bin/env node

/**
 * Pipeline Forge: генератор каркаса профессии или подразделения.
 *
 * Использование:
 *   node new-skill.mjs <профессия> --description "Фокус профессии"
 *   node new-skill.mjs <профессия>/<подразделение> --description "Фокус подразделения"
 *   node new-skill.mjs <профессия>/<подразделение> --description "..." --with-data
 *
 * Результат для профессии:
 *   skills/<профессия>/
 *     SKILL.md      — общий промпт профессии и маршрутизация
 *     README.md     — документация профессии
 *
 * Результат для подразделения:
 *   skills/<профессия>/<подразделение>/
 *     PROMPT.md     — промпт подразделения с frontmatter
 *     README.md     — документация подразделения
 *     references/   — модули базы знаний
 *     templates/    — готовые артефакты
 *     examples/     — живые примеры
 *     data/         — (опция) каталог CSV
 *     scripts/      — (опция) копия канонического поисковика
 *
 * После генерации запустите валидацию: node skills/pipeline/forge/scripts/validate.mjs
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '../../../..');
const SKILLS_DIR = path.join(ROOT_DIR, 'skills');
const CANONICAL_SEARCH = path.join(SKILLS_DIR, 'pipeline/forge/scripts/lib/search.mjs');

const args = process.argv.slice(2);
const target = args.find(arg => !arg.startsWith('--'));
const descIdx = args.indexOf('--description');
const description = descIdx !== -1 ? args[descIdx + 1] : null;
const withData = args.includes('--with-data');
const withSearch = args.includes('--with-search');

function usage() {
  console.log(`
Генератор каркаса профессии или подразделения (Pipeline Forge)

Использование:
  node new-skill.mjs <профессия> --description "Фокус профессии"
  node new-skill.mjs <профессия>/<подразделение> --description "Фокус подразделения"
  node new-skill.mjs <профессия>/<подразделение> --description "..." --with-data --with-search

Флаги:
  --with-data      создать data/ с демонстрационным CSV-каталогом
  --with-search    скопировать канонический поисковик scripts/search.mjs (требует data/)

Правила naming:
  - kebab-case, латиница, только строчные буквы, цифры и дефис;
  - имя директории = поле name в frontmatter;
  - подразделение живет внутри существующей профессии.
`);
}

if (!target) {
  usage();
  process.exit(0);
}

const segments = target.split('/');
if (segments.length < 1 || segments.length > 2) {
  console.error(`❌ Путь "${target}" не похож на <профессия> или <профессия>/<подразделение>.`);
  process.exit(1);
}

const namePattern = /^[a-z0-9]+(-[a-z0-9]+)*$/;
for (const segment of segments) {
  if (!namePattern.test(segment)) {
    console.error(`❌ Сегмент "${segment}" не проходит регламент kebab-case (строчные, цифры, дефис).`);
    process.exit(1);
  }
}

const isSubdivision = segments.length === 2;
const profession = segments[0];
const subdivision = segments[1] || null;
const unitName = subdivision || profession;
const unitLabel = subdivision ? `${profession}/${subdivision}` : profession;

if (!description || description.trim().length < 40) {
  console.error('❌ Опишите фокус флагом --description (минимум 40 символов).');
  console.error('   Описание работает как триггер активации у агента.');
  process.exit(1);
}

if (!isSubdivision && (withData || withSearch)) {
  console.error('❌ Флаги --with-data и --with-search применяются только к подразделению.');
  process.exit(1);
}

const professionDir = path.join(SKILLS_DIR, profession);
const targetDir = isSubdivision ? path.join(professionDir, subdivision) : professionDir;

if (isSubdivision && !fs.existsSync(path.join(professionDir, 'SKILL.md'))) {
  console.error(`❌ Профессия "${profession}" не найдена: нет ${path.relative(ROOT_DIR, path.join(professionDir, 'SKILL.md'))}.`);
  console.error('   Сначала создайте профессию: node new-skill.mjs <профессия> --description "..."');
  process.exit(1);
}

if (fs.existsSync(targetDir)) {
  console.error(`❌ Путь уже существует: ${path.relative(ROOT_DIR, targetDir)}`);
  process.exit(1);
}

function humanName(slug) {
  return slug.split('-').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ');
}

const today = new Date().toISOString().slice(0, 10);
const paddedDescription = description.trim().split(/\r?\n/).map(line => `  ${line}`).join('\n');

const professionMd = `---
name: ${profession}
version: 0.1.0
description: >-
${paddedDescription}
---

# ${humanName(profession)}: профессия и общий промпт

Этот скилл отвечает за вопрос: **укажите центральный вопрос профессии**. Он объединяет подразделения и задает общую планку работы.

---

## 🚫 Анти-манифест профессии

1. ❌ Сформулируйте 3–5 запретов, которые отсекают дешевые решения в профессии.
   * **Вместо этого:** Назовите проверяемое действие.
   * **Почему:** Назовите риск для пользователя или бизнеса.
2. ❌ Запрет без проверки.
   * **Вместо этого:** Привяжите запрет к команде или артефакту.
   * **Почему:** Непроверяемый запрет остается лозунгом.

**Закон профессии:** сформулируйте главный принцип профессии.

---

## 🧭 Подразделения

| Подразделение | Когда подключать | Вход | Выход |
| :--- | :--- | :--- | :--- |
| \`<подразделение>\` | Назовите задачу подразделения | Назовите вход | Назовите выход |

Правило маршрутизации: сначала прочитайте этот общий промпт. Затем загрузите только нужные подразделения.

---

## ⚙️ Рабочий протокол профессии

1. **Соберите вход.** Назовите факты, ограничения и владельца решения.
2. **Выберите подразделение.** Определите узкий слой задачи.
3. **Загрузите подразделение.** Прочитайте \`PROMPT.md\` целиком.
4. **Соберите артефакт.** Сделайте проверяемый результат.
5. **Проверьте инварианты.** Запустите профильную проверку.
6. **Передайте результат.** Назовите следующий шаг и ограничения.

---

## 🤝 Границы и передача работы

| Сосед | Что получает от профессии | Что отдает профессии |
| :--- | :--- | :--- |
| \`<профессия>\` | Назовите артефакт | Назовите встречный артефакт |

Профессия не подменяет решения соседних профессий. Если задача выходит за границы, передайте ее в \`pipeline\`.

---

## 🚦 Критерии готовности

1. Каждое решение объясняется фактом или ограничением.
2. Артефакт проверен профильной командой или валидатором.
3. Все обязательные состояния и ограничения названы.
4. Нет выдуманных чисел и доказательств.
5. Следующий шаг назван без догадок.
`;

const professionReadme = `# ${humanName(profession)}: профессия

\`${profession}\` — верхний скилл профессии. Он держит общий промпт и подразделения. Агент загружает общий промпт первым, затем открывает только нужное подразделение.

## Фокус профессии

Опишите зону ответственности профессии. Назовите работу, которую она выполняет. Назовите работу, которую она не выполняет.

## Когда активировать

1. Назовите первый класс задач профессии.
2. Назовите второй класс задач профессии.
3. Назовите третий класс задач профессии.

## Состав директории

\`\`\`
${profession}/
├── SKILL.md                 # общий промпт профессии и маршрутизация
├── README.md                # этот документ
└── <подразделение>/
    ├── PROMPT.md            # промпт подразделения
    └── README.md
\`\`\`

## Подразделения

| Подразделение | Задача | Инструменты |
| :--- | :--- | :--- |
| \`<подразделение>\` | Назовите задачу | Назовите инструменты |

## Быстрый старт

\`\`\`bash
# 1. Прочитайте общий промпт профессии
# skills/${profession}/SKILL.md

# 2. Откройте нужное подразделение
# skills/${profession}/<подразделение>/PROMPT.md
\`\`\`

## Регламенты

Профессия соблюдает общие правила коллекции из корня \`AGENTS.md\`: ASD-STE100, планку Craft Floor, закон согласованности данных и запрет выдуманных доказательств.
`;

const subdivisionMd = `---
name: ${unitName}
profession: ${profession}
version: 0.1.0
description: >-
${paddedDescription}
---

# ${humanName(unitName)}: подразделение ${profession}

Подразделение профессии [\`${profession}\`](../SKILL.md). Сначала прочитайте общий промпт профессии: [\`${profession}/SKILL.md\`](../SKILL.md).

Скилл отвечает за вопрос: **укажите центральный вопрос подразделения**. Он не берет на себя соседние подразделения профессии.

---

## 🚫 Анти-манифест (чего подразделение не допускает)

1. ❌ Сформулируйте 3–5 запретов, которые отсекают дешевые решения.
   * **Вместо этого:** Назовите проверяемое действие.
   * **Почему:** Назовите риск.
2. ❌ Запрет без проверки.
   * **Вместо этого:** Привяжите запрет к команде или артефакту.
   * **Почему:** Непроверяемый запрет остается лозунгом.

---

## 🧭 Навигатор подразделения

| Задача | Материал |
| :--- | :--- |
| Заполните таблицу реальными модулями | создайте references/01-<тема>.md |

Правило состава: \`references/\` отвечает за знания, \`data/\` — за факты, \`templates/\` — за готовые артефакты, \`examples/\` — за живые примеры.

---

## ⚙️ Быстрый старт

1. Опишите первые шаги агента при активации подразделения.
2. Приведите команды инструментов, если они есть:

\`\`\`bash
${withSearch ? 'node scripts/search.mjs "<запрос>" --domain <домен>' : '# добавьте команды начального шага'}
\`\`\`

---

## 🤝 Связь с соседями

* Соседнее подразделение — что отдает и что получает.
* Профессия \`${profession}\` — как подразделение встает в общий протокол.

---

## 🚦 Критерии готовности результата

1. Каждый критерий сформулирован как вопрос с ответом «да».
2. Каждый критерий проверяется командой, файлом или фактом.
`;

const subdivisionReadme = `# ${humanName(unitName)}: подразделение ${profession}

> Короткая аннотация: в чем экспертиза подразделения и когда его активирует агент.

## Фокус подразделения

Опишите узкую задачу подразделения внутри профессии \`${profession}\`.

## Когда активировать

Покажите триггеры активации — фразы пользователя, при которых агент обязан открыть это подразделение.

## Состав директории

\`\`\`
${unitName}/
├── PROMPT.md       # промпт: описание, навигатор, критерии готовности
├── README.md       # этот документ
├── references/     # модули базы знаний
├── templates/      # готовые артефакты
└── examples/       # живые примеры
\`\`\`

## Инструменты${withSearch ? `

\`\`\`bash
node scripts/search.mjs "<запрос>" --domain <домен>
\`\`\`
` : `

Подразделение пока работает без исполняемых инструментов; добавьте их через Pipeline Forge.
`}

## Регламент коллекции

Подразделение соблюдает общие регламенты коллекции:

1. Craft Floor — планка качества из \`AGENTS.md\`.
2. ASD-STE100 — стандарты текстов.
3. Запрет заглушек: \`validate.mjs\` из \`pipeline/forge\` ловит маркеры незавершенной работы.

Проверка коллекции:

\`\`\`bash
node skills/pipeline/forge/scripts/validate.mjs
\`\`\`
`;

fs.mkdirSync(targetDir, { recursive: true });

if (isSubdivision) {
  fs.mkdirSync(path.join(targetDir, 'references'), { recursive: true });
  fs.mkdirSync(path.join(targetDir, 'templates'), { recursive: true });
  fs.mkdirSync(path.join(targetDir, 'examples'), { recursive: true });
  fs.writeFileSync(path.join(targetDir, 'PROMPT.md'), subdivisionMd);
  fs.writeFileSync(path.join(targetDir, 'README.md'), subdivisionReadme);

  if (withData || withSearch) {
    fs.mkdirSync(path.join(targetDir, 'data'), { recursive: true });
    const demoCsv = `Term,Category,Definition,Example,See Also
${humanName(unitName)},Example,Заполните определение термина вашего домена.,Сходится с references/ по терминологии.,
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
} else {
  fs.writeFileSync(path.join(targetDir, 'SKILL.md'), professionMd);
  fs.writeFileSync(path.join(targetDir, 'README.md'), professionReadme);
}

console.log('✅ Каркас создан:\n');
console.log(`   ${path.relative(ROOT_DIR, targetDir)}`);
if (isSubdivision) {
  console.log('     PROMPT.md / README.md / references/ / templates/ / examples/');
  if (withData) console.log('     data/ + демо-CSV glossary.csv');
  if (withSearch) console.log('     scripts/search.mjs — байт-в-байт копия канонического поисковика');
} else {
  console.log('     SKILL.md / README.md');
}
console.log('\nДальше по регламенту Pipeline Forge:');
console.log('   1. Заполните навигатор и таблицу подразделений реальными модулями.');
console.log('   2. Обновите версию при наполнении (0.1.0 → 1.0.0 после наполнения).');
console.log('   3. Зарегистрируйте триггеры в evals/triggers.json.');
console.log('   4. Проверьте коллекцию: node skills/pipeline/forge/scripts/validate.mjs');
console.log(`   Дата создания: ${today}`);
