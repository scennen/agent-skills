#!/usr/bin/env node
/**
 * Behavioral golden-evals для agent-skills.
 * В отличие от evals/run.mjs (триггеры), здесь проверяется ПОВЕДЕНИЕ:
 * линтеры и сканеры должны ловить плохое и пропускать хорошее.
 * Нулевая зависимость. Код возврата: 0 — все кейсы прошли; 1 — есть проваленные.
 */
import { spawnSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { GOLDEN_CASES } from './golden/cases.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
let failed = 0;

console.log(`🧪 Behavioral golden-evals (${GOLDEN_CASES.length} кейсов)\n`);
for (const testCase of GOLDEN_CASES) {
  const result = spawnSync(process.execPath, testCase.args, { cwd: ROOT, encoding: 'utf8' });
  const output = `${result.stdout ?? ''}${result.stderr ?? ''}`;
  const problems = [];
  if (result.status !== testCase.expectExit) {
    problems.push(`exit ${result.status}, ожидался ${testCase.expectExit}`);
  }
  for (const needle of testCase.expectStdout) {
    if (!output.includes(needle)) problems.push(`в выводе нет «${needle}»`);
  }
  if (problems.length) {
    failed++;
    console.error(`❌ ${testCase.name}`);
    for (const p of problems) console.error(`   - ${p}`);
    console.error(`   вывод: ${output.trim().split('\n').slice(0, 4).join(' ⏎ ')}`);
  } else {
    console.log(`✅ ${testCase.name}`);
  }
}
console.log('');
if (failed) {
  console.error(`⛔ ${failed} из ${GOLDEN_CASES.length} golden-кейсов провалено`);
  process.exit(1);
}
console.log(`🎉 Все ${GOLDEN_CASES.length} golden-кейсов прошли.`);
process.exit(0);
