#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

/**
 * Pipeline Intake: сканер проекта и генератор черновика PROJECT-STATE.md.
 *
 * Использование:
 *   node scan.mjs [путь]            — напечатать черновик
 *   node scan.mjs [путь] --write    — создать PROJECT-STATE.md
 *   node scan.mjs [путь] --json     — вывести сводку в JSON
 */

const IGNORES = new Set([
  '.git', '.next', '.cache', '.turbo', 'node_modules', 'dist', 'build',
  'coverage', 'vendor', 'tmp', 'out', '.venv', '__pycache__'
]);

const args = process.argv.slice(2);
const flags = new Set(args.filter((item) => item.startsWith('--')));
const values = args.filter((item) => !item.startsWith('--'));
const root = path.resolve(values[0] || process.cwd());
const write = flags.has('--write');
const force = flags.has('--force');
const json = flags.has('--json');

if (flags.has('--help') || flags.has('-h')) {
  console.log(`
Сканер проекта для pipeline/intake.

Использование:
  node scan.mjs [путь]
  node scan.mjs [путь] --write
  node scan.mjs [путь] --write --force
  node scan.mjs [путь] --json
`);
  process.exit(0);
}

function exists(file) {
  return fs.existsSync(file);
}

function readText(file) {
  try {
    return fs.readFileSync(file, 'utf8');
  } catch {
    return '';
  }
}

function readJson(file) {
  try {
    return JSON.parse(readText(file));
  } catch {
    return null;
  }
}

function localDate() {
  const now = new Date();
  return [
    now.getFullYear(),
    String(now.getMonth() + 1).padStart(2, '0'),
    String(now.getDate()).padStart(2, '0')
  ].join('-');
}

function walk(dir, depth, acc) {
  if (depth > 3) return acc;
  let entries = [];
  try {
    entries = fs.readdirSync(dir, { withFileTypes: true });
  } catch {
    return acc;
  }
  for (const entry of entries) {
    if (IGNORES.has(entry.name)) continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      acc.dirs.push(full);
      walk(full, depth + 1, acc);
    } else if (entry.isFile()) {
      acc.files.push(full);
    }
  }
  return acc;
}

const tree = walk(root, 0, { files: [], dirs: [] });
const rel = (file) => path.relative(root, file).split(path.sep).join('/');

function has(name) {
  return exists(path.join(root, name));
}

function findFile(pattern) {
  return tree.files.find((file) => pattern.test(path.basename(file))) || null;
}

const pkg = readJson(path.join(root, 'package.json'));
const project = (pkg && pkg.name) || path.basename(root) || 'project';

function gitInfo() {
  try {
    const inside = execFileSync('git', ['rev-parse', '--is-inside-work-tree'], {
      cwd: root, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore']
    }).trim();
    if (inside !== 'true') return null;
    const branch = execFileSync('git', ['branch', '--show-current'], {
      cwd: root, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore']
    }).trim();
    const last = execFileSync('git', ['log', '-1', '--format=%h %s'], {
      cwd: root, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore']
    }).trim();
    return { branch: branch || 'detached', last: last || 'none' };
  } catch {
    return null;
  }
}

const git = gitInfo();

function stackRows() {
  const rows = [];
  const deps = Object.assign({}, (pkg && pkg.dependencies) || {}, (pkg && pkg.devDependencies) || {});
  const hasDep = (name) => Object.prototype.hasOwnProperty.call(deps, name);

  if (pkg) {
    const nodeVersion = pkg.engines && pkg.engines.node ? pkg.engines.node : 'не задана';
    rows.push(['Runtime', 'Node.js', nodeVersion, 'Пакет `package.json`.']);
  }
  if (has('tsconfig.json')) rows.push(['Язык', 'TypeScript', 'из `tsconfig.json`', 'Строгая типизация.']);
  else if (pkg) rows.push(['Язык', 'JavaScript', 'из `package.json`', 'Среда Node.js.']);

  if (has('pnpm-lock.yaml')) rows.push(['Пакеты', 'pnpm', 'lockfile', 'Повторяемая установка.']);
  else if (has('yarn.lock')) rows.push(['Пакеты', 'Yarn', 'lockfile', 'Повторяемая установка.']);
  else if (has('package-lock.json')) rows.push(['Пакеты', 'npm', 'lockfile', 'Повторяемая установка.']);

  if (findFile(/^next\.config\./)) rows.push(['Каркас', 'Next.js', 'конфигурация', 'Маршрутизация и сборка.']);
  else if (findFile(/^vite\.config\./)) rows.push(['Каркас', 'Vite', 'конфигурация', 'Сборка интерфейса.']);
  else if (findFile(/^nuxt\.config\./)) rows.push(['Каркас', 'Nuxt', 'конфигурация', 'Серверный рендеринг.']);
  else if (findFile(/^svelte\.config\./)) rows.push(['Каркас', 'SvelteKit', 'конфигурация', 'Маршрутизация и сборка.']);
  else if (has('angular.json')) rows.push(['Каркас', 'Angular', '`angular.json`', 'Сборка интерфейса.']);

  if (hasDep('react')) rows.push(['UI', 'React', deps.react, 'Компоненты интерфейса.']);
  if (hasDep('vue')) rows.push(['UI', 'Vue', deps.vue, 'Компоненты интерфейса.']);
  if (hasDep('@supabase/supabase-js') || has('supabase')) {
    rows.push(['Данные', 'Supabase', 'по зависимости', 'База и доступ по ролям.']);
  }
  if (has('prisma/schema.prisma') || hasDep('@prisma/client')) {
    rows.push(['Данные', 'Prisma', 'схема', 'Модель данных и миграции.']);
  }
  if (hasDep('pg') || hasDep('postgres')) rows.push(['Данные', 'PostgreSQL', 'по зависимости', 'Основная база.']);
  if (has('Dockerfile') || has('docker-compose.yml')) {
    rows.push(['Среда', 'Docker', 'конфигурация', 'Повторяемый запуск.']);
  }
  if (has('.github/workflows')) rows.push(['CI', 'GitHub Actions', 'workflows', 'Проверки на push.']);
  if (has('requirements.txt') || has('pyproject.toml')) rows.push(['Runtime', 'Python', 'файл зависимостей', 'Скрипты и сервисы.']);
  if (has('go.mod')) rows.push(['Runtime', 'Go', '`go.mod`', 'Сервисные бинарники.']);
  if (has('Cargo.toml')) rows.push(['Runtime', 'Rust', '`Cargo.toml`', 'Сервисные бинарники.']);
  if (hasDep('vitest')) rows.push(['Тесты', 'Vitest', deps.vitest, 'Модульные тесты.']);
  if (hasDep('jest')) rows.push(['Тесты', 'Jest', deps.jest, 'Модульные тесты.']);
  if (hasDep('@playwright/test')) rows.push(['Тесты', 'Playwright', deps['@playwright/test'], 'Сквозные сценарии.']);

  return rows.length ? rows : [['Стек', '[УТОЧНИТЬ: язык и каркас]', '[УТОЧНИТЬ: версия]', 'Маркеры не найдены.']];
}

function commandRows() {
  const rows = [];
  if (has('pnpm-lock.yaml')) rows.push(['Установка', 'pnpm install --frozen-lockfile']);
  else if (has('yarn.lock')) rows.push(['Установка', 'yarn install --frozen-lockfile']);
  else if (has('package-lock.json')) rows.push(['Установка', 'npm ci']);
  else if (has('requirements.txt')) rows.push(['Установка', 'pip install -r requirements.txt']);

  const scripts = (pkg && pkg.scripts) || {};
  const preferred = [
    ['dev', 'Запуск'],
    ['start', 'Запуск'],
    ['build', 'Сборка'],
    ['test', 'Тесты'],
    ['lint', 'Проверка стиля'],
    ['typecheck', 'Проверка типов'],
    ['format', 'Форматирование'],
    ['migrate', 'Миграции'],
    ['deploy', 'Выкладка']
  ];
  for (const [name, label] of preferred) {
    if (!scripts[name]) continue;
    const command = name === 'test' ? 'npm test' : name === 'start' ? 'npm start' : `npm run ${name}`;
    rows.push([label, command]);
  }
  if (has('Makefile')) {
    const makefile = readText(path.join(root, 'Makefile'));
    for (const line of makefile.split(/\r?\n/)) {
      const match = line.match(/^([A-Za-z0-9_-]+):(?:\s|$)/);
      if (match && ['test', 'build', 'run', 'dev', 'lint'].includes(match[1])) {
        rows.push([`make ${match[1]}`, `make ${match[1]}`]);
      }
    }
  }
  if (!rows.length) {
    rows.push(['Запуск', '[УТОЧНИТЬ: команда запуска]']);
    rows.push(['Тесты', '[УТОЧНИТЬ: команда тестов]']);
    rows.push(['Сборка', '[УТОЧНИТЬ: команда сборки]']);
  }
  return rows;
}

function fileRows() {
  const known = new Map([
    ['README.md', 'Описание проекта и быстрый старт.'],
    ['AGENTS.md', 'Правила для AI-агентов.'],
    ['CLAUDE.md', 'Правила для Claude.'],
    ['CONTRIBUTING.md', 'Регламент вклада.'],
    ['CHANGELOG.md', 'История версий.'],
    ['package.json', 'Версия, команды и зависимости.'],
    ['src', 'Исходный код.'],
    ['app', 'Маршруты и экраны.'],
    ['pages', 'Маршруты и экраны.'],
    ['components', 'Компоненты интерфейса.'],
    ['tests', 'Тесты.'],
    ['test', 'Тесты.'],
    ['scripts', 'Служебные скрипты.'],
    ['docs', 'Документация и планы.'],
    ['migrations', 'Миграции базы данных.'],
    ['supabase', 'Схема и политики Supabase.'],
    ['.github', 'CI и шаблоны GitHub.'],
    ['Dockerfile', 'Сборка контейнера.'],
    ['docker-compose.yml', 'Локальная среда.']
  ]);
  const rows = [];
  let entries = [];
  try {
    entries = fs.readdirSync(root, { withFileTypes: true });
  } catch {
    entries = [];
  }
  for (const entry of entries) {
    if (IGNORES.has(entry.name) || entry.name.startsWith('.')) continue;
    const role = known.get(entry.name);
    if (!role) continue;
    rows.push([entry.name + (entry.isDirectory() ? '/' : ''), role, '[УТОЧНИТЬ: владелец]']);
  }
  return rows.length ? rows : [['[УТОЧНИТЬ: путь]', '[УТОЧНИТЬ: роль файла]', '[УТОЧНИТЬ: владелец]']];
}

function planInfo() {
  const plansDir = path.join(root, 'docs/plans');
  if (!exists(plansDir)) return { plan: 'none', stage: has('package.json') || tree.files.length > 5 ? 'maintenance' : 'route', reason: 'План не найден.' };

  let dirs = [];
  try {
    dirs = fs.readdirSync(plansDir, { withFileTypes: true })
      .filter((entry) => entry.isDirectory())
      .map((entry) => path.join(plansDir, entry.name));
  } catch {
    dirs = [];
  }
  if (!dirs.length) return { plan: 'none', stage: 'route', reason: 'Папка планов пуста.' };

  const score = (dir) => {
    const files = ['TICKETS.md', 'SPEC.md', 'BRIEF.md'];
    let value = 0;
    for (const file of files) {
      try { value = Math.max(value, fs.statSync(path.join(dir, file)).mtimeMs); } catch { /* файла нет */ }
    }
    return value;
  };
  dirs.sort((a, b) => score(b) - score(a));
  const active = dirs[0];
  const plan = rel(active);
  const tickets = readText(path.join(active, 'TICKETS.md'));
  const spec = readText(path.join(active, 'SPEC.md'));
  const brief = readText(path.join(active, 'BRIEF.md'));
  const open = (tickets.match(/- \[\s\]/g) || []).length;
  const closed = (tickets.match(/- \[x\]/gi) || []).length;

  if (tickets && open > 0) {
    return {
      plan,
      stage: closed > 0 ? 'build' : 'plan',
      reason: open > 0 ? `Открытых критериев: ${open}.` : 'План срезов готов.',
      open, closed
    };
  }
  if (tickets && open === 0 && closed > 0) return { plan, stage: 'measure', reason: 'Все критерии закрыты.', open, closed };
  if (spec) return { plan, stage: 'plan', reason: 'Спека готова. План срезов не найден.', open, closed };
  if (brief) {
    const proto = tree.files.some((file) => /PROTO-.*\.html$/i.test(file) && file.startsWith(active));
    return { plan, stage: proto ? 'prototype' : 'brief', reason: proto ? 'Есть прототип.' : 'Есть бриф.', open, closed };
  }
  return { plan, stage: 'route', reason: 'Артефакты плана не найдены.', open, closed };
}

function artifactRows(info) {
  const rows = [];
  if (info.plan !== 'none') {
    for (const [name, file] of [['Бриф', 'BRIEF.md'], ['Спека', 'SPEC.md'], ['План', 'TICKETS.md']]) {
      const full = path.join(root, info.plan, file);
      if (exists(full)) rows.push([name, `${info.plan}/${file}`, 'есть']);
    }
    rows.push(['Активный план', info.plan, info.stage]);
  }
  for (const [name, file] of [
    ['Журнал решений', 'docs/DECISIONS.md'],
    ['Известные сбои', 'docs/KNOWN-ISSUES.md'],
    ['Карта контекста', 'docs/CONTEXT-MAP.md']
  ]) {
    if (exists(path.join(root, file))) rows.push([name, file, 'есть']);
  }
  return rows.length ? rows : [['Артефакты', 'none', 'нет']];
}

function ownerName() {
  try {
    return execFileSync('git', ['config', 'user.name'], {
      cwd: root, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore']
    }).trim() || '[УТОЧНИТЬ: владелец проекта]';
  } catch {
    return '[УТОЧНИТЬ: владелец проекта]';
  }
}

function table(headers, rows) {
  const clean = rows.map((row) => row.map((cell) => String(cell).replace(/\|/g, '\\|')));
  const lines = [`| ${headers.join(' | ')} |`, `| ${headers.map(() => ':---').join(' | ')} |`];
  for (const row of clean) lines.push(`| ${row.join(' | ')} |`);
  return lines.join('\n');
}

const info = planInfo();
const context = {
  project,
  stage: info.stage,
  reason: info.reason,
  plan: info.plan,
  git,
  stack: stackRows(),
  commands: commandRows(),
  files: fileRows(),
  artifacts: artifactRows(info)
};

if (json) {
  console.log(JSON.stringify(context, null, 2));
  process.exit(0);
}

const state = `---
project: "${project}"
stage: "${info.stage}"
status: "active"
updated: "${localDate()}"
owner: "${ownerName()}"
plan: "${info.plan}"
---

# Состояние проекта: ${project}

> Черновик создан сканером \`pipeline/intake\`. Проверьте факты и заполните маркеры.

## 📌 Назначение

${readText(path.join(root, 'README.md')).split(/\r?\n/).find((line) => line.trim() && !line.startsWith('#')) || '[УТОЧНИТЬ: что делает проект, для кого и какую задачу решает]'}

## 🚦 Стадия

| Поле | Значение |
| :--- | :--- |
| Стадия | \`${info.stage}\` |
| Причина | ${info.reason} |
| Активный план | \`${info.plan}\` |
| Ветка | \`${git ? git.branch : 'не git'}\` |
| Последний коммит | ${git ? `\`${git.last}\`` : 'нет'} |

## 🧱 Стек

${table(['Слой', 'Технология', 'Версия', 'Зачем'], context.stack)}

## 🛠️ Команды

${table(['Действие', 'Команда'], context.commands)}

## 🗂️ Карта файлов

${table(['Путь', 'Роль', 'Владелец'], context.files)}

## 📦 Артефакты

${table(['Артефакт', 'Путь', 'Статус'], context.artifacts)}

## 🧠 Решения

| Номер | Дата | Решение | Причина | Статус |
| :--- | :--- | :--- | :--- | :--- |
| Р-01 | ${localDate()} | [УТОЧНИТЬ: устойчивое решение] | [УТОЧНИТЬ: причина] | действует |

Полный журнал: \`docs/DECISIONS.md\`.

## ⚠️ Риски и известные сбои

| Риск или сбой | Влияние | Мера | Владелец |
| :--- | :--- | :--- | :--- |
| [УТОЧНИТЬ: риск] | [УТОЧНИТЬ: влияние] | [УТОЧНИТЬ: мера] | [УТОЧНИТЬ: владелец] |

Известные сбои: \`docs/KNOWN-ISSUES.md\`.

## ▶️ Следующий шаг

1. Проверить стек и команды в этом файле.
2. Заполнить маркеры \`[УТОЧНИТЬ]\` фактами.
3. Передать файл в \`pipeline/intent\` со стадией \`${info.stage}\`.

## 🕘 Журнал сессий

| Дата | Агент | Задача | Результат | Дальше |
| :--- | :--- | :--- | :--- | :--- |
| ${localDate()} | AI-агент | Первое знакомство с проектом. | Черновик состояния собран сканером. | Проверить факты и заполнить пробелы. |
`;

if (!write) {
  process.stdout.write(state);
  process.exit(0);
}

const target = path.join(root, 'PROJECT-STATE.md');
if (exists(target) && !force) {
  console.error(`✗ Файл уже существует: ${rel(target)}. Используйте --force для перезаписи.`);
  process.exit(1);
}
fs.writeFileSync(target, state);
console.log(`✓ Создан ${rel(target)}`);
console.log('Проверьте факты и заполните маркеры [УТОЧНИТЬ: вопрос].');
console.log('Проверка: npm run state');
