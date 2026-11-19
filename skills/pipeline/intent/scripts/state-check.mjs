#!/usr/bin/env node
import { existsSync, mkdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

/**
 * Pipeline Intent: проверка служебного состояния проекта (PROJECT-STATE.md).
 *
 * Использование:
 *   node state-check.mjs [путь]             — проверить файл или папку проекта
 *   node state-check.mjs --init [путь]      — создать файл из шаблона
 *   node state-check.mjs --strict [путь]    — считать предупреждения ошибками
 */

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const TEMPLATE_PATH = path.resolve(__dirname, '../templates/PROJECT-STATE.md');
const FILE_NAME = 'PROJECT-STATE.md';

const STAGES = {
  route: 'Стадия 0: маршрут и папка плана.',
  brief: 'Стадия 1: интервью и бриф.',
  prototype: 'Стадия 2: прототип нерешаемого вопроса.',
  spec: 'Стадия 3: спецификация.',
  plan: 'Стадия 4: план вертикальных срезов.',
  build: 'Стадия 5: сборка.',
  measure: 'Стадия 6: измерение.',
  maintenance: 'Поддержка после релиза.'
};

const STATUSES = new Set(['active', 'paused', 'blocked', 'done']);
const REQUIRED_FIELDS = ['project', 'stage', 'status', 'updated', 'owner', 'plan'];
const REQUIRED_SECTIONS = [
  'Назначение',
  'Стадия',
  'Стек',
  'Команды',
  'Карта файлов',
  'Артефакты',
  'Решения',
  'Риски и известные сбои',
  'Следующий шаг',
  'Журнал сессий'
];

const SECRET_PATTERNS = [
  { re: /-----BEGIN [A-Z ]*PRIVATE KEY-----/, label: 'приватный ключ' },
  { re: /\bAKIA[0-9A-Z]{16}\b/, label: 'ключ AWS' },
  { re: /\bgh[pousr]_[A-Za-z0-9]{20,}\b/, label: 'токен GitHub' },
  { re: /\bsk-[A-Za-z0-9]{20,}\b/, label: 'ключ API' },
  {
    re: /\b(?:api[_-]?key|secret|password|passwd|token)\s*[:=]\s*['"]?[A-Za-z0-9_-]{12,}/i,
    label: 'значение секрета'
  }
];

const args = process.argv.slice(2);
const flags = new Set(args.filter((a) => a.startsWith('--')));
const values = args.filter((a) => !a.startsWith('--'));
const strict = flags.has('--strict');
const init = flags.has('--init');

const usage = `
Проверка служебного состояния проекта.

Использование:
  node state-check.mjs [путь]
  node state-check.mjs --init [путь]
  node state-check.mjs --strict [путь]

Примеры:
  npm run state
  npm run state:strict
  node state-check.mjs --init .
  node state-check.mjs docs/plans/habit-tracker
`;

if (flags.has('--help') || flags.has('-h')) {
  console.log(usage);
  process.exit(0);
}

const target = values[0] ? path.resolve(values[0]) : process.cwd();

function resolveFile(dirOrFile) {
  if (existsSync(dirOrFile) && statSync(dirOrFile).isDirectory()) {
    return path.join(dirOrFile, FILE_NAME);
  }
  if (path.extname(dirOrFile).toLowerCase() === '.md') return dirOrFile;
  return path.join(dirOrFile, FILE_NAME);
}

function rel(file) {
  return path.relative(process.cwd(), file).split(path.sep).join('/') || FILE_NAME;
}

function projectName(dir) {
  const pkgPath = path.join(dir, 'package.json');
  if (existsSync(pkgPath)) {
    try {
      const pkg = JSON.parse(readFileSync(pkgPath, 'utf8'));
      if (pkg.name) return pkg.name;
    } catch {
      // Имя из package.json не прочитано. Берем имя папки.
    }
  }
  return path.basename(dir) || 'project';
}

if (init) {
  const file = resolveFile(target);
  if (existsSync(file)) {
    console.error(`✗ Файл уже существует: ${rel(file)}`);
    process.exit(1);
  }
  if (!existsSync(TEMPLATE_PATH)) {
    console.error(`✗ Нет шаблона: ${rel(TEMPLATE_PATH)}`);
    process.exit(2);
  }
  const dir = path.dirname(file);
  mkdirSync(dir, { recursive: true });
  const now = new Date();
  const date = [
    now.getFullYear(),
    String(now.getMonth() + 1).padStart(2, '0'),
    String(now.getDate()).padStart(2, '0')
  ].join('-');
  const text = readFileSync(TEMPLATE_PATH, 'utf8')
    .replace(/{{PROJECT}}/g, projectName(dir))
    .replace(/{{DATE}}/g, date)
    .replace(/{{AGENT}}/g, 'AI-агент');
  writeFileSync(file, text);
  console.log(`✓ Создан ${rel(file)}`);
  console.log('Заполните разделы фактами. Неизвестное помечайте [УТОЧНИТЬ: вопрос].');
  console.log(`Проверка: node ${rel(fileURLToPath(import.meta.url))} ${rel(file)}`);
  process.exit(0);
}

const file = resolveFile(target);
if (!existsSync(file)) {
  console.error(`✗ Не найден ${rel(file)}`);
  console.error('Создайте файл: node skills/pipeline/intent/scripts/state-check.mjs --init .');
  process.exit(2);
}

const text = readFileSync(file, 'utf8');
const errors = [];
const warnings = [];
const error = (message) => errors.push(message);
const warn = (message) => warnings.push(message);

function parseFrontmatter(content) {
  const match = content.match(/^---\r?\n([\s\S]*?)\r?\n---/);
  if (!match) return null;
  const fields = {};
  for (const line of match[1].split(/\r?\n/)) {
    const field = line.match(/^([A-Za-z_][\w-]*):\s*(.*)$/);
    if (field) fields[field[1]] = field[2].trim().replace(/^["']|["']$/g, '');
  }
  return fields;
}

function sectionBody(name) {
  const heading = new RegExp(`^##\\s+.*${name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\s*$`, 'm');
  const match = heading.exec(text);
  if (!match) return null;
  const start = match.index + match[0].length;
  const rest = text.slice(start);
  const next = rest.search(/^##\s+/m);
  return next === -1 ? rest : rest.slice(0, next);
}

function isPlaceholder(value) {
  return !value || value.includes('[УТОЧНИТЬ') || /^\{\{.*\}\}$/.test(value);
}

function backtickedPaths(body) {
  const paths = [];
  for (const match of body.matchAll(/`([^`\n]+)`/g)) {
    const value = match[1].trim();
    if (!value || value.includes(' ') || value.includes('<') || value.includes('>')) continue;
    if (value.includes('[') || value.includes('*') || value.startsWith('http')) continue;
    const looksLikePath =
      /^(?:\.{0,2}\/|\/)/.test(value) ||
      value.includes('/') ||
      /\.(md|json|mjs|js|html|css|csv|yml|yaml|sql|txt|sh)$/i.test(value);
    if (looksLikePath) paths.push(value);
  }
  return paths;
}

const fm = parseFrontmatter(text);
if (!fm) {
  error('Нет YAML frontmatter.');
} else {
  for (const field of REQUIRED_FIELDS) {
    if (!fm[field]) error(`В frontmatter нет поля "${field}".`);
  }

  if (fm.project && isPlaceholder(fm.project)) error('Поле "project" не заполнено.');
  if (fm.stage && !STAGES[fm.stage]) {
    error(`Поле "stage" вне списка: ${Object.keys(STAGES).join(', ')}.`);
  }
  if (fm.status && !STATUSES.has(fm.status)) {
    error(`Поле "status" вне списка: ${[...STATUSES].join(', ')}.`);
  }
  if (fm.owner && isPlaceholder(fm.owner)) warn('Поле "owner" не заполнено.');

  if (fm.updated) {
    const parsed = new Date(`${fm.updated}T00:00:00Z`);
    const valid = !Number.isNaN(parsed.getTime()) && parsed.toISOString().slice(0, 10) === fm.updated;
    if (!valid) {
      error('Поле "updated" должно быть датой в формате YYYY-MM-DD.');
    } else {
      const ageDays = Math.floor((Date.now() - parsed.getTime()) / 86400000);
      if (ageDays > 30 && fm.status === 'active') {
        warn(`Файл не обновлялся ${ageDays} дней.`);
      }
      if (ageDays < -1) warn('Поле "updated" стоит в будущем.');
    }
  }

  if (fm.plan && fm.plan !== 'none') {
    const planPath = path.resolve(path.dirname(file), fm.plan);
    if (!existsSync(planPath)) warn(`Активный план не найден: ${fm.plan}`);
  }
}

for (const section of REQUIRED_SECTIONS) {
  const body = sectionBody(section);
  if (body === null) {
    error(`Нет раздела "## ${section}".`);
    continue;
  }
  if (body.replace(/[|\s:-]/g, '').length < 5) {
    error(`Раздел "## ${section}" пуст.`);
  }
}

const nextBody = sectionBody('Следующий шаг');
if (nextBody !== null) {
  const actions = nextBody
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => /^(\d+\.|[-*])\s+\S/.test(line));
  if (actions.length === 0) error('Раздел "Следующий шаг" без пункта действия.');
  if (actions.some((line) => line.includes('[УТОЧНИТЬ'))) {
    error('Раздел "Следующий шаг" содержит незаполненный маркер.');
  }
}

const logBody = sectionBody('Журнал сессий');
if (logBody !== null) {
  const rows = logBody
    .split(/\r?\n/)
    .filter((line) => /^\|\s*\d{4}-\d{2}-\d{2}\s*\|/.test(line.trim()));
  if (rows.length === 0) error('В "Журнале сессий" нет записи с датой.');
}

const commandsBody = sectionBody('Команды');
if (commandsBody !== null) {
  const rows = commandsBody
    .split(/\r?\n/)
    .filter((line) => line.trim().startsWith('|') && !/^\|\s*:?-{3,}/.test(line.trim()));
  const realCommands = rows.filter((line) => /`[^`]+`/.test(line) && !line.includes('[УТОЧНИТЬ'));
  if (realCommands.length === 0) warn('В разделе "Команды" нет проверенной команды.');
}

const placeholders = text.match(/\[УТОЧНИТЬ:[^\]]*\]/g) || [];
if (placeholders.length > 0) {
  warn(`Открытых маркеров [УТОЧНИТЬ]: ${placeholders.length}.`);
}

const pathBodies = [sectionBody('Карта файлов'), sectionBody('Артефакты')].filter(Boolean);
const paths = [...new Set(pathBodies.flatMap((body) => backtickedPaths(body)))];
for (const item of paths) {
  if (item === FILE_NAME || item === 'none') continue;
  if (!existsSync(path.resolve(path.dirname(file), item))) {
    warn(`Путь из состояния не найден: ${item}`);
  }
}

for (const pattern of SECRET_PATTERNS) {
  if (pattern.re.test(text)) error(`Похоже на секрет: ${pattern.label}.`);
}

console.log(`\n🗂️  Проверка состояния: ${rel(file)}\n`);

if (errors.length === 0 && warnings.length === 0) {
  console.log('✅ Файл состояния заполнен и не содержит запрещенных данных.');
  process.exit(0);
}

for (const message of errors) console.error(`✗ ${message}`);
for (const message of warnings) console.warn(`⚠️  ${message}`);

const failed = errors.length > 0 || (strict && warnings.length > 0);
console.log(
  `\n${failed ? '❌ Проверка не пройдена' : '✅ Критических ошибок нет'}: ` +
  `${errors.length} ошибок, ${warnings.length} предупреждений.`
);
process.exit(failed ? 1 : 0);
