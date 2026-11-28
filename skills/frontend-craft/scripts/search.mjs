#!/usr/bin/env node

/**
 * Design Intelligence: offline catalog search engine (Node.js ESM, zero dependencies).
 * Canonical source helper stored at skills/skill-forge/scripts/lib/search.mjs.
 * All skill scripts/search.mjs copies must match byte-for-byte
 * (enforced by skills/skill-forge/scripts/validate.mjs). Run skill copies adjacent to data/.
 *
 * Parser complies with RFC4180: quotes, doubled "" escapes, and newlines inside fields.
 * Parser implementation matches skill-forge/scripts/lib/csv.mjs.
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const DEFAULT_DATA_DIR = path.resolve(__dirname, '../data');

/**
 * Splits CSV content into logical records respecting quoted fields.
 * Handles commas, doubled "" quotes, and internal line breaks per RFC4180.
 * Must match skill-forge/scripts/lib/csv.mjs.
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
      // Treats \r\n and \r as a single record delimiter.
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

/** Splits one logical CSV record into fields per RFC4180. */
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

/** Escapes regex metacharacters in search query tokens. */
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

function loadUsedSet() {
  const candidates = [
    path.resolve(process.cwd(), '.design/used-styles.json'),
    path.resolve(process.cwd(), 'used-styles.json'),
    path.resolve(process.cwd(), '.design/used.json')
  ];
  const merged = [];
  for (const p of candidates) {
    if (!fs.existsSync(p)) continue;
    try {
      const parsed = JSON.parse(fs.readFileSync(p, 'utf8'));
      if (Array.isArray(parsed)) merged.push(...parsed.map(s => String(s).toLowerCase().trim()));
    } catch (_) {}
  }
  return new Set(merged);
}

function pickCandidates(ranked, seed = 'default-seed') {
  const used = loadUsedSet();
  const fresh = ranked.filter(r => {
    const id = (r['Style ID'] || r['No'] || r['Product Type'] || r['id'] || '').toLowerCase().trim();
    const cat = (r['Style Category'] || '').toLowerCase().trim();
    return !used.has(id) && !used.has(cat);
  });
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
    // Left Unicode word boundary only: \b breaks on Cyrillic.
    // Omit right anchor so prefixes match ("dashboard" -> "dashboards").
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


/** Converts HEX color string to oklch(L C h). Returns original value if not HEX. */
function hexToOklch(hex) {
  if (!hex || typeof hex !== 'string') return hex;
  const clean = hex.replace('#', '').trim();
  if (!/^(?:[0-9a-f]{3}|[0-9a-f]{6})$/i.test(clean)) return hex;
  const r = parseInt(clean.length === 3 ? clean[0] + clean[0] : clean.slice(0, 2), 16) / 255;
  const g = parseInt(clean.length === 3 ? clean[1] + clean[1] : clean.slice(2, 4), 16) / 255;
  const b = parseInt(clean.length === 3 ? clean[2] + clean[2] : clean.slice(4, 6), 16) / 255;
  const [lr, lg, lb] = [r, g, b].map(v => v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4));
  const l_ = Math.cbrt(0.4122214708 * lr + 0.5363325363 * lg + 0.0514459929 * lb);
  const m_ = Math.cbrt(0.2119034982 * lr + 0.6806995451 * lg + 0.1073969566 * lb);
  const s_ = Math.cbrt(0.0883024619 * lr + 0.2817188376 * lg + 0.6299787005 * lb);
  const L = 0.2104542553 * l_ + 0.7936177850 * m_ - 0.0040720468 * s_;
  const a = 1.9779984951 * l_ - 2.4285922050 * m_ + 0.4505937099 * s_;
  const bk = 0.0259040371 * l_ + 0.7827717662 * m_ - 0.8086757660 * s_;
  const C = Math.hypot(a, bk);
  const h = C < 0.0005 ? 0 : (Math.atan2(bk, a) * 180 / Math.PI + 360) % 360;
  return `oklch(${L.toFixed(3)} ${(C < 0.0005 ? 0 : C).toFixed(3)} ${h.toFixed(1)})`;
}

/** Computes WCAG relative luminance for HEX or OKLCH colors. */
function colorLuminance(value) {
  if (!value || typeof value !== 'string') return 0.5;
  const oklchMatch = value.match(/oklch\(\s*([\d.]+)(%?)\s+([\d.]+)\s+([\d.]+)/i);
  if (oklchMatch) {
    const L = oklchMatch[2] ? +oklchMatch[1] / 100 : +oklchMatch[1];
    const C = +oklchMatch[3];
    const h = +oklchMatch[4];
    const a = C * Math.cos((h * Math.PI) / 180);
    const bk = C * Math.sin((h * Math.PI) / 180);
    const l = Math.max(0, L + 0.3963377774 * a + 0.2158037573 * bk) ** 3;
    const m = Math.max(0, L - 0.1055613458 * a - 0.0638541728 * bk) ** 3;
    const s = Math.max(0, L - 0.0894841775 * a - 1.291485548 * bk) ** 3;
    const clamp = (x) => Math.min(1, Math.max(0, x));
    const r = clamp(4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s);
    const g = clamp(-1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s);
    const bl = clamp(-0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s);
    return 0.2126 * r + 0.7152 * g + 0.0722 * bl;
  }
  const clean = value.replace('#', '').trim();
  if (clean.length !== 6 && clean.length !== 3) return 0.5;
  const r = parseInt(clean.length === 3 ? clean[0] + clean[0] : clean.slice(0, 2), 16) / 255;
  const g = parseInt(clean.length === 3 ? clean[1] + clean[1] : clean.slice(2, 4), 16) / 255;
  const b = parseInt(clean.length === 3 ? clean[2] + clean[2] : clean.slice(4, 6), 16) / 255;
  const srgb = [r, g, b].map(v => v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4));
  return 0.2126 * srgb[0] + 0.7152 * srgb[1] + 0.0722 * srgb[2];
}

function contrastRatio(c1, c2) {
  const l1 = colorLuminance(c1);
  const l2 = colorLuminance(c2);
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return (lighter + 0.05) / (darker + 0.05);
}

/** Curated baseline set of fonts supporting Cyrillic glyphs. */
const KNOWN_CYRILLIC_FONTS = new Set([
  'inter', 'roboto', 'open sans', 'montserrat', 'pt serif', 'pt sans',
  'lora', 'merriweather', 'playfair display', 'rubik', 'fira sans',
  'ibm plex sans', 'ibm plex serif', 'jetbrains mono', 'fira code',
  'source sans 3', 'source sans pro', 'oswald', 'raleway', 'noto sans',
  'noto serif', 'manrope', 'golos text', 'onest', 'unbounded', 'geologica',
  'cormorant', 'cormorant garamond', 'exo 2', 'alegreya', 'alice', 'andika'
]);

function hasCyrillicSubset(subsets) {
  if (!subsets) return false;
  return subsets.split('|').some(part => part.trim().toLowerCase() === 'cyrillic');
}

function supportsCyrillic(fontName) {
  if (!fontName) return false;
  return KNOWN_CYRILLIC_FONTS.has(fontName.toLowerCase().trim());
}

function searchCatalog(dataDir, filename, query, limit = 3) {
  const filePath = path.join(dataDir, filename);
  if (!fs.existsSync(filePath)) {
    console.error(`⚠️ Catalog not found: ${filename}. Check data/ inside this skill.`);
    return [];
  }

  let rows = parseCSV(fs.readFileSync(filePath, 'utf-8'));
  if (lang === 'ru') {
    if (filename === 'google-fonts.csv') {
      rows = rows.filter(r => hasCyrillicSubset(r['Subsets']) || supportsCyrillic(r['Family']));
    } else if (filename === 'typography.csv') {
      rows = rows.filter(r => r.cyrillic === 'yes');
    }
  }
  const tokens = query.toLowerCase().split(/\s+/).filter(token => token.length >= 3 || /^(ui|ux|ai|db|fk|s3|r2|2d|3d)$/i.test(token));

  const usedStyles = filename === 'styles.csv' ? loadUsedSet() : new Set();

  const scored = rows
    .map(row => {
      let score = scoreRow(Object.values(row).join(' ').toLowerCase(), tokens);
      const id = (row['Style ID'] || '').toLowerCase().trim();
      const name = (row['Style Category'] || '').toLowerCase().trim();
      if (usedStyles.has(id) || usedStyles.has(name)) score = Math.max(1, score - 15);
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
  antipattern: 'backend-antipatterns.csv',
  antipatterns: 'backend-antipatterns.csv',
  schema: 'schema-archetypes.csv',
  schemas: 'schema-archetypes.csv'
};

// Parse CLI arguments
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
  console.error(`⚠️ Unknown domain: "${domain}".`);
  console.error(`   Available domains: ${Object.keys(DOMAIN_MAP).sort().join(', ')}.`);
  process.exit(1);
}

if (!query) {
  console.log(`
Usage:
  node search.mjs "<query>" --design-system
  node search.mjs "<query>" --tokens
  node search.mjs "<query>" --schema
  node search.mjs "<query>" --domain <style|color|typography|icon|font|chart|ux|motion|landing|app|product|react|reasoning|backend|antipatterns|schema>
  node search.mjs "<query>" --data-dir <path_to_data_dir> [--domain ...|--tokens]

Examples:
  node search.mjs "fintech dashboard" --design-system
  node search.mjs "b2b service saas" --tokens
  node search.mjs "idea tracking execution" --domain icon
  node search.mjs "handwriting display font" --domain font
`);
  process.exit(0);
}

console.log(`\n======================================================`);
console.log(`🔎 DESIGN INTELLIGENCE: "${query}"`);
console.log(`======================================================\n`);

if (wantTokens) {
  // Phase 1 -> Phase 3 bridge: palette and typography directly in OKLCH CSS tokens + sRGB fallback.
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
    console.error(`⚠️ Palette not found for "${query}" — no tokens generated.`);
    process.exit(1);
  }
  const typoRow = searchCatalog(DATA_DIR, 'typography.csv', query, 1)[0];
  const category = (typoRow?.['Category'] || typoRow?.['Pair Category'] || '').toLowerCase();
  const headingStack = /serif/.test(category) && !/sans/.test(category) ? 'serif' : 'sans-serif';
  const mono = /mono/.test(category);

  const rawColors = {
    background: color['Background'] || '#ffffff',
    foreground: color['Foreground'] || '#0f172a',
    primary: color['Primary'],
    onPrimary: color['On Primary'] || '#ffffff',
    secondary: color['Secondary'] || color['Primary'],
    onSecondary: color['On Secondary'] || color['On Primary'] || '#ffffff',
    accent: color['Accent'] || color['Primary'],
    onAccent: color['On Accent'] || '#ffffff',
    card: color['Card'] || color['Background'] || '#ffffff',
    border: color['Border'] || '#e2e8f0',
    ring: color['Ring'] || color['Primary']
  };

  const css = [
    ':root {',
    `  /* 60-30-10 color tokens in OKLCH from ${color['Product Type'] || 'catalog'} */`,
    `  --color-background: ${hexToOklch(rawColors.background)};`,
    `  --color-foreground: ${hexToOklch(rawColors.foreground)};`,
    `  --color-primary: ${hexToOklch(rawColors.primary)};`,
    `  --color-on-primary: ${hexToOklch(rawColors.onPrimary)};`,
    `  --color-secondary: ${hexToOklch(rawColors.secondary)};`,
    `  --color-on-secondary: ${hexToOklch(rawColors.onSecondary)};`,
    `  --color-accent: ${hexToOklch(rawColors.accent)};`,
    `  --color-on-accent: ${hexToOklch(rawColors.onAccent)};`,
    `  --color-card: ${hexToOklch(rawColors.card)};`,
    `  --color-border: ${hexToOklch(rawColors.border)};`,
    `  --color-ring: ${hexToOklch(rawColors.ring)};`,
    `  --font-heading: ${typoRow ? fam(typoRow, ['Heading Font', 'Primary Font'], headingStack) : `${mono ? 'ui-monospace' : fallback.heading}`};`,
    `  --font-body: ${typoRow ? fam(typoRow, ['Body Font', 'Secondary Font'], 'sans-serif') : fallback.body};`,
    '}',
    '',
    '/* Buttons and links must consume design tokens rather than raw HEX values. */',
    '.btn { background: var(--color-primary); color: var(--color-on-primary); }',
    '.btn:active { transform: scale(0.97); transition: transform .15s, opacity .15s; }',
    ':focus-visible { outline: 2px solid var(--color-ring); outline-offset: 2px; }'
  ].join('\n');

  const ratio = contrastRatio(rawColors.background, rawColors.foreground);
  const wcagStatus = ratio >= 4.5 ? '✅ WCAG AA compliant' : '⚠️ WCAG AA violation (contrast < 4.5:1)';
  console.log('🎨 DESIGN SYSTEM TOKENS (paste into design-tokens.css or <style>):\n');
  console.log('```css');
  console.log(css);
  console.log('');
  console.log('/* sRGB/HEX fallback for browsers without OKLCH support */');
  console.log('@supports not (color: oklch(0 0 0)) {');
  console.log('  :root {');
  console.log(`    --color-background: ${rawColors.background};`);
  console.log(`    --color-foreground: ${rawColors.foreground};`);
  console.log(`    --color-primary: ${rawColors.primary};`);
  console.log(`    --color-on-primary: ${rawColors.onPrimary};`);
  console.log(`    --color-secondary: ${rawColors.secondary};`);
  console.log(`    --color-accent: ${rawColors.accent};`);
  console.log(`    --color-card: ${rawColors.card};`);
  console.log(`    --color-border: ${rawColors.border};`);
  console.log(`    --color-ring: ${rawColors.ring};`);
  console.log('  }');
  console.log('}');
  console.log('```');
  console.log(`\n📊 Text contrast check: ${ratio.toFixed(2)}:1 (${wcagStatus})`);
  if (typoRow) {
    console.log(`\nFont pair: ${typoRow['Heading Font'] || typoRow['Primary Font'] || '—'} + ${typoRow['Body Font'] || typoRow['Secondary Font'] || '—'}`);
  } else {
    console.error('⚠️ No typography pair matched — using default fallback stacks.');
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
    const rlsRaw = row['rls_policy'] || row['RLS_Policy'] || '';
    const anti = row['anti_pattern'] || row['Notes'] || '';

    // Split inline SQL comment so `;` always terminates the statement before `--`.
    const commentIdx = rlsRaw.indexOf('--');
    const rlsExpr = (commentIdx !== -1 ? rlsRaw.slice(0, commentIdx) : rlsRaw).trim().replace(/;+$/, '');
    const rlsComment = commentIdx !== -1 ? ` ${rlsRaw.slice(commentIdx).trim()}` : '';

    console.log(`-- ======================================================`);
    console.log(`-- Schema archetype: ${arch} (${dom})`);
    console.log(`-- Core tables: ${tbls}`);
    console.log(`-- Mandatory indexes: ${idxs}`);
    console.log(`-- Concurrency control: ${conc}`);
    if (anti) console.log(`-- Anti-pattern (forbidden): ${anti}`);
    console.log(`-- ======================================================\n`);
    console.log(`ALTER TABLE <table_name> ENABLE ROW LEVEL SECURITY;\n`);
    console.log(`CREATE POLICY "tenant_isolation" ON <table_name>`);
    console.log(`  FOR ALL`);
    console.log(`  ${rlsExpr};${rlsComment}`);
  } else {
    console.log(`No schema found for query "${query}" in ${schemaFile}.`);
  }
  process.exit(0);
}

if (isDesignSystem) {
  console.log(`🎨 1. DESIGN ARCHETYPE CANDIDATES (3 directions: Safe / Bold / Wildcard):`);
  const styles = searchCatalog(DATA_DIR, 'styles.csv', query, 5);
  if (styles.length > 0) {
    const safe = styles[0];
    const bold = styles.find(s => /editorial|brutalis|bold|high-contrast|dark/i.test(s['Keywords'] || '')) || styles[1] || safe;
    const wildcard = styles.find(s => s !== safe && s !== bold) || styles[2] || styles[0];

    console.log(`   🛡️ [1. Safe / Proven]: ${safe['Style Category'] || safe['Style ID']}`);
    console.log(`      Keywords: ${safe['Keywords']} | Animation: ${safe['Effects & Animation']}`);

    if (bold !== safe) {
      console.log(`   ⚡ [2. Bold / Expressive]: ${bold['Style Category'] || bold['Style ID']}`);
      console.log(`      Keywords: ${bold['Keywords']} | Best for: ${bold['Best For']}`);
    }

    if (wildcard && wildcard !== safe && wildcard !== bold) {
      console.log(`   🎲 [3. Wildcard / Distinctive]: ${wildcard['Style Category'] || wildcard['Style ID']}`);
      console.log(`      Keywords: ${wildcard['Keywords']}`);
    }
    console.log(`   💡 Record your choice in .design/used-styles.json to prevent repeats across views.`);
  } else {
    console.log(`   No matches found in styles.csv.`);
  }

  console.log(`\n🌈 2. COLOR PALETTE TOKENS (Tailwind / shadcn):`);
  const colors = searchCatalog(DATA_DIR, 'colors.csv', query, 1);
  if (colors.length > 0) {
    const color = colors[0];
    console.log(`   • Product Type: ${color['Product Type']}`);
    console.log(`   • Primary: ${color['Primary']} (On: ${color['On Primary']})`);
    console.log(`   • Secondary: ${color['Secondary']} (On: ${color['On Secondary']})`);
    console.log(`   • Accent CTA: ${color['Accent']} (On: ${color['On Accent']})`);
    console.log(`   • Background: ${color['Background']} | Foreground: ${color['Foreground']}`);
    console.log(`   • Card: ${color['Card']} | Border: ${color['Border']} | Ring: ${color['Ring']}`);
    if (color['Notes']) console.log(`   • Notes: ${color['Notes']}`);
  } else {
    console.log(`   No matches found in colors.csv.`);
  }

  console.log(`\n🔤 3. TYPOGRAPHY SYSTEM:`);
  const typo = searchCatalog(DATA_DIR, 'typography.csv', query, 1);
  if (typo.length > 0) {
    const headFont = typo[0]['Heading Font'] || typo[0]['Primary Font'] || Object.values(typo[0])[1];
    const bodyFont = typo[0]['Body Font'] || typo[0]['Secondary Font'] || Object.values(typo[0])[2];
    const pairHasCyr = typo[0].cyrillic === 'yes';
    const cyrHead = (pairHasCyr || supportsCyrillic(headFont)) ? '✅ Cyrillic' : '⚠️ Latin only';
    const cyrBody = (pairHasCyr || supportsCyrillic(bodyFont)) ? '✅ Cyrillic' : '⚠️ Latin only';
    console.log(`   • Heading (Display): ${headFont} [${cyrHead}]`);
    console.log(`   • Body: ${bodyFont} [${cyrBody}]`);
    console.log(`   • Best for: ${typo[0]['Best For'] || typo[0]['Use Case'] || ''}`);
  } else {
    console.log(`   No matches found in typography.csv.`);
  }

  console.log(`\n📊 4. CHART RECOMMENDATIONS:`);
  const charts = searchCatalog(DATA_DIR, 'charts.csv', query, 2);
  if (charts.length > 0) {
    charts.forEach(chartRow => {
      console.log(`   • Type: ${chartRow['Best Chart Type']} (Alternative: ${chartRow['Secondary Options']})`);
      console.log(`     When to use: ${chartRow['When to Use']}`);
      console.log(`     Libraries: ${chartRow['Library Recommendation']}`);
    });
  } else {
    console.log(`   No matches found in charts.csv.`);
  }

  console.log(`\n💡 5. UX & ERGONOMICS GUIDELINES:`);
  const ux = searchCatalog(DATA_DIR, 'ux-guidelines.csv', query, 2);
  if (ux.length > 0) {
    ux.forEach(guideline => {
      console.log(`   • [${guideline['Category']}] ${guideline['Issue']}:`);
      console.log(`     Do: ${guideline['Do']}`);
      console.log(`     Code: ${guideline['Code Example Good']}`);
    });
  } else {
    console.log(`   No matches found in ux-guidelines.csv.`);
  }
} else {
  const file = DOMAIN_MAP[domain] || 'styles.csv';
  const results = searchCatalog(DATA_DIR, file, query, 3);
  if (results.length === 0) {
    console.log(`No matches found for query "${query}" in ${file}.`);
  } else {
    results.forEach((row, index) => {
      console.log(`[Result #${index + 1}]`);
      for (const [key, value] of Object.entries(row)) {
        if (value) {
          // Truncate very long fields without dropping the row.
          console.log(`  ${key}: ${value.length > 250 ? `${value.slice(0, 247)}…` : value}`);
        }
      }
      console.log('');
    });
  }
}
console.log(`======================================================\n`);
