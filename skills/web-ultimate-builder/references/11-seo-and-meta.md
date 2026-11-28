# Module 11: SEO and Page Metadata

> Applies to `Persuade` (landing pages) and `Read` (docs). Authenticated `Operate` apps need minimal SEO and should serve `noindex` instead.

A page that nobody finds does not exist. Metadata sells search clicks just as strongly as hero copy sells the product.

---

## 1. Core Meta Tags (Title & Description)

* **Title sells relevance, not fluff.** Formula: `[Target Keyword] — [Product Name]`. Keep within 50–55 chars for Cyrillic or <= 60 chars for Latin.
* **Description sells the click.** Formula: `[Outcome] + [Mechanism] + [Call to Action]`. Keep between 120–160 characters (140–150 optimal for Cyrillic).
* **Every public page needs a unique Title and Description.** Duplicate tags weaken search ranking.
* Good example:
  ```html
  <title>Reconcile Bank Statements in 30 Seconds — Verimatics</title>
  <meta name="description" content="Verimatics matches invoices against bank feeds automatically. Accountants save 6 hours weekly. Start a 14-day free trial." />
  ```

---

## 2. Open Graph and Twitter Cards (Messenger and Social Previews)

Links without rich previews look suspicious in chats. Include full social metadata on every public page:

```html
<meta property="og:type" content="website" />
<meta property="og:url" content="https://example.com/" />
<meta property="og:title" content="Reconcile Invoices in 30 Seconds" />
<meta property="og:description" content="Automated invoice and bank statement matching with zero manual entry." />
<meta property="og:image" content="https://example.com/og-cover.png" />
<meta property="og:image:width" content="1200" />
<meta property="og:image:height" content="630" />
<meta name="twitter:card" content="summary_large_image" />
```

Preview image rules for `og-cover.png`: exact `1200x630` pixels (supports VK, Telegram, X, and LinkedIn), under `300 KB`, and legible at thumbnail scale.

---

## 3. Structured Data (JSON-LD)

Search engines extract verified entities from schema.org markup. Embed one `<script type="application/ld+json">` block per page entity:

* **Organization** — Home page (brand name, logo, official contacts).
* **Product** + **Offer** — Pricing pages (price, currency, `availability`).
* **FAQPage** — Objection-handling FAQ (`Question` paired with `Answer`).
* **BreadcrumbList** — Nested docs and category pages.
* **SoftwareApplication** — Developer tools and SaaS (category, OS, verified rating).

Data integrity rules:
* Every structured field must match visible page copy verbatim. Mismatches trigger search penalties.
* Never publish ratings or review counts unless real reviews appear visibly on the page.
* Validate markup before shipping using Google Rich Results Test or the Schema.org Validator.

---

## 4. Sitemap, `robots.txt`, and Canonicals

* **`sitemap.xml`** — Complete index of public URLs with accurate `lastmod` timestamps. Regenerate on every section release.
* **`robots.txt`** at site root:
  ```
  User-agent: *
  Allow: /
  Disallow: /admin/
  Disallow: /api/
  Sitemap: https://example.com/sitemap.xml
  ```
  Block only internal paths (`/api/`, `/admin/`, account pages), never the entire public site.
* **Canonical URL** on every public page: `<link rel="canonical" href="..." />`. Strip tracking query parameters (`?utm_source`, `?ref`) to merge duplicate URLs.
* **Private interfaces:** Add `<meta name="robots" content="noindex, nofollow" />` on authenticated `Operate` routes.

---

## 5. Semantic Heading Structure

* Place exactly one `<h1>` per page, closely aligned with the `<title>` tag.
* Nest headings sequentially (`h1 -> h2 -> h3`). Never skip levels.
* Wrap content bands in `<section>` linked via `aria-labelledby` to each section heading.
* Wrap code examples in docs inside `<figure>` with `<figcaption>` when context helps.
* Write descriptive link text (`"Download PDF report"`, never `"click here"`).

---

## 6. SEO Engineering Performance

Search rankings reward fast initial rendering:

1. **LCP asset:** Load hero banners with `fetchpriority="high"` and zero lazy loading.
2. **Remaining images:** Set `loading="lazy"` plus explicit `width`/`height` or CSS `aspect-ratio` (`CLS = 0`).
3. **Fonts:** Use `font-display: swap` and preload only the first 2 critical WOFF2 files.
4. **Server-rendered initial HTML:** Search bots must read the headline, offer, and FAQ inside initial HTML without client JS hydration.
5. **Language attributes:** Set `lang` on `<html>` and pair multi-language pages with `hreflang` links.

---

## 7. Answer Engine Optimization (AEO)

Search engines extract direct definitions for featured snippets:

1. **Direct answer formula:**
   * Put the exact user question inside an `<h2>` or `<h3>`.
   * Answer directly in the very first sentence beneath the heading.
   * Keep snippet answers concise between 30 and 45 words.
2. **Structured lists:**
   * Use ordered lists `<ol>` for sequential procedures.
   * Use unordered lists `<ul>` for feature or attribute sets.
3. **Entity markup:**
   * Annotate Q&A blocks with `FAQPage` JSON-LD schema.

---

## 8. Generative Engine Optimization (GEO)

AI search engines (Perplexity, SearchGPT, Google Gemini) cite clear, verifiable primary sources:

1. **Facts over adjectives:**
   * Cite exact technical benchmarks, dates, and pricing ranges.
   * Eliminate marketing fluff and vague claims.
2. **Comparison tables:**
   * Render feature comparisons inside semantic `<table>` elements for reliable parsing.
3. **Citations and authorship:**
   * Attribute authors clearly and link directly to primary technical documentation.

---

## 9. Pre-Publish SEO, AEO, and GEO Checklist

- [ ] Title <= 60 chars (50–55 Cyrillic), Description 120–160 chars (140–150 Cyrillic), all unique.
- [ ] Complete Open Graph and Twitter Card tags with a `1200x630` cover image.
- [ ] Valid JSON-LD embedded and matching visible copy verbatim.
- [ ] Current `sitemap.xml` and properly scoped `robots.txt` deployed.
- [ ] Canonical links set; private views marked `noindex`.
- [ ] Single `<h1>` and strict sequential heading hierarchy.
- [ ] LCP asset prioritized; below-fold images lazy-loaded with explicit dimensions.
- [ ] Above-the-fold copy present in initial server HTML.
