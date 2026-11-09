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


function mulberry32(a) {
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function pickCandidates(ranked, seed = 'default-seed') {
  const usedPath = path.resolve(process.cwd(), '.design/used.json');
  let used = [];
  if (fs.existsSync(usedPath)) {
    try {
      used = JSON.parse(fs.readFileSync(usedPath, 'utf8'));
    } catch (_) {}
  }
  const fresh = ranked.filter(r => !used.includes(r['Style ID'] || r['No'] || r['Product Type'] || r['id']));
  const pool = fresh.length > 0 ? fresh : ranked;
  const safe = pool[0];
  const safeCategory = safe?.['Style Category'] || safe?.['Category'] || safe?.['Product Type'] || '';
  const bold = pool.find(r => (r['Style Category'] || r['Category'] || r['Product Type']) !== safeCategory) || pool[1] || safe;
  const rest = pool.slice(0, 20).filter(r => r !== safe && r !== bold);
  const rng = mulberry32([...seed].reduce((h, c) => (h * 31 + c.charCodeAt(0)) | 0, 7));
  const wild = rest.length > 0 ? rest[Math.floor(rng() * rest.length)] : (pool[2] || bold);
  return [
    { role: 'safe', ...safe },
    { role: 'bold', ...bold },
    { role: 'wildcard', ...wild }
  ];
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


/** Вычисляет приблизительную относительную яркость HEX цвета для оценки WCAG */
function hexLuminance(hex) {
  if (!hex || typeof hex !== 'string') return 0.5;
  const clean = hex.replace('#', '').trim();
  if (clean.length !== 6 && clean.length !== 3) return 0.5;
  const r = parseInt(clean.length === 3 ? clean[0] + clean[0] : clean.slice(0, 2), 16) / 255;
  const g = parseInt(clean.length === 3 ? clean[1] + clean[1] : clean.slice(2, 4), 16) / 255;
  const b = parseInt(clean.length === 3 ? clean[2] + clean[2] : clean.slice(4, 6), 16) / 255;
  const srgb = [r, g, b].map(v => v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4));
  return 0.2126 * srgb[0] + 0.7152 * srgb[1] + 0.0722 * srgb[2];
}

function contrastRatio(hex1, hex2) {
  const l1 = hexLuminance(hex1);
  const l2 = hexLuminance(hex2);
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return (lighter + 0.05) / (darker + 0.05);
}

/** Проверяет поддержку кириллицы для семейства шрифтов */
const KNOWN_CYRILLIC_FONTS = new Set([
  'inter', 'roboto', 'open sans', 'montserrat', 'pt serif', 'pt sans',
  'lora', 'merriweather', 'playfair display', 'rubik', 'fira sans',
  'ibm plex sans', 'ibm plex serif', 'jetbrains mono', 'fira code',
  'source sans pro', 'oswald', 'raleway', 'noto sans', 'noto serif',
  'manrope', 'golos text', 'onest', 'unbounded', 'geologica'
]);

function supportsCyrillic(fontName) {
  if (!fontName) return false;
  return KNOWN_CYRILLIC_FONTS.has(fontName.toLowerCase().trim());
}

function searchCatalog(dataDir, filename, query, limit = 3) {
  const filePath = path.join(dataDir, filename);
  if (!fs.existsSync(filePath)) {
    console.error(`⚠️ Каталог не найден: ${filename}. Проверьте data/ этого скилла.`);
    return [];
  }

  let rows = parseCSV(fs.readFileSync(filePath, 'utf-8'));
  if (lang === 'ru' && (filename === 'typography.csv' || filename === 'google-fonts.csv')) {
    rows = rows.filter(r => (r.cyrillic === 'yes' || supportsCyrillic(r['Heading Font'] || r['Family'])));
  }
  const tokens = query.toLowerCase().split(/\s+/).filter(token => token.length > 2);

  let usedStyles = new Set();
  if (filename === 'styles.csv') {
    const usedPath = path.resolve(process.cwd(), 'used-styles.json');
    if (fs.existsSync(usedPath)) {
      try {
        const list = JSON.parse(fs.readFileSync(usedPath, 'utf-8'));
        if (Array.isArray(list)) usedStyles = new Set(list.map(s => String(s).toLowerCase().trim()));
      } catch (_) {}
    }
  }

  const scored = rows
    .map(row => {
      let score = scoreRow(Object.values(row).join(' ').toLowerCase(), tokens);
      const name = (row['Style Category'] || row['Style ID'] || '').toLowerCase().trim();
      if (usedStyles.has(name)) score = Math.max(1, score - 15);
      return { row, score };
    })
    .filter(item => item.score > 0)
    .sort((a, b) => b.score - a.score);

  if (isDiverse && scored.length > 0) {
    return pickCandidates(scored.map(s => s.row), query);
  }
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
  reasoning: 'ui-reasoning.csv',
  backend: 'backend-patterns.csv',
  schema: 'schema-archetypes.csv',
  schemas: 'schema-archetypes.csv'
};

// Разбор аргументов
const args = process.argv.slice(2);
const query = args.find(arg => !arg.startsWith('--')) || '';
const isDesignSystem = args.includes('--design-system');
const wantTokens = args.includes('--tokens');
const wantSchema = args.includes('--schema') || args.includes('--sql');
const isDiverse = args.includes('--diverse');
const langIdx = args.indexOf('--lang');
const lang = langIdx !== -1 ? args[langIdx + 1] : null;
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
  node search.mjs "<запрос>" --schema
  node search.mjs "<запрос>" --domain <style|color|typography|icon|font|chart|ux|motion|landing|app|product|react|reasoning|backend|schema>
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

  const bg = color['Background'] || '#ffffff';
  const fg = color['Foreground'] || '#000000';
  const ratio = contrastRatio(bg, fg);
  const wcagStatus = ratio >= 4.5 ? '✅ WCAG AA соблюден' : '⚠️ WCAG AA нарушен (контраст < 4.5:1)';
  console.log('🎨 ТОКЕНЫ ДИЗАЙН-СИСТЕМЫ (вставьте в design-tokens.css или <style>):\n');
  console.log('```css');
  console.log(css);
  console.log('');
  console.log('/* Резервный fallback для браузеров без поддержки OKLCH */');
  console.log('@supports not (color: oklch(0 0 0)) {');
  console.log('  :root {');
  console.log(`    --color-primary: ${color['Primary'] || '#2563eb'}; /* sRGB/HEX fallback */`);
  console.log(`    --color-background: ${color['Background'] || '#ffffff'};`);
  console.log(`    --color-foreground: ${color['Foreground'] || '#0f172a'};`);
  console.log('  }');
  console.log('}');
  console.log('```');
  console.log(`\n📊 Экспертиза контраста текста: ${ratio.toFixed(2)}:1 (${wcagStatus})`);
  if (typoRow) {
    console.log(`\nПара шрифтов: ${typoRow['Heading Font'] || typoRow['Primary Font'] || '—'} + ${typoRow['Body Font'] || typoRow['Secondary Font'] || '—'}`);
  } else {
    console.error('⚠️ Типографика не сматчилась — подключены fallback-стеки.');
  }
  process.exit(0);
}

if (wantSchema) {
  const schemaFile = 'schema-archetypes.csv';
  const matches = searchCatalog(DATA_DIR, schemaFile, query, 1);
  if (matches.length > 0) {
    const row = matches[0];
    const arch = row['archetype'] || row['SchemaName'] || 'Schema';
    const dom = row['domain'] || row['Domain'] || '';
    const tbls = row['tables'] || row['CoreTables'] || '';
    const idxs = row['mandatory_indexes'] || row['Indexes'] || '';
    const conc = row['concurrency_rule'] || row['ConcurrencyControl'] || '';
    const rls = row['rls_policy'] || row['RLS_Policy'] || '';
    const anti = row['anti_pattern'] || row['Notes'] || '';

    console.log(`-- ======================================================`);
    console.log(`-- Архитектурный шаблон схемы: ${arch} (${dom})`);
    console.log(`-- Таблицы: ${tbls}`);
    console.log(`-- Обязательные индексы: ${idxs}`);
    console.log(`-- Конкурентный контроль: ${conc}`);
    if (anti) console.log(`-- Антипаттерн (запрещено): ${anti}`);
    console.log(`-- ======================================================\n`);
    console.log(`ALTER TABLE <table_name> ENABLE ROW LEVEL SECURITY;\n`);
    console.log(`CREATE POLICY "tenant_isolation" ON <table_name>`);
    console.log(`  FOR ALL`);
    console.log(`  ${rls};`);
  } else {
    console.log(`Схема не найдена по запросу "${query}" в ${schemaFile}.`);
  }
  process.exit(0);
}

if (isDesignSystem) {
  console.log(`🎨 1. КАНДИДАТЫ ДИЗАЙН-АРХЕТИПА (3 направления: Безопасный / Смелый / Неожиданный):`);
  const styles = searchCatalog(DATA_DIR, 'styles.csv', query, 5);
  if (styles.length > 0) {
    const safe = styles[0];
    const bold = styles.find(s => /editorial|brutalis|bold|high-contrast|dark/i.test(s['Keywords'] || '')) || styles[1] || safe;
    const wildcard = styles.find(s => s !== safe && s !== bold) || styles[2] || styles[0];

    console.log(`   🛡️ [1. Безопасный / Проверенный]: ${safe['Style Category'] || safe['Style ID']}`);
    console.log(`      Черты: ${safe['Keywords']} | Анимации: ${safe['Effects & Animation']}`);

    if (bold !== safe) {
      console.log(`   ⚡ [2. Смелый / Выразительный]: ${bold['Style Category'] || bold['Style ID']}`);
      console.log(`      Черты: ${bold['Keywords']} | Идеально: ${bold['Best For']}`);
    }

    if (wildcard && wildcard !== safe && wildcard !== bold) {
      console.log(`   🎲 [3. Неожиданный / Характерный]: ${wildcard['Style Category'] || wildcard['Style ID']}`);
      console.log(`      Черты: ${wildcard['Keywords']}`);
    }
    console.log(`   💡 Зафиксируйте выбор в used-styles.json для предотвращения повторов в будущих проектах.`);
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
    const headFont = typo[0]['Heading Font'] || typo[0]['Primary Font'] || Object.values(typo[0])[1];
    const bodyFont = typo[0]['Body Font'] || typo[0]['Secondary Font'] || Object.values(typo[0])[2];
    const cyrHead = supportsCyrillic(headFont) ? '✅ Кириллица есть' : '⚠️ Только латиница';
    const cyrBody = supportsCyrillic(bodyFont) ? '✅ Кириллица есть' : '⚠️ Только латиница';
    console.log(`   • Заголовок (Display): ${headFont} [${cyrHead}]`);
    console.log(`   • Текст (Body): ${bodyFont} [${cyrBody}]`);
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
