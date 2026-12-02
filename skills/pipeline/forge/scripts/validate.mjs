#!/usr/bin/env node

/**
 * agent-skills: глубокий валидатор коллекции скиллов.
 *
 * Структура коллекции:
 *   skills/<профессия>/SKILL.md          — общий промпт профессии
 *   skills/<профессия>/README.md         — документация профессии
 *   skills/<профессия>/<подразделение>/PROMPT.md — промпт подразделения
 *   skills/<профессия>/<подразделение>/README.md
 *
 * Проверки:
 *  1. Профессия: SKILL.md с frontmatter (name, version, description) и README.md.
 *  2. Подразделение (если есть): PROMPT.md с frontmatter (name, profession, version, description) и README.md.
 *  3. Имя в frontmatter совпадает с именем директории, профессия — с родителем.
 *  4. Все CSV в data/ парсятся RFC4180: заголовки, число полей, пустые строки.
 *  5. Все копии scripts/search.mjs байт-в-байт совпадают с канонической копией.
 *  6. Локальные ссылки из SKILL.md, PROMPT.md и README.md ведут на существующие файлы.
 *  7. Сканирование заглушек: TODO, FIXME, lorem ipsum, фейковые данные.
 *  8. Каждая профессия и каждое подразделение зарегистрированы в evals/triggers.json.
 *  9. Профессия без подразделений проходит проверку с одним SKILL.md.
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseCSV } from './lib/csv.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '../../../..');
const SKILLS_DIR = path.join(ROOT_DIR, 'skills');
const AGENTS_DIR = path.join(ROOT_DIR, 'agents');
const CANONICAL_SEARCH = path.join(SKILLS_DIR, 'pipeline/forge/scripts/lib/search.mjs');
const TRIGGERS_FILE = path.join(ROOT_DIR, 'evals/triggers.json');

const RESERVED_SUBDIRS = new Set([
  'data',
  'references',
  'scripts',
  'templates',
  'examples',
  'node_modules',
  '.git'
]);

let errors = 0;
let warnings = 0;

function fail(unit, message) {
  console.error(`  ❌ [${unit}] ${message}`);
  errors++;
}

function warn(unit, message) {
  console.warn(`  ⚠️ [${unit}] ${message}`);
  warnings++;
}

function ok(unit, message) {
  console.log(`  ✅ [${unit}] ${message}`);
}

/**
 * Извлекает frontmatter YAML-блока (--- ... ---) в простую карту.
 * Поддерживает значения и многострочный блок скаляр (>-, | и без складок).
 */
function parseFrontmatter(content) {
  const match = content.match(/^---\r?\n([\s\S]*?)\r?\n---/);
  if (!match) return null;

  const frontmatter = {};
  const lines = match[1].split(/\r?\n/);
  let currentKey = null;
  let buffer = [];

  for (const line of lines) {
    const block = line.match(/^(\s+)(>-|\||>|-)\s*$/);
    if (block && currentKey) {
      buffer = [];
      continue;
    }
    const folded = line.match(/^(\s+)(.+)$/);
    if (currentKey && folded) {
      buffer.push(folded[2].trim());
      continue;
    }
    const pair = line.match(/^([a-zA-Z-]+):\s*(.*)$/);
    if (pair) {
      if (currentKey) frontmatter[currentKey] = buffer.join(' ').trim();
      currentKey = pair[1];
      buffer = pair[2].trim() ? [pair[2].trim()] : [];
    }
  }
  if (currentKey) frontmatter[currentKey] = buffer.join(' ').trim();

  return frontmatter;
}

/**
 * Parses YAML frontmatter for subagent profiles, including lists and nested maps.
 */
function parseAgentFrontmatter(content) {
  const match = content.match(/^---\r?\n([\s\S]*?)\r?\n---/);
  if (!match) return null;

  const data = {};
  const lines = match[1].split(/\r?\n/);
  let currentKey = null;
  let mode = null; // 'scalar' | 'list' | 'map'
  let scalarBuf = [];

  const flushScalar = () => {
    if (currentKey && mode === 'scalar') {
      data[currentKey] = scalarBuf.join(' ').trim();
    }
    scalarBuf = [];
  };

  for (const line of lines) {
    if (!line.trim()) continue;
    const listItem = line.match(/^\s+-\s+(.+)$/);
    if (currentKey && listItem) {
      if (mode !== 'list') {
        data[currentKey] = [];
        mode = 'list';
      }
      data[currentKey].push(listItem[1].trim());
      continue;
    }

    const mapEntry = line.match(/^\s+([a-zA-Z_-]+):\s*(.*)$/);
    if (currentKey && mapEntry) {
      if (mode !== 'map') {
        data[currentKey] = {};
        mode = 'map';
      }
      const rawVal = mapEntry[2].trim();
      data[currentKey][mapEntry[1]] = rawVal === 'true' ? true : rawVal === 'false' ? false : rawVal;
      continue;
    }

    const folded = line.match(/^\s+(.+)$/);
    if (currentKey && mode === 'scalar' && folded) {
      scalarBuf.push(folded[1].trim());
      continue;
    }

    const pair = line.match(/^([a-zA-Z_-]+):\s*(.*)$/);
    if (pair) {
      flushScalar();
      currentKey = pair[1];
      const val = pair[2].trim();
      if (val === '>-' || val === '|' || val === '>') {
        mode = 'scalar';
        scalarBuf = [];
      } else if (val.startsWith('[') && val.endsWith(']')) {
        mode = 'list';
        data[currentKey] = val.slice(1, -1).split(',').map(s => s.trim()).filter(Boolean);
      } else if (val === '') {
        mode = 'scalar';
        scalarBuf = [];
      } else {
        mode = 'scalar';
        scalarBuf = [val];
      }
    }
  }
  flushScalar();
  return data;
}

/** Собирает локальные ссылки на файлы из markdown-текста. */
function extractLocalLinks(content, baseDir) {
  const links = [];
  const regex = /\[[^\]]*\]\(([^)]+)\)/g;
  let match;
  while ((match = regex.exec(content)) !== null) {
    const target = match[1].trim();
    if (
      target.startsWith('http://') ||
      target.startsWith('https://') ||
      target.startsWith('mailto:') ||
      target.startsWith('#')
    ) {
      continue;
    }
    const clean = target.split('#')[0].split('?')[0];
    if (clean && !clean.startsWith('/')) links.push(path.resolve(baseDir, clean));
  }
  return links;
}

/**
 * Регламентные файлы, которые сами цитируют маркеры заглушек как текст правила.
 * Сканировать их бессмысленно: найденные вхождения — не заглушки.
 */
const MD_QUOTERS = new Set([
  'AGENTS.md',
  'skills/pipeline/forge/PROMPT.md',
  'skills/engineer/frontend/PROMPT.md'
]);

/** Убирает из markdown строки код-блоков и inline-код — там цитируют запреты и команды. */
function stripMarkdownSpans(content) {
  const lines = [];
  let inFence = false;
  for (const line of content.split(/\r?\n/)) {
    if (/^\s*(```|~~~)/.test(line)) {
      inFence = !inFence;
      lines.push('');
      continue;
    }
    lines.push(inFence ? '' : line.replace(/`[^`\n]*`/g, ' '));
  }
  return lines;
}

/**
 * Сканирует файл на маркеры незавершенной работы (планка Craft Floor).
 * @returns {string[]} список найденных маркеров
 */
const STUB_PATTERNS = [
  { re: /\bTODO\b/, label: 'TODO' },
  { re: /\bFIXME\b/, label: 'FIXME' },
  { re: /\bXXX\b/, label: 'XXX' },
  { re: /lorem ipsum/i, label: 'lorem ipsum' },
  { re: /\bItem 1\b/, label: 'фейковая нумерация "Item 1"' }
];

function jaccardSimilarity(strA, strB) {
  const setA = new Set(strA.toLowerCase().split(/\W+/).filter(w => w.length > 3));
  const setB = new Set(strB.toLowerCase().split(/\W+/).filter(w => w.length > 3));
  const intersection = new Set([...setA].filter(x => setB.has(x)));
  const union = new Set([...setA, ...setB]);
  return union.size === 0 ? 0 : intersection.size / union.size;
}

function findStubs(filePath) {
  const ext = path.extname(filePath).toLowerCase();
  if (!['.mjs', '.js', '.html', '.css', '.json', '.yml', '.yaml', '.md'].includes(ext)) return [];
  const rel = path.relative(ROOT_DIR, filePath).split(path.sep).join('/');
  if (MD_QUOTERS.has(path.basename(filePath)) || MD_QUOTERS.has(rel)) return [];
  const content = fs.readFileSync(filePath, 'utf-8');
  const lines = ext === '.md' ? stripMarkdownSpans(content) : content.split(/\r?\n/);
  const found = [];
  lines.forEach((line, index) => {
    for (const pattern of STUB_PATTERNS) {
      if (pattern.re.test(line)) {
        found.push(`строка ${index + 1}: ${pattern.label}`);
      }
    }
  });
  return found;
}

function listDirs(dir) {
  return fs.readdirSync(dir, { withFileTypes: true })
    .filter(entry => entry.isDirectory())
    .map(entry => entry.name)
    .sort();
}

function validateFrontmatter(unit, fm, expectedName, expectedProfession) {
  if (!fm) {
    fail(unit, 'Нет блока frontmatter (--- ... ---).');
    return;
  }

  if (!fm.name) {
    fail(unit, 'frontmatter: нет поля name.');
  } else if (fm.name !== expectedName) {
    fail(unit, `frontmatter name="${fm.name}" не совпадает с ожидаемым "${expectedName}".`);
  } else {
    ok(unit, `frontmatter: name="${fm.name}"`);
  }

  if (expectedProfession) {
    if (!fm.profession) {
      fail(unit, 'frontmatter: нет поля profession.');
    } else if (fm.profession !== expectedProfession) {
      fail(unit, `frontmatter profession="${fm.profession}" не совпадает с родителем "${expectedProfession}".`);
    } else {
      ok(unit, `frontmatter: profession="${fm.profession}"`);
    }
  }

  if (!fm.version) {
    fail(unit, 'frontmatter: нет поля version.');
  } else if (!/^\d+\.\d+\.\d+$/.test(fm.version)) {
    fail(unit, `frontmatter: version "${fm.version}" не в формате MAJOR.MINOR.PATCH.`);
  } else {
    ok(unit, `frontmatter: version ${fm.version}`);
  }

  if (!fm.description || fm.description.length < 40) {
    fail(unit, 'frontmatter: описание (description) короче 40 символов.');
  } else {
    ok(unit, 'frontmatter: описание фокусное и развернутое.');
  }

  if (fm.name && fm.name.length > 64) {
    fail(unit, 'frontmatter: name длиннее 64 символов.');
  }
  if (fm.description && fm.description.length > 1024) {
    fail(unit, 'frontmatter: description длиннее 1024 символов.');
  }
}

function validateTriggers(unit, triggerKey, triggers) {
  if (!triggers) return;
  const suite = triggers[triggerKey];
  if (!suite) {
    fail(unit, `Нет записи "${triggerKey}" в evals/triggers.json (скилл без тестов триггеров).`);
    return;
  }
  ok(unit, `Зарегистрирован в evals/triggers.json как "${triggerKey}".`);

  for (const field of ['should', 'should_not', 'near_miss']) {
    if (!Array.isArray(suite[field]) || suite[field].length === 0) {
      fail(unit, `Триггеры "${triggerKey}": поле "${field}" пустое или не массив.`);
      continue;
    }
    if (suite[field].some((prompt) => typeof prompt !== 'string' || prompt.trim().length < 10)) {
      fail(unit, `Триггеры "${triggerKey}": поле "${field}" содержит короткий или пустой промпт.`);
    }
  }
}

function validateReadme(unit, readmePath) {
  if (!fs.existsSync(readmePath)) {
    fail(unit, 'Нет README.md — документация обязательна.');
    return;
  }
  const readme = fs.readFileSync(readmePath, 'utf-8');
  if (readme.trim().length < 400) {
    fail(unit, 'README.md короче 400 символов — раскройте содержание.');
  } else {
    ok(unit, 'README.md присутствует и развернут.');
  }
}

function validateLinks(unit, mdFiles, baseDir) {
  for (const mdFile of mdFiles) {
    if (!fs.existsSync(mdFile)) continue;
    const content = fs.readFileSync(mdFile, 'utf-8');
    const links = extractLocalLinks(content, baseDir);
    for (const link of links) {
      if (!fs.existsSync(link)) {
        fail(unit, `Битая ссылка из ${path.basename(mdFile)}: ${path.relative(ROOT_DIR, link)}`);
      }
    }
    if (links.length > 0) {
      ok(unit, `Ссылки из ${path.basename(mdFile)}: ${links.length} локальных путей проверены.`);
    }
  }
}

function validateCsvData(unit, unitDir, csvCopies) {
  const dataDir = path.join(unitDir, 'data');
  if (!fs.existsSync(dataDir)) return;

  const csvFiles = fs.readdirSync(dataDir).filter(file => file.toLowerCase().endsWith('.csv'));
  if (csvFiles.length === 0) {
    warn(unit, 'data/ есть, но CSV-каталогов нет.');
    return;
  }

  for (const csvName of csvFiles) {
    const csvPath = path.join(dataDir, csvName);
    const content = fs.readFileSync(csvPath, 'utf-8');
    if (content.trim().length === 0) {
      fail(unit, `data/${csvName} пуст.`);
      continue;
    }

    const { headers, rows } = parseCSV(content);
    const copies = csvCopies.get(csvName) || [];
    copies.push({ unit, content });
    csvCopies.set(csvName, copies);

    if (headers.filter(Boolean).length < 2) {
      fail(unit, `data/${csvName}: меньше двух заголовков колонок.`);
      continue;
    }

    const emptyHeaders = headers.filter(header => !header && headers.length > 0);
    if (emptyHeaders.length > 0) {
      warn(unit, `data/${csvName}: ${emptyHeaders.length} пустых заголовков колонок.`);
    }

    if (rows.length === 0) {
      fail(unit, `data/${csvName}: есть заголовки, но ни одной строки данных.`);
      continue;
    }

    const badRows = rows.filter(row => row.__fieldCount !== headers.length);
    if (badRows.length > 0) {
      fail(unit, `data/${csvName}: ${badRows.length} строк(а) с числом полей ${badRows.map(row => row.__fieldCount).join(',')} вместо ${headers.length}.`);
    } else {
      ok(unit, `data/${csvName}: ${rows.length} строк, RFC4180, поля сходятся (${headers.length} колонок).`);
    }

    if (csvName === 'typography.csv') {
      if (!headers.includes('cyrillic')) {
        fail(unit, 'data/typography.csv: отсутствует обязательная колонка "cyrillic" (yes/no).');
      } else {
        const emptyCyr = rows.filter(row => !row.cyrillic || (row.cyrillic !== 'yes' && row.cyrillic !== 'no'));
        if (emptyCyr.length > 0) fail(unit, `data/typography.csv: ${emptyCyr.length} строк с пустым или неверным значением cyrillic.`);
        else ok(unit, 'data/typography.csv: колонка cyrillic заполнена корректно.');
      }
    }

    if (csvName === 'backend-antipatterns.csv') {
      if (!headers.includes('stacks')) {
        fail(unit, 'data/backend-antipatterns.csv: отсутствует обязательная колонка "stacks".');
      } else {
        const emptyStacks = rows.filter(row => !row.stacks || row.stacks.trim().length === 0);
        if (emptyStacks.length > 0) fail(unit, `data/backend-antipatterns.csv: ${emptyStacks.length} строк с пустой колонкой stacks.`);
        else ok(unit, 'data/backend-antipatterns.csv: колонка stacks заполнена для всех строк.');
      }
    }
  }
}

function validateManifest(unit, unitDir) {
  const manifestPath = path.join(unitDir, 'manifest.json');
  if (!fs.existsSync(manifestPath)) return;

  let manifest = null;
  try {
    manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf-8'));
  } catch (error) {
    fail(unit, `manifest.json не читается: ${error.message}`);
    return;
  }

  const checks = Array.isArray(manifest.checks) ? manifest.checks : [];
  let broken = 0;
  for (const check of checks) {
    if (!check || typeof check.path !== 'string') {
      fail(unit, 'manifest.json: элемент checks без поля path.');
      broken++;
      continue;
    }
    const fullPath = path.join(unitDir, check.path);
    if (!fs.existsSync(fullPath)) {
      fail(unit, `manifest.json: файл отсутствует: ${check.path}`);
      broken++;
      continue;
    }
    const minSize = typeof check.minSize === 'number' ? check.minSize : 0;
    if (fs.statSync(fullPath).size < minSize) {
      fail(unit, `manifest.json: ${check.path} меньше порога ${minSize} байт.`);
      broken++;
    }
  }

  if (broken === 0 && checks.length > 0) {
    ok(unit, `manifest.json: ${checks.length} проверок целостности сошлись.`);
  }
}

function validateSearchCopy(unit, unitDir) {
  const searchPath = path.join(unitDir, 'scripts/search.mjs');
  if (!fs.existsSync(searchPath)) return;

  if (!fs.existsSync(CANONICAL_SEARCH)) {
    fail(unit, 'Канонический поисковик не найден: skills/pipeline/forge/scripts/lib/search.mjs');
    return;
  }

  const same = fs.readFileSync(searchPath).equals(fs.readFileSync(CANONICAL_SEARCH));
  if (!same) {
    fail(unit, 'Копия scripts/search.mjs не совпадает байт-в-байт с каноном pipeline/forge/scripts/lib/search.mjs.');
  } else {
    ok(unit, 'Копия поисковика совпадает с каноном байт-в-байт.');
  }
}

function scanStubs(rootDir, unitLabel) {
  const targets = [];
  (function walk(dir) {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      if (entry.name === 'node_modules' || entry.name === '.git') continue;
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) walk(full);
      else targets.push(full);
    }
  })(rootDir);

  for (const target of targets) {
    if (target === __filename) continue;
    const stubs = findStubs(target);
    for (const stub of stubs) {
      warn(unitLabel, `Заглушка в ${path.relative(ROOT_DIR, target)}: ${stub}`);
    }
  }
}

const VALID_EGM_ROLES = new Set(['elephant', 'goldfish', 'worker']);
const VALID_AGENT_MODES = new Set(['read-only', 'write-isolated']);
const VALID_WORKSPACES = new Set(['inherit', 'share', 'branch']);
const VALID_MODELS = new Set(['flash', 'flash_lite', 'pro', 'inherit']);

function validateAgents(validUnits) {
  if (!fs.existsSync(AGENTS_DIR)) {
    warn('agents', 'Directory agents/ not found; skipping subagent profiles.');
    return 0;
  }

  console.log('\n🤖 agents/');
  validateReadme('agents', path.join(AGENTS_DIR, 'README.md'));
  validateLinks('agents', [path.join(AGENTS_DIR, 'README.md')], AGENTS_DIR);

  const files = fs.readdirSync(AGENTS_DIR)
    .filter(f => f.endsWith('.md') && f !== 'README.md')
    .sort();

  if (files.length === 0) {
    fail('agents', 'Directory agents/ contains no subagent profiles.');
    return 0;
  }

  for (const file of files) {
    const slug = file.replace(/\.md$/, '');
    const unit = `agents/${slug}`;
    const fullPath = path.join(AGENTS_DIR, file);
    const content = fs.readFileSync(fullPath, 'utf-8');
    const fm = parseAgentFrontmatter(content);

    if (!fm) {
      fail(unit, 'Missing YAML frontmatter block (--- ... ---).');
      continue;
    }

    if (!fm.name || fm.name !== slug) {
      fail(unit, `frontmatter: name="${fm.name || ''}" must match "${slug}".`);
    } else if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(fm.name) || fm.name.length > 64) {
      fail(unit, `frontmatter: invalid slug "${fm.name}".`);
    } else {
      ok(unit, `frontmatter: name="${fm.name}"`);
    }

    if (!fm.role || typeof fm.role !== 'string' || fm.role.trim().length < 3) {
      fail(unit, 'frontmatter: missing role field.');
    }

    if (!VALID_EGM_ROLES.has(fm.egm_role)) {
      fail(unit, `frontmatter: egm_role="${fm.egm_role || ''}" must be elephant|goldfish|worker.`);
    }

    if (!VALID_AGENT_MODES.has(fm.mode)) {
      fail(unit, `frontmatter: mode="${fm.mode || ''}" must be read-only|write-isolated.`);
    }

    if (!VALID_WORKSPACES.has(fm.workspace)) {
      fail(unit, `frontmatter: workspace="${fm.workspace || ''}" must be inherit|share|branch.`);
    }

    if (fm.model && !VALID_MODELS.has(fm.model)) {
      fail(unit, `frontmatter: model="${fm.model}" must be flash|flash_lite|pro|inherit.`);
    }

    if (!fm.description || fm.description.length < 40 || fm.description.length > 1024) {
      fail(unit, 'frontmatter: description must be 40 to 1024 characters.');
    }

    if (!Array.isArray(fm.skills) || fm.skills.length === 0) {
      fail(unit, 'frontmatter: specify a non-empty skills list.');
    } else {
      for (const s of fm.skills) {
        if (!validUnits.has(s)) {
          fail(unit, `frontmatter skills: unknown skill unit "${s}".`);
        }
      }
      ok(unit, `EGM(${fm.egm_role}, ${fm.mode}) · skills: ${fm.skills.join(', ')}`);
    }

    if (!fm.tools || typeof fm.tools !== 'object') {
      fail(unit, 'frontmatter: missing tools map (read, write, exec).');
    } else {
      for (const flag of ['read', 'write', 'exec']) {
        if (typeof fm.tools[flag] !== 'boolean') {
          fail(unit, `frontmatter tools.${flag}: expected boolean true or false.`);
        }
      }
      if (fm.mode === 'read-only' && fm.tools.write !== false) {
        fail(unit, 'mode="read-only" requires tools.write: false.');
      }
    }

    validateLinks(unit, [fullPath], AGENTS_DIR);
  }

  scanStubs(AGENTS_DIR, 'agents');
  return files.length;
}

function main() {
  console.log('🛠️  Pipeline Forge: валидация коллекции скиллов\n');
  console.log(`Корневая папка: ${ROOT_DIR}\n`);

  if (!fs.existsSync(CANONICAL_SEARCH)) {
    fail('коллекция', 'Канонический поисковик не найден: skills/pipeline/forge/scripts/lib/search.mjs');
  }

  let triggers = null;
  if (fs.existsSync(TRIGGERS_FILE)) {
    try {
      triggers = JSON.parse(fs.readFileSync(TRIGGERS_FILE, 'utf-8'));
    } catch (error) {
      fail('коллекция', `evals/triggers.json не читается: ${error.message}`);
    }
  }

  const professions = listDirs(SKILLS_DIR);
  if (professions.length === 0) {
    fail('коллекция', 'В skills/ нет ни одной профессии.');
    process.exit(1);
  }

  const csvCopies = new Map();
  const professionDescriptions = new Map();
  const validUnits = new Set();
  let subdivisionCount = 0;

  for (const profession of professions) {
    const professionDir = path.join(SKILLS_DIR, profession);
    console.log(`\n📦 ${profession}/`);

    const professionManifest = path.join(professionDir, 'SKILL.md');
    if (!fs.existsSync(professionManifest)) {
      fail(profession, 'Нет SKILL.md — профессия без общего промпта.');
      continue;
    }

    validUnits.add(profession);
    const professionMd = fs.readFileSync(professionManifest, 'utf-8');
    const professionFm = parseFrontmatter(professionMd);
    validateFrontmatter(profession, professionFm, profession, null);
    validateTriggers(profession, profession, triggers);
    validateReadme(profession, path.join(professionDir, 'README.md'));
    validateLinks(profession, [professionManifest, path.join(professionDir, 'README.md')], professionDir);
    validateCsvData(profession, professionDir, csvCopies);
    validateManifest(profession, professionDir);
    validateSearchCopy(profession, professionDir);

    if (professionFm && professionFm.description) {
      professionDescriptions.set(profession, professionFm.description);
    }

    const subdivisions = listDirs(professionDir).filter(name => !RESERVED_SUBDIRS.has(name));
    if (subdivisions.length === 0) {
      ok(profession, 'Профессия живет одним SKILL.md без подразделений.');
      scanStubs(professionDir, profession);
      continue;
    }

    console.log(`  Подразделения: ${subdivisions.join(', ')}`);

    for (const subdivision of subdivisions) {
      subdivisionCount++;
      const subdivisionDir = path.join(professionDir, subdivision);
      const unit = `${profession}/${subdivision}`;
      validUnits.add(unit);
      console.log(`\n  🧩 ${unit}/`);

      const promptPath = path.join(subdivisionDir, 'PROMPT.md');
      if (!fs.existsSync(promptPath)) {
        fail(unit, 'Нет PROMPT.md — подразделение без промпта.');
        continue;
      }

      const promptMd = fs.readFileSync(promptPath, 'utf-8');
      const promptFm = parseFrontmatter(promptMd);
      validateFrontmatter(unit, promptFm, subdivision, profession);
      validateTriggers(unit, unit, triggers);
      validateReadme(unit, path.join(subdivisionDir, 'README.md'));
      validateLinks(unit, [promptPath, path.join(subdivisionDir, 'README.md')], subdivisionDir);
      validateCsvData(unit, subdivisionDir, csvCopies);
      validateManifest(unit, subdivisionDir);
      validateSearchCopy(unit, subdivisionDir);
    }

    scanStubs(professionDir, profession);
  }

  console.log('\n🔍 Анализ пересечения триггеров профессий (Jaccard similarity):');
  const professionList = [...professionDescriptions.keys()];
  for (let i = 0; i < professionList.length; i++) {
    for (let j = i + 1; j < professionList.length; j++) {
      const first = professionList[i];
      const second = professionList[j];
      const sim = jaccardSimilarity(professionDescriptions.get(first), professionDescriptions.get(second));
      if (sim > 0.35) {
        warn(`${first} + ${second}`, `Возможное пересечение триггеров: Jaccard = ${sim.toFixed(2)} (> 0.35).`);
      }
    }
  }

  console.log('\n🧾 Дубликаты данных между скиллами:');
  for (const [csvName, copies] of csvCopies) {
    if (copies.length < 2) continue;
    const variants = new Set(copies.map(entry => entry.content.replace(/\r\n/g, '\n')));
    if (variants.size > 1) {
      fail(copies.map(entry => entry.unit).join(' + '), `data/${csvName}: копии разошлись — приведите их к одной версии.`);
    } else {
      ok(`${copies.length} скилла`, `data/${csvName}: одна копия, входит в ${copies.length} скилл(а).`);
    }
  }

  const agentCount = validateAgents(validUnits);

  console.log('\n======================================================');
  console.log(`Профессий: ${professions.length}. Подразделений: ${subdivisionCount}. Agents: ${agentCount}.`);
  if (errors === 0 && warnings === 0) {
    console.log('🎉 Коллекция валидна: все проверки пройдены.');
  } else if (errors === 0) {
    console.log(`🏅 Валидация прошла с предупреждениями: ${warnings}.`);
  } else {
    console.error(`💥 Ошибок: ${errors}, предупреждений: ${warnings}. Требуется исправление.`);
    process.exit(1);
  }
  console.log('======================================================\n');
}

main();
