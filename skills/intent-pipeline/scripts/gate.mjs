#!/usr/bin/env node

/**
 * Intent Pipeline: автоматический верификатор ворот стадий (Stage Gate Validator).
 * Проверяет наличие и структурную валидность артефактов перед переходом на следующую стадию.
 *
 * Использование:
 *   node skills/intent-pipeline/scripts/gate.mjs <стадия: 1..6> <путь к docs/plans/<slug>/>
 *
 * Код выхода:
 *   0 — ворота пройдены успешно, переход на следующую стадию разрешен.
 *   1 — артефакт отсутствует или не соответствует регламенту, стадия заблокирована.
 */

import fs from 'node:fs';
import path from 'node:path';

const stageArg = process.argv[2];
const planDirArg = process.argv[3];

if (!stageArg || !planDirArg) {
  console.error(`
Использование:
  node gate.mjs <номер_стадии: 1..6 | slice> <директория_плана>

Примеры:
  node gate.mjs 1 docs/plans/habit-tracker
  node gate.mjs slice docs/plans/habit-tracker
  node gate.mjs 4 docs/plans/habit-tracker
`);
  process.exit(1);
}

const stage = stageArg.toLowerCase() === 'slice' ? 'slice' : parseInt(stageArg, 10);
const planDir = path.resolve(planDirArg);

if (!fs.existsSync(planDir)) {
  console.error(`❌ Директория плана не найдена: ${planDirArg}`);
  process.exit(1);
}

function checkGate(stg) {
  console.log(`\n🚪 Проверка ворот Стадии ${stg} в: ${path.relative(process.cwd(), planDir)}\n`);

  if (stg === 1) {
    // Стадия 1: Проверка BRIEF.md
    const briefPath = path.join(planDir, 'BRIEF.md');
    if (!fs.existsSync(briefPath)) {
      console.error('❌ Ворота 1 провалены: Файл BRIEF.md отсутствует.');
      return false;
    }
    const content = fs.readFileSync(briefPath, 'utf-8');
    if (!content.includes('## Цель') || content.includes('<идея в одной строке>')) {
      console.error('❌ Ворота 1 провалены: В BRIEF.md не заполнена цель проекта.');
      return false;
    }
    if (!content.includes('## Решения')) {
      console.error('❌ Ворота 1 провалены: В BRIEF.md отсутствует таблица решений.');
      return false;
    }
    console.log('✅ Ворота 1 пройдены: BRIEF.md существует, содержит цель и таблицу решений.');
    return true;
  }

  if (stg === 2) {
    // Стадия 2: Прототип (если был риск знаний)
    const files = fs.readdirSync(planDir);
    const protos = files.filter(f => f.startsWith('PROTO-') && f.endsWith('.html'));
    if (protos.length === 0) {
      console.log('ℹ️ Ворота 2: Прототипы PROTO-*.html не найдены (прототипирование не требовалось).');
      return true;
    }
    console.log(`✅ Ворота 2 пройдены: Найден(ы) прототип(ы): ${protos.join(', ')}.`);
    return true;
  }

  if (stg === 3) {
    // Стадия 3: SPEC.md
    const specPath = path.join(planDir, 'SPEC.md');
    if (!fs.existsSync(specPath)) {
      console.error('❌ Ворота 3 провалены: Файл SPEC.md отсутствует.');
      return false;
    }
    const content = fs.readFileSync(specPath, 'utf-8');
    if (!content.includes('## Истории') && !content.includes('## Пользовательские истории')) {
      console.error('❌ Ворота 3 провалены: В SPEC.md нет историй пользователей.');
      return false;
    }
    if (!content.includes('## Проверки') && !content.includes('критерии')) {
      console.error('❌ Ворота 3 провалены: В SPEC.md нет раздела критериев приемки/проверок.');
      return false;
    }
    console.log('✅ Ворота 3 пройдены: SPEC.md содержит сценарии и проверяемые критерии.');
    return true;
  }

  if (stg === 4) {
    // Стадия 4: TICKETS.md
    const ticketsPath = path.join(planDir, 'TICKETS.md');
    if (!fs.existsSync(ticketsPath)) {
      console.error('❌ Ворота 4 провалены: Файл TICKETS.md отсутствует.');
      return false;
    }
    const content = fs.readFileSync(ticketsPath, 'utf-8');
    if (!content.includes('## Срез') && !content.includes('## Билет')) {
      console.error('❌ Ворота 4 провалены: В TICKETS.md не выделены вертикальные срезы.');
      return false;
    }
    if (!content.includes('- [ ]') && !content.includes('- [x]')) {
      console.error('❌ Ворота 4 провалены: В срезах нет проверяемых чекбоксов приемки (- [ ]).');
      return false;
    }
    console.log('✅ Ворота 4 пройдены: TICKETS.md разбит на вертикальные срезы с критериями приемки.');
    return true;
  }

  if (stg === 5) {
    // Стадия 5: Закрытие всех срезов в TICKETS.md
    const ticketsPath = path.join(planDir, 'TICKETS.md');
    if (!fs.existsSync(ticketsPath)) {
      console.error('❌ Ворота 5 провалены: Файл TICKETS.md отсутствует.');
      return false;
    }
    const content = fs.readFileSync(ticketsPath, 'utf-8');
    const openCount = (content.match(/- \[\s\]/g) || []).length;
    if (openCount > 0) {
      console.error(`❌ Ворота 5 провалены: В TICKETS.md осталось незакрытых критериев: ${openCount}.`);
      return false;
    }
    console.log('✅ Ворота 5 пройдены: Все критерии всех вертикальных срезов успешно закрыты (- [x]).');
    return true;
  }

  if (stg === 6) {
    // Стадия 6: Измерение
    const ticketsPath = path.join(planDir, 'TICKETS.md');
    if (!fs.existsSync(ticketsPath)) return false;
    const content = fs.readFileSync(ticketsPath, 'utf-8');
    if (!content.includes('Измерение') && !content.includes('object_action')) {
      console.error('❌ Ворота 6 провалены: В TICKETS.md отсутствует раздел Измерения со словарем событий.');
      return false;
    }
    console.log('✅ Ворота 6 пройдены: Раздел Измерения и словарь событий зафиксированы.');
    return true;
  }

  if (stg === 'slice') {
    // Режим «День 2» (Brownfield Fast-Track): проверка инкрементального среза
    const specPath = path.join(planDir, 'SPEC.md');
    const ticketsPath = path.join(planDir, 'TICKETS.md');

    if (!fs.existsSync(specPath) || !fs.existsSync(ticketsPath)) {
      console.error('❌ Ворота Fast-Track провалены: В проекте отсутствуют SPEC.md или TICKETS.md.');
      return false;
    }

    const tickets = fs.readFileSync(ticketsPath, 'utf-8');
    if (!/[SLICE-[A-Z0-9]+]/i.test(tickets)) {
      console.error('❌ Ворота Fast-Track провалены: В TICKETS.md не найден дельта-срез [SLICE-ID].');
      return false;
    }

    const hasLayers = /Layer 1|Схема|Миграция/i.test(tickets) &&
                      /Layer 2|API|Бэкенд/i.test(tickets) &&
                      /Layer 3|UI|Фронтенд/i.test(tickets) &&
                      /Layer 4|Тест|Верификация/i.test(tickets);

    if (!hasLayers) {
      console.error('❌ Ворота Fast-Track провалены: Срез не содержит 4 обязательных слоя (Схема, API, UI, Верификация).');
      return false;
    }

    console.log('✅ Ворота Fast-Track (Режим «День 2») пройдены: Инкрементальный 4-слойный срез валиден.');
    return true;
  }

  console.error(`❌ Неизвестный номер стадии: ${stg}`);
  return false;
}

const passed = checkGate(stage);
process.exit(passed ? 0 : 1);
