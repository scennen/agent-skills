#!/usr/bin/env node
import { readFileSync, existsSync } from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const args = process.argv.slice(2);
if (args.length < 2) {
  console.error(`
Usage:
  node gate.mjs <slug_or_stage> <stage_or_path>

Examples:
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
    need(t, 'Missing BRIEF.md');
    if (!t) return;
    need(/^status:\s*approved/m.test(t), 'Brief not approved (status: approved)');
    need(/^approved:\s*".{5,}"/m.test(t), 'Missing user approval quote (approved: "...")');
    need(/^##\s+(?:Допущения|Assumptions)/m.test(t), 'Missing section "## Assumptions (to confirm)" / "## Допущения (подтвердить)"');
    need(!/\[УТОЧНИТЬ|\[CLARIFY|\[NEED:/i.test(t), 'Unresolved clarification markers remain in BRIEF.md');
  },
  '2'() {
    console.log('ℹ️ Gate 2: check throwaway prototypes (PROTO-*.html)');
  },
  '3'() {
    const t = read('SPEC.md');
    need(t, 'Missing SPEC.md');
    if (!t) return;
    if (!/^##\s*MVP/im.test(t)) console.log('⚠ SPEC.md без раздела «## MVP» — MVP-контур не зафиксирован (мягкое предупреждение, не блокирует)');
    const stories = t.split(/^###\s+(?=US-)/m).slice(1);
    need(stories.length > 0, 'Missing user stories (### US-1 ...)');
    stories.forEach((s, i) => need(/- \[[ x]\]/.test(s), `US-${i + 1}: missing acceptance criteria (- [ ])`));
  },
  '4'() {
    const t = read('TICKETS.md');
    need(t, 'Missing TICKETS.md');
    if (!t) return;
    const tickets = t.split(/^###\s+(?=T-)/m).slice(1);
    need(tickets.length > 0, 'Missing tickets (### T-1 ...)');
    tickets.forEach((s, i) => need(/(?:Проверка|Check|Verify):\s*`[^`]+`/i.test(s), `T-${i + 1}: missing verification command`));
  },
  '5'() {
    const t = read('TICKETS.md');
    need(t, 'Missing TICKETS.md');
    if (!t) return;
    const openCount = (t.match(/- \[\s\]/g) || []).length;
    need(openCount === 0, `Unchecked criteria remaining in TICKETS.md: ${openCount}`);
  },
  '6'() {
    const t = read('TICKETS.md');
    need(t, 'Missing TICKETS.md');
    if (!t) return;
    need(/(?:Измерение|Measurement|object_action)/i.test(t), 'Missing Measurement section or object_action event vocabulary in TICKETS.md');
  },
  'slice'() {
    const spec = read('SPEC.md');
    const tickets = read('TICKETS.md');
    need(spec, 'Missing SPEC.md');
    need(tickets, 'Missing TICKETS.md');
    if (!tickets) return;
    need(/\[SLICE-[A-Z0-9]+\]/i.test(tickets), 'Missing slice identifier [SLICE-ID]');
    const hasLayers = /Layer 1|Schema|Схема|Миграция/i.test(tickets) &&
                      /Layer 2|API|Backend|Бэкенд/i.test(tickets) &&
                      /Layer 3|UI|Frontend|Фронтенд/i.test(tickets) &&
                      /Layer 4|Test|Verification|Тест|Верификация/i.test(tickets);
    need(hasLayers, 'Slice missing all 4 required layers (Schema, API, UI, Verification)');
  }
};

if (!gates[stage]) {
  console.error(`No gate defined for stage ${stage}`);
  process.exit(2);
}

gates[stage]();

if (fail.length) {
  fail.forEach((f) => console.error('✗', f));
  process.exit(1);
}

console.log(`✓ Gate ${stage} passed in ${path.relative(process.cwd(), planDir) || '.'}`);
process.exit(0);
