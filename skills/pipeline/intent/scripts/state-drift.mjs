#!/usr/bin/env node
import { execFileSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import path from 'node:path';

/**
 * Pipeline Intent: защита состояния от устаревания.
 *
 * Сравнивает последний коммит кода и последний коммит PROJECT-STATE.md.
 * Если код ушел вперед, состояние считается устаревшим.
 *
 * Использование:
 *   node state-drift.mjs
 *   node state-drift.mjs --strict
 *   node state-drift.mjs --max-age 14
 */

const args = process.argv.slice(2);
const strict = args.includes('--strict');
const maxAgeIndex = args.indexOf('--max-age');
const maxAge = maxAgeIndex === -1 ? 30 : Number(args[maxAgeIndex + 1] || 30);

if (args.includes('--help') || args.includes('-h')) {
  console.log(`
Проверка отставания состояния от кода.

Использование:
  node state-drift.mjs
  node state-drift.mjs --strict
  node state-drift.mjs --max-age 14
`);
  process.exit(0);
}

const root = process.cwd();
const stateFile = 'PROJECT-STATE.md';
const codePaths = ['skills', 'agents', 'mcp', 'scripts', 'benchmarks', 'starters', 'evals', 'package.json', '.github'];

if (!existsSync(path.join(root, stateFile))) {
  console.error(`✗ Не найден ${stateFile} в корне проекта.`);
  console.error('Создайте файл: npm run state -- --init .');
  process.exit(2);
}

function git(gitArgs) {
  try {
    return execFileSync('git', gitArgs, {
      cwd: root,
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'ignore']
    }).trim();
  } catch {
    return '';
  }
}

const inside = git(['rev-parse', '--is-inside-work-tree']);
if (inside !== 'true') {
  console.log('ℹ️ Git не найден. Проверка дрейфа пропущена.');
  process.exit(strict ? 1 : 0);
}

const stateHash = git(['log', '-1', '--format=%H', '--', stateFile]);
const stateTime = Number(git(['log', '-1', '--format=%ct', '--', stateFile]) || 0);
const codeTime = Number(git(['log', '-1', '--format=%ct', '--', ...codePaths]) || 0);
const stateDirty = git(['status', '--porcelain', '--', stateFile]) !== '';
const codeDirty = git(['status', '--porcelain', '--', ...codePaths]) !== '';

const warnings = [];
const notes = [];

if (stateDirty) {
  notes.push('Есть незакоммиченные изменения состояния. Проверка считает состояние свежим.');
} else if (!stateHash) {
  warnings.push('Состояние еще не закоммичено. История обновлений пуста.');
}

if (!stateDirty && stateHash && codeTime > stateTime) {
  const count = git(['rev-list', '--count', `${stateHash}..HEAD`, '--', ...codePaths]) || '?';
  const days = Math.floor((Date.now() / 1000 - stateTime) / 86400);
  warnings.push(`Состояние отстает от кода: ${count} коммитов, ${days} дней с обновления.`);
}

if (stateTime > 0) {
  const ageDays = Math.floor((Date.now() / 1000 - stateTime) / 86400);
  if (ageDays > maxAge && !stateDirty) {
    warnings.push(`Состояние не обновлялось ${ageDays} дней. Порог: ${maxAge}.`);
  }
}

if (codeDirty) {
  notes.push('Есть незакоммиченные изменения кода. Дрейф может быть скрыт до коммита.');
}

console.log(`\n🧭 Проверка дрейфа состояния: ${stateFile}\n`);
for (const note of notes) console.log(`ℹ️  ${note}`);
for (const warning of warnings) console.warn(`⚠️  ${warning}`);

if (warnings.length === 0) {
  console.log('✅ Состояние не отстает от кода.');
  process.exit(0);
}

console.log(`\n${strict ? '❌ Строгая проверка не пройдена' : '✅ Критических ошибок нет'}: ${warnings.length} предупреждений.`);
console.log('Обновите PROJECT-STATE.md и журнал сессий.');
process.exit(strict ? 1 : 0);
