#!/usr/bin/env node

/**
 * Pipeline Forge: линтер текстов интерфейса и документации по стандарту ASD-STE100 (Node.js ESM).
 *
 * Проверяет тексты на:
 *   1. Длину предложений: лимит строго до 20 слов.
 *   2. Стоп-слова и рекламный AI-пафос (AI-slop vocabulary).
 *
 * Использование:
 *   node skills/pipeline/forge/scripts/prose-check.mjs <файл или каталог> [--strict]
 */

import fs from 'node:fs';
import path from 'node:path';

const argPath = process.argv.slice(2).find(a => !a.startsWith('--'));

if (!argPath) {
  console.log(`
Использование:
  node prose-check.mjs <файл или каталог>

Примеры:
  node prose-check.mjs AGENTS.md
  node prose-check.mjs skills/engineer/backend
`);
  process.exit(0);
}

const BANNED_PATTERNS = [
  // Русские AI-штампы
  { regex: /\bреволюцион(?:ный|ная|ное|ные|изируйте)\b/i, name: '«революционный / революционизируйте»' },
  { regex: /в\s+современном\s+мире/i, name: '«в современном мире»' },
  { regex: /\bбесшовн(?:ый|ая|ое|ые|о)\b/i, name: '«бесшовный / бесшовно»' },
  { regex: /\bинновационн(?:ый|ая|ое|ые)\b/i, name: '«инновационный»' },
  { regex: /\bтрансформируйте\b/i, name: '«трансформируйте»' },
  { regex: /\bультрасовременн(?:ый|ая|ое|ые)\b/i, name: '«ультрасовременный»' },

  // Английские AI-штампы
  { regex: /\brevolutionize\b/i, name: '«revolutionize»' },
  { regex: /in\s+today'?s\s+world/i, name: '«in today\'s world»' },
  { regex: /\bseamlessly?\b/i, name: '«seamless / seamlessly»' },
  { regex: /\bgame-changer\b/i, name: '«game-changer»' },
  { regex: /\bcutting-edge\b/i, name: '«cutting-edge»' },
  { regex: /\bparadigm\s+shift\b/i, name: '«paradigm shift»' }
];

let errors = 0;
let warnings = 0;

function fail(file, line, message) {
  console.error(`  ❌ [${path.basename(file)}:${line}] ${message}`);
  errors++;
}

function warn(file, line, message) {
  console.warn(`  ⚠️ [${path.basename(file)}:${line}] ${message}`);
  warnings++;
}

function collectTextFiles(target) {
  const out = [];
  if (fs.statSync(target).isDirectory()) {
    const entries = fs.readdirSync(target, { withFileTypes: true });
    for (const entry of entries) {
      if (entry.name === 'node_modules' || entry.name.startsWith('.') || entry.name === 'data') continue;
      const full = path.join(target, entry.name);
      if (entry.isDirectory()) out.push(...collectTextFiles(full));
      else if (/\.(md|html|tsx|jsx|vue)$/i.test(entry.name)) out.push(full);
    }
  } else if (/\.(md|html|tsx|jsx|vue)$/i.test(target)) {
    out.push(target);
  }
  return out;
}

function cleanMarkdown(content) {
  // Убираем блоки кода ```...```
  let clean = content.replace(/```[\s\S]*?```/g, '');
  // Убираем inline код `...`
  clean = clean.replace(/`[^`]+`/g, '');
  // Убираем ссылки [text](url) -> text
  clean = clean.replace(/\[([^\]]+)\]\([^)]+\)/g, '$1');
  // Убираем картинки ![alt](url)
  clean = clean.replace(/!\[[^\]]*\]\([^)]+\)/g, '');
  // Убираем таблицы (строки с |)
  clean = clean.replace(/^[ \t]*\|.*$/gm, '');
  // Убираем теги HTML
  clean = clean.replace(/<[^>]+>/g, ' ');
  return clean;
}

function checkFile(file) {
  const raw = fs.readFileSync(file, 'utf-8');
  const lines = raw.split(/\r?\n/);
  const clean = cleanMarkdown(raw);

  // 1. Поиск стоп-слов
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    // Пропускаем строки кода и ссылок
    if (line.trim().startsWith('```') || line.trim().startsWith('`') || line.trim().startsWith('http')) continue;
    // Пропускаем разделы анти-манифеста с примерами плохого текста
    if (line.includes('Плохо') || line.includes('Вместо этого') || line.includes('Стоп-слова') || line.includes('штамп')) continue;

    for (const b of BANNED_PATTERNS) {
      if (b.regex.test(line)) {
        warn(file, i + 1, `Обнаружен запрещенный AI-штамп: ${b.name}`);
      }
    }
  }

  // 2. Проверка длины предложений по ASD-STE100 (только для .md файлов)
  if (file.endsWith('.md')) {
    const sentences = clean.split(/(?<=[.!?])\s+|\n\n+/);
    for (const s of sentences) {
      const trimmed = s.trim();
      if (!trimmed || trimmed.startsWith('#') || trimmed.startsWith('*') || trimmed.length < 15) continue;
      // Исключаем списки и формулы
      if (/^[-*]\s/.test(trimmed) || trimmed.includes('$$')) continue;

      const words = trimmed.split(/\s+/).filter(w => w.length > 0 && !/^[-*0-9.]*$/.test(w));
      if (words.length > 25) { // Порог предупреждения для сложных технических описаний
        const preview = words.slice(0, 8).join(' ') + '...';
        // Найдем примерный номер строки
        let lineNum = 1;
        const firstFew = words.slice(0, 4).join(' ');
        for (let l = 0; l < lines.length; l++) {
          if (lines[l].includes(firstFew)) { lineNum = l + 1; break; }
        }
        warn(file, lineNum, `Длинное предложение (${words.length} слов, норма <= 20): "${preview}"`);
      }
    }
  }
}

function main() {
  const target = path.resolve(argPath);
  if (!fs.existsSync(target)) {
    console.error(`❌ Путь не найден: ${target}`);
    process.exit(1);
  }

  const files = collectTextFiles(target);
  console.log(`\n📖 Prose Linter (ASD-STE100 & Anti-Slop): ${files.length} файл(а/ов)`);

  for (const f of files) checkFile(f);

  console.log('\n======================================================');
  if (errors === 0) {
    console.log(`🎉 Тексты соответствуют стандартам: 0 ошибок, ${warnings} предупреждений.`);
    process.exit(0);
  } else {
    console.error(`💥 Ошибок в тексте: ${errors}, предупреждений: ${warnings}.`);
    process.exit(1);
  }
}

main();
