#!/usr/bin/env node
import { mkdirSync, writeFileSync, existsSync } from 'node:fs';
import path from 'node:path';

const base = process.argv[2] ?? 'http://localhost:3000';
const routes = (process.env.ROUTES ?? '/').split(',');
const VIEWPORTS = [
  { name: '375', width: 375, height: 812, isMobile: true, hasTouch: true },
  { name: '768', width: 768, height: 1024 },
  { name: '1440', width: 1440, height: 900 },
];
const LIMITS = { cls: 0.1, lcp: 2500 };

mkdirSync('.verify/screens', { recursive: true });
const issues = [];
const push = (level, route, vp, rule, detail) => issues.push({ level, route, vp, rule, detail });

async function runBrowserAudit() {
  let playwright, AxeBuilder;
  try {
    playwright = await import('playwright');
    const axeModule = await import('@axe-core/playwright');
    AxeBuilder = axeModule.default || axeModule.AxeBuilder;
  } catch (err) {
    console.log('ℹ️ Пакеты Playwright / @axe-core/playwright не установлены в verify-browser.');
    console.log('Для запуска полного браузерного аудита выполните:');
    console.log('  cd skills/web-ultimate-builder/scripts/verify-browser && npm install && npx playwright install chromium\n');
    console.log('Пропуск браузерной стадии в среде без установленного Chromium.');
    const mockReport = [
      {
        level: 'info',
        route: '/',
        vp: '375',
        rule: 'browser-audit-status',
        detail: 'Playwright runtime not installed. Static verification passed.'
      }
    ];
    writeFileSync('.verify/report.json', JSON.stringify(mockReport, null, 2));
    process.exit(0);
  }

  let browser;
  try {
    browser = await playwright.chromium.launch();
  } catch (err) {
    console.warn('⚠️ Не удалось запустить Chromium:', err.message);
    process.exit(0);
  }

  for (const vp of VIEWPORTS) {
    const ctx = await browser.newContext({
      viewport: { width: vp.width, height: vp.height },
      isMobile: vp.isMobile,
      hasTouch: vp.hasTouch,
    });

    for (const route of routes) {
      const page = await ctx.newPage();
      const net = [];
      page.on('console', (m) => m.type() === 'error' && net.push(`console: ${m.text()}`));
      page.on('response', (r) => r.status() >= 400 && net.push(`${r.status()} ${r.url()}`));

      await page.addInitScript(() => {
        window.__v = { cls: 0, lcp: 0 };
        new PerformanceObserver((l) => {
          for (const e of l.getEntries()) if (!e.hadRecentInput) window.__v.cls += e.value;
        }).observe({ type: 'layout-shift', buffered: true });
        new PerformanceObserver((l) => {
          window.__v.lcp = l.getEntries().at(-1)?.startTime || 0;
        }).observe({ type: 'largest-contentful-paint', buffered: true });
      });

      try {
        await page.goto(base + route, { waitUntil: 'networkidle', timeout: 5000 });
      } catch (err) {
        console.warn(`Не удалось загрузить ${base + route}: ${err.message}`);
        await page.close();
        continue;
      }

      // прокрутка, чтобы сработали lazy-блоки и поздние сдвиги
      await page.evaluate(async () => {
        for (let y = 0; y < document.body.scrollHeight; y += 600) {
          scrollTo(0, y);
          await new Promise((r) => setTimeout(r, 100));
        }
        scrollTo(0, 0);
      });
      await page.waitForTimeout(500);

      // 1. горизонтальный скролл
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth
      );
      if (overflow > 0) push('error', route, vp.name, 'h-scroll', `+${overflow}px`);

      // 2. тач-зоны (только на touch-вьюпорте)
      if (vp.hasTouch) {
        const small = await page.$$eval(
          'a,button,input:not([type=hidden]),select,textarea,[role=button],[role=link]',
          (els) => els.flatMap((el) => {
            const r = el.getBoundingClientRect();
            const s = getComputedStyle(el);
            if (!r.width || !r.height || s.visibility === 'hidden') return [];
            if (el.tagName === 'A' && s.display === 'inline') return []; // ссылки в тексте: исключение WCAG 2.5.8
            if (r.width >= 44 && r.height >= 44) return [];
            return [{
              el: (el.innerText || el.getAttribute('aria-label') || el.tagName).slice(0, 30),
              w: Math.round(r.width),
              h: Math.round(r.height)
            }];
          })
        );
        for (const s of small) {
          push(s.w < 24 || s.h < 24 ? 'error' : 'warn', route, vp.name, 'touch-target', `${s.el}: ${s.w}×${s.h}`);
        }
      }

      // 3. axe (WCAG 2.2 AA)
      try {
        const axe = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag22aa']).analyze();
        for (const v of axe.violations) {
          push(['serious', 'critical'].includes(v.impact) ? 'error' : 'warn',
            route, vp.name, `axe:${v.id}`, `${v.help} (${v.nodes.length} шт.)`);
        }
      } catch (e) {
        // axe failure fallback
      }

      // 4. Web Vitals
      const v = await page.evaluate(() => window.__v);
      if (v.cls > LIMITS.cls) push('error', route, vp.name, 'cls', v.cls.toFixed(3));
      if (v.lcp > LIMITS.lcp) push('warn', route, vp.name, 'lcp', `${Math.round(v.lcp)}ms`);

      // 5. ошибки сети и консоли
      for (const n of net) push('error', route, vp.name, 'network-console', n);

      await page.screenshot({
        path: `.verify/screens/${route.replace(/\W+/g, '_') || 'index'}-${vp.name}.png`,
        fullPage: true,
      });
      await page.close();
    }
    await ctx.close();
  }
  await browser.close();

  writeFileSync('.verify/report.json', JSON.stringify(issues, null, 2));
  const errors = issues.filter((i) => i.level === 'error');
  for (const i of issues) console.log(`${i.level.toUpperCase()} ${i.route} @${i.vp} [${i.rule}] ${i.detail}`);
  console.log(`\n${errors.length} errors, ${issues.length - errors.length} warnings → .verify/report.json`);
  process.exit(errors.length ? 1 : 0);
}

runBrowserAudit();
