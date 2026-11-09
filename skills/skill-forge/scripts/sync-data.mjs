#!/usr/bin/env node

/**
 * Skill Forge: утилита автоматической синхронизации общих CSV-каталогов данных.
 * Решает проблему расхождения дубликатов между master-скиллом и фокусными скиллами.
 *
 * Источником истины по умолчанию считается самый свежий файл (по mtime)
 * или мастер-скилл web-ultimate-builder при равенстве.
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '../../..');
const SKILLS_DIR = path.join(ROOT_DIR, 'skills');

console.log('🔄 Skill Forge: Синхронизация данных коллекции CSV...\n');

const skillDirs = fs.readdirSync(SKILLS_DIR, { withFileTypes: true })
  .filter(entry => entry.isDirectory())
  .map(entry => entry.name)
  .sort();

const catalogMap = new Map();

for (const skill of skillDirs) {
  const dataDir = path.join(SKILLS_DIR, skill, 'data');
  if (!fs.existsSync(dataDir)) continue;

  const csvFiles = fs.readdirSync(dataDir).filter(f => f.toLowerCase().endsWith('.csv'));
  for (const csvName of csvFiles) {
    const fullPath = path.join(dataDir, csvName);
    const stat = fs.statSync(fullPath);
    const content = fs.readFileSync(fullPath, 'utf-8');
    const normalized = content.replace(/\r\n/g, '\n');

    const list = catalogMap.get(csvName) || [];
    list.push({ skill, path: fullPath, mtime: stat.mtimeMs, content, normalized });
    catalogMap.set(csvName, list);
  }
}

let syncCount = 0;

for (const [csvName, copies] of catalogMap) {
  if (copies.length < 2) continue;

  // Ищем самую свежую версию
  copies.sort((a, b) => {
    if (b.mtime !== a.mtime) return b.mtime - a.mtime;
    if (a.skill === 'web-ultimate-builder') return -1;
    if (b.skill === 'web-ultimate-builder') return 1;
    return 0;
  });

  const source = copies[0];
  for (let i = 1; i < copies.length; i++) {
    const target = copies[i];
    if (target.normalized !== source.normalized) {
      console.log(`  Синхронизация: ${source.skill} → ${target.skill} (${csvName})`);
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
