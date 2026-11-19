#!/usr/bin/env node

/**
 * Pipeline Forge: Единый верификатор качества и безопасности (Unified Verify Pipeline).
 *
 * Запускает полный цикл предрелизной проверки:
 *   1. Валидация структуры и данных коллекции (validate.mjs)
 *   2. Интеграционный тест Pipeline Builder (test-skill.mjs)
 *   3. Бюджет-контроль CSS и антипаттернов в примерах (budget-check.mjs)
 *   4. Предрелизный аудит безопасности кода (engineer/security/check.mjs)
 *   5. Оценка точности триггеров скиллов (eval-skill.mjs)
 *   6. Live DOM и геометрический аудит интерфейсов (live-dom-audit.mjs)
 *   7. Линтер текстов по ASD-STE100 (prose-check.mjs)
 *   8. Статический контроль бэкенда, схем БД и API (backend-check.mjs)
 *   9. Проверка служебного состояния проекта (state-check.mjs)
 *  10. Проверка актуальности карты контекста (context-map.mjs)
 *  11. Проверка отставания состояния от кода (state-drift.mjs)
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
const ROOT_DIR = path.resolve(__dirname, '../../../..');

const STEPS = [
  {
    name: '1. Валидация коллекции скиллов (RFC4180, целостность, дубликаты)',
    script: 'skills/pipeline/forge/scripts/validate.mjs',
    args: []
  },
  {
    name: '2. Интеграционный тест Pipeline Builder',
    script: 'skills/pipeline/builder/scripts/test-skill.mjs',
    args: []
  },
  {
    name: '3. Бюджет-контроль интерактивных примеров',
    script: 'skills/pipeline/builder/scripts/budget-check.mjs',
    args: ['skills/pipeline/builder/examples']
  },
  {
    name: '4. Предрелизный аудит безопасности (SEC-01..34)',
    script: 'skills/engineer/security/scripts/check.mjs',
    args: []
  },
  {
    name: '5. Оценка триггерных промптов (True/False Positives)',
    script: 'skills/pipeline/forge/scripts/eval-skill.mjs',
    args: ['--all']
  },
  {
    name: '6. Live DOM и геометрический аудит интерфейсов',
    script: 'skills/pipeline/forge/scripts/live-dom-audit.mjs',
    args: ['skills/pipeline/builder/examples/saas-dashboard.html']
  },
  {
    name: '7. Линтер текстов по стандарту ASD-STE100',
    script: 'skills/pipeline/forge/scripts/prose-check.mjs',
    args: ['skills/engineer/backend']
  },
  {
    name: '8. Статический контроль бэкенда, схем БД и API',
    script: 'skills/engineer/backend/scripts/backend-check.mjs',
    args: ['skills/engineer/backend/templates']
  },
  {
    name: '9. Проверка служебного состояния проекта',
    script: 'skills/pipeline/intent/scripts/state-check.mjs',
    args: ['--strict']
  },
  {
    name: '10. Проверка актуальности карты контекста',
    script: 'skills/pipeline/intake/scripts/context-map.mjs',
    args: ['--check']
  },
  {
    name: '11. Проверка отставания состояния от кода',
    script: 'skills/pipeline/intent/scripts/state-drift.mjs',
    args: []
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
