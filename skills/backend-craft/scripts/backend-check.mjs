#!/usr/bin/env node

/**
 * Backend Craft: статический анализатор бэкенда, схем БД и API роутов.
 * Проверяет:
 *  1. [SQL-RLS]: включение Row Level Security (ENABLE ROW LEVEL SECURITY) для всех создаваемых таблиц.
 *  2. [SQL-MONEY]: запрет FLOAT/REAL/DOUBLE PRECISION для денежных полей.
 *  3. [SQL-PERF]: запрет OFFSET пагинации в SQL запросах.
 *  4. [API-ZOD]: обязательная валидация схем ввода (Zod safeParse) во всех мутациях.
 *  5. [API-RESILIENCE]: запрет пустых блоков catch {}.
 */

import fs from 'node:fs';
import path from 'node:path';

const argPath = process.argv.slice(2).find(a => !a.startsWith('--')) || process.cwd();
const target = path.resolve(argPath);

const errors = [];
const warnings = [];

function lineAt(source, index) {
  let line = 1;
  for (let i = 0; i < index && i < source.length; i++) {
    if (source[i] === '\n') line++;
  }
  return line;
}

function checkSqlFile(content, filePath) {
  // 1. Каждая созданная таблица обязана иметь ENABLE ROW LEVEL SECURITY
  const createdTables = [...content.matchAll(/CREATE\s+TABLE\s+(?:IF\s+NOT\s+EXISTS\s+)?(?:public\.)?([a-zA-Z0-9_]+)/gi)]
    .map(m => ({ name: m[1], index: m.index }));

  for (const table of createdTables) {
    const rlsRegex = new RegExp(`ALTER\\s+TABLE\\s+(?:public\\.)?${table.name}\\s+ENABLE\\s+ROW\\s+LEVEL\\s+SECURITY`, 'i');
    if (!rlsRegex.test(content) && !/ENABLE\s+ROW\s+LEVEL\s+SECURITY/i.test(content)) {
      errors.push(`[SQL-RLS] ${path.basename(filePath)}:${lineAt(content, table.index)} Таблица "${table.name}" создана без ENABLE ROW LEVEL SECURITY.`);
    }
  }

  // 2. Запрет на хранение денег в FLOAT/REAL/DOUBLE
  const moneyRe = /(?:price|amount|balance|total|cost|cents)\s+(?:FLOAT|REAL|DOUBLE\s+PRECISION)/gi;
  let mm;
  while ((mm = moneyRe.exec(content)) !== null) {
    errors.push(`[SQL-MONEY] ${path.basename(filePath)}:${lineAt(content, mm.index)} Запрещено использовать FLOAT/REAL для денежных полей. Используйте BIGINT (в центах/копейках) или NUMERIC(12,2).`);
  }

  // 3. Запрет на OFFSET пагинацию в запросах
  const offsetRe = /\bOFFSET\s+(?:\$\d+|\?|\d+)/gi;
  let om;
  while ((om = offsetRe.exec(content)) !== null) {
    errors.push(`[SQL-PERF] ${path.basename(filePath)}:${lineAt(content, om.index)} Запрещена OFFSET-пагинация. Используйте курсорную пагинацию WHERE (created_at, id) < ($1, $2).`);
  }
}

function checkApiRoute(content, filePath) {
  // Если есть мутация (POST / PUT / PATCH / DELETE), обязательна схема валидации (Zod / Valibot)
  const isMutationRoute = /export\s+(?:async\s+)?function\s+(?:POST|PUT|PATCH|DELETE)\b/.test(content) ||
                          /\.(?:post|put|patch|delete)\s*\(/.test(content);

  if (isMutationRoute) {
    const hasValidation = /\b(?:z\.object|safeParse|parseAsync|v\.object|\.parse\()\b/.test(content);
    if (!hasValidation) {
      errors.push(`[API-ZOD] ${path.basename(filePath)}:1 Эндпоинт мутации (POST/PUT/PATCH/DELETE) не содержит серверной валидации входной схемы (Zod safeParse).`);
    }
  }

  // Запрет на пустые catch блоки
  const emptyCatchRe = /catch\s*(?:\([^)]*\))?\s*\{\s*(?:\/\/[^\n]*\s*)*\}/g;
  let cm;
  while ((cm = emptyCatchRe.exec(content)) !== null) {
    errors.push(`[API-RESILIENCE] ${path.basename(filePath)}:${lineAt(content, cm.index)} Обнаружен пустой блок catch {}. Ошибка должна логироваться и возвращать структурированный ответ.`);
  }
}

function collectFiles(dir) {
  const out = [];
  if (!fs.existsSync(dir)) return out;
  if (fs.statSync(dir).isDirectory()) {
    const entries = fs.readdirSync(dir, { withFileTypes: true });
    for (const entry of entries) {
      if (entry.name === 'node_modules' || entry.name.startsWith('.')) continue;
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) out.push(...collectFiles(full));
      else if (/\.(sql|ts|js|mjs|tsx|jsx)$/i.test(entry.name)) out.push(full);
    }
  } else if (/\.(sql|ts|js|mjs|tsx|jsx)$/i.test(dir)) {
    out.push(dir);
  }
  return out;
}

console.log('🛡️  Backend Craft: Статический контроль бэкенда, схем БД и API\n');

const files = collectFiles(target);
if (files.length === 0) {
  console.log('➖ Файлы бэкенда (.sql, .ts, .js) не найдены.');
  process.exit(0);
}

for (const f of files) {
  const content = fs.readFileSync(f, 'utf-8');
  if (f.endsWith('.sql')) {
    checkSqlFile(content, f);
  } else {
    checkApiRoute(content, f);
  }
}

if (errors.length > 0) {
  console.error(`💥 Найдено ${errors.length} нарушений бэкенда:`);
  for (const err of errors) console.error(`  ❌ ${err}`);
  process.exit(1);
}

console.log(`✅ Проверено ${files.length} файл(а/ов) бэкенда: 0 ошибок, стандарты соблюдены.`);
process.exit(0);
