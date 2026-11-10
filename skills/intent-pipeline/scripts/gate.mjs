#!/usr/bin/env node
import { readFileSync, existsSync } from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const args = process.argv.slice(2);
if (args.length < 2) {
  console.error(`
Использование:
  node gate.mjs <slug_или_стадия> <стадия_или_путь>

Примеры:
  node gate.mjs habit-tracker 1
  node gate.mjs 1 docs/plans/habit-tracker
  node gate.mjs habit-tracker 3
  node gate.mjs habit-tracker 4
  node gate.mjs habit-tracker slice
  node gate.mjs habit-tracker 0      # паспорт проекта: анализ репозитория и блокирующие ворота
`);
  process.exit(2);
}

let slug, stage, dir;
if (/^\d+$|^slice$/i.test(args[0])) {
  stage = args[0].toLowerCase();
  dir = args[1];
} else {
  slug = args[0];
  stage = args[1].toLowerCase();
  dir = existsSync(slug) ? slug : `docs/plans/${slug}`;
}

const planDir = path.resolve(dir);
const read = (f) => (existsSync(path.join(planDir, f)) ? readFileSync(path.join(planDir, f), 'utf8') : null);
const fail = [];
const need = (ok, msg) => { if (!ok) fail.push(msg); };

const gates = {
  '0'() {
    // Паспорт проекта: анализ репозитория, адаптация профиля, блокирующие ворота авто-режима
    const passportPath = path.join(path.dirname(fileURLToPath(import.meta.url)), 'passport.mjs');
    const result = spawnSync(process.execPath, [passportPath, '.', '--write', planDir], { encoding: 'utf8' });
    if (result.stdout) process.stdout.write(result.stdout);
    if (result.status !== 0) {
      fail.push('паспорт проекта заблокировал авто-режим: см. вывод passport.mjs выше; сначала решите указанные проблемы');
    } else {
      need(existsSync(path.join(planDir, 'PASSPORT.md')), 'паспорт не записан в PASSPORT.md');
    }
  },
  '1'() {
    const t = read('BRIEF.md');
    need(t, 'нет BRIEF.md');
    if (!t) return;
    need(/^status:\s*approved/m.test(t), 'бриф не утверждён (status: approved)');
    need(/^approved:\s*".{5,}"/m.test(t), 'нет цитаты подтверждения пользователя (approved: "...")');
    need(/^##\s+Допущения/m.test(t), 'нет раздела «## Допущения (подтвердить)»');
    need(!/\[УТОЧНИТЬ/.test(t), 'в брифе остались нерешённые маркеры [УТОЧНИТЬ]');
  },
  '2'() {
    // Прототип нерешаемых вопросов
    console.log('ℹ️ ворота 2: проверка прототипов (выбросные PROTO-*.html)');
  },
  '3'() {
    const t = read('SPEC.md');
    need(t, 'нет SPEC.md');
    if (!t) return;
    if (!/^##\s*MVP/im.test(t)) console.log('⚠ SPEC.md без раздела «## MVP» — MVP-контур не зафиксирован (мягкое предупреждение, не блокирует)');
    const stories = t.split(/^###\s+(?=US-)/m).slice(1);
    need(stories.length > 0, 'нет историй (### US-1 …)');
    stories.forEach((s, i) => need(/- \[[ x]\]/.test(s), `US-${i + 1}: нет критериев приёмки (- [ ])`));
  },
  '4'() {
    const t = read('TICKETS.md');
    need(t, 'нет TICKETS.md');
    if (!t) return;
    const tickets = t.split(/^###\s+(?=T-)/m).slice(1);
    need(tickets.length > 0, 'нет тикетов (### T-1 …)');
    tickets.forEach((s, i) => need(/Проверка:\s*`[^`]+`/.test(s), `T-${i + 1}: нет команды проверки`));
  },
  '5'() {
    const t = read('TICKETS.md');
    need(t, 'нет TICKETS.md');
    if (!t) return;
    const openCount = (t.match(/- \[\s\]/g) || []).length;
    need(openCount === 0, `в TICKETS.md осталось незакрытых критериев: ${openCount}`);
  },
  '6'() {
    const t = read('TICKETS.md');
    need(t, 'нет TICKETS.md');
    if (!t) return;
    need(t.includes('Измерение') || t.includes('object_action'), 'в TICKETS.md отсутствует раздел Измерения или словарь object_action');
  },
  'slice'() {
    const spec = read('SPEC.md');
    const tickets = read('TICKETS.md');
    need(spec, 'нет SPEC.md');
    need(tickets, 'нет TICKETS.md');
    if (!tickets) return;
    need(/\[SLICE-[A-Z0-9]+\]/i.test(tickets), 'не найден идентификатор среза [SLICE-ID]');
    const hasLayers = /Layer 1|Схема|Миграция/i.test(tickets) &&
                      /Layer 2|API|Бэкенд/i.test(tickets) &&
                      /Layer 3|UI|Фронтенд/i.test(tickets) &&
                      /Layer 4|Тест|Верификация/i.test(tickets);
    need(hasLayers, 'срез не содержит 4 обязательных слоя (Схема, API, UI, Верификация)');
  }
};

if (!gates[stage]) {
  console.error(`Нет ворот для стадии ${stage}`);
  process.exit(2);
}

gates[stage]();

if (fail.length) {
  fail.forEach((f) => console.error('✗', f));
  process.exit(1);
}

console.log(`✓ ворота ${stage} пройдены в ${path.relative(process.cwd(), planDir) || '.'}`);
process.exit(0);
