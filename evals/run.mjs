#!/usr/bin/env node
/**
 * Тестовый раннер evals/triggers.json (лексический smoke-тест выбора скиллов).
 *
 * Метод (явный и проверяемый, в отличие от прошлой версии):
 *  1. Токенизация: нижний регистр, выделение слов [a-zа-яё0-9]+,
 *     основа = первые 6 символов слова, стоп-слова и основы короче 3 символов отбрасываются.
 *  2. Позитивный тест (should): промпт обязан активировать скилл.
 *     PASS, если в тексте SKILL.md найдено не менее MIN_POS_MATCHES (2)
 *     различных значимых основ промпта.
 *  3. Негативный тест (should_not): промпт не должен активировать скилл.
 *     Источник активации — frontmatter `description` (именно он виден агенту
 *     до загрузки скилла). Основы, встречающиеся в >= GENERIC_DOC_FREQ (8)
 *     из всех скиллов, считаются неселективными и не учитываются.
 *     PASS, если в `description` найдено не более MAX_NEG_COLLISIONS (1)
 *     значимых основ промпта.
 *  4. Код возврата: 1 при провале любого теста, иначе 0.
 *
 * Ограничение: лексическая эвристика не доказывает качество описаний —
 * она отлавливает грубые регрессии (потерю словаря активации и коллизии
 * описаний). Семантическую оценку делает eval-skill.mjs.
 */
import { readFileSync, existsSync, readdirSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');

const MIN_POS_MATCHES = 2;
const MAX_NEG_COLLISIONS = 1;
const GENERIC_DOC_FREQ = 8;

const STOPWORDS = new Set([
  'для', 'что', 'как', 'или', 'это', 'все', 'еще', 'при', 'так', 'том', 'чем',
  'вам', 'мне', 'мои', 'она', 'они', 'без', 'нет',
  'the', 'and', 'for', 'with'
]);

const normalize = (s) => s.toLowerCase().replace(/[^a-zа-яё0-9]/g, '');
const tokenize = (s) => [...new Set(
  (s.toLowerCase().match(/[a-zа-яё0-9]+/g) || [])
    .map((t) => t.slice(0, 6))
    .filter((w) => w.length >= 3 && !STOPWORDS.has(w))
)];
const descriptionOf = (content) => {
  const m = content.match(/^---\r?\n([\s\S]*?)\r?\n---/);
  return normalize(m ? m[1] : '');
};

console.log('🧪 Запуск evaluation suite (триггеры и метрики разнообразия)...\n');

// 1. Оценка триггеров из evals/triggers.json
const triggersPath = path.join(ROOT, 'evals/triggers.json');
if (!existsSync(triggersPath)) {
  console.error('❌ Файл evals/triggers.json не найден');
  process.exit(1);
}

const triggers = JSON.parse(readFileSync(triggersPath, 'utf8'));
const skillNames = Object.keys(triggers);
const fullText = {};
const descriptions = {};
for (const skill of skillNames) {
  const skillFile = path.join(ROOT, 'skills', skill, 'SKILL.md');
  if (!existsSync(skillFile)) {
    console.error(`❌ Скилл ${skill} не найден в skills/`);
    process.exit(1);
  }
  const content = readFileSync(skillFile, 'utf8');
  fullText[skill] = normalize(content);
  descriptions[skill] = descriptionOf(content);
}

// Документная частота основы по всем скиллам (для отбора неселективных слов)
const docFreq = (stem) => skillNames.filter((s) => fullText[s].includes(stem)).length;

let totalTests = 0;
let passedTests = 0;
const failures = [];

for (const [skill, data] of Object.entries(triggers)) {
  for (const prompt of data.should || []) {
    totalTests++;
    const stems = tokenize(prompt);
    const matched = stems.filter((w) => fullText[skill].includes(w));
    if (matched.length >= MIN_POS_MATCHES) {
      passedTests++;
    } else {
      failures.push(`[${skill}] позитивный триггер не активирует скилл (${matched.length}/${stems.length} основ): "${prompt}"`);
    }
  }

  for (const prompt of data.should_not || []) {
    totalTests++;
    const stems = tokenize(prompt).filter((w) => docFreq(w) < GENERIC_DOC_FREQ);
    const collisions = stems.filter((w) => descriptions[skill].includes(w));
    if (collisions.length <= MAX_NEG_COLLISIONS) {
      passedTests++;
    } else {
      failures.push(`[${skill}] описание коллизирует с чужим промптом (${collisions.length} основ: ${collisions.join(', ')}): "${prompt}"`);
    }
  }
}

for (const failure of failures) console.error(`❌ ${failure}`);
const accuracy = totalTests === 0 ? 0 : Math.round((passedTests / totalTests) * 100);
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

if (failures.length > 0) {
  console.error(`\n❌ Оценка evals завершена с ошибками: ${failures.length} проваленных проверок.`);
  process.exit(1);
}

console.log('\n🎉 Оценка evals завершена успешно.');
process.exit(0);
