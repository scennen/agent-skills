#!/usr/bin/env node

/**
 * Pipeline Forge: верификатор триггерных промптов профессий и подразделений.
 * Проверяет описание (description) скилла на точность активации:
 *   1. Промпты, которые ДОЛЖНЫ активировать скилл (True Positives).
 *   2. Промпты, которые НЕ ДОЛЖНЫ вызывать ложное срабатывание (False Positives).
 *   3. Состязательные пары near_miss: похожий запрос принадлежит соседнему скиллу.
 *
 * Использование:
 *   node skills/pipeline/forge/scripts/eval-skill.mjs <профессия|профессия/подразделение>
 *   node skills/pipeline/forge/scripts/eval-skill.mjs --all
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '../../../..');
const SKILLS_DIR = path.join(ROOT_DIR, 'skills');
const TRIGGERS_FILE = path.join(ROOT_DIR, 'evals/triggers.json');

const targetSkill = process.argv[2];

function resolveSkillFile(skillKey) {
  if (skillKey.includes('/')) {
    const [profession, subdivision] = skillKey.split('/');
    return path.join(SKILLS_DIR, profession, subdivision, 'PROMPT.md');
  }
  return path.join(SKILLS_DIR, skillKey, 'SKILL.md');
}

function readDescription(content) {
  const descMatch = content.match(/description:\s*(?:>-|>|\|)?\s*\r?\n([\s\S]*?)\r?\n---/);
  return descMatch ? descMatch[1].replace(/\r?\n\s+/g, ' ').trim() : '';
}

function overlapRatio(prompt, descriptionLower) {
  const words = prompt.toLowerCase().split(/\s+/).filter(word => word.length > 3);
  if (words.length === 0) return 0;
  const matchCount = words.filter(word => {
    const stem = word.slice(0, Math.min(word.length, 4));
    return descriptionLower.includes(stem);
  }).length;
  return matchCount / words.length;
}

function evaluateSingleSkill(skillName, suite) {
  const skillFile = resolveSkillFile(skillName);

  if (!fs.existsSync(skillFile)) {
    console.error(`❌ Скилл "${skillName}" не найден: ${skillFile}`);
    return false;
  }

  const content = fs.readFileSync(skillFile, 'utf-8');
  const description = readDescription(content);

  if (!description) {
    console.error(`❌ В скилле ${skillName} не удалось распарсить description.`);
    return false;
  }

  console.log(`\n🧪 Оценка триггеров для скилла: ${skillName}`);
  console.log(`Описание: "${description.slice(0, 120)}..."\n`);

  const descLower = description.toLowerCase();
  const nearMisses = suite.near_miss || [];
  let passed = 0;
  const total = suite.should.length + suite.should_not.length + nearMisses.length;

  console.log('--- 1. Позитивные триггеры (должен активироваться) ---');
  for (const prompt of suite.should) {
    const matchRatio = overlapRatio(prompt, descLower);
    const ok = matchRatio >= 0.25 || descLower.includes(skillName.toLowerCase());
    if (ok) {
      console.log(`  ✅ [PASS]: "${prompt}"`);
      passed++;
    } else {
      console.warn(`  ⚠️ [WEAK]: "${prompt}" (мало пересечений с описанием)`);
    }
  }

  console.log('\n--- 2. Негативные триггеры (не должен активироваться) ---');
  for (const prompt of suite.should_not) {
    const matchRatio = overlapRatio(prompt, descLower);
    const ok = matchRatio < 0.4 && !prompt.toLowerCase().includes(skillName.toLowerCase());
    if (ok) {
      console.log(`  ✅ [PASS]: "${prompt}" (ложного срабатывания нет)`);
      passed++;
    } else {
      console.error(`  ❌ [FALSE POSITIVE]: "${prompt}" слишком сильно перекрывается с описанием!`);
    }
  }

  console.log('\n--- 3. Состязательные пары (похожий запрос, соседний скилл) ---');
  for (const prompt of nearMisses) {
    const matchRatio = overlapRatio(prompt, descLower);
    const ok = matchRatio < 0.35;
    if (ok) {
      console.log(`  ✅ [PASS]: "${prompt}" (пересечение ${Math.round(matchRatio * 100)}%)`);
      passed++;
    } else {
      console.error(`  ❌ [NEAR MISS]: "${prompt}" пересекается с описанием на ${Math.round(matchRatio * 100)}%.`);
    }
  }

  const accuracy = Math.round((passed / total) * 100);
  console.log('------------------------------------------------------');
  console.log(`Точность триггеров [${skillName}]: ${accuracy}% (${passed}/${total})`);
  return accuracy >= 80;
}

if (!fs.existsSync(TRIGGERS_FILE)) {
  console.error(`❌ Файл триггеров не найден: ${TRIGGERS_FILE}`);
  process.exit(1);
}

const triggers = JSON.parse(fs.readFileSync(TRIGGERS_FILE, 'utf-8'));
const skillsToTest = (!targetSkill || targetSkill === '--all') ? Object.keys(triggers) : [targetSkill];

if (targetSkill && targetSkill !== '--all' && !triggers[targetSkill]) {
  console.error(`❌ Нет записи "${targetSkill}" в evals/triggers.json.`);
  process.exit(1);
}

let allPassed = true;
for (const skillName of skillsToTest) {
  const suite = triggers[skillName];
  const ok = evaluateSingleSkill(skillName, suite);
  if (!ok) allPassed = false;
}

console.log('\n======================================================');
if (allPassed) {
  console.log('🎉 Все проверенные скиллы соответствуют порогу точности (>=80%).');
  process.exit(0);
} else {
  console.error('💥 Один или несколько скиллов не прошли проверку триггеров.');
  process.exit(1);
}
