#!/usr/bin/env node

/**
 * Pipeline Forge: утилита автоматической синхронизации общих CSV-каталогов данных.
 * Решает проблему расхождения дубликатов между профессиями и подразделениями.
 *
 * Источником истины по умолчанию считается самый свежий файл (по mtime)
 * или подразделение pipeline/builder при равенстве.
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '../../../..');
const SKILLS_DIR = path.join(ROOT_DIR, 'skills');
const CANONICAL_UNIT = 'pipeline/builder';
const SKIP_DIRS = new Set(['node_modules', '.git', '.verify', '.design', 'dist', 'build']);

console.log('🔄 Pipeline Forge: Синхронизация данных коллекции CSV...\n');

/**
 * Рекурсивно собирает все каталоги data/ внутри skills/.
 * @returns {{ unit: string, dataDir: string }[]}
 */
function collectDataDirs() {
  const result = [];

  function walk(dir, unitParts) {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      if (!entry.isDirectory() || SKIP_DIRS.has(entry.name)) continue;
      const full = path.join(dir, entry.name);
      if (entry.name === 'data') {
        if (unitParts.length > 0) result.push({ unit: unitParts.join('/'), dataDir: full });
        continue;
      }
      walk(full, [...unitParts, entry.name]);
    }
  }

  walk(SKILLS_DIR, []);
  return result.sort((a, b) => a.unit.localeCompare(b.unit));
}

const catalogMap = new Map();

for (const { unit, dataDir } of collectDataDirs()) {
  const csvFiles = fs.readdirSync(dataDir).filter(file => file.toLowerCase().endsWith('.csv'));
  for (const csvName of csvFiles) {
    const fullPath = path.join(dataDir, csvName);
    const stat = fs.statSync(fullPath);
    const content = fs.readFileSync(fullPath, 'utf-8');
    const normalized = content.replace(/\r\n/g, '\n');

    const list = catalogMap.get(csvName) || [];
    list.push({ unit, path: fullPath, mtime: stat.mtimeMs, content, normalized });
    catalogMap.set(csvName, list);
  }
}

let syncCount = 0;

for (const [csvName, copies] of catalogMap) {
  if (copies.length < 2) continue;

  copies.sort((a, b) => {
    if (b.mtime !== a.mtime) return b.mtime - a.mtime;
    if (a.unit === CANONICAL_UNIT) return -1;
    if (b.unit === CANONICAL_UNIT) return 1;
    return a.unit.localeCompare(b.unit);
  });

  const source = copies[0];
  for (let i = 1; i < copies.length; i++) {
    const target = copies[i];
    if (target.normalized !== source.normalized) {
      console.log(`  Синхронизация: ${source.unit} → ${target.unit} (${csvName})`);
      fs.writeFileSync(target.path, source.content, 'utf-8');
      syncCount++;
    }
  }
}

if (syncCount === 0) {
  console.log('✅ Все каталоги данных уже полностью согласованы.');
} else {
  console.log(`\n🎉 Успешно обновлено копий: ${syncCount}.`);
}
