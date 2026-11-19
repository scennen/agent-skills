#!/usr/bin/env node
import { readFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import { join, extname, resolve, basename } from 'node:path';

const args = process.argv.slice(2);
const strict = args.includes('--strict');
const release = args.includes('--release');
const asJson = args.includes('--json');
const targetArg = args.find((a) => !a.startsWith('--')) ?? '.';

const EXT = new Set(['.html', '.css', '.tsx', '.jsx', '.vue', '.svelte', '.astro']);
const SKIP = new Set(['node_modules', '.git', 'dist', 'build', '.next', '.astro', '.verify']);
const LAYOUT = /^(width|height|top|left|right|bottom|inset.*|margin.*|padding.*|(min|max)-(width|height))$/;
const ANIMATE_WHITELIST = new Set([
  'animate-none',
  'animate-spin',
  'animate-pulse',
  'animate-pulse-confirm',
  'animate-in',
  'animate-out',
  'animate-accordion-down',
  'animate-accordion-up',
  'animate-fade-in',
  'animate-fade-out'
]);

function* walk(target) {
  if (!existsSync(target)) return;
  const stat = statSync(target);
  if (stat.isFile()) {
    if (EXT.has(extname(target))) yield target;
    return;
  }
  for (const e of readdirSync(target, { withFileTypes: true })) {
    if (SKIP.has(e.name)) continue;
    const p = join(target, e.name);
    if (e.isDirectory()) yield* walk(p);
    else if (EXT.has(extname(e.name))) yield p;
  }
}

const findings = [];
const suppressed = [];
let hasMotion = false;
let hasReduced = false;

const RADIUS_MAP = {
  'rounded-none': 0, 'rounded-sm': 2, 'rounded': 4, 'rounded-md': 6,
  'rounded-lg': 8, 'rounded-xl': 12, 'rounded-2xl': 16, 'rounded-3xl': 24
};
const PADDING_MAP = {
  'p-1': 4, 'p-1.5': 6, 'p-2': 8, 'p-2.5': 10, 'p-3': 12, 'p-4': 16, 'p-5': 20, 'p-6': 24
};

const AI_SLOP_PHRASES = [
  /революционизир/i, /в современном быстро меняющемся мире/i, /новый уровень/i,
  /инновационн\w+ решени/i, /под ключ/i, /seamlessly/i, /revolutionize/i,
  /unlock the power/i, /next-gen/i, /game-changing/i, /elevate your/i
];

const BANNED_CTA_TEXT = /^(\s*)(Начать|Отправить|Кнопка|Узнать больше|Get Started|Submit|Click Here|Learn More)(\s*)$/i;

function extractCssChunks(source, file) {
  const isCss = file.endsWith('.css');
  if (isCss) return [{ css: source, offset: 0 }];
  const chunks = [];
  // Style tags
  const styleRe = /<style[^>]*>([\s\S]*?)<\/style>/gi;
  let sm;
  while ((sm = styleRe.exec(source)) !== null) {
    chunks.push({ css: sm[1], offset: sm.index + sm[0].indexOf('>') + 1 });
  }
  // Inline style attributes
  const inlineRe = /\bstyle\s*=\s*["']([^"']*)["']/gi;
  let im;
  while ((im = inlineRe.exec(source)) !== null) {
    chunks.push({ css: `inline { ${im[1]}; }`, offset: im.index + im[0].indexOf(im[1]) });
  }
  return chunks;
}

function checkFile(file, src) {
  const lines = src.split('\n');
  const lineOf = (idx) => src.slice(0, idx).split('\n').length;

  const report = (rule, level, idx, msg, fix) => {
    const line = lineOf(idx);
    const re = new RegExp(`budget-ignore:\\s*${rule}\\s+--\\s+\\S+`);
    if (re.test(lines[line - 1] ?? '') || re.test(lines[line - 2] ?? '') || re.test(lines[line - 3] ?? '')) {
      suppressed.push({ rule, file, line });
      return;
    }
    findings.push({ rule, level, file, line, msg, fix });
  };

  if (/transition|animation|animate-|motion-safe/.test(src)) hasMotion = true;
  if (/prefers-reduced-motion|motion-reduce:/.test(src)) hasReduced = true;

  const cssChunks = extractCssChunks(src, file);

  // 1. transition: all в CSS и transition-all в классах
  for (const chunk of cssChunks) {
    for (const m of chunk.css.matchAll(/transition(?:-property)?\s*:\s*([^;}]+)/gi)) {
      const val = m[1].trim();
      const absIdx = chunk.offset + m.index;
      if (/\ball\b/i.test(val)) {
        report('transition-all', 'error', absIdx, '`transition: all` вызывает лишние перерисовки и дёрганье',
          'transition: transform .15s ease-out, opacity .15s ease-out, background-color .15s');
      }
      for (const part of val.split(',')) {
        const prop = part.trim().split(/\s+/)[0];
        if (LAYOUT.test(prop)) {
          report('transition-layout', 'error', absIdx, `Анимация layout-свойства «${prop}»`, 'Используйте transform');
        }
      }
    }
  }

  // transition-all в атрибутах class / className
  for (const m of src.matchAll(/class(?:Name)?=(?:"([^"]*)"|'([^']*)'|\{`([^`]*)`\}|\{([^{}]+)\})/g)) {
    const cls = m[1] ?? m[2] ?? m[3] ?? m[4] ?? '';
    if (/(^|\s)transition-all(\s|$)/.test(cls)) {
      report('transition-all', 'error', m.index, 'Класс transition-all вызывает лишние перерисовки и дёрганье',
        'Используйте явные transition-colors или transition-transform');
    }
    // transition-[...] с layout свойствами
    const customMatch = cls.match(/transition-\[([^\]]+)\]/);
    if (customMatch) {
      for (const prop of customMatch[1].split(/[,_]/)) {
        if (LAYOUT.test(prop.trim())) {
          report('transition-layout', 'error', m.index, `Анимация layout-свойства «${prop}»`, 'Используйте transform');
        }
      }
    }
    // animate-* вне белого списка
    for (const animMatch of cls.matchAll(/\banimate-([a-z0-9_-]+|\[[^\]]+\])/g)) {
      const animClass = animMatch[0];
      if (!ANIMATE_WHITELIST.has(animClass)) {
        report('animate-unapproved', 'warn', m.index,
          `Бесконечная или нецелевая анимация «${animClass}» вне белого списка (разрешены: spin, pulse, in, out)`,
          'Используйте осознанные micro-interactions или удалите бесконечную анимацию');
      }
    }
  }

  // 2. снятый outline без замены (проверка на каждом элементе)
  for (const m of src.matchAll(/class(?:Name)?=(?:"([^"]*)"|'([^']*)'|\{`([^`]*)`\}|\{([^{}]+)\})/g)) {
    const cls = m[1] ?? m[2] ?? m[3] ?? m[4] ?? '';
    if (/(^|\s)(?:focus:)?outline-none(\s|$)/.test(cls) &&
        !/(?:focus-visible|focus):(ring|outline)/.test(cls) &&
        !/focus-visible:border/.test(cls)) {
      report('focus-removed', 'error', m.index, 'outline-none без focus-visible:ring',
        'Добавьте focus-visible:ring-2 focus-visible:ring-ring');
    }
  }
  for (const chunk of cssChunks) {
    for (const m of chunk.css.matchAll(/([^{}]+)\{([^}]*outline\s*:\s*(?:none|0)\b[^}]*)\}/gi)) {
      if (!/:not\(:focus-visible\)/.test(m[1]) && !/box-shadow/.test(m[2])) {
        report('focus-removed', 'error', chunk.offset + m.index, 'outline снят без замены',
          'Добавьте :focus-visible { outline: 2px solid var(--ring); outline-offset: 2px }');
      }
    }
  }

  // 3. изображения
  [...src.matchAll(/<img\b[^>]*>/gi)].forEach((m, i) => {
    const tag = m[0];
    const w = tag.match(/\swidth=["{]?(\d+)/i)?.[1];
    const h = tag.match(/\sheight=["{]?(\d+)/i)?.[1];
    if (!/aspect-/.test(tag) && (!w || !h)) {
      report('img-size', 'error', m.index, '<img> без width/height или aspect-ratio (CLS)', 'Укажите реальные размеры файла');
    } else if (w && h && (+w <= 1 || +h <= 1)) {
      report('img-size-fake', 'error', m.index, 'Фиктивные размеры изображения', 'Укажите реальные размеры');
    }
    if (!/\salt=/.test(tag)) {
      report('img-alt', 'error', m.index, '<img> без alt', 'alt="" для декоративных, описание для значимых');
    }
    if (i === 0 && /loading=["{]?lazy/.test(tag)) {
      report('lcp-lazy', file.endsWith('.html') ? 'error' : 'warn', m.index,
        'Первая картинка с lazy, вероятный LCP-элемент', 'loading="eager" fetchpriority="high"');
    }
  });

  // 4. заглушки и маркеры
  for (const m of src.matchAll(/href=["']#["']/g)) {
    report('empty-link', 'error', m.index, 'Ссылка href="#"', 'Реальный адрес или <button>');
  }
  const placeholderRegex = new RegExp('\\b(' + ['TO' + 'DO', 'FIX' + 'ME', 'X' + 'XX'].join('|') + ')\\b|' + ['lorem', 'ipsum'].join(' ') + '|\\bItem \\d\\b', 'gi');
  for (const m of src.matchAll(placeholderRegex)) {
    report('placeholder', 'error', m.index, `Заглушка «${m[0]}»`, 'Реальный контент');
  }
  for (const m of src.matchAll(/onClick=\{\(\)\s*=>\s*\{\s*\}\}/g)) {
    report('empty-handler', 'error', m.index, 'Пустой onClick', 'Реализуйте или уберите элемент');
  }
  for (const m of src.matchAll(/\[УТОЧНИТЬ[^\]]*\]/g)) {
    report('unresolved-marker', release ? 'error' : 'warn', m.index, `Нерешённый маркер ${m[0]}`, 'Получите данные у пользователя');
  }

  // 5. штампы и стили
  for (const m of src.matchAll(/\bblur-(?:2xl|3xl)\b|blur-\[\d{2,3}px\]|filter:\s*blur\(\s*\d{2,3}px/g)) {
    report('blur-blob', 'warn', m.index, 'Декоративное размытое пятно', 'Плоский фон из токена или реальное изображение');
  }
  if (/AggregateRating|"@type"\s*:\s*"Review"/.test(src)) {
    report('fake-rating', 'warn', src.search(/AggregateRating|"Review"/), 'Рейтинг в JSON-LD', 'Только с реальными данными из BRIEF.md');
  }

  // 6. цвет ссылок (#0000ee или blue)
  for (const chunk of cssChunks) {
    for (const m of chunk.css.matchAll(/color\s*:\s*(#0000ee|#00f\b|blue\b)/gi)) {
      report('default-blue', 'error', chunk.offset + m.index, 'Запрещен дефолтный синий цвет ссылок (#0000ee / blue)', 'Используйте утвержденную цветовую палитру');
    }
  }

  // 7. кегль полей ввода < 16px (iOS зум)
  for (const m of src.matchAll(/<(?:input|textarea|select)\b[^>]*style\s*=\s*["']([^"']*)["'][^>]*>/gi)) {
    const size = /font-size\s*:\s*([\d.]+)(px|rem|em)/i.exec(m[1]);
    if (size && ((size[2] === 'px' && parseFloat(size[1]) < 16) || (size[2] !== 'px' && parseFloat(size[1]) < 1))) {
      report('input-size', 'error', m.index, `Кегль поля ${size[1]}${size[2]} меньше 16px — iOS вызовет зум`, 'Задайте font-size: 16px или 1rem');
    }
  }
  for (const chunk of cssChunks) {
    for (const m of chunk.css.matchAll(/([^{}]+)\{([^}]*)\}/g)) {
      if (/(input|textarea|select)/i.test(m[1])) {
        const size = /font-size\s*:\s*([\d.]+)\s*(px|rem|em)/i.exec(m[2]);
        if (size && ((size[2] === 'px' && parseFloat(size[1]) < 16) || (size[2] !== 'px' && parseFloat(size[1]) < 1))) {
          report('input-size', 'error', chunk.offset + m.index, `Кегль поля ${size[1]}${size[2]} меньше 16px — iOS вызовет зум`, 'Задайте font-size: 16px или 1rem');
        }
      }
    }
  }

  // 8. !important бюджет
  let importantCount = 0;
  for (const chunk of cssChunks) {
    for (const m of chunk.css.matchAll(/!important/g)) {
      const context = chunk.css.slice(Math.max(0, m.index - 100), m.index);
      if (/transition[^:]*:\s*none|animation[^:]*:\s*none|duration|iteration|behavior/i.test(context)) continue;
      importantCount++;
      report('important-usage', 'warn', chunk.offset + m.index, '!important истощает бюджет приоритетов', 'Используйте каскад спецификаторов');
    }
  }
  if (importantCount > 10) {
    report('important-budget', 'error', 0, `Сумма !important в файле = ${importantCount} при лимите 10`, 'Устраните каскадные конфликты');
  }

  // 9. вложенные радиусы R_outer = R_inner + Padding
  const containerRegex = /class(?:Name)?=["']([^"']*?\b(rounded(?:-[a-z0-9]+)?)\b[^"']*?\b(p-\d+(?:\.\d+)?)\b|\b(p-\d+(?:\.\d+)?)\b[^"']*?\b(rounded(?:-[a-z0-9]+)?)\b)[^"']*["'][^>]*>\s*<[a-zA-Z0-9_-]+[^>]*class(?:Name)?=["'][^"']*?\b(rounded(?:-[a-z0-9]+)?)\b/g;
  let radMatch;
  while ((radMatch = containerRegex.exec(src)) !== null) {
    const outerRadiusClass = radMatch[2] || radMatch[5];
    const paddingClass = radMatch[3] || radMatch[4];
    const innerRadiusClass = radMatch[6];
    const rOuter = RADIUS_MAP[outerRadiusClass];
    const pad = PADDING_MAP[paddingClass];
    const rInner = RADIUS_MAP[innerRadiusClass];
    if (rOuter !== undefined && pad !== undefined && rInner !== undefined) {
      if (rInner >= rOuter && rOuter > 0) {
        report('nested-radii', 'error', radMatch.index,
          `Нарушена формула скруглений (R_outer = R_inner + Padding): внешний ${outerRadiusClass} (${rOuter}px) при ${paddingClass} (${pad}px) содержит внутренний ${innerRadiusClass} (${rInner}px)`,
          `Задайте внутреннему скругление ${Math.max(0, rOuter - pad)}px`);
      }
    }
  }

  // 10. проза ASD-STE100 и абстрактные CTA
  for (const m of src.matchAll(/<(?:button|Button|a)\b[^>]*>([^<]+)<\/(?:button|Button|a)>/g)) {
    const text = m[1].trim();
    if (BANNED_CTA_TEXT.test(text)) {
      report('banned-cta', 'error', m.index, `Запрещенный абстрактный текст кнопки "${text}"`, 'Используйте формулу [Глагол + Объект/Выгода]');
    }
  }
  for (const m of src.matchAll(/<(?:p|h[1-6]|li)\b[^>]*>([^<{]+)<\/(?:p|h[1-6]|li)>/g)) {
    const rawText = m[1].replace(/\s+/g, ' ').trim();
    if (!rawText) continue;
    for (const pattern of AI_SLOP_PHRASES) {
      if (pattern.test(rawText)) {
        report('prose-slop', 'error', m.index, `Обнаружен рекламный AI-штамп (${pattern}) в тексте`, 'Замените на проверяемый физический факт');
      }
    }
    const sentences = rawText.split(/[.!?]+/).map((s) => s.trim()).filter(Boolean);
    for (const sentence of sentences) {
      const words = sentence.split(/\s+/).filter((w) => w.length > 1);
      if (words.length > 22) {
        report('prose-length', 'warn', m.index, `Предложение содержит ${words.length} слов (максимум 20): "${sentence.slice(0, 50)}..."`, 'Разделите предложение на два');
      }
    }
  }

  // 11. синхронизация состояния URL для таблиц с поиском
  const hasTable = /<(?:table|DataTable)\b/i.test(src);
  const hasFilter = /<(?:input|SearchInput)\b[^>]*(?:type=["']search["']|placeholder=[^>]*поиск|filter|query)/i.test(src) ||
                    /\b(?:searchQuery|filterStatus|searchTerm)\b/i.test(src);
  if (hasTable && hasFilter) {
    const hasUrlSync = /\b(?:URLSearchParams|useSearchParams|history\.replaceState|history\.pushState|searchParams|location\.search)\b/i.test(src);
    if (!hasUrlSync) {
      report('state-sync', 'warn', 0, 'Таблица с поиском/фильтрацией не синхронизирует URL', 'Используйте URLSearchParams или useSearchParams');
    }
  }

  // 12. доступность SVG
  const svgMatches = [...src.matchAll(/<svg\b[^>]*>([\s\S]*?)<\/svg>/gi)];
  for (const m of svgMatches) {
    const svgTag = m[0];
    const hasAria = /aria-hidden\s*=\s*["']true["']|aria-label|<title/i.test(svgTag);
    if (!hasAria) {
      report('svg-aria', 'warn', m.index, 'SVG без aria-hidden="true" или доступного aria-label/title', 'Добавьте aria-hidden="true" для декоративных');
    }
  }

  // 13. input и label связка
  for (const m of src.matchAll(/<(?:input|textarea|select)\b[^>]*(?:id\s*=\s*["']([^"']+)["'])?[^>]*>/gi)) {
    const id = m[1];
    if (id && !/aria-label|aria-labelledby/i.test(m[0])) {
      const labelRegex = new RegExp(`<label\\b[^>]*\\bfor\\s*=\\s*["']${id}["']`, 'i');
      if (!labelRegex.test(src)) {
        report('label-for', 'warn', m.index, `Поле id="${id}" без связанного <label for="${id}">`, 'Добавьте связку id и label for');
      }
    }
  }
}

const files = [...walk(resolve(targetArg))];
for (const f of files) {
  try {
    checkFile(f, readFileSync(f, 'utf8'));
  } catch (err) {
    console.error(`Ошибка при чтении ${f}: ${err.message}`);
  }
}

if (hasMotion && !hasReduced) {
  findings.push({
    rule: 'reduced-motion',
    level: 'error',
    file: '(проект)',
    line: 0,
    msg: 'Есть анимации, но нет prefers-reduced-motion',
    fix: 'Добавьте блок из motion-tokens.css'
  });
}

const errors = findings.filter((f) => f.level === 'error');
const warns = findings.filter((f) => f.level === 'warn');

if (asJson) {
  console.log(JSON.stringify({ findings, suppressed, errors: errors.length, warnings: warns.length }, null, 2));
} else {
  for (const f of findings) {
    console.log(`${f.level.toUpperCase()} ${f.file}:${f.line} [${f.rule}] ${f.msg}\n   → ${f.fix}`);
  }
  if (suppressed.length) {
    console.log(`\nПодавлено правил: ${suppressed.length}`, suppressed);
  }
  console.log(`\n${errors.length} errors, ${warns.length} warnings (${files.length} файлов проверено)`);
}

process.exit(errors.length || (strict && warns.length) ? 1 : 0);
