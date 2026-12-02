#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

/**
 * Pipeline Intake: генератор карты контекста коллекции.
 *
 * Использование:
 *   node context-map.mjs            — напечатать карту
 *   node context-map.mjs --write    — записать docs/CONTEXT-MAP.md
 *   node context-map.mjs --check    — проверить актуальность карты
 */

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '../../../..');
const SKILLS_DIR = path.join(ROOT, 'skills');
const AGENTS_DIR = path.join(ROOT, 'agents');
const TARGET = path.join(ROOT, 'docs/CONTEXT-MAP.md');
const IGNORES = new Set(['node_modules', '.git', 'out', 'coverage', '.cache']);

const args = new Set(process.argv.slice(2));
const write = args.has('--write');
const check = args.has('--check');

if (args.has('--help') || args.has('-h')) {
  console.log(`
Карта контекста коллекции.

Использование:
  node context-map.mjs
  node context-map.mjs --write
  node context-map.mjs --check
`);
  process.exit(0);
}

function exists(target) {
  return fs.existsSync(target);
}

function listEntries(dir) {
  try {
    return fs.readdirSync(dir, { withFileTypes: true });
  } catch {
    return [];
  }
}

function countFiles(dir) {
  if (!exists(dir)) return 0;
  let total = 0;
  for (const entry of listEntries(dir)) {
    if (IGNORES.has(entry.name)) continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) total += countFiles(full);
    else if (entry.isFile()) total += 1;
  }
  return total;
}

function fileNames(dir) {
  if (!exists(dir)) return [];
  return listEntries(dir)
    .filter((entry) => entry.isFile())
    .map((entry) => entry.name)
    .sort();
}

function displayCount(value) {
  return value === 0 ? '—' : String(value);
}

function displayNames(names) {
  return names.length === 0 ? '—' : names.map((name) => `\`${name}\``).join(', ');
}

function unitRow(key, promptPath, type) {
  const unitDir = path.dirname(path.join(ROOT, promptPath));
  const readme = exists(path.join(unitDir, 'README.md')) ? 'есть' : 'нет';
  const references = countFiles(path.join(unitDir, 'references'));
  const scripts = fileNames(path.join(unitDir, 'scripts'));
  const templates = fileNames(path.join(unitDir, 'templates'));
  const data = countFiles(path.join(unitDir, 'data'));
  const examples = countFiles(path.join(unitDir, 'examples'));
  const assets = [
    displayCount(references),
    displayNames(scripts),
    displayNames(templates),
    displayCount(data),
    displayCount(examples)
  ];
  return `| \`${key}\` | ${type} | \`${promptPath}\` | ${readme} | ${assets.join(' | ')} |`;
}

function professionRows() {
  const rows = [];
  const professions = listEntries(SKILLS_DIR)
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name)
    .filter((name) => exists(path.join(SKILLS_DIR, name, 'SKILL.md')))
    .sort();

  for (const profession of professions) {
    rows.push(unitRow(profession, `skills/${profession}/SKILL.md`, 'Профессия'));
    const subdivisions = listEntries(path.join(SKILLS_DIR, profession))
      .filter((entry) => entry.isDirectory())
      .map((entry) => entry.name)
      .filter((name) => exists(path.join(SKILLS_DIR, profession, name, 'PROMPT.md')))
      .sort();
    for (const subdivision of subdivisions) {
      rows.push(unitRow(`${profession}/${subdivision}`, `skills/${profession}/${subdivision}/PROMPT.md`, 'Подразделение'));
    }
  }
  return rows;
}

function parseAgentMeta(filePath) {
  const raw = fs.readFileSync(filePath, 'utf8');
  const match = raw.match(/^---\r?\n([\s\S]*?)\r?\n---/);
  const fm = match ? match[1] : '';
  const egmRole = (fm.match(/^egm_role:\s*([^\s]+)/m) || [])[1] || '—';
  const mode = (fm.match(/^mode:\s*([^\s]+)/m) || [])[1] || '—';
  const workspace = (fm.match(/^workspace:\s*([^\s]+)/m) || [])[1] || '—';
  const skills = [];
  const skillsBlock = fm.match(/^skills:\s*\r?\n((?:\s+-\s+.+\r?\n?)+)/m);
  if (skillsBlock) {
    for (const line of skillsBlock[1].split(/\r?\n/)) {
      const m = line.match(/^\s+-\s+(.+)$/);
      if (m) skills.push(m[1].trim());
    }
  }
  return { egmRole, mode, workspace, skills };
}

function agentRows() {
  if (!exists(AGENTS_DIR)) return [];
  return listEntries(AGENTS_DIR)
    .filter((entry) => entry.isFile() && entry.name.endsWith('.md') && entry.name !== 'README.md')
    .map((entry) => entry.name)
    .sort()
    .map((name) => {
      const slug = name.replace(/\.md$/, '');
      const meta = parseAgentMeta(path.join(AGENTS_DIR, name));
      return `| \`${slug}\` | \`${meta.egmRole}\` | \`${meta.mode}\` | \`${meta.workspace}\` | ${displayNames(meta.skills)} | \`agents/${name}\` |`;
    });
}

const entryPoints = [
  ['Правила агента', 'AGENTS.md'],
  ['Состояние проекта', 'PROJECT-STATE.md'],
  ['Передача сессии', 'HANDOFF.md'],
  ['Устойчивые решения', 'docs/DECISIONS.md'],
  ['Известные сбои', 'docs/KNOWN-ISSUES.md'],
  ['Карта контекста', 'docs/CONTEXT-MAP.md'],
  ['Subagents & EGM', 'agents/README.md'],
  ['EGM Protocol', 'skills/pipeline/intent/references/06-egm-and-subagents.md'],
  ['Триггеры скиллов', 'evals/triggers.json'],
  ['Валидатор коллекции', 'skills/pipeline/forge/scripts/validate.mjs'],
  ['Проверка состояния', 'skills/pipeline/intent/scripts/state-check.mjs'],
  ['Проверка дрейфа', 'skills/pipeline/intent/scripts/state-drift.mjs'],
  ['Сканер проекта', 'skills/pipeline/intake/scripts/scan.mjs']
].filter(([, file]) => file === 'docs/CONTEXT-MAP.md' || exists(path.join(ROOT, file)));

const agentRowsList = agentRows();
const agentsSection = agentRowsList.length > 0
  ? `\n## 🤖 Subagents (EGM)\n\n| Key | EGM Role | Mode | Workspace | Skills | File |\n| :--- | :--- | :--- | :--- | :--- | :--- |\n${agentRowsList.join('\n')}\n`
  : '';

const map = `# Карта контекста

> Файл создан командой \`npm run context:write\`. Не редактируйте его вручную. Проверка: \`npm run context:check\`. Карта показывает, какие файлы открывает агент для каждой роли. Она не заменяет \`PROJECT-STATE.md\`.

## 🧭 Как пользоваться картой

1. Найдите роль в таблице ниже.
2. Откройте промпт роли.
3. Проверьте справочники, скрипты, шаблоны и данные.
4. Передайте работу соседней роли по правилам профессии.

## 🗂️ Профессии и подразделения

| Ключ | Тип | Промпт | README | Справочники | Скрипты | Шаблоны | Данные | Примеры |
| :--- | :--- | :--- | :---: | :---: | :--- | :--- | :--- | :---: |
${professionRows().join('\n')}
${agentsSection}
## 🚪 Точки входа

| Задача | Файл |
| :--- | :--- |
${entryPoints.map(([label, file]) => `| ${label} | \`${file}\` |`).join('\n')}

## 🧪 Проверки

| Проверка | Команда |
| :--- | :--- |
| Карта актуальна | \`npm run context:check\` |
| Коллекция целостна | \`npm run validate\` |
| Состояние заполнено | \`npm run state\` |
| Код не обогнал состояние | \`npm run state:drift\` |
| Триггеры точны | \`npm run eval -- --all\` |
`;

if (check) {
  if (!exists(TARGET)) {
    console.error('✗ Карта не найдена: docs/CONTEXT-MAP.md');
    console.error('Создайте карту: npm run context:write');
    process.exit(1);
  }
  const current = fs.readFileSync(TARGET, 'utf8');
  if (current !== map) {
    console.error('✗ Карта устарела: docs/CONTEXT-MAP.md');
    console.error('Обновите карту: npm run context:write');
    process.exit(1);
  }
  console.log('✅ Карта контекста актуальна.');
  process.exit(0);
}

if (write) {
  fs.mkdirSync(path.dirname(TARGET), { recursive: true });
  fs.writeFileSync(TARGET, map);
  console.log('✓ Карта записана: docs/CONTEXT-MAP.md');
  process.exit(0);
}

process.stdout.write(map);
