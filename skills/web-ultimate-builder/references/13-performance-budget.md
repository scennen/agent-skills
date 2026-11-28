# Module 13: Performance Budget

> Numbers replace guesswork. A budget makes speed a measurable contract: while fuses hold, the interface stays fast.

---

## 1. Core Web Vitals Budget

| Metric | What It Measures | Good Target | Red Zone |
| :--- | :--- | :--- | :--- |
| **LCP (Largest Contentful Paint)** | Main viewport render time | <= 2.5 s | > 4.0 s |
| **INP (Interaction to Next Paint)** | Input response latency | <= 200 ms | > 500 ms |
| **CLS (Cumulative Layout Shift)** | Post-load layout shift | <= 0.1 | > 0.25 |
| **TTFB (Time to First Byte)** | Server response delay | <= 800 ms | > 1.8 s |

* Measure on real devices using DevTools 3G throttling. Fast office Wi-Fi hides real bottlenecks.
* **JavaScript budget:** Ship <= 170 KB gzipped JS for the initial view. Ask before adding every package: "Can 30 lines of native CSS or JS solve this?"

---

## 2. Images Budget

* **Formats:** Serve AVIF or WebP for photos, SVG for vectors, and PNG only when pixel-exact alpha is required.
* **Lock dimensions always:** Set explicit `width`/`height` attributes or CSS `aspect-ratio` to prevent layout shift (`CLS = 0`).
* **Above the fold:**
  ```html
  <img src="/hero-828.avif" width="828" height="460"
       fetchpriority="high" decoding="async" alt="Invoice reconciliation view" />
  ```
* **Below the fold:**
  ```html
  <img src="/chart.avif" width="640" height="360" loading="lazy" decoding="async" alt="..." />
  ```
* **File weight:** Keep hero images <= 150 KB and secondary images <= 100 KB. Serve responsive sizes via CDN (`?w=828&format=avif`).
* **Decorative textures:** Render grids and patterns with inline SVG or CSS gradients rather than heavy JPEGs.

---

## 3. Font Loading Budget

* **Limit to 2 font families and 4 weights per site.** Each extra font weight adds 30–80 KB of blocking delay.
* **Match fallback metrics:** Set `font-family: "Inter", "Inter Placeholder", system-ui, sans-serif;` to prevent text jumps when webfonts swap in.
* **Preload top 2 files only:**
  ```html
  <link rel="preload" href="/fonts/inter-latin-600.woff2" as="font" type="font/woff2" crossorigin />
  ```
* **Set `font-display: swap`** inside `@font-face` so text renders immediately with fallback metrics.
* **Subset glyphs:** Use `unicode-range` and targeted subsets (`latin`, `cyrillic`) so browsers download only needed characters.

---

## 4. JavaScript and Runtime Rules

1. **Ban `transition: all`.** List animated properties explicitly. Never animate layout properties (`width`, `height`, `top`, `margin`). Animate color (`color`, `background-color`, `border-color`, `box-shadow`) and composited properties (`transform`, `opacity`).
2. **Virtualize or paginate 50+ rows.** Rendering 1,000 DOM rows degrades scroll speed more than raw JS size.
3. **Debounce input filters:** Apply a 150–300 ms debounce on live search and filter inputs.
4. **Defer heavy widgets:** Initialize charts and large tables after first paint using `requestIdleCallback` or `setTimeout`.
5. **Protect CTA responsiveness:** Keep main-thread tasks around primary CTAs under 50 ms to protect INP.

---

## 5. Network and Caching Budget

* **TTFB sets perceived speed.** Serve static assets from a CDN and keep HTML fresh with `no-cache`.
* **Cache headers:**
  - `Cache-Control: public, max-age=31536000, immutable` — fingerprinted assets (`app.4f2a1c.js`).
  - `Cache-Control: no-cache` — HTML documents always revalidate.
* **Third-party scripts:** Every chat widget or analytics script blocks the main thread. Load with `defer` and initialize after first user interaction.
* **Preload strictly <= 2 assets** (critical font plus hero LCP image). Preloading a third asset starves bandwidth.

---

## 6. Mobile Reality

* Mobile networks run on 3G-class links with CPUs 4x slower than desktop. Verify budgets on real smartphones.
* **Code splitting:** Split routes and heavy views with dynamic imports so initial bundles stay small.
* **Dependency threshold:** Add an external npm package only when it replaces at least 40 lines of custom code.

---

## 7. Pre-Release Performance Checklist

- [ ] `LCP <= 2.5s`, `INP <= 200ms`, `CLS <= 0.1` on throttled 3G and real mobile devices.
- [ ] Initial route ships <= 170 KB gzipped JavaScript.
- [ ] All images declare `width`/`height` or `aspect-ratio`; hero WebP/AVIF <= 150 KB.
- [ ] Maximum 2 font families; `font-display: swap`; <= 2 preloaded font files.
- [ ] Zero `transition: all`; animations use `transform` and `opacity`.
- [ ] Tables over 50 rows use pagination or virtualization.
- [ ] Static assets use `immutable` caching on CDN; HTML serves `no-cache`.
- [ ] Third-party scripts load with `defer` after first interaction.
