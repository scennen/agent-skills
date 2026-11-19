#!/usr/bin/env node
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';

/**
 * Тест проверки состояния проекта.
 * Проверяет создание файла, отказ от шаблона, секрет и строгий режим.
 */

const ROOT = process.cwd();
const CHECK = path.join(ROOT, 'skills/pipeline/intent/scripts/state-check.mjs');
const STATE = path.join(ROOT, 'PROJECT-STATE.md');
let failures = 0;

function run(args) {
  return spawnSync(process.execPath, [CHECK, ...args], {
    cwd: ROOT,
    encoding: 'utf8'
  });
}

function expect(name, result, expected) {
  const passed = result.status === expected;
  console.log(`${passed ? '✅' : '❌'} ${name}: код ${result.status}, ожидался ${expected}`);
  if (!passed) {
    failures++;
    if (result.stdout) console.log(result.stdout.trim());
    if (result.stderr) console.error(result.stderr.trim());
  }
}

const tmp = mkdtempSync(path.join(os.tmpdir(), 'state-check-'));

try {
  expect('Шаблон создает файл', run(['--init', tmp]), 0);
  const created = path.join(tmp, 'PROJECT-STATE.md');
  if (!existsSync(created)) {
    console.error('❌ Шаблон не создал PROJECT-STATE.md');
    process.exit(1);
  }

  expect('Шаблон требует заполнения', run([tmp]), 1);

  writeFileSync(created, readFileSync(STATE, 'utf8'));
  expect('Заполненный файл проходит проверку', run([tmp]), 0);

  const fakeSecret = ['api', 'key'].join('_') + ' = "' + 'abcdefghijklmnop' + '"';
  writeFileSync(created, `${readFileSync(STATE, 'utf8')}\n${fakeSecret}\n`);
  expect('Секрет блокирует проверку', run([tmp]), 1);

  expect('Корневой файл проходит строгую проверку', run(['--strict']), 0);
} finally {
  rmSync(tmp, { recursive: true, force: true });
}

if (failures > 0) {
  console.error(`\n💥 Тест состояния провален: ${failures} проверок.`);
  process.exit(1);
}

console.log('\n🎉 Тест состояния пройден.');
