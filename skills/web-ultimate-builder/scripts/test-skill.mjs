#!/usr/bin/env node

/**
 * Web Ultimate Builder: тест целостности скилла.
 * Список файлов и пороги размеров живут в manifest.json — код теста их не дублирует.
 * Валидатор коллекции (skill-forge) сверяет manifest.json теми же правилами.
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');
const MANIFEST_PATH = path.join(ROOT_DIR, 'manifest.json');

console.log('🧪 Запуск теста целостности скилла Web Ultimate Builder...\n');

let errors = 0;

function checkFile(relPath, minSize = 100) {
  const fullPath = path.join(ROOT_DIR, relPath);
  if (!fs.existsSync(fullPath)) {
    console.error(`❌ Файл не найден: ${relPath}`);
    errors++;
    return;
  }
  const stat = fs.statSync(fullPath);
  if (stat.size < minSize) {
    console.error(`❌ Файл слишком мал (${stat.size} байт, порог ${minSize}): ${relPath}`);
    errors++;
  } else {
    console.log(`✅ [OK] ${relPath} (${stat.size} байт)`);
  }
}

let manifest;
try {
  manifest = JSON.parse(fs.readFileSync(MANIFEST_PATH, 'utf-8'));
} catch (error) {
  console.error(`❌ manifest.json не читается: ${error.message}`);
  process.exit(1);
}

const checks = Array.isArray(manifest.checks) ? manifest.checks : [];
if (checks.length === 0) {
  console.error('❌ manifest.json не содержит ни одной проверки (checks).');
  process.exit(1);
}

let lastGroup = null;
for (const check of checks) {
  if (!check || typeof check.path !== 'string') continue;
  if (check.group && check.group !== lastGroup) {
    console.log(`\n--- ${check.group} ---`);
    lastGroup = check.group;
  }
  checkFile(check.path, typeof check.minSize === 'number' ? check.minSize : 100);
}

console.log('\n======================================================');
if (errors === 0) {
  console.log('🎉 ВСЕ ПРОВЕРКИ ПРОЙДЕНЫ УСПЕШНО! Скилл готов к работе.');
} else {
  console.error(`💥 Найдено ошибок: ${errors}. Требуется исправление.`);
  process.exit(1);
}
console.log('======================================================\n');
