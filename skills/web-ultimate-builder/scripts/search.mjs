#!/usr/bin/env node

/**
 * Web Ultimate Builder: Design Intelligence Search Engine (Node.js ESM)
 * Offline search engine over curated UI/UX datasets. Zero external dependencies.
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DATA_DIR = path.resolve(__dirname, '../data');

function parseCSV(content) {
  const lines = content.split(/\r?\n/).filter(line => line.trim().length > 0);
  if (lines.length === 0) return [];

  function splitLine(line) {
    const fields = [];
    let current = '';
    let inQuotes = false;
    for (let i = 0; i < line.length; i++) {
      const char = line[i];
      if (char === '"' && (i === 0 || line[i - 1] !== '\\')) {
        inQuotes = !inQuotes;
      } else if (char === ',' && !inQuotes) {
        fields.push(current.trim().replace(/^"|"$/g, '').replace(/""/g, '"'));
        current = '';
      } else {
        current += char;
      }
    }
    fields.push(current.trim().replace(/^"|"$/g, '').replace(/""/g, '"'));
    return fields;
  }

  const headers = splitLine(lines[0]);
  const rows = [];
  for (let i = 1; i < lines.length; i++) {
    const values = splitLine(lines[i]);
    const row = {};
    headers.forEach((h, idx) => {
      row[h] = values[idx] || '';
    });
    rows.push(row);
  }
  return rows;
}

function scoreRow(row, queryTokens) {
  let score = 0;
  const rowText = Object.values(row).join(' ').toLowerCase();
  for (const token of queryTokens) {
    if (!token) continue;
    const regex = new RegExp(`\\b${token}`, 'gi');
    const matches = rowText.match(regex);
    if (matches) {
      score += matches.length * 3;
    } else if (rowText.includes(token)) {
      score += 1;
    }
  }
  return score;
}

function searchCatalog(filename, query, limit = 3) {
  const filePath = path.join(DATA_DIR, filename);
  if (!fs.existsSync(filePath)) return [];

  const raw = fs.readFileSync(filePath, 'utf-8');
  const rows = parseCSV(raw);
  const tokens = query.toLowerCase().split(/\s+/).filter(t => t.length > 2);

  const scored = rows.map(r => ({ row: r, score: scoreRow(r, tokens) }))
                     .filter(item => item.score > 0)
                     .sort((a, b) => b.score - a.score);

  return scored.slice(0, limit).map(s => s.row);
}

// CLI Argument parsing
const args = process.argv.slice(2);
const query = args.find(a => !a.startsWith('--')) || '';
const isDesignSystem = args.includes('--design-system');
const domainIdx = args.indexOf('--domain');
const domain = domainIdx !== -1 ? args[domainIdx + 1] : null;

if (!query) {
  console.log(`
Использование:
  node scripts/search.mjs "<запрос>" --design-system
  node scripts/search.mjs "<запрос>" --domain <style|color|chart|typography|ux|motion|landing>

Примеры:
  node scripts/search.mjs "fintech dashboard" --design-system
  node scripts/search.mjs "luxury e-commerce" --domain color
  node scripts/search.mjs "revenue analytics" --domain chart
`);
  process.exit(0);
}

console.log(`\n======================================================`);
console.log(`🔎 ДИЗАЙН-ИНТЕЛЛЕКТ: "${query}"`);
console.log(`======================================================\n`);

if (isDesignSystem) {
  // 1. Style
  console.log(`🎨 1. РЕКОМЕНДУЕМЫЙ СТИЛЬ ИНТЕРФЕЙСА:`);
  const styles = searchCatalog('styles.csv', query, 1);
  if (styles.length > 0) {
    const s = styles[0];
    console.log(`   • Стиль: ${s['Style Category'] || s['Style ID']}`);
    console.log(`   • Черты: ${s['Keywords']}`);
    console.log(`   • Анимации: ${s['Effects & Animation']}`);
    console.log(`   • Идеально для: ${s['Best For']}`);
    console.log(`   • Не использовать для: ${s['Do Not Use For']}`);
  }

  // 2. Palette
  console.log(`\n🌈 2. ТОКЕНЫ ЦВЕТОВОЙ ПАЛИТРЫ (Tailwind / shadcn):`);
  const colors = searchCatalog('colors.csv', query, 1);
  if (colors.length > 0) {
    const c = colors[0];
    console.log(`   • Продукт: ${c['Product Type']}`);
    console.log(`   • Primary: ${c['Primary']} (On: ${c['On Primary']})`);
    console.log(`   • Secondary: ${c['Secondary']} (On: ${c['On Secondary']})`);
    console.log(`   • Accent CTA: ${c['Accent']} (On: ${c['On Accent']})`);
    console.log(`   • Background: ${c['Background']} | Foreground: ${c['Foreground']}`);
    console.log(`   • Card: ${c['Card']} | Border: ${c['Border']} | Ring: ${c['Ring']}`);
    if (c['Notes']) console.log(`   • Заметка: ${c['Notes']}`);
  }

  // 3. Typography
  console.log(`\n🔤 3. ТИПОГРАФИЧЕСКАЯ СИСТЕМА:`);
  const typo = searchCatalog('typography.csv', query, 1);
  if (typo.length > 0) {
    const t = typo[0];
    console.log(`   • Заголовок (Display): ${t['Heading Font'] || t['Primary Font'] || Object.values(t)[1]}`);
    console.log(`   • Текст (Body): ${t['Body Font'] || t['Secondary Font'] || Object.values(t)[2]}`);
    console.log(`   • Назначение: ${t['Best For'] || t['Use Case'] || ''}`);
  }

  // 4. Charts
  console.log(`\n📊 4. РЕКОМЕНДАЦИИ ПО ГРАФИКАМ:`);
  const charts = searchCatalog('charts.csv', query, 2);
  if (charts.length > 0) {
    charts.forEach(ch => {
      console.log(`   • Тип: ${ch['Best Chart Type']} (Альтернатива: ${ch['Secondary Options']})`);
      console.log(`     Когда использовать: ${ch['When to Use']}`);
      console.log(`     Библиотеки: ${ch['Library Recommendation']}`);
    });
  }

  // 5. UX Guidelines
  console.log(`\n💡 5. ПРАВИЛА UX И ЭРГОНОМИКИ:`);
  const ux = searchCatalog('ux-guidelines.csv', query, 2);
  if (ux.length > 0) {
    ux.forEach(u => {
      console.log(`   • [${u['Category']}] ${u['Issue']}:`);
      console.log(`     Делать: ${u['Do']}`);
      console.log(`     Код: ${u['Code Example Good']}`);
    });
  }
} else {
  const domainMap = {
    style: 'styles.csv',
    styles: 'styles.csv',
    color: 'colors.csv',
    colors: 'colors.csv',
    chart: 'charts.csv',
    charts: 'charts.csv',
    typography: 'typography.csv',
    ux: 'ux-guidelines.csv',
    motion: 'motion.csv',
    landing: 'landing.csv',
    app: 'app-interface.csv'
  };

  const file = domainMap[domain] || 'styles.csv';
  const results = searchCatalog(file, query, 3);
  if (results.length === 0) {
    console.log(`Ничего не найдено по запросу "${query}" в каталоге ${file}.`);
  } else {
    results.forEach((r, idx) => {
      console.log(`[Результат #${idx + 1}]`);
      for (const [k, v] of Object.entries(r)) {
        if (v && v.length < 250) {
          console.log(`  ${k}: ${v}`);
        }
      }
      console.log('');
    });
  }
}
console.log(`======================================================\n`);
