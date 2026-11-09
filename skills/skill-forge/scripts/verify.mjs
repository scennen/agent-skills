#!/usr/bin/env node

/**
 * Skill Forge: Единый верификатор качества и безопасности (Unified Verify Pipeline).
 *
 * Запускает полный цикл предрелизной проверки:
 *   1. Валидация структуры и данных коллекции (validate.mjs)
 *   2. Интеграционный тест Web Ultimate Builder (test-skill.mjs)
 *   3. Бюджет-контроль CSS и антипаттернов в примерах (budget-check.mjs)
 *   4. Предрелизный аудит безопасности кода (security-audit/check.mjs)
 *   5. Оценка точности триггеров скиллов (eval-skill.mjs)
 *
 * Код возврата:
 *   0 — Все проверки успешно пройдены (зеленый свет).
 *   1 — Обнаружена хотя бы одна ошибка (релиз заблокирован).
 */

import { spawnSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '../../..');

const STEPS = [
  {
    name: '1. Валидация коллекции скиллов (RFC4180, целостность, дубликаты)',
    script: 'skills/skill-forge/scripts/validate.mjs',
    args: []
  },
  {
    name: '2. Интеграционный тест Web Ultimate Builder',
    script: 'skills/web-ultimate-builder/scripts/test-skill.mjs',
    args: []
  },
  {
    name: '3. Бюджет-контроль интерактивных примеров',
    script: 'skills/web-ultimate-builder/scripts/budget-check.mjs',
    args: ['skills/web-ultimate-builder/examples']
  },
  {
    name: '4. Предрелизный аудит безопасности (SEC-01..34)',
    script: 'skills/security-audit/scripts/check.mjs',
    args: []
  },
  {
    name: '5. Оценка триггерных промптов (True/False Positives)',
    script: 'skills/skill-forge/scripts/eval-skill.mjs',
    args: ['--all']
  },
  {
    name: '6. Live DOM и геометрический аудит интерфейсов',
    script: 'skills/skill-forge/scripts/live-dom-audit.mjs',
    args: ['skills/web-ultimate-builder/examples/saas-dashboard.html']
  },
  {
    name: '7. Линтер текстов по стандарту ASD-STE100',
    script: 'skills/skill-forge/scripts/prose-check.mjs',
    args: ['skills/backend-craft']
  },
  {
    name: '8. Статический контроль бэкенда, схем БД и API',
    script: 'skills/backend-craft/scripts/backend-check.mjs',
    args: ['skills/backend-craft/templates']
  }
];

console.log('🚀 Запуск полного пайплайна верификации agent-skills...\n');
console.log(`Рабочая директория: ${ROOT_DIR}\n`);

let totalPassed = 0;

for (let i = 0; i < STEPS.length; i++) {
  const step = STEPS[i];
  console.log(`\n======================================================`);
  console.log(`▶️  [Шаг ${i + 1}/${STEPS.length}] ${step.name}`);
  console.log(`======================================================\n`);

  const scriptPath = path.join(ROOT_DIR, step.script);
  const result = spawnSync(process.execPath, [scriptPath, ...step.args], {
    cwd: ROOT_DIR,
    stdio: 'inherit',
    env: process.env
  });

  if (result.status !== 0) {
    console.error(`\n💥 ПРОВЕРКА ПРОВАЛЕНА на шаге: ${step.name}`);
    console.error(`Код выхода: ${result.status}`);
    process.exit(1);
  }

  totalPassed++;
}

console.log(`\n======================================================`);
console.log(`🎉 ВСЕ ${totalPassed} ШАГОВ ВЕРИФИКАЦИИ УСПЕШНО ПРОЙДЕНЫ!`);
console.log(`Репозиторий agent-skills полностью готов к релизу.`);
console.log(`======================================================\n`);

process.exit(0);
