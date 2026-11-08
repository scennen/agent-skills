#!/usr/bin/env node

/**
 * Design Intelligence: поисковый движок каталогов дизайна (Node.js ESM, без зависимостей).
 * Канонический движок коллекции, живет в skills/skill-forge/scripts/lib/search.mjs.
 * Копии scripts/search.mjs в каждом скилле обязаны совпадать с ним байт в байт
 * (проверяет skills/skill-forge/scripts/validate.mjs). Запускайте копии рядом с data/ скилла.
 *
 * Парсер следует RFC4180: кавычки, удвоенные "" и переносы строк внутри полей.
 * Реализация парсера совпадает с skill-forge/scripts/lib/csv.mjs.
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const DEFAULT_DATA_DIR = path.resolve(__dirname, '../data');

/**
 * Разбивает CSV-контент на логические записи с учетом кавычек.
 * Поле в кавычках переживает запятые, удвоенные "" и переносы строк (RFC4180).
 * Реализация обязана совпадать с skill-forge/scripts/lib/csv.mjs.
 */
function splitRecords(content) {
  const records = [];
  let record = '';
  let inQuotes = false;

  for (let i = 0; i < content.length; i++) {
    const char = content[i];

    if (inQuotes) {
      if (char === '"' && content[i + 1] === '"') {
        record += '""';
        i++;
      } else if (char === '"') {
        inQuotes = false;
        record += char;
      } else {
        record += char;
      }
      continue;
    }

    if (char === '"') {
      inQuotes = true;
      record += char;
      continue;
    }

    if (char === '\n' || char === '\r') {
      // Трактует \r\n и \r как один разделитель записей.
      if (char === '\r' && content[i + 1] === '\n') i++;
      if (record.trim().length > 0) records.push(record);
      record = '';
      continue;
    }

    record += char;
  }

  if (record.trim().length > 0) records.push(record);
  return records;
}

/** Разбивает одну CSV-запись (логическую строку) на поля по RFC4180. */
function splitCSVLine(line) {
  const fields = [];
  let current = '';
  let inQuotes = false;

  for (let i = 0; i < line.length; i++) {
    const char = line[i];
    if (inQuotes) {
      if (char === '"') {
        if (line[i + 1] === '"') {
          current += '"';
          i++;
        } else {
          inQuotes = false;
        }
      } else {
        current += char;
      }
    } else if (char === '"') {
      inQuotes = true;
    } else if (char === ',') {
      fields.push(current);
      current = '';
    } else {
      current += char;
    }
  }
  fields.push(current);
  return fields;
}

function parseCSV(content) {
  const records = splitRecords(content);
  if (records.length === 0) return [];

  const headers = splitCSVLine(records[0]).map(header => header.trim());
  const rows = [];

  for (let i = 1; i < records.length; i++) {
    const values = splitCSVLine(records[i]);
    const row = {};
    headers.forEach((header, index) => {
      row[header] = (values[index] ?? '').trim();
    });
    rows.push(row);
  }
  return rows;
}

/** Экранирует спецсимволы запроса перед сборкой регулярного выражения. */
function escapeRegex(token) {
  return token.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function scoreRow(rowText, queryTokens) {
  let score = 0;
  for (const token of queryTokens) {
    if (!token) continue;
    // Граница только слева, через Unicode-буквы: \b не работает с кириллицей.
    // Справа якорь не ставится: префиксы («dashboard» → «dashboards») должны находитьcя.
    const regex = new RegExp(`(?<![\\p{L}\\p{N}])${escapeRegex(token)}`, 'giu');
    const matches = rowText.match(regex);
    if (matches) {
      score += matches.length * 3;
    } else if (rowText.includes(token)) {
      score += 1;
    }
  }
  return score;
}

function searchCatalog(dataDir, filename, query, limit = 3) {
  const filePath = path.join(dataDir, filename);
  if (!fs.existsSync(filePath)) {
    console.error(`⚠️ Каталог не найден: ${filename}. Проверьте data/ этого скилла.`);
    return [];
  }

  const rows = parseCSV(fs.readFileSync(filePath, 'utf-8'));
  const tokens = query.toLowerCase().split(/\s+/).filter(token => token.length > 2);

  const scored = rows
    .map(row => ({ row, score: scoreRow(Object.values(row).join(' ').toLowerCase(), tokens) }))
    .filter(item => item.score > 0)
    .sort((a, b) => b.score - a.score);

  return scored.slice(0, limit).map(item => item.row);
}

const DOMAIN_MAP = {
  style: 'styles.csv',
  styles: 'styles.csv',
  color: 'colors.csv',
  colors: 'colors.csv',
  typography: 'typography.csv',
  icon: 'icons.csv',
  icons: 'icons.csv',
  font: 'google-fonts.csv',
  fonts: 'google-fonts.csv',
  chart: 'charts.csv',
  charts: 'charts.csv',
  ux: 'ux-guidelines.csv',
  motion: 'motion.csv',
  landing: 'landing.csv',
  app: 'app-interface.csv',
  product: 'products.csv',
  products: 'products.csv',
  react: 'react-performance.csv',
  reasoning: 'ui-reasoning.csv'
};

// Разбор аргументов
const args = process.argv.slice(2);
const query = args.find(arg => !arg.startsWith('--')) || '';
const isDesignSystem = args.includes('--design-system');
const wantTokens = args.includes('--tokens');
const domainIdx = args.indexOf('--domain');
const domain = domainIdx !== -1 ? args[domainIdx + 1] : null;
const dataDirIdx = args.indexOf('--data-dir');
const DATA_DIR = dataDirIdx !== -1 ? path.resolve(args[dataDirIdx + 1]) : DEFAULT_DATA_DIR;

if (domain && !DOMAIN_MAP[domain]) {
  console.error(`⚠️ Неизвестный домен: "${domain}".`);
  console.error(`   Доступные домены: ${Object.keys(DOMAIN_MAP).sort().join(', ')}.`);
  process.exit(1);
}

if (!query) {
  console.log(`
Использование:
  node search.mjs "<запрос>" --design-system
  node search.mjs "<запрос>" --tokens
  node search.mjs "<запрос>" --domain <style|color|typography|icon|font|chart|ux|motion|landing|app|product|react|reasoning>
  node search.mjs "<запрос>" --data-dir <путь к каталогу data/> [--domain ...|--tokens]

Примеры:
  node search.mjs "fintech dashboard" --design-system
  node search.mjs "b2b service saas" --tokens
  node search.mjs "idea tracking execution" --domain icon
  node search.mjs "handwriting display font" --domain font
`);
  process.exit(0);
}

console.log(`\n======================================================`);
console.log(`🔎 ДИЗАЙН-ИНТЕЛЛЕКТ: "${query}"`);
console.log(`======================================================\n`);

if (wantTokens) {
  // Мост Фаза 1 → Фаза 3: палитра и типографика сразу в CSS-токенах (модуль 01).
  const fallback = { heading: 'sans-serif', body: 'sans-serif' };
  const fam = (row, keys, fallbackStack) => {
    for (const key of keys) {
      const v = row?.[key];
      if (v) return `"${v.replace(/"/g, "'")}", ${fallbackStack}`;
    }
    return fallbackStack;
  };
  const color = searchCatalog(DATA_DIR, 'colors.csv', query, 1)[0];
  if (!color || !color['Primary']) {
    console.error(`⚠️ Палитра не найдена для "${query}" — токены не сгенерированы.`);
    process.exit(1);
  }
  const typoRow = searchCatalog(DATA_DIR, 'typography.csv', query, 1)[0];
  const category = (typoRow?.['Category'] || typoRow?.['Pair Category'] || '').toLowerCase();
  const headingStack = /serif/.test(category) && !/sans/.test(category) ? 'serif' : 'sans-serif';
  const mono = /mono/.test(category);
  const css = [
    ':root {',
    `  /* Цветовая формула 60-30-10: уроки из ${color['Product Type'] || 'каталога'} (см. модуль 01) */`,
    `  --color-background: ${color['Background'] || 'inherit'};`,
    `  --color-foreground: ${color['Foreground'] || 'inherit'};`,
    `  --color-primary: ${color['Primary']};`,
    `  --color-on-primary: ${color['On Primary'] || color['Primary']};`,
    `  --color-secondary: ${color['Secondary'] || color['Primary']};`,
    `  --color-on-secondary: ${color['On Secondary'] || color['On Primary'] || 'inherit'};`,
    `  --color-accent: ${color['Accent']};`,
    `  --color-on-accent: ${color['On Accent'] || 'inherit'};`,
    `  --color-card: ${color['Card'] || color['Background'] || 'inherit'};`,
    `  --color-border: ${color['Border'] || 'inherit'};`,
    `  --color-ring: ${color['Ring'] || color['Primary']};`,
    `  --font-heading: ${typoRow ? fam(typoRow, ['Heading Font', 'Primary Font'], headingStack) : `${mono ? 'ui-monospace' : fallback.heading}`};`,
    `  --font-body: ${typoRow ? fam(typoRow, ['Body Font', 'Secondary Font'], 'sans-serif') : fallback.body};`,
    '}',
    '',
    '/* Кнопки и ссылки обязаны расходовать токены, а не сырые HEX (модуль 01). */',
    ".btn { background: var(--color-primary); color: var(--color-on-primary); }",
    ".btn:active { transform: scale(0.97); transition: transform .15s, opacity .15s; }",
    ':focus-visible { outline: 2px solid var(--color-ring); outline-offset: 2px; }'
  ].join('\n');
  console.log('🎨 ТОКЕНЫ ДИЗАЙН-СИСТЕМЫ (вставьте в design-tokens.css или <style>):\n');
  console.log('```css');
  console.log(css);
  console.log('```');
  if (typoRow) {
    console.log(`\nПара шрифтов: ${typoRow['Heading Font'] || typoRow['Primary Font'] || '—'} + ${typoRow['Body Font'] || typoRow['Secondary Font'] || '—'}`);
  } else {
    console.error('⚠️ Типографика не сматчилась — подключены fallback-стеки.');
  }
  process.exit(0);
}

if (isDesignSystem) {
  console.log(`🎨 1. РЕКОМЕНДУЕМЫЙ СТИЛЬ ИНТЕРФЕЙСА:`);
  const styles = searchCatalog(DATA_DIR, 'styles.csv', query, 1);
  if (styles.length > 0) {
    const style = styles[0];
    console.log(`   • Стиль: ${style['Style Category'] || style['Style ID']}`);
    console.log(`   • Черты: ${style['Keywords']}`);
    console.log(`   • Анимации: ${style['Effects & Animation']}`);
    console.log(`   • Идеально для: ${style['Best For']}`);
    console.log(`   • Не использовать для: ${style['Do Not Use For']}`);
  } else {
    console.log(`   Ничего не найдено в styles.csv.`);
  }

  console.log(`\n🌈 2. ТОКЕНЫ ЦВЕТОВОЙ ПАЛИТРЫ (Tailwind / shadcn):`);
  const colors = searchCatalog(DATA_DIR, 'colors.csv', query, 1);
  if (colors.length > 0) {
    const color = colors[0];
    console.log(`   • Продукт: ${color['Product Type']}`);
    console.log(`   • Primary: ${color['Primary']} (On: ${color['On Primary']})`);
    console.log(`   • Secondary: ${color['Secondary']} (On: ${color['On Secondary']})`);
    console.log(`   • Accent CTA: ${color['Accent']} (On: ${color['On Accent']})`);
    console.log(`   • Background: ${color['Background']} | Foreground: ${color['Foreground']}`);
    console.log(`   • Card: ${color['Card']} | Border: ${color['Border']} | Ring: ${color['Ring']}`);
    if (color['Notes']) console.log(`   • Заметка: ${color['Notes']}`);
  } else {
    console.log(`   Ничего не найдено в colors.csv.`);
  }

  console.log(`\n🔤 3. ТИПОГРАФИЧЕСКАЯ СИСТЕМА:`);
  const typo = searchCatalog(DATA_DIR, 'typography.csv', query, 1);
  if (typo.length > 0) {
    console.log(`   • Заголовок (Display): ${typo[0]['Heading Font'] || typo[0]['Primary Font'] || Object.values(typo[0])[1]}`);
    console.log(`   • Текст (Body): ${typo[0]['Body Font'] || typo[0]['Secondary Font'] || Object.values(typo[0])[2]}`);
    console.log(`   • Назначение: ${typo[0]['Best For'] || typo[0]['Use Case'] || ''}`);
  } else {
    console.log(`   Ничего не найдено в typography.csv.`);
  }

  console.log(`\n📊 4. РЕКОМЕНДАЦИИ ПО ГРАФИКАМ:`);
  const charts = searchCatalog(DATA_DIR, 'charts.csv', query, 2);
  if (charts.length > 0) {
    charts.forEach(chartRow => {
      console.log(`   • Тип: ${chartRow['Best Chart Type']} (Альтернатива: ${chartRow['Secondary Options']})`);
      console.log(`     Когда использовать: ${chartRow['When to Use']}`);
      console.log(`     Библиотеки: ${chartRow['Library Recommendation']}`);
    });
  } else {
    console.log(`   Ничего не найдено в charts.csv.`);
  }

  console.log(`\n💡 5. ПРАВИЛА UX И ЭРГОНОМИКИ:`);
  const ux = searchCatalog(DATA_DIR, 'ux-guidelines.csv', query, 2);
  if (ux.length > 0) {
    ux.forEach(guideline => {
      console.log(`   • [${guideline['Category']}] ${guideline['Issue']}:`);
      console.log(`     Делать: ${guideline['Do']}`);
      console.log(`     Код: ${guideline['Code Example Good']}`);
    });
  } else {
    console.log(`   Ничего не найдено в ux-guidelines.csv.`);
  }
} else {
  const file = DOMAIN_MAP[domain] || 'styles.csv';
  const results = searchCatalog(DATA_DIR, file, query, 3);
  if (results.length === 0) {
    console.log(`Ничего не найдено по запросу "${query}" в каталоге ${file}.`);
  } else {
    results.forEach((row, index) => {
      console.log(`[Результат #${index + 1}]`);
      for (const [key, value] of Object.entries(row)) {
        if (value) {
          // Длинные поля обрезаем, а не отбрасываем.
          console.log(`  ${key}: ${value.length > 250 ? `${value.slice(0, 247)}…` : value}`);
        }
      }
      console.log('');
    });
  }
}
console.log(`======================================================\n`);
