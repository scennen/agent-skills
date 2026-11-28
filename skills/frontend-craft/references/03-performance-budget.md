# Module 03: Performance Budget

> Enforce measurable numbers instead of guesswork. When every budget holds, the interface stays fast on real hardware.

---

## 📊 1. Core Web Vitals Budget

| Metric | Measures | Good Target | Red Zone |
| :--- | :--- | :--- | :--- |
| **LCP (Largest Contentful Paint)** | Main viewport load speed | ≤ 2.5 s | > 4.0 s |
| **INP (Interaction to Next Paint)** | Input responsiveness | ≤ 200 ms | > 500 ms |
| **CLS (Cumulative Layout Shift)** | Visual layout stability | ≤ 0.1 | > 0.25 |
| **TTFB (Time to First Byte)** | Server response latency | ≤ 800 ms | > 1.8 s |

* **Test on real phones and throttled 3G networks.** Desktop Wi-Fi hides real-world latency bottlenecks.
* **Enforce the JavaScript budget:** Ship ≤ 170 KB compressed JS for the initial viewport. Replace small libraries with 30 lines of native CSS or JS when possible.

---

## 🖼️ 2. Images Budget

* **Choose lean formats:** Serve AVIF or WebP for photos, SVG for vector marks, and PNG only for pixel-exact transparency.
* **Lock dimensions explicitly:** Set HTML `width` and `height` attributes or CSS `aspect-ratio` to prevent CLS jumps.
* **Above-the-fold hero image:**
  ```html
  <img src="/hero-828.avif" width="828" height="460"
       fetchpriority="high" decoding="async" alt="Invoice reconciliation dashboard" />
  ```
* **Below-the-fold images:**
  ```html
  <img src="/chart.avif" width="640" height="360" loading="lazy" decoding="async" alt="..." />
  ```
* **Enforce file weight limits:** Keep hero images ≤ 150 KB and secondary images ≤ 100 KB via responsive CDN sizing.
* **Avoid raster background bloat:** Render gradients and patterns with CSS or inline SVG rather than multi-megabyte JPGs.

---

## ⌨️ 3. Fonts Loading Budget

* **Limit font families and weights:** Load at most 2 font families and 4 font weights per site. Each extra weight adds 30–80 KB.
* **Define metric-matched fallbacks:** Specify `font-family: "Inter", "Inter Placeholder", system-ui, sans-serif;` to prevent layout shift on swap.
* **Preload critical font files only (max 2):**
  ```html
  <link rel="preload" href="/fonts/inter-latin-600.woff2" as="font" type="font/woff2" crossorigin />
  ```
* **Always set `font-display: swap`.** Show readable fallback text immediately while webfonts download.
* **Subset glyphs with `unicode-range`.** Serve only needed character subsets (such as `latin` and `cyrillic`).

---

## 🧠 4. JavaScript and Runtime Rules

1. **Ban `transition: all`.** List animated properties explicitly. Never animate layout properties (`width`, `height`, `top`, `margin`). Restrict transitions to colors, shadows, `transform`, and `opacity`.
2. **Virtualize or paginate lists over 50 rows.** Rendering 1,000 raw DOM nodes slows scrolling far more than business logic.
3. **Debounce search and filter inputs.** Wait 150–300 ms before firing heavy filtering or network queries.
4. **Defer non-critical widgets.** Load heavy charts and secondary datasets via `requestIdleCallback` or `setTimeout` after initial paint.
5. **Keep CTA interactions unblocked.** Long first-render tasks over 50 ms degrade INP on key action buttons.

---

## 🔌 5. Network and Caching Budget

* **Serve static assets via a CDN.** Keep HTML fresh while caching fingerprinted assets aggressively.
* **Set explicit cache headers:**
  - `Cache-Control: public, max-age=31536000, immutable` for fingerprinted bundles (`app.4f2a1c.js`).
  - `Cache-Control: no-cache` for HTML entry documents.
* **Defer third-party scripts.** Load chat widgets, analytics, and payment SDKs with `defer` or initialize them after first user interaction.
* **Cap `<link rel="preload">` at two critical resources.** Preloading extra files steals bandwidth from above-the-fold rendering.

---

## 📱 6. Mobile Reality

* Expect 3G networks and CPUs 4× slower than desktop machines. Measure budgets on real mobile hardware.
* **Split routes with dynamic imports.** Avoid loading unused dashboard code on landing pages.
* **Justify every new dependency.** Add a third-party package only when it replaces at least 40 lines of custom logic.

---

## ✅ 7. Pre-Release Performance Checklist

- [ ] LCP ≤ 2.5 s, INP ≤ 200 ms, and CLS ≤ 0.1 on throttled mobile emulation.
- [ ] Initial viewport transfers ≤ 170 KB gzipped JS.
- [ ] All images declare `width`/`height` or `aspect-ratio`; hero image is AVIF/WebP ≤ 150 KB.
- [ ] Maximum 2 font families, `font-display: swap` enabled, and ≤ 2 preloaded assets.
- [ ] Zero `transition: all` rules; motion uses only composite properties (`transform`, `opacity`) or hover colors.
- [ ] Lists with 50+ rows use pagination or DOM virtualization.
- [ ] Static assets serve via CDN with `immutable` caching; HTML uses `no-cache`.
- [ ] Third-party scripts load with `defer` after first interaction.
