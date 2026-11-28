#!/usr/bin/env node
import { readFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import { join, extname, resolve } from 'node:path';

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

  // 1. transition: all in CSS and transition-all in utility classes
  for (const chunk of cssChunks) {
    for (const m of chunk.css.matchAll(/transition(?:-property)?\s*:\s*([^;}]+)/gi)) {
      const val = m[1].trim();
      const absIdx = chunk.offset + m.index;
      if (/\ball\b/i.test(val)) {
        report('transition-all', 'error', absIdx, '`transition: all` triggers extra repaints and frame drops',
          'Use transition: transform .15s ease-out, opacity .15s ease-out, background-color .15s');
      }
      for (const part of val.split(',')) {
        const prop = part.trim().split(/\s+/)[0];
        if (LAYOUT.test(prop)) {
          report('transition-layout', 'error', absIdx, `Animating layout property "${prop}"`, 'Animate transform or opacity instead');
        }
      }
    }
  }

  // transition-all in class / className attributes
  for (const m of src.matchAll(/class(?:Name)?=(?:"([^"]*)"|'([^']*)'|\{`([^`]*)`\}|\{([^{}]+)\})/g)) {
    const cls = m[1] ?? m[2] ?? m[3] ?? m[4] ?? '';
    if (/(^|\s)transition-all(\s|$)/.test(cls)) {
      report('transition-all', 'error', m.index, 'Class transition-all causes unnecessary repaints and jank',
        'Use explicit transition-colors or transition-transform');
    }
    // transition-[...] containing layout properties
    const customMatch = cls.match(/transition-\[([^\]]+)\]/);
    if (customMatch) {
      for (const prop of customMatch[1].split(/[,_]/)) {
        if (LAYOUT.test(prop.trim())) {
          report('transition-layout', 'error', m.index, `Animating layout property "${prop}"`, 'Animate transform instead');
        }
      }
    }
    // animate-* outside allowlist
    for (const animMatch of cls.matchAll(/\banimate-([a-z0-9_-]+|\[[^\]]+\])/g)) {
      const animClass = animMatch[0];
      if (!ANIMATE_WHITELIST.has(animClass)) {
        report('animate-unapproved', 'warn', m.index,
          `Unapproved infinite or decorative animation "${animClass}" (allowed: spin, pulse, in, out)`,
          'Use intentional micro-interactions or remove infinite animation');
      }
    }
  }

  // 2. Removed outline without focus-visible replacement (checked per element)
  for (const m of src.matchAll(/class(?:Name)?=(?:"([^"]*)"|'([^']*)'|\{`([^`]*)`\}|\{([^{}]+)\})/g)) {
    const cls = m[1] ?? m[2] ?? m[3] ?? m[4] ?? '';
    if (/(^|\s)(?:focus:)?outline-none(\s|$)/.test(cls) &&
        !/(?:focus-visible|focus):(ring|outline)/.test(cls) &&
        !/focus-visible:border/.test(cls)) {
      report('focus-removed', 'error', m.index, 'outline-none used without focus-visible:ring',
        'Add focus-visible:ring-2 focus-visible:ring-ring');
    }
  }
  for (const chunk of cssChunks) {
    for (const m of chunk.css.matchAll(/([^{}]+)\{([^}]*outline\s*:\s*(?:none|0)\b[^}]*)\}/gi)) {
      if (!/:not\(:focus-visible\)/.test(m[1]) && !/box-shadow/.test(m[2])) {
        report('focus-removed', 'error', chunk.offset + m.index, 'outline removed without visible focus replacement',
          'Add :focus-visible { outline: 2px solid var(--ring); outline-offset: 2px }');
      }
    }
  }

  // 3. Images
  [...src.matchAll(/<img\b[^>]*>/gi)].forEach((m, i) => {
    const tag = m[0];
    const w = tag.match(/\swidth=["{]?(\d+)/i)?.[1];
    const h = tag.match(/\sheight=["{]?(\d+)/i)?.[1];
    if (!/aspect-/.test(tag) && (!w || !h)) {
      report('img-size', 'error', m.index, '<img> missing width/height or aspect-ratio (CLS risk)', 'Provide explicit image dimensions');
    } else if (w && h && (+w <= 1 || +h <= 1)) {
      report('img-size-fake', 'error', m.index, 'Fake 1x1 image dimensions', 'Specify actual image dimensions');
    }
    if (!/\salt=/.test(tag)) {
      report('img-alt', 'error', m.index, '<img> missing alt attribute', 'Use alt="" for decorative images or descriptive alt text');
    }
    if (i === 0 && /loading=["{]?lazy/.test(tag)) {
      report('lcp-lazy', file.endsWith('.html') ? 'error' : 'warn', m.index,
        'First image uses lazy loading (likely LCP element)', 'Use loading="eager" fetchpriority="high"');
    }
  });

  // 4. Stubs and unresolved markers
  for (const m of src.matchAll(/href=["']#["']/g)) {
    report('empty-link', 'error', m.index, 'Placeholder href="#" link', 'Use a real target URL or <button>');
  }
  const placeholderRegex = new RegExp('\\b(' + ['TO' + 'DO', 'FIX' + 'ME', 'X' + 'XX'].join('|') + ')\\b|' + ['lorem', 'ipsum'].join(' ') + '|\\bItem \\d\\b', 'gi');
  for (const m of src.matchAll(placeholderRegex)) {
    report('placeholder', 'error', m.index, `Stub placeholder "${m[0]}"`, 'Replace with real content');
  }
  for (const m of src.matchAll(/onClick=\{\(\)\s*=>\s*\{\s*\}\}/g)) {
    report('empty-handler', 'error', m.index, 'Empty onClick handler', 'Implement real behavior or remove control');
  }
  for (const m of src.matchAll(/\[(?:УТОЧНИТЬ|CLARIFY)[^\]]*\]/gi)) {
    report('unresolved-marker', release ? 'error' : 'warn', m.index, `Unresolved marker ${m[0]}`, 'Obtain verified data from the user brief');
  }

  // 5. Clichés and unverified structured data
  for (const m of src.matchAll(/\bblur-(?:2xl|3xl)\b|blur-\[\d{2,3}px\]|filter:\s*blur\(\s*\d{2,3}px/g)) {
    report('blur-blob', 'warn', m.index, 'Decorative background blur blob', 'Use a flat design-token surface or real imagery');
  }
  if (/AggregateRating|"@type"\s*:\s*"Review"/.test(src)) {
    report('fake-rating', 'warn', src.search(/AggregateRating|"Review"/), 'Rating markup in JSON-LD', 'Only include verified review data from BRIEF.md');
  }

  // 6. Default browser blue link color (#0000ee or blue)
  for (const chunk of cssChunks) {
    for (const m of chunk.css.matchAll(/color\s*:\s*(#0000ee|#00f\b|blue\b)/gi)) {
      report('default-blue', 'error', chunk.offset + m.index, 'Default browser link blue (#0000ee / blue) is forbidden', 'Use the approved design palette');
    }
  }

  // 7. Input font size < 16px (prevents iOS Safari auto-zoom)
  for (const m of src.matchAll(/<(?:input|textarea|select)\b[^>]*style\s*=\s*["']([^"']*)["'][^>]*>/gi)) {
    const size = /font-size\s*:\s*([\d.]+)(px|rem|em)/i.exec(m[1]);
    if (size && ((size[2] === 'px' && parseFloat(size[1]) < 16) || (size[2] !== 'px' && parseFloat(size[1]) < 1))) {
      report('input-size', 'error', m.index, `Input font-size ${size[1]}${size[2]} is below 16px (triggers iOS zoom)`, 'Set font-size to 16px or 1rem');
    }
  }
  for (const chunk of cssChunks) {
    for (const m of chunk.css.matchAll(/([^{}]+)\{([^}]*)\}/g)) {
      if (/(input|textarea|select)/i.test(m[1])) {
        const size = /font-size\s*:\s*([\d.]+)\s*(px|rem|em)/i.exec(m[2]);
        if (size && ((size[2] === 'px' && parseFloat(size[1]) < 16) || (size[2] !== 'px' && parseFloat(size[1]) < 1))) {
          report('input-size', 'error', chunk.offset + m.index, `Input font-size ${size[1]}${size[2]} is below 16px (triggers iOS zoom)`, 'Set font-size to 16px or 1rem');
        }
      }
    }
  }

  // 8. !important budget
  let importantCount = 0;
  for (const chunk of cssChunks) {
    for (const m of chunk.css.matchAll(/!important/g)) {
      const context = chunk.css.slice(Math.max(0, m.index - 100), m.index);
      if (/transition[^:]*:\s*none|animation[^:]*:\s*none|duration|iteration|behavior/i.test(context)) continue;
      importantCount++;
      report('important-usage', 'warn', chunk.offset + m.index, '!important exhausts cascade budget', 'Refactor selector specificity instead');
    }
  }
  if (importantCount > 10) {
    report('important-budget', 'error', 0, `Total !important count is ${importantCount} (limit 10)`, 'Resolve CSS cascade conflicts');
  }

  // 9. Nested border-radius R_outer = R_inner + Padding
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
          `Nested radius violation (R_outer = R_inner + Padding): outer ${outerRadiusClass} (${rOuter}px) with ${paddingClass} (${pad}px) wraps ${innerRadiusClass} (${rInner}px)`,
          `Set inner radius to ${Math.max(0, rOuter - pad)}px`);
      }
    }
  }

  // 10. ASD-STE100 prose and vague CTA copy
  for (const m of src.matchAll(/<(?:button|Button|a)\b[^>]*>([^<]+)<\/(?:button|Button|a)>/g)) {
    const text = m[1].trim();
    if (BANNED_CTA_TEXT.test(text)) {
      report('banned-cta', 'error', m.index, `Forbidden vague CTA copy "${text}"`, 'Use [Verb + Concrete Object/Outcome]');
    }
  }
  for (const m of src.matchAll(/<(?:p|h[1-6]|li)\b[^>]*>([^<{]+)<\/(?:p|h[1-6]|li)>/g)) {
    const rawText = m[1].replace(/\s+/g, ' ').trim();
    if (!rawText) continue;
    for (const pattern of AI_SLOP_PHRASES) {
      if (pattern.test(rawText)) {
        report('prose-slop', 'error', m.index, `Banned AI-slop phrase (${pattern}) found in copy`, 'Replace with a concrete verifiable fact');
      }
    }
    const sentences = rawText.split(/[.!?]+/).map((s) => s.trim()).filter(Boolean);
    for (const sentence of sentences) {
      const words = sentence.split(/\s+/).filter((w) => w.length > 1);
      if (words.length > 22) {
        report('prose-length', 'warn', m.index, `Sentence has ${words.length} words (max 20): "${sentence.slice(0, 50)}..."`, 'Split into shorter sentences');
      }
    }
  }

  // 11. URL state sync check for searchable tables
  const hasTable = /<(?:table|DataTable)\b/i.test(src);
  const hasFilter = /<(?:input|SearchInput)\b[^>]*(?:type=["']search["']|placeholder=[^>]*(?:search|поиск|filter|query)|filter|query)/i.test(src) ||
                    /\b(?:searchQuery|filterStatus|searchTerm)\b/i.test(src);
  if (hasTable && hasFilter) {
    const hasUrlSync = /\b(?:URLSearchParams|useSearchParams|history\.replaceState|history\.pushState|searchParams|location\.search)\b/i.test(src);
    if (!hasUrlSync) {
      report('state-sync', 'warn', 0, 'Table with search/filter does not sync state to URL', 'Use URLSearchParams or useSearchParams');
    }
  }

  // 12. SVG accessibility
  const svgMatches = [...src.matchAll(/<svg\b[^>]*>([\s\S]*?)<\/svg>/gi)];
  for (const m of svgMatches) {
    const svgTag = m[0];
    const hasAria = /aria-hidden\s*=\s*["']true["']|aria-label|<title/i.test(svgTag);
    if (!hasAria) {
      report('svg-aria', 'warn', m.index, 'SVG missing aria-hidden="true" or accessible aria-label/title', 'Add aria-hidden="true" for decorative icons');
    }
  }

  // 13. input and label association
  for (const m of src.matchAll(/<(?:input|textarea|select)\b[^>]*(?:id\s*=\s*["']([^"']+)["'])?[^>]*>/gi)) {
    const id = m[1];
    if (id && !/aria-label|aria-labelledby/i.test(m[0])) {
      const labelRegex = new RegExp(`<label\\b[^>]*\\bfor\\s*=\\s*["']${id}["']`, 'i');
      if (!labelRegex.test(src)) {
        report('label-for', 'warn', m.index, `Input id="${id}" missing matching <label for="${id}">`, 'Bind input id to label[for]');
      }
    }
  }
}

const files = [...walk(resolve(targetArg))];
for (const f of files) {
  try {
    checkFile(f, readFileSync(f, 'utf8'));
  } catch (err) {
    console.error(`Failed to read ${f}: ${err.message}`);
  }
}

if (hasMotion && !hasReduced) {
  findings.push({
    rule: 'reduced-motion',
    level: 'error',
    file: '(project)',
    line: 0,
    msg: 'Animations found without prefers-reduced-motion support',
    fix: 'Include the reduced-motion block from motion-tokens.css'
  });
}

const errors = findings.filter((f) => f.level === 'error');
const warns = findings.filter((f) => f.level === 'warn');

if (asJson) {
  console.log(JSON.stringify({ findings, suppressed, errors: errors.length, warnings: warns.length }, null, 2));
} else {
  for (const f of findings) {
    console.log(`${f.level.toUpperCase()} ${f.file}:${f.line} [${f.rule}] ${f.msg}\n   -> ${f.fix}`);
  }
  if (suppressed.length) {
    console.log(`\nSuppressed rules: ${suppressed.length}`, suppressed);
  }
  console.log(`\n${errors.length} errors, ${warns.length} warnings (${files.length} file(s) checked)`);
}

process.exit(errors.length || (strict && warns.length) ? 1 : 0);
