#!/usr/bin/env node
import { readFileSync, existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const parse = (s) => {
  if (!s || typeof s !== 'string') return null;
  const m = s.match(/oklch\(\s*([\d.]+)(%?)\s+([\d.]+)\s+([\d.]+)/);
  return m ? { L: m[2] ? +m[1] / 100 : +m[1], C: +m[3], h: +m[4] } : null;
};

const clamp = (x) => Math.min(1, Math.max(0, x));

function luminance({ L, C, h }) {
  const a = C * Math.cos((h * Math.PI) / 180), b = C * Math.sin((h * Math.PI) / 180);
  const l = Math.max(0, (L + 0.3963377774 * a + 0.2158037573 * b)) ** 3;
  const m = Math.max(0, (L - 0.1055613458 * a - 0.0638541728 * b)) ** 3;
  const s = Math.max(0, (L - 0.0894841775 * a - 1.291485548 * b)) ** 3;
  const r = clamp(4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s);
  const g = clamp(-1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s);
  const bl = clamp(-0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s);
  return 0.2126 * r + 0.7152 * g + 0.0722 * bl; // WCAG relative luminance
}

export function ratio(a, b) {
  if (!a || !b) return 1;
  const [x, y] = [luminance(a), luminance(b)].sort((p, q) => q - p);
  return (x + 0.05) / (y + 0.05);
}

export function adjustLightnessForContrast(fg, bg, minRatio = 4.5, maxSteps = 5) {
  let adjusted = { ...fg };
  const bgLum = luminance(bg);
  // Determine whether foreground needs to become lighter or darker
  const shouldLighten = bgLum < 0.5;
  for (let i = 0; i < maxSteps; i++) {
    const curRatio = ratio(adjusted, bg);
    if (curRatio >= minRatio) return adjusted;
    if (shouldLighten) {
      adjusted.L = Math.min(0.99, adjusted.L + 0.08);
    } else {
      adjusted.L = Math.max(0.05, adjusted.L - 0.08);
    }
  }
  return adjusted;
}

const PAIRS = [
  ['foreground', 'background'],
  ['primary-foreground', 'primary'],
  ['color-text-main', 'color-bg'],
  ['color-accent-contrast', 'color-accent'],
  ['muted-foreground', 'background'],
  ['muted-foreground', 'muted'],
  ['destructive-foreground', 'destructive'],
  ['card-foreground', 'card'],
];

const __filename = fileURLToPath(import.meta.url);

if (process.argv[1] && path.resolve(process.argv[1]) === __filename) {
  const targetFile = process.argv[2] ?? 'starters/static-starter/src/design-tokens.css';
  if (!existsSync(targetFile)) {
    console.log(`ℹ️ Token file ${targetFile} not found; contrast check skipped.`);
    process.exit(0);
  }

  const css = readFileSync(targetFile, 'utf8');
  let bad = 0;
  let checked = 0;

  for (const [, sel, body] of css.matchAll(/([^{}]+)\{([^}]*)\}/g)) {
    const vars = Object.fromEntries(
      [...body.matchAll(/--([\w-]+)\s*:\s*([^;]+);/g)].map((m) => [m[1], parse(m[2])])
    );
    for (const [fg, bg] of PAIRS) {
      if (!vars[fg] || !vars[bg]) continue;
      checked++;
      const r = ratio(vars[fg], vars[bg]);
      if (r < 4.5) {
        bad++;
        console.error(`✗ ${sel.trim()}: --${fg} on --${bg} = ${r.toFixed(2)} (< 4.5:1 WCAG AA)`);
      } else {
        console.log(`✓ ${sel.trim()}: --${fg} on --${bg} = ${r.toFixed(2)}:1 (OK)`);
      }
    }
  }

  if (checked === 0) {
    console.log('ℹ️ No OKLCH token pairs found to verify contrast.');
  } else {
    console.log(`\nContrast pairs checked: ${checked}, violations: ${bad}`);
  }

  process.exit(bad ? 1 : 0);
}
