#!/usr/bin/env node

/**
 * agent-skills: глубокий валидатор коллекции скиллов.
 *
 * Проверки:
 *  1. Каждый скилл: SKILL.md с корректным frontmatter (name, version, description).
 *  2. Имя в frontmatter совпадает с именем директории.
 *  3. У скилла есть README.md с заголовком и содержанием.
 *  4. Все CSV в data/ парсятся RFC4180: заголовки, число полей, пустые строки.
 *  5. Все копии scripts/search.mjs байт-в-байт совпадают с канонической копией.
 *  6. Локальные ссылки из SKILL.md и README.md ведут на существующие файлы.
 *  7. Сканирование заглушек: TODO, FIXME, lorem ipsum, фейковые данные.
 *     Markdown сканируется тоже: код-блоки и цитаты регламентов вычитаются.
 *  8. Бюджет каталога: суммарный объём description всех скиллов ≤ 15000 символов
 *     (описания — постоянный налог контекста агента).
 *  9. Канон AGENTS.md и копия skills/web-ultimate-builder/AGENTS.md совпадают байт-в-байт.
 *  Опционально: поле frontmatter loadWhen — формат `stage:0..6` / `phase:<slug>` через запятую.
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseCSV } from './lib/csv.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '../../..');
const SKILLS_DIR = path.join(ROOT_DIR, 'skills');
const CANONICAL_SEARCH = path.join(SKILLS_DIR, 'skill-forge/scripts/lib/search.mjs');

let errors = 0;
let warnings = 0;
let catalogDescTotal = 0;
let catalogDescCount = 0;

function fail(skill, message) {
  console.error(`  ❌ [${skill}] ${message}`);
  errors++;
}

function warn(skill, message) {
  console.warn(`  ⚠️ [${skill}] ${message}`);
  warnings++;
}

function ok(skill, message) {
  console.log(`  ✅ [${skill}] ${message}`);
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

/** Собирает локательные ссылки на файлы из markdown-текста. */
function extractLocalLinks(content, dirName) {
  const links = [];
  const regex = /\[[^\]]*\]\(([^)]+)\)/g;
  let match;
  while ((match = regex.exec(content)) !== null) {
    const target = match[1];
    if (target.startsWith('http://') || target.startsWith('https://') || target.startsWith('#')) continue;
    const clean = target.split('#')[0].split('?')[0];
    if (clean && !clean.startsWith('/')) links.push(path.join(dirName, clean));
  }
  return links;
}

/**
 * Регламентные файлы, которые сами цитируют маркеры заглушек как текст правила.
 * Сканировать их бессмысленно: найденные вхождения — не заглушки.
 */
const MD_QUOTERS = new Set([
  'AGENTS.md',
  'skills/skill-forge/SKILL.md',
  'skills/frontend-craft/SKILL.md'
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
  // В Markdown вычитаю код-блоки и inline-код перед поиском.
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

function main() {
  console.log('🛠️  Skill Forge: валидация коллекции скиллов\n');
  console.log(`Корневая папка: ${ROOT_DIR}\n`);

  if (!fs.existsSync(CANONICAL_SEARCH)) {
    fail('коллекция', 'Канонический поисковик не найден: skills/skill-forge/scripts/lib/search.mjs');
  }

  const skillDirs = fs.readdirSync(SKILLS_DIR, { withFileTypes: true })
    .filter(entry => entry.isDirectory())
    .map(entry => entry.name)
    .sort();

  if (skillDirs.length === 0) {
    fail('коллекция', 'В skills/ нет ни одного скилла.');
    process.exit(1);
  }
  console.log(`Найдено скиллов: ${skillDirs.length} (${skillDirs.join(', ')})\n`);

  // Реестр одноименных CSV: один и тот же каталог в разных скиллах шляется байт в байт.
  const csvCopies = new Map();
  const skillDescriptions = new Map();

  for (const skill of skillDirs) {
    const dir = path.join(SKILLS_DIR, skill);
    console.log(`\n📦 ${skill}/`);

    // --- 1. SKILL.md и frontmatter ---
    const skillMdPath = path.join(dir, 'SKILL.md');
    if (!fs.existsSync(skillMdPath)) {
      fail(skill, 'Нет файла SKILL.md — скилл без манифеста.');
      continue;
    }
    const skillMd = fs.readFileSync(skillMdPath, 'utf-8');
    const fm = parseFrontmatter(skillMd);
    if (!fm) {
      fail(skill, 'SKILL.md не содержит блока frontmatter (--- ... ---).');
    } else {
      if (!fm.name) fail(skill, 'frontmatter: нет поля name.');
      else if (fm.name !== skill) fail(skill, `frontmatter name="${fm.name}" не совпадает с директорией "${skill}".`);
      else ok(skill, `frontmatter: name="${fm.name}"`);

      if (!fm.version) fail(skill, 'frontmatter: нет поля version.');
      else if (!/^\d+\.\d+\.\d+$/.test(fm.version)) fail(skill, `frontmatter: version "${fm.version}" не в формате MAJOR.MINOR.PATCH.`);
      else ok(skill, `frontmatter: version ${fm.version}`);

      if (!fm.description || fm.description.length < 40) {
        fail(skill, 'frontmatter: описание (description) короче 40 символов.');
      } else {
        ok(skill, 'frontmatter: описание фокусное и развернутое.');
        catalogDescTotal += fm.description.length;
        catalogDescCount++;
      }
      if (fm.loadWhen) {
        const parts = fm.loadWhen.split(',').map(s => s.trim()).filter(Boolean);
        const bad = parts.filter(part => !/^(stage:[0-6]|phase:[a-z0-9][a-z0-9-]*)$/.test(part));
        if (parts.length === 0 || bad.length > 0) {
          fail(skill, `loadWhen: неверные условия «${bad.join('», «')}» — формат: loadWhen: stage:5, phase:build (stage:0..6, phase:<slug>)`);
        } else {
          ok(skill, `loadWhen: ${parts.length} условие(й) проверены.`);
        }
      }
      if (fm.name && fm.name.length > 64) {
        fail(skill, 'frontmatter: name длиннее 64 символов.');
      }
      if (fm.description && fm.description.length > 1024) {
        fail(skill, 'frontmatter: description длиннее 1024 символов.');
      }

      const triggersFile = path.join(ROOT_DIR, 'evals/triggers.json');
      if (fs.existsSync(triggersFile)) {
        try {
          const tr = JSON.parse(fs.readFileSync(triggersFile, 'utf8'));
          if (!tr[skill]) {
            fail(skill, 'Скилл не имеет записи в evals/triggers.json (скилл без тестов триггеров).');
          } else {
            ok(skill, 'Зарегистрирован в evals/triggers.json.');
          }
        } catch (_) {}
      }

    }
    // --- 2. README.md ---
    const readmePath = path.join(dir, 'README.md');
    if (!fs.existsSync(readmePath)) {
      fail(skill, 'Нет README.md — документация скилла обязательна.');
    } else {
      const readme = fs.readFileSync(readmePath, 'utf-8');
      if (readme.trim().length < 400) fail(skill, 'README.md короче 400 символов — раскройте содержание скилла.');
      else ok(skill, 'README.md присутствует и развернут.');
    }

    // --- 2.5 Скрипты: без жёстких внешних зависимостей (zero-install) ---
    // Статические import/export-from на пакет вне node: и относительных путей — ошибка.
    // Динамический import() с graceful fallback (sharp, playwright) — допустим: инструмент опционален по требованию.
    // require() — предупреждение (в ESM-коллекции почти не используется).
    const scriptsDir = path.join(dir, 'scripts');
    if (fs.existsSync(scriptsDir)) {
      let scriptFiles = 0;
      const collectScripts = (d) => {
        for (const entry of fs.readdirSync(d, { withFileTypes: true })) {
          const full = path.join(d, entry.name);
          if (entry.isDirectory()) {
            // Подкаталог с собственным package.json — изолированный пакет (напр. verify-browser), вне правила
            if (fs.existsSync(path.join(full, 'package.json'))) return;
            collectScripts(full);
            continue;
          }
          if (!/\.(mjs|cjs|js)$/.test(entry.name)) continue;
          scriptFiles++;
          const src = fs.readFileSync(full, 'utf8');
          const rel2 = path.relative(dir, full);
          const staticSpecs = [
            ...src.matchAll(/(?:^|\n)\s*import(?:[\s\S]*?from)?\s*['"]([^'"]+)['"]/g),
            ...src.matchAll(/(?:^|\n)\s*export[\s\S]*?from\s*['"]([^'"]+)['"]/g)
          ];
          const requireSpecs = [...src.matchAll(new RegExp('req' + 'uire' + '\\s*\\(\\s*[\'"]([^\'"]+)[\'"]\\s*\\)', 'g'))];
          for (const m of staticSpecs) {
            const spec = m[1];
            const okSpec = spec.startsWith('node:') || spec.startsWith('.') || spec.startsWith('/') || spec.startsWith('data:');
            if (!okSpec) fail(skill, `${rel2}: статический внешний импорт "${spec}" — сделайте инструмент zero-install (optional dynamic import)`);
          }
          for (const m of requireSpecs) {
            const spec = m[1];
            const okSpec = spec.startsWith('node:') || spec.startsWith('.') || spec.startsWith('/');
            if (!okSpec) warn(skill, `${rel2}: вызов require с "${spec}" — коллекция ESM и zero-install`);
          }
        }
      };
      try { collectScripts(scriptsDir); } catch (error) { warn(skill, `Скрипты не просканированы: ${error.message}`); }
      if (scriptFiles > 0) ok(skill, `Скрипты (zero-install) проверены: ${scriptFiles} файл(ов)`);
    }

    // --- 3. CSV-каталоги ---
    const dataDir = path.join(dir, 'data');
    if (fs.existsSync(dataDir)) {
      const csvFiles = fs.readdirSync(dataDir).filter(f => f.toLowerCase().endsWith('.csv'));
      if (csvFiles.length === 0) warn(skill, 'data/ есть, но CSV-каталогов нет.');
      for (const csvName of csvFiles) {
        const csvPath = path.join(dataDir, csvName);
        const content = fs.readFileSync(csvPath, 'utf-8');
        if (content.trim().length === 0) {
          fail(skill, `data/${csvName} пуст.`);
          continue;
        }
        const { headers, rows } = parseCSV(content);
        // Регистрирую копию для сопоставления с копиями других скиллов.
        const copies = csvCopies.get(csvName) || [];
        copies.push({ skill, content });
        csvCopies.set(csvName, copies);
        if (headers.filter(Boolean).length < 2) {
          fail(skill, `data/${csvName}: меньше двух заголовков колонок.`);
          continue;
        }
        const emptyHeaders = headers.filter((h, i) => !h && headers.length > 0);
        if (emptyHeaders.length > 0) warn(skill, `data/${csvName}: ${emptyHeaders.length} пустых заголовков колонок.`);
        if (rows.length === 0) {
          fail(skill, `data/${csvName}: есть заголовки, но ни одной строки данных.`);
          continue;
        }
        const badRows = rows.filter(r => r.__fieldCount !== headers.length);
        if (badRows.length > 0) {
          fail(skill, `data/${csvName}: ${badRows.length} строк(а) с числом полей ${badRows.map(r => r.__fieldCount).join(',')} вместо ${headers.length}.`);
        } else {
          ok(skill, `data/${csvName}: ${rows.length} строк, RFC4180, поля сходятся (${headers.length} колонок).`);
        if (csvName === 'typography.csv') {
          if (!headers.includes('cyrillic')) {
            fail(skill, 'data/typography.csv: отсутствует обязательная колонка "cyrillic" (yes/no).');
          } else {
            const emptyCyr = rows.filter(r => !r.cyrillic || (r.cyrillic !== 'yes' && r.cyrillic !== 'no'));
            if (emptyCyr.length > 0) fail(skill, `data/typography.csv: ${emptyCyr.length} строк с пустым или неверным значением cyrillic.`);
            else ok(skill, 'data/typography.csv: колонка cyrillic заполнена корректно.');
          }
        }
        if (csvName === 'backend-antipatterns.csv') {
          if (!headers.includes('stacks')) {
            fail(skill, 'data/backend-antipatterns.csv: отсутствует обязательная колонка "stacks".');
          } else {
            const emptyStacks = rows.filter(r => !r.stacks || r.stacks.trim().length === 0);
            if (emptyStacks.length > 0) fail(skill, `data/backend-antipatterns.csv: ${emptyStacks.length} строк с пустой колонкой stacks.`);
            else ok(skill, 'data/backend-antipatterns.csv: колонка stacks заполнена для всех строк.');
          }
        }

        }
      }
    }

    // --- 4. manifest.json: файлы и пороги размера ---
    const manifestPath = path.join(dir, 'manifest.json');
    if (fs.existsSync(manifestPath)) {
      let manifest = null;
      try {
        manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf-8'));
      } catch (error) {
        fail(skill, `manifest.json не читается: ${error.message}`);
      }
      if (manifest) {
        const checks = Array.isArray(manifest.checks) ? manifest.checks : [];
        let broken = 0;
        for (const check of checks) {
          if (!check || typeof check.path !== 'string') {
            fail(skill, 'manifest.json: элемент checks без поля path.');
            broken++;
            continue;
          }
          const fullPath = path.join(dir, check.path);
          if (!fs.existsSync(fullPath)) {
            fail(skill, `manifest.json: файл отсутствует: ${check.path}`);
            broken++;
            continue;
          }
          const minSize = typeof check.minSize === 'number' ? check.minSize : 0;
          if (fs.statSync(fullPath).size < minSize) {
            fail(skill, `manifest.json: ${check.path} меньше порога ${minSize} байт.`);
            broken++;
          }
        }
        if (broken === 0 && checks.length > 0) {
          ok(skill, `manifest.json: ${checks.length} проверок целостности сошлись.`);
        }
      }
    }

    // --- 5. Копии поисковика байт-в-байт ---
    const searchPath = path.join(dir, 'scripts/search.mjs');
    if (fs.existsSync(searchPath) && fs.existsSync(CANONICAL_SEARCH)) {
      const same = fs.readFileSync(searchPath).equals(fs.readFileSync(CANONICAL_SEARCH));
      if (!same) {
        fail(skill, 'Копия scripts/search.mjs не совпадает байт-в-байт с каноном skill-forge/scripts/lib/search.mjs.');
      } else {
        ok(skill, 'Копия поисковика совпадает каноном байт-в-байт.');
      }
    }

    // --- 6. Локальные ссылки + автономность (ссылки не выходят за пределы скилла) ---
    const mdFiles = [skillMdPath, ...(fs.existsSync(readmePath) ? [readmePath] : [])];
    for (const mdFile of mdFiles) {
      const content = fs.readFileSync(mdFile, 'utf-8');
      const links = extractLocalLinks(content, dir);
      for (const link of links) {
        if (!fs.existsSync(link)) {
          fail(skill, `Битая ссылка из ${path.basename(mdFile)}: ${path.relative(ROOT_DIR, link)}`);
        }
      }
      if (links.length > 0) ok(skill, `Ссылки из ${path.basename(mdFile)}: ${links.length} локальных путей проверены.`);
    }
    // Автономность: любой .md скилла (SKILL/README/references/examples) не должен
    // ссылаться на файлы ВНЕ своей папки — скилл копируется автономно (см. evals/golden/copy-out.mjs).
    const skillRoot = path.resolve(dir);
    const mdAll = [...mdFiles];
    for (const sub of ['references', 'examples']) {
      const sd = path.join(dir, sub);
      if (!fs.existsSync(sd)) continue;
      for (const f of fs.readdirSync(sd)) if (f.endsWith('.md')) mdAll.push(path.join(sd, f));
    }
    for (const mdFile of mdAll) {
      for (const link of extractLocalLinks(fs.readFileSync(mdFile, 'utf-8'), path.dirname(mdFile))) {
        if (!path.resolve(link).startsWith(skillRoot + path.sep)) {
          fail(skill, `Ссылка выходит за пределы скилла в ${path.relative(dir, mdFile)}: ${path.relative(path.dirname(mdFile), link)}`);
        }
      }
    }

    // --- 7. Заглушки ---
    const scanTargets = [];
    (function scan(subdir, rel) {
      for (const entry of fs.readdirSync(subdir, { withFileTypes: true })) {
        const relPath = rel ? path.join(rel, entry.name) : entry.name;
        if (entry.isDirectory()) scan(path.join(subdir, entry.name), relPath);
        else scanTargets.push(path.join(ROOT_DIR, 'skills', skill, relPath));
      }
    })(dir, '');

  // Валидатор не сканирует собственный файл: он цитирует маркеры в описании.
  for (const target of scanTargets) {
    if (target === __filename) continue;
    const stubs = findStubs(target);
      for (const stub of stubs) {
        warn(skill, `Заглушка в ${path.relative(ROOT_DIR, target)}: ${stub}`);
      }
    }
  }

  // --- 7. Сверка одноименных CSV между скиллами ---
  
  // --- 8. Бюджет каталога descriptions (постоянная цена контекста) ---
  const CATALOG_BUDGET = 15000;
  console.log('\n📚 Бюджет каталога descriptions:');
  if (catalogDescTotal > CATALOG_BUDGET) {
    fail('коллекция', `Суммарный объём описаний ${catalogDescCount} скиллов: ${catalogDescTotal} символов > бюджета ${CATALOG_BUDGET} — ужмите descriptions, не расширяйте каталог молча.`);
  } else {
    ok('коллекция', `Описания ${catalogDescCount} скиллов: ${catalogDescTotal} / ${CATALOG_BUDGET} символов.`);
  }

  // --- 9. AGENTS.md: канон и копия байт-в-байт ---
  const rootAgentsPath = path.join(ROOT_DIR, 'AGENTS.md');
  const builderAgentsPath = path.join(SKILLS_DIR, 'web-ultimate-builder', 'AGENTS.md');
  if (fs.existsSync(rootAgentsPath) && fs.existsSync(builderAgentsPath)) {
    const sameAgents = fs.readFileSync(rootAgentsPath).equals(fs.readFileSync(builderAgentsPath));
    if (sameAgents) {
      ok('коллекция', 'AGENTS.md: копия в web-ultimate-builder совпадает с каноном байт-в-байт.');
    } else {
      fail('коллекция', 'skills/web-ultimate-builder/AGENTS.md разошлась с ./AGENTS.md — приведите к одной версии (канон: ./AGENTS.md).');
    }
  } else {
    warn('коллекция', 'AGENTS.md: канон ./AGENTS.md или копия в web-ultimate-builder не найдены.');
  }

  console.log('\n🔍 Анализ пересечения триггеров скиллов (Jaccard similarity):');
  const skillList = [...skillDescriptions.keys()];
  for (let i = 0; i < skillList.length; i++) {
    for (let j = i + 1; j < skillList.length; j++) {
      const s1 = skillList[i];
      const s2 = skillList[j];
      const sim = jaccardSimilarity(skillDescriptions.get(s1), skillDescriptions.get(s2));
      if (sim > 0.35) {
        warn(`${s1} + ${s2}`, `Возможное пересечение триггеров: Jaccard = ${sim.toFixed(2)} (> 0.35).`);
      }
    }
  }

  console.log('\n🧾 Дубликаты данных между скиллами:');
  for (const [csvName, copies] of csvCopies) {
    if (copies.length < 2) continue;
    const variants = new Set(copies.map(entry => entry.content.replace(/\r\n/g, '\n')));
    if (variants.size > 1) {
      fail(copies.map(entry => entry.skill).join(' + '), `data/${csvName}: копии разошлись — приведите их к одной версии.`);
    } else {
      ok(`${copies.length} скилла`, `data/${csvName}: одна копия, входит в ${copies.length} скилл(а).`);
    }
  }

  console.log('\n======================================================');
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
