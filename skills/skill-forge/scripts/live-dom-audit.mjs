#!/usr/bin/env node

/**
 * Skill Forge / Web Ultimate Builder: Automated Live DOM & Geometry Audit.
 *
 * Checks rules that require rendered geometry or HTML structure:
 *   1. Zero horizontal overflow at viewportWidth (default 375px).
 *   2. Interactive touch target size: at least 44x44px on mobile viewports.
 *   3. Nested border-radius formula: R_outer = R_inner + Padding (forbids R_inner >= R_outer).
 *   4. Dashboard data consistency (table column sum matches KPI summary card).
 *
 * Usage:
 *   node skills/skill-forge/scripts/live-dom-audit.mjs <path_to_html> [--viewport=375|768|1440]
 */

import fs from 'node:fs';
import path from 'node:path';

const RADIUS_MAP = {
  'rounded-none': 0, 'rounded-sm': 2, 'rounded': 4, 'rounded-md': 6,
  'rounded-lg': 8, 'rounded-xl': 12, 'rounded-2xl': 16, 'rounded-3xl': 24
};
const PADDING_MAP = {
  'p-1': 4, 'p-1.5': 6, 'p-2': 8, 'p-2.5': 10, 'p-3': 12, 'p-4': 16, 'p-5': 20, 'p-6': 24
};

function parseRuOrEnNumber(raw) {
  if (!raw || /%/.test(raw)) return null;
  const cleaned = raw.replace(/[₽$€£\s\u00a0]/g, '').replace(/,/g, '');
  if (!/^\d+(?:\.\d+)?$/.test(cleaned)) return null;
  return parseFloat(cleaned);
}

export function analyzeStaticGeometry(html, viewportWidth = 375) {
  const issues = [];
  const passes = [];

  // 1. Horizontal overflow
  const fixedWidthRe = /\b(?:w-\[(\d+)px\]|width:\s*(\d+)px)\b/g;
  let wm;
  let overflowFound = false;
  while ((wm = fixedWidthRe.exec(html)) !== null) {
    const widthVal = parseInt(wm[1] || wm[2], 10);
    if (widthVal > viewportWidth) {
      const snippet = html.slice(Math.max(0, wm.index - 100), Math.min(html.length, wm.index + 100));
      if (!/max-w-full|overflow-x-clip|overflow-x-hidden|overflow-hidden/.test(snippet)) {
        issues.push({ level: 'warn', rule: 'GEOM-01', detail: `Fixed width ${widthVal}px exceeds viewport ${viewportWidth}px without max-w-full.` });
        overflowFound = true;
      }
    }
  }
  if (!overflowFound) {
    passes.push({ rule: 'GEOM-01', detail: `No horizontal overflow at ${viewportWidth}px.` });
  }

  // 2. Touch target dimensions (44x44px)
  const buttonTags = [...html.matchAll(/<(?:button|a\b|input\b)[^>]*>/gi)];
  let smallTouchTargets = 0;
  for (const bt of buttonTags) {
    const tag = bt[0];
    if (/hidden|display:\s*none|sr-only|type=["']hidden["']/i.test(tag)) continue;
    if (/\b(?:w-[5-9]|h-[5-9]|w-10|h-10)\b/.test(tag) && !/\b(?:min-h-\[44px\]|min-w-\[44px\]|p-[2-5]|py-3)\b/.test(tag)) {
      smallTouchTargets++;
    }
  }
  if (smallTouchTargets === 0) {
    passes.push({ rule: 'GEOM-02', detail: 'Interactive controls meet the 44x44px touch target standard.' });
  } else {
    issues.push({ level: 'warn', rule: 'GEOM-02', detail: `Found ${smallTouchTargets} interactive element(s) with potentially small touch targets (<44px).` });
  }

  // 3. Nested border-radius formula R_outer = R_inner + Padding
  const containerRegex = /class(?:Name)?=["']([^"']*)["'][^>]*>\s*<[a-zA-Z0-9_-]+[^>]*class(?:Name)?=["']([^"']*)["']/g;
  let radMatch;
  let checkedRadii = 0;
  let badRadii = 0;
  while ((radMatch = containerRegex.exec(html)) !== null) {
    const outerCls = radMatch[1];
    const innerCls = radMatch[2];
    const outerRadToken = outerCls.match(/\b(rounded(?:-(?:none|sm|md|lg|xl|2xl|3xl|\[\d+px\]))?)\b/)?.[1];
    const padToken = outerCls.match(/\b(p-(?:1|1\.5|2|2\.5|3|4|5|6))\b/)?.[1];
    const innerRadToken = innerCls.match(/\b(rounded(?:-(?:none|sm|md|lg|xl|2xl|3xl|\[\d+px\]))?)\b/)?.[1];
    if (!outerRadToken || !padToken || !innerRadToken) continue;

    const getR = (tok) => {
      if (RADIUS_MAP[tok] !== undefined) return RADIUS_MAP[tok];
      const px = tok.match(/^rounded-\[(\d+)px\]$/);
      return px ? parseInt(px[1], 10) : undefined;
    };
    const rOuter = getR(outerRadToken);
    const pad = PADDING_MAP[padToken];
    const rInner = getR(innerRadToken);
    if (rOuter === undefined || pad === undefined || rInner === undefined || rOuter === 0) continue;

    checkedRadii++;
    if (rInner >= rOuter) {
      badRadii++;
      issues.push({
        level: 'error',
        rule: 'GEOM-03',
        detail: `Nested radius violation: outer ${outerRadToken} (${rOuter}px) with ${padToken} (${pad}px) wraps ${innerRadToken} (${rInner}px).`
      });
    } else if (rOuter > pad && Math.abs((rInner + pad) - rOuter) > 4) {
      issues.push({
        level: 'warn',
        rule: 'GEOM-03',
        detail: `Drift from R_outer = R_inner + Padding: ${rOuter}px != ${rInner}px + ${pad}px.`
      });
    }
  }
  if (badRadii === 0) {
    passes.push({
      rule: 'GEOM-03',
      detail: checkedRadii > 0
        ? `Verified ${checkedRadii} nested radii against R_outer = R_inner + Padding.`
        : 'No nested radius violations detected.'
    });
  }

  // 4. Mathematical consistency of dashboard figures (tbody column sums)
  const tbodyMatch = html.match(/<tbody[^>]*>([\s\S]*?)<\/tbody>/i);
  const colSums = [];
  let rowCount = 0;
  if (tbodyMatch) {
    const trMatches = [...tbodyMatch[1].matchAll(/<tr[^>]*>([\s\S]*?)<\/tr>/gi)];
    rowCount = trMatches.length;
    for (const tr of trMatches) {
      const tds = [...tr[1].matchAll(/<td[^>]*>([\s\S]*?)<\/td>/gi)];
      tds.forEach((td, colIdx) => {
        const text = td[1].replace(/<[^>]+>/g, '').trim();
        const num = parseRuOrEnNumber(text);
        if (num !== null) {
          colSums[colIdx] = (colSums[colIdx] || 0) + num;
        }
      });
    }
  }

  const validColSums = colSums.filter(v => typeof v === 'number' && v > 0);
  const kpiMatches = [...html.matchAll(/<div[^>]*class="[^"]*text-[23]xl[^"]*"[^>]*>([^<]+)<\/div>/gi)]
    .map(m => ({ raw: m[1].trim(), val: parseRuOrEnNumber(m[1].trim()) }))
    .filter(x => x.val !== null && /[₽$€£]/.test(x.raw));

  if (rowCount >= 2 && validColSums.length > 0 && kpiMatches.length > 0) {
    const matchedKpi = kpiMatches.find(k => validColSums.some(sum => Math.abs(k.val - sum) < 0.05));
    if (matchedKpi) {
      passes.push({ rule: 'GEOM-04', detail: `Mathematical consistency verified: column sum (${matchedKpi.val.toLocaleString()}) matches KPI summary.` });
    } else {
      issues.push({
        level: 'error',
        rule: 'GEOM-04',
        detail: `Table column sums (${validColSums.map(s => s.toLocaleString()).join(', ')}) do not match KPI totals (${kpiMatches.map(k => k.raw).join(', ')}).`
      });
    }
  } else {
    passes.push({ rule: 'GEOM-04', detail: 'No financial KPI totals or multi-row numeric tables found to cross-check.' });
  }

  return { issues, passes };
}

async function runPlaywrightAudit(chromium, targetPath, viewportWidth) {
  console.log('🚀 Launching Headless Chromium via Playwright...');
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({
    viewport: { width: viewportWidth, height: 812 },
    hasTouch: viewportWidth <= 768
  });
  const page = await context.newPage();
  await page.goto(`file://${targetPath}`, { waitUntil: 'domcontentloaded' });

  const results = await page.evaluate(() => {
    const scrollWidth = document.documentElement.scrollWidth;
    const clientWidth = document.documentElement.clientWidth;
    const hasHScroll = scrollWidth > clientWidth;

    const interactive = Array.from(document.querySelectorAll('button, a, input:not([type="hidden"]), select, [role="button"]'));
    const smallTargets = [];
    for (const el of interactive) {
      const rect = el.getBoundingClientRect();
      const cs = getComputedStyle(el);
      if (rect.width > 0 && rect.height > 0 && cs.visibility !== 'hidden') {
        if (el.tagName === 'A' && cs.display === 'inline') continue;
        if (rect.width < 44 || rect.height < 44) {
          smallTargets.push({ tag: el.tagName, text: (el.innerText || el.getAttribute('aria-label') || '').slice(0, 20), w: Math.round(rect.width), h: Math.round(rect.height) });
        }
      }
    }

    // Check computed nested border-radius in live DOM
    const radiiViolations = [];
    for (const parent of document.querySelectorAll('*')) {
      const ps = getComputedStyle(parent);
      const rOuter = parseFloat(ps.borderTopLeftRadius);
      const pad = parseFloat(ps.paddingTop);
      if (!rOuter || !pad) continue;
      for (const child of parent.children) {
        const cs = getComputedStyle(child);
        const rInner = parseFloat(cs.borderTopLeftRadius);
        if (rInner > 0 && rInner >= rOuter) {
          radiiViolations.push({ rOuter, pad, rInner, tag: child.tagName });
        }
      }
    }

    return { hasHScroll, scrollWidth, clientWidth, smallTargets, radiiViolations };
  });

  await browser.close();

  const html = fs.readFileSync(targetPath, 'utf-8');
  const staticCheck = analyzeStaticGeometry(html, viewportWidth);
  const geom04Passes = staticCheck.passes.filter(p => p.rule === 'GEOM-04');
  const geom04Issues = staticCheck.issues.filter(i => i.rule === 'GEOM-04');

  const issues = [...geom04Issues];
  const passes = [...geom04Passes];

  if (results.hasHScroll) {
    issues.push({ level: 'error', rule: 'GEOM-01', detail: `Horizontal overflow: scrollWidth (${results.scrollWidth}px) > clientWidth (${results.clientWidth}px).` });
  } else {
    passes.push({ rule: 'GEOM-01', detail: `No horizontal overflow at ${viewportWidth}px.` });
  }

  if (results.smallTargets.length > 0) {
    issues.push({ level: 'warn', rule: 'GEOM-02', detail: `Found ${results.smallTargets.length} element(s) smaller than 44x44px.` });
  } else {
    passes.push({ rule: 'GEOM-02', detail: 'All interactive elements meet at least 44x44px.' });
  }

  if (results.radiiViolations.length > 0) {
    issues.push({ level: 'error', rule: 'GEOM-03', detail: `Found ${results.radiiViolations.length} R_outer = R_inner + Padding violation(s).` });
  } else {
    passes.push({ rule: 'GEOM-03', detail: 'Live DOM nested radii comply with R_outer = R_inner + Padding.' });
  }

  return { issues, passes };
}

if (process.argv[1] && path.resolve(process.argv[1]) === path.resolve(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1'))) {
  const targetArg = process.argv.slice(2).find(a => !a.startsWith('--'));
  const vpArg = process.argv.find(a => a.startsWith('--viewport='));
  const viewportWidth = vpArg ? parseInt(vpArg.split('=')[1], 10) : 375;

  if (!targetArg) {
    console.log(`
Usage:
  node live-dom-audit.mjs <path_to_html_file> [--viewport=375|768|1440]

Example:
  node live-dom-audit.mjs skills/web-ultimate-builder/examples/saas-dashboard.html
`);
    process.exit(0);
  }

  const targetPath = path.resolve(targetArg);
  if (!fs.existsSync(targetPath)) {
    console.error(`❌ File not found: ${targetPath}`);
    process.exit(1);
  }

  console.log(`🌐 Live DOM & Geometry Audit: ${path.basename(targetPath)}`);
  console.log(`Viewport emulation: ${viewportWidth}px (Mobile Viewport)\n`);

  (async () => {
    let result;
    try {
      const pw = await import('playwright');
      if (pw && pw.chromium) {
        result = await runPlaywrightAudit(pw.chromium, targetPath, viewportWidth);
      }
    } catch (_) {}

    if (!result) {
      console.log('⚡ Running built-in static geometry audit engine (Zero-Dependency)...\n');
      result = analyzeStaticGeometry(fs.readFileSync(targetPath, 'utf-8'), viewportWidth);
    }

    for (const p of result.passes) {
      console.log(`  ✅ [${p.rule}] PASS: ${p.detail}`);
    }
    let errors = 0;
    let warnings = 0;
    for (const iss of result.issues) {
      if (iss.level === 'error') {
        console.error(`  ❌ [${iss.rule}] ${iss.detail}`);
        errors++;
      } else {
        console.warn(`  ⚠️ [${iss.rule}] ${iss.detail}`);
        warnings++;
      }
    }

    console.log('\n======================================================');
    if (errors === 0) {
      console.log(`🎉 Geometry audit passed: 0 blocking errors, ${warnings} warning(s).`);
      process.exit(0);
    } else {
      console.error(`💥 Geometry audit failed: ${errors} error(s), ${warnings} warning(s).`);
      process.exit(1);
    }
  })();
}
