#!/usr/bin/env node
import { spawnSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');
const BUDGET_SCRIPT = path.join(ROOT, 'skills/web-ultimate-builder/scripts/budget-check.mjs');

console.log('🧪 Тестирование budget-check.mjs на фикстурах...');

// 1. Прогон на плохих фикстурах
const badTarget = path.join(ROOT, 'scripts/__fixtures__/bad');
const badResult = spawnSync(process.execPath, [BUDGET_SCRIPT, badTarget, '--json'], {
  encoding: 'utf8'
});

let badJson;
try {
  badJson = JSON.parse(badResult.stdout);
} catch (e) {
  console.error('❌ Не удалось распарсить JSON вывод bad фикстур:', badResult.stdout, badResult.stderr);
  process.exit(1);
}

const caughtRules = new Set(badJson.findings.map(f => f.rule));
const expectedRules = [
  'transition-all',
  'transition-layout',
  'focus-removed',
  'img-size',
  'img-size-fake',
  'img-alt',
  'empty-link',
  'placeholder',
  'empty-handler',
  'blur-blob',
  'animate-unapproved',
  'nested-radii',
  'prose-slop',
  'banned-cta'
];

const missing = expectedRules.filter(r => !caughtRules.has(r));
if (missing.length > 0) {
  console.error(`❌ budget-check не поймал ожидаемые правила на bad фикстуре: ${missing.join(', ')}`);
  process.exit(1);
}
console.log(`✅ Bad фикстуры: пойманы все ${expectedRules.length} ожидаемых правил (${badJson.errors} ошибок, ${badJson.warnings} предупреждений)`);

// 2. Прогон на хороших фикстурах
const goodTarget = path.join(ROOT, 'scripts/__fixtures__/good');
const goodResult = spawnSync(process.execPath, [BUDGET_SCRIPT, goodTarget, '--json'], {
  encoding: 'utf8'
});

let goodJson;
try {
  goodJson = JSON.parse(goodResult.stdout);
} catch (e) {
  console.error('❌ Не удалось распарсить JSON вывод good фикстур:', goodResult.stdout, goodResult.stderr);
  process.exit(1);
}

if (goodJson.errors > 0) {
  console.error(`❌ Good фикстура содержит неожиданные ошибки (${goodJson.errors}):`, goodJson.findings);
  process.exit(1);
}
console.log(`✅ Good фикстуры: 0 ошибок, всё чисто!`);

console.log('🎉 Тесты фикстур успешно пройдены!');
process.exit(0);
