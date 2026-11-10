#!/usr/bin/env node
/**
 * Test Craft: скан качества тестов (zero-dep).
 *
 * Ничего не меняет — только находит признаки «тестов ради галочки».
 * Детектит: тесты без единого ассерта, .skip/.only/.todo, жесткие ожидания
 * sleep/delay/waitFor >= 500 мс, злоупотребление toMatchSnapshot,
 * пустой catch {}, общий изменяемый сетап между тестами.
 *
 * Использование:
 *   node test-scan.mjs [каталог] [--json] [--strict]
 * Коды возврата: 0 — проблем не найдено; 1 — проблемы найдены (только с --strict) или ошибка; 2 — ошибка запуска.
 */
import { readFileSync, existsSync, readdirSync } from 'node:fs';
import path from 'node:path';

const args = process.argv.slice(2);
const asJson = args.includes('--json');
const strict = args.includes('--strict');
const rootArg = args.find((a) => !a.startsWith('--')) ?? '.';
const ROOT = path.resolve(rootArg);
if (!existsSync(ROOT)) {
  console.error(`❌ Каталог не найден: ${ROOT}`);
  process.exit(2);
}

const SKIP_DIRS = new Set(['node_modules', '.git', 'dist', 'build', 'out', 'coverage', '.next', '.nuxt', '.turbo', '.cache', 'vendor']);
const TEST_FILE = /\.(test|spec)\.[cm]?[jt]sx?$/;
const TEST_DIR = /(^|\/)(__tests__|e2e|tests?)\//;

function* walk(dir) {
  let entries;
  try {
    entries = readdirSync(dir, { withFileTypes: true });
  } catch {
    return;
  }
  for (const entry of entries) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (!SKIP_DIRS.has(entry.name)) yield* walk(full);
      continue;
    }
    yield full;
  }
}
const rel = (f) => path.relative(ROOT, f).split(path.sep).join('/');
const allFiles = [...walk(ROOT)];
const testFiles = allFiles.filter((f) => TEST_FILE.test(path.basename(f)) || TEST_DIR.test(rel(f)));

// Ассерт-признаки по популярным раннерам
const ASSERT = /\b(expect|assert|should|vi\.(expect|assert)|jest\.(expect|assert)|expectTypeOf|assertEqual|assertMatch|to\.)\b|\.(toBe|toEqual|toMatch|toThrow|toBeTruthy|toBeNull|toContain|toHaveBeenCalled|throws)\b/;
// Жёсткое ожидание: sleep(N) / delay(N) / waitFor с мс-константой >= 500
const SLEEP_MS = /\b(?:sleep|delay|wait|waitForTimeout)\s*\(\s*(?:1[0-9]{3}|[5-9][0-9]{2}|[0-9]{4,})\b|\bsetTimeout\s*\([^)]*,\s*(?:1[0-9]{3}|[5-9][0-9]{2}|[0-9]{4,})\s*\)/;
const SNAPSHOT = /\btoMatchSnapshot\b|\btoMatchInlineSnapshot\b/;
const SKIPONLY = /\.(skip|only|todo)\s*\(|\b(it|test|describe|x)\.(skip|only)\s*\(/;
const EMPTY_CATCH = /catch\s*(\([^)]*\))?\s*{\s*}/;
const MUTABLE_SHARED = /(^|\n)\s*(let|var)\s+\w+\s*=\s*(\[\s*\]|\{\s*\}|null|undefined)/;

const findings = [];
const fail = (file, rule, detail, line) => findings.push({ file: rel(file), rule, detail, line: line ?? null });

let totalAssertions = 0;
let totalTests = 0;
for (const file of testFiles) {
  let text = '';
  try {
    text = readFileSync(file, 'utf8');
  } catch {
    continue;
  }
  const tests = (text.match(/\b(it|test)\s*\(/g) ?? []).length;
  totalTests += tests;
  const asserts = (text.match(new RegExp(ASSERT.source, 'g')) ?? []).length;
  totalAssertions += asserts;
  if (tests > 0 && asserts === 0) {
    fail(file, 'no-assertions', `${tests} тест(ов), 0 ассертов — тест ничего не доказывает`);
  } else if (tests > 0 && asserts / tests < 1) {
    fail(file, 'assert-per-test<1', `${asserts} ассертов на ${tests} тестов — подозрительно мало`);
  }
  const lines = text.split('\n');
  lines.forEach((lineText, i) => {
    if (SKIPONLY.test(lineText)) fail(file, 'skip-or-only', 'отключённый или сфокусированный тест', i + 1);
    if (SLEEP_MS.test(lineText)) fail(file, 'sleep-wait', 'жёсткое ожидание ≥ 500 мс вместо условия/автомокинга времени', i + 1);
    if (SNAPSHOT.test(lineText)) fail(file, 'snapshot-usage', 'snapshot: убедись, что он фиксирует решение, а не воспроизводит код', i + 1);
    if (EMPTY_CATCH.test(lineText)) fail(file, 'empty-catch', 'пустой catch проглатывает ошибку теста', i + 1);
  });
  if (MUTABLE_SHARED.test(text)) fail(file, 'shared-mutable-state', 'общие изменяемые переменные между тестами — источник флаки');
}

// Группировка по правилам для отчёта
const byRule = {};
for (const f of findings) byRule[f.rule] = (byRule[f.rule] ?? 0) + 1;
const summary = {
  root: rel(ROOT) || '.',
  testFiles: testFiles.length,
  tests: totalTests,
  assertions: totalAssertions,
  assertPerTest: totalTests ? Number((totalAssertions / totalTests).toFixed(2)) : 0,
  findings: findings.length,
  byRule
};

if (asJson) {
  console.log(JSON.stringify({ summary, findings }, null, 2));
} else {
  console.log('🧪 Test Craft: скан качества тестов\n');
  console.log(`Корень: ${ROOT}`);
  console.log(`Тестов: ${summary.tests} в ${summary.testFiles} файлах · ассертов: ${summary.assertions} (${summary.assertPerTest}/тест)`);
  if (findings.length) {
    console.log(`\nНаходки (${findings.length}):`);
    const ruleNames = {
      'no-assertions': 'нет ассертов',
      'assert-per-test<1': 'меньше 1 ассерта на тест',
      'skip-or-only': '.skip / .only / .todo',
      'sleep-wait': 'жёсткое ожидание',
      'snapshot-usage': 'toMatchSnapshot',
      'empty-catch': 'пустой catch',
      'shared-mutable-state': 'общее изменяемое состояние'
    };
    for (const [rule, count] of Object.entries(byRule)) {
      console.log(`\n  [${ruleNames[rule] ?? rule}] × ${count}`);
      findings.filter((f) => f.rule === rule).slice(0, 10).forEach((f) => {
        console.log(`    - ${f.file}${f.line ? ':' + f.line : ''} — ${f.detail}`);
      });
    }
    console.log('\nНичего не удалено и не изменено. Чистка — по протоколу скилла test-craft, по одному срезу.');
  } else {
    console.log('\n✅ Явных признаков «тестов ради галочки» не найдено.');
  }
}
process.exit(strict && findings.length ? 1 : 0);
