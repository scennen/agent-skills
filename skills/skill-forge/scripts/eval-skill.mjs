#!/usr/bin/env node

/**
 * Skill Forge: верификатор триггерных промптов скилла (Skill Prompt Evaluator).
 * Проверяет описание (description) скилла на точность активации:
 *   1. Промпты, которые ДОЛЖНЫ активировать скилл (True Positives).
 *   2. Промпты, которые НЕ ДОЛЖНЫ вызывать ложное срабатывание (False Positives).
 *
 * Использование:
 *   node skills/skill-forge/scripts/eval-skill.mjs <имя_скилла>
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '../../..');
const SKILLS_DIR = path.join(ROOT_DIR, 'skills');

const targetSkill = process.argv[2];

const EVAL_SUITES = {
  'operate-app': {
    shouldTrigger: [
      'Сделай рабочий дашборд аналитики с плотной таблицей',
      'Нужно добавить поиск Cmd+K и пагинацию в список пользователей',
      'Спроектируй экран CRM системы для менеджеров поддержки'
    ],
    shouldNotTrigger: [
      'Напиши продающий заголовок для лендинга кофе',
      'Проверь базу данных на утечку ключей API',
      'Подбери цветовую палитру в OKLCH'
    ]
  },
  'grill-me': {
    shouldTrigger: [
      'Завали меня вопросами по моей идее',
      'Проведи жесткое интервью, что я не продумал?',
      'Раскопай бриф, у меня только сырая мысль'
    ],
    shouldNotTrigger: [
      'Сверстай мне компонент кнопки на Tailwind',
      'Проверь уязвимости в коде',
      'Оптимизируй загрузку картинок CLS'
    ]
  },
  'persuade-landing': {
    shouldTrigger: [
      'Сделай продающий лендинг для мобильного приложения',
      'Напиши текст Hero блока без клише',
      'Подготовь SEO мета-теги и Open Graph для промо страницы'
    ],
    shouldNotTrigger: [
      'Добавь пагинацию и сортировку в таблицу заказов',
      'Проверь RLS в базе данных Supabase',
      'Настрой анимацию transition для кнопки'
    ]
  },
  'backend-craft': {
    shouldTrigger: [
      'Спроектируй схему базы данных для биллинга и подписок',
      'Нужно устранить проблему N+1 запросов и настроить курсорную пагинацию',
      'Настрой обработку ошибок по стандарту RFC 7807 и идемпотентность'
    ],
    shouldNotTrigger: [
      'Сделай анимацию появления попапа через starting-style',
      'Напиши продающий заголовок для кофейни',
      'Поправь отступы кнопок на мобильном экране'
    ]
  }
};

function evaluateSingleSkill(skillName) {
  const skillDir = path.join(SKILLS_DIR, skillName);
  const skillMdPath = path.join(skillDir, 'SKILL.md');

  if (!fs.existsSync(skillMdPath)) {
    console.error(`❌ Скилл "${skillName}" не найден: ${skillMdPath}`);
    return false;
  }

  const content = fs.readFileSync(skillMdPath, 'utf-8');
  const descMatch = content.match(/description:\s*(?:>-|>|\|)?\s*\r?\n([\s\S]*?)\r?\n---/);
  const description = descMatch ? descMatch[1].replace(/\r?\n\s+/g, ' ').trim() : '';

  if (!description) {
    console.error(`❌ В скилле ${skillName} не удалось распарсить description.`);
    return false;
  }

  console.log(`\n🧪 Оценка триггеров для скилла: ${skillName}`);
  console.log(`Описание: "${description.slice(0, 120)}..."\n`);

  const suite = EVAL_SUITES[skillName] || {
    shouldTrigger: [
      `Сделай задачу по профилю ${skillName}`,
      `Примени регламенты и правила ${skillName}`
    ],
    shouldNotTrigger: [
      'Какая погода сегодня в Москве?',
      'Напиши стих про весну'
    ]
  };

  const descLower = description.toLowerCase();
  let passed = 0;
  let total = suite.shouldTrigger.length + suite.shouldNotTrigger.length;

  console.log('--- 1. Позитивные триггеры (должен активироваться) ---');
  for (const prompt of suite.shouldTrigger) {
    const words = prompt.toLowerCase().split(/\s+/).filter(w => w.length > 3);
    const matchCount = words.filter(w => {
      const stem = w.slice(0, Math.min(w.length, 4));
      return descLower.includes(stem);
    }).length;
    const matchRatio = matchCount / words.length;
    const ok = matchRatio >= 0.25 || descLower.includes(skillName);
    if (ok) {
      console.log(`  ✅ [PASS]: "${prompt}"`);
      passed++;
    } else {
      console.warn(`  ⚠️ [WEAK]: "${prompt}" (мало пересечений с описанием)`);
    }
  }

  console.log('\n--- 2. Негативные триггеры (не должен активироваться) ---');
  for (const prompt of suite.shouldNotTrigger) {
    const words = prompt.toLowerCase().split(/\s+/).filter(w => w.length > 3);
    const matchCount = words.filter(w => {
      const stem = w.slice(0, Math.min(w.length, 4));
      return descLower.includes(stem);
    }).length;
    const matchRatio = matchCount / words.length;
    const ok = matchRatio < 0.4 && !prompt.toLowerCase().includes(skillName);
    if (ok) {
      console.log(`  ✅ [PASS]: "${prompt}" (ложного срабатывания нет)`);
      passed++;
    } else {
      console.error(`  ❌ [FALSE POSITIVE]: "${prompt}" слишком сильно перекрывается с описанием!`);
    }
  }

  const accuracy = Math.round((passed / total) * 100);
  console.log(`------------------------------------------------------`);
  console.log(`Точность триггеров [${skillName}]: ${accuracy}% (${passed}/${total})`);
  return accuracy >= 80;
}

const skillsToTest = (!targetSkill || targetSkill === '--all') ? Object.keys(EVAL_SUITES) : [targetSkill];
let allPassed = true;

for (const s of skillsToTest) {
  const ok = evaluateSingleSkill(s);
  if (!ok) allPassed = false;
}

console.log(`\n======================================================`);
if (allPassed) {
  console.log('🎉 Все проверенные скиллы соответствуют порогу точности (>=80%).');
  process.exit(0);
} else {
  console.error('💥 Один или несколько скиллов не прошли проверку триггеров.');
  process.exit(1);
}
