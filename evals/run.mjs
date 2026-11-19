#!/usr/bin/env node
import { readFileSync, existsSync, readdirSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');

console.log('🧪 Запуск evaluation suite (триггеры и метрики разнообразия)...\n');

// 1. Оценка триггеров из evals/triggers.json
const triggersPath = path.join(ROOT, 'evals/triggers.json');
if (!existsSync(triggersPath)) {
  console.error('❌ Файл evals/triggers.json не найден');
  process.exit(1);
}

const triggers = JSON.parse(readFileSync(triggersPath, 'utf8'));
let totalTests = 0;
let passedTests = 0;

function resolveSkillFile(skillKey) {
  if (skillKey.includes('/')) {
    const [profession, subdivision] = skillKey.split('/');
    return path.join(ROOT, 'skills', profession, subdivision, 'PROMPT.md');
  }
  return path.join(ROOT, 'skills', skillKey, 'SKILL.md');
}

function readDescription(content) {
  const descMatch = content.match(/description:\s*(?:>-|>|\|)?\s*\r?\n([\s\S]*?)\r?\n---/);
  return descMatch ? descMatch[1].replace(/\r?\n\s+/g, ' ').trim().toLowerCase() : '';
}

function overlapRatio(prompt, descriptionLower) {
  const words = prompt.toLowerCase().split(/\s+/).filter(w => w.length > 3);
  if (words.length === 0) return 0;
  const matches = words.filter(w => descriptionLower.includes(w.slice(0, 4)));
  return matches.length / words.length;
}

for (const [skill, data] of Object.entries(triggers)) {
  const skillFile = resolveSkillFile(skill);
  if (!existsSync(skillFile)) {
    console.error(`❌ Скилл ${skill} не найден в skills/`);
    continue;
  }
  const fullContent = readFileSync(skillFile, 'utf8').toLowerCase();
  const description = readDescription(fullContent);
  if (!description) {
    console.warn(`⚠️ [${skill}] Не удалось прочитать description.`);
  }

  // Проверка позитивных триггеров
  for (const prompt of data.should || []) {
    totalTests++;
    const ratio = overlapRatio(prompt, fullContent);
    if (ratio >= 0.25 || fullContent.includes(skill.toLowerCase())) {
      passedTests++;
    } else {
      console.warn(`⚠️ [${skill}] Слабый триггер (${Math.round(ratio * 100)}%): "${prompt}"`);
    }
  }

  // Проверка негативных триггеров
  for (const prompt of data.should_not || []) {
    totalTests++;
    const ratio = overlapRatio(prompt, description);
    if (ratio < 0.4) {
      passedTests++;
    } else {
      console.warn(`⚠️ [${skill}] Ложное срабатывание (${Math.round(ratio * 100)}%): "${prompt}"`);
    }
  }

  // Проверка состязательных пар
  for (const prompt of data.near_miss || []) {
    totalTests++;
    const ratio = overlapRatio(prompt, description);
    if (ratio < 0.35) {
      passedTests++;
    } else {
      console.warn(`⚠️ [${skill}] Спорный near miss (${Math.round(ratio * 100)}%): "${prompt}"`);
    }
  }
}

const accuracy = Math.round((passedTests / totalTests) * 100);
console.log(`✅ Точность сопоставления триггеров: ${accuracy}% (${passedTests}/${totalTests} тестов)\n`);

// 2. Оценка разнообразия дизайна (Design Diversity Metric)
const runsDir = path.join(ROOT, 'evals/out');
const runs = [];
if (existsSync(runsDir)) {
  for (const f of readdirSync(runsDir)) {
    if (f.endsWith('.css')) runs.push(path.join(runsDir, f));
  }
}

if (runs.length > 0) {
  const fonts = new Set();
  const hues = [];
  for (const f of runs) {
    const css = readFileSync(f, 'utf8');
    const font = css.match(/--font-(?:sans|heading):\s*([^,;]+)/)?.[1];
    if (font) fonts.add(font.trim().replace(/['"]/g, ''));
    const hue = css.match(/--color-primary:\s*oklch\([\d.]+\s+[\d.]+\s+([\d.]+)/)?.[1];
    if (hue) hues.push(parseFloat(hue));
  }
  console.log(`🎨 Метрики разнообразия дизайна на ${runs.length} прогонах:`);
  console.log(`   Уникальных шрифтов: ${fonts.size}/${runs.length}`);
  if (hues.length > 0) {
    const spread = Math.round(Math.max(...hues) - Math.min(...hues));
    console.log(`   Разброс оттенка primary: ${spread}°`);
  }
} else {
  console.log('ℹ️ Каталог прогонов evals/out/ пуст — разнообразие замеряется при пакетных прогонах.');
}

if (accuracy < 90) {
  console.error(`\n💥 Точность триггеров ниже порога 90%: ${accuracy}%.`);
  process.exit(1);
}

console.log('\n🎉 Оценка evals завершена успешно.');
process.exit(0);
