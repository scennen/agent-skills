#!/usr/bin/env node

/**
 * measure-tokens.mjs: Инструмент замера реального потребления токенов (Token Economy Benchmark).
 *
 * Рассчитывает точный объем контекста при загрузке профессий, подразделений
 * и справочников для различных сценариев разработки.
 * Доказывает модульную архитектуру и экономию контекстного окна LLM.
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');
const SKILLS_DIR = path.join(ROOT_DIR, 'skills');

const RESERVED_SUBDIRS = new Set([
  'data',
  'references',
  'scripts',
  'templates',
  'examples',
  'node_modules',
  '.git'
]);

// Эвристика расчета токенов: для смешанного русского и английского текста с кодом
// 1 токен в среднем соответствует ~3.6 - 3.8 символам (UTF-8).
function estimateTokens(text) {
  if (!text) return 0;
  const chars = text.length;
  const words = text.trim().split(/\s+/).length;
  const tokenEst = Math.round((chars / 3.7 + words * 1.3) / 2);
  return tokenEst;
}

function getFileSizeAndTokens(filePath) {
  if (!fs.existsSync(filePath)) return { chars: 0, words: 0, tokens: 0 };
  const content = fs.readFileSync(filePath, 'utf-8');
  return {
    chars: content.length,
    words: content.trim().split(/\s+/).length,
    tokens: estimateTokens(content)
  };
}

function listDirs(dir) {
  return fs.readdirSync(dir, { withFileTypes: true })
    .filter(entry => entry.isDirectory())
    .map(entry => entry.name)
    .sort();
}

function printTable(title, rows) {
  console.log(title);
  console.log('┌───────────────────────────┬─────────────┬─────────────┬─────────────────┐');
  console.log('│ Скилл                     │ Символов    │ Слов        │ Оценка токенов  │');
  console.log('├───────────────────────────┼─────────────┼─────────────┼─────────────────┤');

  let total = 0;
  for (const row of rows) {
    total += row.stat.tokens;
    console.log(
      `│ ${row.name.padEnd(25)} │ ${row.stat.chars.toString().padStart(11)} │ ${row.stat.words.toString().padStart(11)} │ ${row.stat.tokens.toString().padStart(15)} │`
    );
  }

  console.log('└───────────────────────────┴─────────────┴─────────────┴─────────────────┘');
  console.log(`Общий вес: ${total} токенов.\n`);
  return total;
}

console.log('📊 Замер потребления токенов коллекции скиллов (Token Economy Benchmark)\n');

const professions = listDirs(SKILLS_DIR);

const professionStats = new Map();
const subdivisionStats = new Map();
const professionRows = [];
const subdivisionRows = [];

for (const profession of professions) {
  const skillFile = path.join(SKILLS_DIR, profession, 'SKILL.md');
  const stat = getFileSizeAndTokens(skillFile);
  professionStats.set(profession, stat);
  professionRows.push({ name: profession, stat });

  for (const subdivision of listDirs(path.join(SKILLS_DIR, profession))) {
    if (RESERVED_SUBDIRS.has(subdivision)) continue;
    const promptFile = path.join(SKILLS_DIR, profession, subdivision, 'PROMPT.md');
    if (!fs.existsSync(promptFile)) continue;
    const key = `${profession}/${subdivision}`;
    const promptStat = getFileSizeAndTokens(promptFile);
    subdivisionStats.set(key, promptStat);
    subdivisionRows.push({ name: key, stat: promptStat });
  }
}

printTable('1. Общие промпты профессий (SKILL.md):', professionRows);
printTable('2. Промпты подразделений (PROMPT.md):', subdivisionRows);

console.log('🎯 Сценарии реальной работы (Workflow Context Load):\n');

function sumUnits(units) {
  let tokens = 0;
  for (const unit of units) {
    tokens += professionStats.get(unit)?.tokens || subdivisionStats.get(unit)?.tokens || 0;
  }
  return tokens;
}

const scenarios = [
  {
    name: 'Сценарий A: Быстрый промо-лендинг (Fast Landing)',
    description: 'Активация: designer + communication + ui + motion',
    units: ['designer', 'designer/communication', 'designer/ui', 'designer/motion'],
    modular: true
  },
  {
    name: 'Сценарий B: Полноценное SaaS-приложение (SaaS App)',
    description: 'Активация: designer + ux + engineer + frontend + backend + security',
    units: ['designer', 'designer/ux', 'engineer', 'engineer/frontend', 'engineer/backend', 'engineer/security'],
    modular: true
  },
  {
    name: 'Сценарий C: Инкремент «День 2» (Brownfield Slice)',
    description: 'Активация: pipeline + intent + engineer + backend + frontend',
    units: ['pipeline', 'pipeline/intent', 'engineer', 'engineer/backend', 'engineer/frontend'],
    modular: true
  },
  {
    name: 'Сценарий D: Продуктовый анализ (Discovery)',
    description: 'Активация: product-manager + business-analyst + system-analyst + project-manager',
    units: ['product-manager', 'business-analyst', 'system-analyst', 'project-manager'],
    modular: true
  },
  {
    name: 'Сценарий F: Знакомство с проектом (Intake)',
    description: 'Активация: pipeline + intake + intent',
    units: ['pipeline', 'pipeline/intake', 'pipeline/intent'],
    modular: true
  },
  {
    name: 'Сценарий E: Монолитная загрузка (Все скиллы разом)',
    description: 'Загрузка всех профессий и подразделений без модульного разделения',
    units: [...professionStats.keys(), ...subdivisionStats.keys()],
    modular: false
  }
];

console.log('┌─────────────────────────────────────────────────────┬─────────────────┬──────────────────────┐');
console.log('│ Сценарий                                            │ Токенов         │ % от окна 128k       │');
console.log('├─────────────────────────────────────────────────────┼─────────────────┼──────────────────────┤');

const scenarioResults = [];
for (const sc of scenarios) {
  const tokens = sumUnits(sc.units);
  const pct = ((tokens / 128000) * 100).toFixed(2);
  scenarioResults.push({ ...sc, tokens, pct });
  console.log(
    `│ ${sc.name.padEnd(51)} │ ${tokens.toString().padStart(15)} │ ${(pct + ' %').padStart(20)} │`
  );
}
console.log('└─────────────────────────────────────────────────────┴─────────────────┴──────────────────────┘\n');

const modular = scenarioResults.filter(item => item.modular);
const minModular = Math.min(...modular.map(item => item.tokens));
const maxModular = Math.max(...modular.map(item => item.tokens));
const maxPct = Math.max(...modular.map(item => Number(item.pct)));

console.log('💡 Ключевой вывод:');
console.log(`  Модульные сценарии загружают от ${minModular} до ${maxModular} токенов.`);
console.log(`  Это не более ${maxPct.toFixed(2)}% окна 128k.`);
console.log('  Остальное окно остается для кода, файлов и инструкций пользователя.');
