#!/usr/bin/env node

/**
 * Web Ultimate Builder: статический контроль бюджета интерфейса (Node.js ESM, без зависимостей).
 *
 * Превращает запреты модулей 05, 06 и 13 в исполняемые проверки с кодом выхода:
 *   node scripts/budget-check.mjs <путь к файлу или каталогу> [--strict]
 *
 * Сканирует .html и .css: `transition: all`, compositing, !important-budget,
 * фиксированные размеры изображений (CLS), lazy-загрузка, кегль полей от 16px,
 * focus-visible, тактильный отклик :active, пустые href, доступность SVG и форм.
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const STRICT = process.argv.includes('--strict');
const argPath = process.argv.slice(2).find(a => !a.startsWith('--'));

if (!argPath) {
  console.log(`
Бюджет-контроль интерфейса (модули 05, 06, 13 в исполняемом виде)

Использование:
  node budget-check.mjs <файл .html|.css или каталог> [--strict]

Пороги:
  --strict    предупреждения тоже дают код выхода 1
Без флага     код 1 дают только ошибки; предупреждения дают код 0 и таблицу
`);
  process.exit(0);
}

const errors = [];
const warnings = [];

function fail(file, line, message) {
  errors.push({ file, line, message });
}

function warn(file, line, message) {
  warnings.push({ file, line, message });
}

/** Считает номер строки по индексу символа в исходнике. */
function lineAt(source, index) {
  let line = 1;
  for (let i = 0; i < index && i < source.length; i++) {
    if (source[i] === '\n') line++;
  }
  return line;
}

/** Извлекает тег с учетом выражений JSX {...} и вложенных скобок. */
function extractJsxTag(source, startIndex) {
  let inDouble = false;
  let inSingle = false;
  let inBacktick = false;
  let braceDepth = 0;
  for (let i = startIndex; i < source.length; i++) {
    const ch = source[i];
    if (inDouble) {
      if (ch === '"' && source[i - 1] !== '\\') inDouble = false;
    } else if (inSingle) {
      if (ch === "'" && source[i - 1] !== '\\') inSingle = false;
    } else if (inBacktick) {
      if (ch === '`' && source[i - 1] !== '\\') inBacktick = false;
    } else {
      if (ch === '"') inDouble = true;
      else if (ch === "'") inSingle = true;
      else if (ch === '`') inBacktick = true;
      else if (ch === '{') braceDepth++;
      else if (ch === '}') braceDepth = Math.max(0, braceDepth - 1);
      else if (ch === '>' && braceDepth === 0) {
        return source.slice(startIndex, i + 1);
      }
    }
  }
  return source.slice(startIndex, startIndex + 500);
}

/** Обходит файлы: одиночный файл или рекурсия каталога (.html, .css, .tsx, .jsx, .vue, .svelte, .astro). */
function collectFiles(target) {
  const out = [];
  if (fs.statSync(target).isDirectory()) {
    const entries = fs.readdirSync(target, { withFileTypes: true });
    for (const entry of entries) {
      if (entry.name === 'node_modules' || entry.name.startsWith('.')) continue;
      const full = path.join(target, entry.name);
      if (entry.isDirectory()) out.push(...collectFiles(full));
      else if (/\.(html|css|tsx|jsx|vue|svelte|astro)$/i.test(entry.name)) out.push(full);
    }
  } else if (/\.(html|css|tsx|jsx|vue|svelte|astro)$/i.test(target)) {
    out.push(target);
  }
  return out;
}

/** Выделяет текст CSS из файла: весь файл для .css, узлы <style> и inline-стили для .html. */
function extractCssChunks(source) {
  const chunks = [];
  if (!/<style/i.test(source)) {
    chunks.push({ css: source, start: 0 });
    return chunks;
  }
  const styleRe = /<style[^>]*>([\s\S]*?)<\/style>/gi;
  let match;
  while ((match = styleRe.exec(source)) !== null) {
    chunks.push({ css: match[1], start: match.index + match[0].indexOf('>') + 1 });
  }
  const inlineRe = /\bstyle\s*=\s*["']([^"']*)["']/gi;
  while ((match = inlineRe.exec(source)) !== null) {
    chunks.push({ css: `inline{${match[1]};}`, start: match.index + match[0].indexOf(match[1]) });
  }
  return chunks;
}

function cssDeclarations(css) {
  const result = [];
  // Разбивка на пространства между точкой с запятой — без полноценного парсера.
  const declRe = /([^;{}]+?):\s*([^;{}]+)[;}]?/g;
  let match;
  while ((match = declRe.exec(css)) !== null) {
    result.push({ prop: match[1].trim().toLowerCase(), value: match[2].trim(), index: match.index });
  }
  return result;
}

const COMPOSITABLE = new Set([
  'transform', 'opacity', 'none',
  'color', 'background-color', 'background', 'border-color',
  'outline-color', 'box-shadow', 'fill', 'stroke'
]);
const LAYOUT_PROPERTIES = new Set([
  'width', 'height', 'top', 'right', 'bottom', 'left', 'margin', 'padding', 'flex-basis'
]);
const NON_PROPERTY = /(^\d*\.?\d+m?s$)|^(ease|linear|steps|cubic-bezier|initial|inherit|revert|unset|none)/i;
/** Достает из значения transition список именно свойств, а не длительностей и easing-функций. */
function transitionProps(value) {
  const props = [];
  // Разрезает группы по запятым, но не внутри parens (cubic-bezier(0.16, 1, 0.3, 1)).
  let depth = 0;
  let group = '';
  const groups = [];
  for (const ch of value.toLowerCase()) {
    if (ch === '(') depth++;
    if (ch === ')') depth--;
    if (ch === ',' && depth === 0) {
      groups.push(group);
      group = '';
    } else {
      group += ch;
    }
  }
  groups.push(group);
  for (const g of groups) {
    const tokens = g.trim().split(/\s+/).filter(Boolean);
    const prop = tokens[0];
    if (prop && !NON_PROPERTY.test(prop) && !prop.startsWith('cubic-bezier(')) props.push(prop.replace(/!important$/, ''));
  }
  return props.filter(Boolean);
}

/** Считает декларации transition без transform/opacity (модуль 05: физика переходов). */
function checkTransitions(file, chunk) {
  const src = fileSourceCache.get(file) || '';
  const decls = cssDeclarations(chunk.css);
  for (const d of decls) {
    if (!/^transition(-property)?$/.test(d.prop)) continue;
    const absLine = lineAt(src, chunk.start + d.index);
    const props = transitionProps(d.value);
    if (props.includes('all')) {
      fail(file, absLine, 'transition: all — перечисляйте свойства явно. Layout-свойства не анимируются.');
      continue;
    }
    const layout = props.filter(p => LAYOUT_PROPERTIES.has(p));
    if (layout.length > 0) {
      fail(file, absLine, `Анимация layout-свойств (${layout.join(', ')}) вызывает reflow. Анимируйте transform/opacity или свойства цвета.`);
      continue;
    }
    const uncomposited = props.filter(p => !COMPOSITABLE.has(p) && !p.startsWith('var('));
    if (uncomposited.length > 0 && STRICT) {
      warn(file, absLine, `transition некомпозитных свойств: ${uncomposited.join(', ')}.`);
    }
  }
}

const fileSourceCache = new Map();

// ============================================================================
// Проверки геометрии, текстов ASD-STE100, AI-штампов и синхронизации URL
// ============================================================================

const RADIUS_MAP = {
  'rounded-none': 0, 'rounded-sm': 2, 'rounded': 4, 'rounded-md': 6,
  'rounded-lg': 8, 'rounded-xl': 12, 'rounded-2xl': 16, 'rounded-3xl': 24
};
const PADDING_MAP = {
  'p-1': 4, 'p-1.5': 6, 'p-2': 8, 'p-2.5': 10, 'p-3': 12, 'p-4': 16, 'p-5': 20, 'p-6': 24
};

function checkNestedRadii(content, filePath) {
  const containerRegex = /class(?:Name)?=["']([^"']*?\b(rounded(?:-[a-z0-9]+)?)\b[^"']*?\b(p-\d+(?:\.\d+)?)\b|\b(p-\d+(?:\.\d+)?)\b[^"']*?\b(rounded(?:-[a-z0-9]+)?)\b)[^"']*["'][^>]*>\s*<[a-zA-Z0-9_-]+[^>]*class(?:Name)?=["'][^"']*?\b(rounded(?:-[a-z0-9]+)?)\b/g;

  let match;
  while ((match = containerRegex.exec(content)) !== null) {
    const outerRadiusClass = match[2] || match[5];
    const paddingClass = match[3] || match[4];
    const innerRadiusClass = match[6];

    const rOuter = RADIUS_MAP[outerRadiusClass];
    const pad = PADDING_MAP[paddingClass];
    const rInner = RADIUS_MAP[innerRadiusClass];

    if (rOuter !== undefined && pad !== undefined && rInner !== undefined) {
      if (rInner >= rOuter && rOuter > 0) {
        fail(filePath, lineAt(content, match.index),
          `[GEOMETRY] Нарушена формула скруглений (R_outer = R_inner + Padding). ` +
          `Внешний ${outerRadiusClass} (${rOuter}px) при ${paddingClass} (${pad}px) содержит внутренний ${innerRadiusClass} (${rInner}px).`
        );
      }
    }
  }
}

const AI_SLOP_PHRASES = [
  /революционизир/i, /в современном быстро меняющемся мире/i, /новый уровень/i,
  /инновационн\w+ решени/i, /под ключ/i, /seamlessly/i, /revolutionize/i,
  /unlock the power/i, /next-gen/i, /game-changing/i, /elevate your/i
];

const BANNED_CTA_TEXT = /^(\s*)(Начать|Отправить|Кнопка|Узнать больше|Get Started|Submit|Click Here|Learn More)(\s*)$/i;

function checkProseAndCta(content, filePath) {
  const buttonTextRegex = /<(?:button|Button|a)\b[^>]*>([^<]+)<\/(?:button|Button|a)>/g;
  let btnMatch;
  while ((btnMatch = buttonTextRegex.exec(content)) !== null) {
    const text = btnMatch[1].trim();
    if (BANNED_CTA_TEXT.test(text)) {
      fail(filePath, lineAt(content, btnMatch.index),
        `[COPY-CTA] Запрещенный абстрактный текст кнопки "${text}". Используйте формулу [Глагол + Объект/Выгода].`
      );
    }
  }

  const proseRegex = /<(?:p|h[1-6]|li)\b[^>]*>([^<{]+)<\/(?:p|h[1-6]|li)>/g;
  let proseMatch;
  while ((proseMatch = proseRegex.exec(content)) !== null) {
    const rawText = proseMatch[1].replace(/\s+/g, ' ').trim();
    if (!rawText) continue;

    for (const pattern of AI_SLOP_PHRASES) {
      if (pattern.test(rawText)) {
        fail(filePath, lineAt(content, proseMatch.index),
          `[COPY-SLOP] Обнаружен рекламный AI-штамп (${pattern}) в тексте: "${rawText.slice(0, 60)}..."`
        );
      }
    }

    const sentences = rawText.split(/[.!?]+/).map(s => s.trim()).filter(Boolean);
    for (const sentence of sentences) {
      const words = sentence.split(/\s+/).filter(w => w.length > 1);
      if (words.length > 22) {
        warn(filePath, lineAt(content, proseMatch.index),
          `[ASD-STE100] Предложение содержит ${words.length} слов (максимум 20): "${sentence.slice(0, 70)}..."`
        );
      }
    }
  }
}

function checkUrlStateSync(content, filePath) {
  const hasTable = /<(?:table|DataTable)\b/i.test(content);
  const hasFilter = /<(?:input|SearchInput)\b[^>]*(?:type=["']search["']|placeholder=[^>]*поиск|filter|query)/i.test(content) ||
                    /\b(?:searchQuery|filterStatus|searchTerm)\b/i.test(content);

  if (hasTable && hasFilter) {
    const hasUrlSync = /\b(?:URLSearchParams|useSearchParams|history\.replaceState|history\.pushState|searchParams|location\.search)\b/i.test(content);
    if (!hasUrlSync) {
      warn(filePath, 1,
        `[STATE-SYNC] Таблица с фильтрацией/поиском обязана синхронизировать состояние с URL (URLSearchParams / useSearchParams).`
      );
    }
  }
}

function checkFile(file) {
  const source = fs.readFileSync(file, 'utf-8');
  fileSourceCache.set(file, source);

  const isHtml = /\.html?$/i.test(file);
  const cssChunks = extractCssChunks(source);

  // ---transition и !important (модули 05 и 13) ---
  for (const chunk of cssChunks) {
    checkTransitions(file, chunk);
    const importantRe = /!important/g;
    let m;
    while ((m = importantRe.exec(chunk.css)) !== null) {
      // Отключение анимации (transition/animation: none) служит закону 0ms — не бьет по бюджету.
      const context = chunk.css.slice(Math.max(0, m.index - 60), m.index);
      if (/transition[^:]*:\s*none|animation[^:]*:\s*none/i.test(context)) continue;
      warn(file, lineAt(source, chunk.start + m.index), '!important — бюджет приоритетов истощается.');
    }
  }

  const isComponent = /\.(tsx|jsx|vue|svelte|astro)$/i.test(file);

  // ---Проверка JSX/TSX/Vue классов Tailwind (модули 05, 06) ---
  if (isComponent) {
    const classAttrRe = /\b(?:className|class)\s*=\s*(?:["']([^"']*)["']|\{[`"']([^`"']*?)[`"']\}|\{([^{}]+)\})/g;
    let cm;
    const ANIMATE_WHITELIST = new Set([
      'animate-spin', 'animate-pulse', 'animate-ping', 'animate-bounce',
      'animate-fade-in', 'animate-accordion-down', 'animate-accordion-up'
    ]);

    while ((cm = classAttrRe.exec(source)) !== null) {
      const classStr = cm[1] || cm[2] || cm[3] || '';
      const line = lineAt(source, cm.index);

      if (/\btransition-all\b/.test(classStr)) {
        fail(file, line, 'Запрещен класс "transition-all". Перечисляйте свойства явно (transition-colors, transition-transform).');
      }

      if (/\bblur-(?:2xl|3xl)\b|\bblur-\[\d+px\]/.test(classStr)) {
        fail(file, line, 'Запрещены декоративные размытые пятна на фоне (blur-3xl/blur-[...]). Выбирайте цвета из палитры.');
      }

      const animMatches = classStr.match(/\banimate-[a-z0-9-]+\b/g) || [];
      for (const a of animMatches) {
        if (!ANIMATE_WHITELIST.has(a)) {
          warn(file, line, `Класс анимации "${a}" вне белого списка. Проверьте 20 законов движения.`);
        }
      }
    }

    // Извлечение тегов кнопок с учетом фигурных скобок JSX и стрелочных функций onClick={() => ...}
    const btnComponentRe = /<(?:button|Button)\b/gi;
    let bm;
    while ((bm = btnComponentRe.exec(source)) !== null) {
      const tagContent = extractJsxTag(source, bm.index);
      const line = lineAt(source, bm.index);
      if (!/active:scale|active:opacity|active:bg|:active/.test(tagContent)) {
        warn(file, line, 'Кнопка в компоненте без тактильного отклика (:active / active:scale-[0.97]).');
      }
    }
  }

  if (!isHtml && !isComponent) return;

  checkNestedRadii(source, file);
  checkProseAndCta(source, file);
  checkUrlStateSync(source, file);

  // ---Изображения: фиксированные размеры (CLS = 0) и lazy (модуль 13) ---
  const imgRe = /<img\b[^>]*>/gi;
  let img;
  let imgCount = 0;
  const lazyCount = [0];
  while ((img = imgRe.exec(source)) !== null) {
    imgCount++;
    const tag = img[0];
    const line = lineAt(source, img.index);
    if (!/\bwidth\s*=\s*["']?\d/.test(tag) && !/\baspect-ratio/.test(tag)) {
      fail(file, line, 'Изображение без width/height или aspect-ratio — скачки макета (CLS).');
    }
    const isHero = imgCount === 1 && /<h1|<header|hero|fetchpriority/i.test(`${source.slice(img.index - 500, img.index)} ${tag}`);
    if (/\bloading\s*=\s*["']lazy/i.test(tag)) lazyCount[0]++;
    else if (!isHero) warn(file, line, 'Изображение без loading="lazy" (первый по порядку — исключение для LCP).');
    if (isHero && !/\bfetchpriority\s*=\s*["']high/i.test(tag)) {
      warn(file, line, 'Hero-изображению полезен fetchpriority="high" для LCP.');
    }
  }

  // ---Кегль полей: минимум 16px (защита от iOS-зума, модуль 06) ---
  const inputRe = /<(input|textarea|select)\b[^>]*>/gi;
  let field;
  while ((field = inputRe.exec(source)) !== null) {
    const tag = field[0];
    const styleAttr = /style\s*=\s*["']([^"']*)["']/i.exec(tag);
    if (styleAttr) {
      const size = /font-size\s*:\s*([\d.]+)(px|rem|em)/i.exec(styleAttr[1]);
      if (size && ((size[2] === 'px' && parseFloat(size[1]) < 16) || (size[2] !== 'px' && parseFloat(size[1]) < 1))) {
        fail(file, lineAt(source, field.index), `Кегль поля ${size[1]}${size[2]} меньше 16px — iOS вызовет зум.`);
      }
    }
  }
  for (const chunk of cssChunks) {
    const ruleRe = /([^{}]+)\{([^{}]*)\}/g;
    let rule;
    while ((rule = ruleRe.exec(chunk.css)) !== null) {
      if (!/(input|textarea|select)/i.test(rule[1])) continue;
      const size = /font-size\s*:\s*([\d.]+)\s*(px|rem|em)/i.exec(rule[2]);
      if (size && ((size[2] === 'px' && parseFloat(size[1]) < 16) || (size[2] !== 'px' && parseFloat(size[1]) < 1))) {
        fail(file, lineAt(source, chunk.start + (rule.index ?? 0)), `Кегль поля ${size[1]}${size[2]} меньше 16px — iOS вызовет зум.`);
      }
    }
  }

  // ---focus-visible (модуль 06: кольца фокуса с клавиатуры) ---
  const interactive = /<(a|button|input|textarea|select)\b/i.test(source);
  const hasFocusRing = /focus-visible|:focus\s*\{|focus:ring|focus\[:/i.test(source);
  if (interactive && !hasFocusRing) {
    warn(file, 1, 'Есть интерактивные элементы, но нет focus-visible/:focus стилей.');
  }

  // ---Тактильный отклик :active (модуль 05) ---
  const hasButtons = /<button\b/i.test(source);
  const hasActive = /:active[\s{,.[]|active:scale|active:opacity|:active\s*\{/i.test(source);
  if (hasButtons && !hasActive) {
    warn(file, 1, 'Кнопки без :active отклика — добавьте active:scale-[0.97].');
  }

  // ---Кастомный цвет ссылок: запрет дефолтного синего #0000ee (модуль 01) ---
  const defaultBlueRe = /color\s*:\s*(#0000ee|#00f\b|blue\b)/gi;
  let blueMatch;
  while ((blueMatch = defaultBlueRe.exec(source)) !== null) {
    fail(file, lineAt(source, blueMatch.index), 'Запрещен дефолтный синий цвет ссылок (#0000ee / blue). Используйте цветовую палитру проекта.');
  }

  // ---Балансировка заголовков: text-wrap: balance (модуль 01) ---
  const hasHeadings = /<h[1-4]\b/i.test(source);
  const hasBalance = /text-wrap\s*:\s*balance|text-balance/i.test(source);
  if (hasHeadings && !hasBalance && STRICT) {
    warn(file, 1, 'Заголовкам H1-H4 рекомендуется задать text-wrap: balance для устранения висячих слов.');
  }

  // ---Пустые якоря href="#" (модуль 06: семантика) ---
  const deadLinkRe = /<a\b[^>]*href\s*=\s*["']#["'][^>]*>/gi;
  let dead;
  while ((dead = deadLinkRe.exec(source)) !== null) {
    warn(file, lineAt(source, dead.index), 'Ссылка href="#" — нет реального адреса.');
  }

  // ---SVG-иконки и доступность (модуль 06) ---
  const svgRe = /<svg\b/gi;
  let svg;
  let svgOpen = 0;
  let svgLabeled = 0;
  while ((svg = svgRe.exec(source)) !== null) {
    const chunk = source.slice(svg.index, svg.index + 400);
    svgOpen++;
    if (/aria-hidden\s*=\s*["']true["']|aria-label|<title/i.test(chunk)) svgLabeled++;
  }
  if (svgOpen > 0 && svgLabeled === 0) {
    warn(file, 1, `SVG без aria-hidden/aria-label/title: ${svgOpen} шт.`);
  }

  // ---Связка input и label (модуль 12) ---
  const fieldTags = [...source.matchAll(/<(input|textarea|select)\b[^>]*(?:id\s*=\s*["']([^"']+)["'])?(?:[^>]*)>/gi)];
  const labelFors = [...source.matchAll(/<label\b[^>]*\bfor\s*=\s*["']([^"']+)["']/gi)].map(m => m[1]);
  for (const ft of fieldTags) {
    const tag = ft[0];
    const id = ft[2];
    const hasAria = /aria-label|aria-labelledby/i.test(tag);
    if (id && !hasAria && !labelFors.includes(id)) {
      warn(file, lineAt(source, ft.index), `Поле id="${id}" без связанного label.`);
    }
  }
}

function main() {
  let target = argPath;
  if (!fs.existsSync(target)) {
    console.error(`❌ Путь не найден: ${target}`);
    process.exit(1);
  }
  target = path.resolve(target);

  const files = collectFiles(target);
  if (files.length === 0) {
    console.error('❌ Не нашлось ни одного файла .html или .css для проверки.');
    process.exit(1);
  }
  for (const file of files) checkFile(file);

  const importantCount = warnings.filter(w => w.message.startsWith('!important')).length;
  if (importantCount > 10) {
    fail('бюджет', 0, `Сумма !important = ${importantCount} при бюджете 10.`);
  }

  console.log(`\n📋 Бюджет-контроль: ${files.length} файл(а/ов)`);
  for (const e of errors) console.error(`  ❌ [${path.basename(e.file)}:${e.line}] ${e.message}`);
  for (const w of warnings) console.warn(`  ⚠️ [${path.basename(w.file)}:${w.line}] ${w.message}`);

  console.log('\n======================================================');
  if (errors.length === 0 && (warnings.length === 0 || !STRICT)) {
    console.log(`🎉 Бюджет соблюден: ${errors.length} ошибок, ${warnings.length} предупреждений.`);
    if (STRICT && warnings.length === 0) console.log('   Режим --strict: предупреждений нет, идеально.');
    process.exit(0);
  }
  if (errors.length === 0 && STRICT && warnings.length > 0) {
    console.error(`💥 Режим --strict: ошибок 0, предупреждений ${warnings.length} — код выхода 1.`);
    process.exit(1);
  }
  console.error(`💥 Ошибок: ${errors.length}, предупреждений: ${warnings.length}.`);
  process.exit(1);
}

main();
