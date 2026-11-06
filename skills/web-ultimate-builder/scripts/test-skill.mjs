#!/usr/bin/env node

/**
 * Web Ultimate Builder: Автоматический тест целостности скилла
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');

console.log('🧪 Запуск теста целостности скилла Web Ultimate Builder...\n');

let errors = 0;

function checkFile(relPath, minSize = 100) {
  const fullPath = path.join(ROOT_DIR, relPath);
  if (!fs.existsSync(fullPath)) {
    console.error(`❌ Файл не найден: ${relPath}`);
    errors++;
  } else {
    const stat = fs.statSync(fullPath);
    if (stat.size < minSize) {
      console.error(`⚠️ Файл слишком мал (${stat.size} байт): ${relPath}`);
      errors++;
    } else {
      console.log(`✅ [OK] ${relPath} (${stat.size} байт)`);
    }
  }
}

// 1. Проверка ключевых регламентов
console.log('--- 1. Регламенты и стандарты ---');
checkFile('SKILL.md', 1000);
checkFile('README.md', 1000);
checkFile('AGENTS.md', 500);

// 2. Проверка 10 модулей базы знаний
console.log('\n--- 2. Модули базы знаний (references/) ---');
const expectedModules = [
  '01-archetypes-and-style.md',
  '02-landing-pages.md',
  '03-web-services-ux.md',
  '04-copywriting-engine.md',
  '05-motion-and-polish.md',
  '06-code-quality-and-stack.md',
  '07-audit-checklist.md',
  '08-refine-playbooks.md',
  '09-security-and-prelaunch.md',
  '10-searchable-design-intelligence.md'
];

expectedModules.forEach(mod => {
  checkFile(path.join('references', mod), 1000);
});

// 3. Проверка баз данных и скриптов
console.log('\n--- 3. Каталоги данных и скрипты ---');
checkFile('scripts/search.mjs', 1000);
checkFile('templates/design-tokens.css', 1000);

const expectedDatasets = [
  'styles.csv',
  'colors.csv',
  'typography.csv',
  'charts.csv',
  'ux-guidelines.csv',
  'motion.csv',
  'landing.csv',
  'app-interface.csv'
];

expectedDatasets.forEach(data => {
  checkFile(path.join('data', data), 1000);
});

// 4. Проверка демонстрационных примеров
console.log('\n--- 4. Интерактивные примеры ---');
checkFile('examples/showcase.html', 2000);
checkFile('examples/saas-dashboard.html', 2000);

console.log('\n======================================================');
if (errors === 0) {
  console.log('🎉 ВСЕ ПРОВЕРКИ ПРОЙДЕНЫ УСПЕШНО! Скилл готов к работе.');
} else {
  console.error(`💥 Найдено ошибок: ${errors}. Требуется исправление.`);
  process.exit(1);
}
console.log('======================================================\n');

