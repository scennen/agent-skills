#!/usr/bin/env node
/**
 * Prompt Compiler: линтер скомпилированного боевого промпта.
 *
 * Проверки:
 *  1. Обязательные H2-секции канонического шаблона: все 12 присутствуют.
 *  2. Каждая секция непустая (порог по числу непробельных символов).
 *  3. Нет забытых плейсхолдеров вида <...> вне код-блоков.
 *  4. Секция «Критерии приёмки» содержит измеримую проверку (число, команда или явное состояние).
 *
 * Использование:
 *   node lint-prompt.mjs <файл.md> [--json] [--strict]
 *
 * Код возврата: 0 — промпт готов к исполнению; 1 — есть нарушения.
 */
import { readFileSync, existsSync } from 'node:fs';

const args = process.argv.slice(2);
const file = args.find((a) => !a.startsWith('--'));
const asJson = args.includes('--json');

if (!file || !existsSync(file)) {
  console.error('Использование: node lint-prompt.mjs <файл.md> [--json] [--strict]');
  process.exit(2);
}

const raw = readFileSync(file, 'utf8');
const lines = raw.split(/\r?\n/);

// Границы H2-секций
const sections = [];
let current = null;
for (const line of lines) {
  if (/^##\s+/.test(line)) {
    if (current) sections.push(current);
    current = { heading: line.replace(/^##\s+/, '').trim(), body: [] };
  } else if (current) {
    current.body.push(line);
  }
}
if (current) sections.push(current);

const byKeyword = (keyword) =>
  sections.find((s) => s.heading.toLowerCase().includes(keyword.toLowerCase()));

const plain = (text) => text.replace(/\s+/g, '').length;

const REQUIRED = [
  { keyword: 'Роль', min: 10 },
  { keyword: 'Контекст', min: 20 },
  { keyword: 'Цель', min: 10 },
  { keyword: 'Аудитория', min: 10 },
  { keyword: 'Область', min: 20 },
  { keyword: 'Требования', min: 20 },
  { keyword: 'Ограничения', min: 20 },
  { keyword: 'Допущения', min: 2 },
  { keyword: 'Критерии приёмки', min: 20 },
  { keyword: 'Формат результата', min: 10 },
  { keyword: 'Как проверить', min: 20 },
  { keyword: 'Ограничения агента', min: 10 }
];

const problems = [];
for (const req of REQUIRED) {
  const section = byKeyword(req.keyword);
  if (!section) {
    problems.push(`Отсутствует секция «${req.keyword}»`);
    continue;
  }
  if (plain(section.body.join('\n')) < req.min) {
    problems.push(`Секция «${section.heading}» почти пуста (нужно минимум ${req.min} непробельных символов)`);
  }
}

// Остатки плейсхолдеров <...> вне код-блоков
const withoutFences = (() => {
  const out = [];
  let inFence = false;
  for (const line of lines) {
    if (/^\s*(```|~~~)/.test(line)) { inFence = !inFence; continue; }
    out.push(inFence ? '' : line);
  }
  return out;
})();
const placeholderRe = /<[A-Za-zА-Яа-яЁё0-9_][^>\n]{1,80}>/g;
for (const line of withoutFences) {
  const found = line.match(placeholderRe);
  if (found) problems.push(`Забытый плейсхолдер ${found.join(', ')}: «${line.trim().slice(0, 80)}»`);
}

// Критерии приёмки должны быть измеримыми
const criteria = byKeyword('Критерии приёмки');
if (criteria) {
  const body = criteria.body.join('\n');
  const measurable = /\d|`[^`]+`|exit|0 ошибок|LCP|CLS|контраст|состоян/i.test(body);
  if (!measurable) {
    problems.push('Критерии приёмки не содержат измеримых проверок (числа, команд или явных состояний)');
  }
}

const report = { file, sectionsFound: sections.length, problems, ready: problems.length === 0 };

if (asJson) {
  console.log(JSON.stringify(report, null, 2));
} else {
  console.log(`🔎 Prompt Compiler: линтер боевого промпта — ${file}\n`);
  if (problems.length === 0) {
    console.log('✅ Промпт готов к исполнению: 12 секций на месте, пустых нет, измеримые критерии есть.');
  } else {
    for (const p of problems) console.error(`❌ ${p}`);
    console.error(`\nИтог: ${problems.length} нарушений. Промпт не готов к передаче агенту.`);
  }
}
process.exit(problems.length === 0 ? 0 : 1);
