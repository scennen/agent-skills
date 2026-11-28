---
name: persuade-landing
version: 1.1.0
description: >-
  Architects high-converting marketing landing pages using 34 layout patterns
  (data/landing.csv) and 192 product categories (data/products.csv). Writes
  evidence-backed Hero offers, objection-handling copy, verb+object CTA
  labels, and technical SEO metadata (Cyrillic pixel limits, Open Graph,
  vk:image, Telegram cards, JSON-LD, AEO/GEO). Trigger on: build a landing
  page, rewrite value proposition copy, improve conversion, write SEO tags.
---

# Persuade Landing: Architecture, Copy, and SEO Meta

This skill answers one question: **Does this landing page move a stranger to take action?**

It does not draw components or run security audits. It decides what the page promises, proves claims in order, and answers buyer objections.

---

## 🚫 Anti-Manifesto (Forbidden Patterns)

1. ❌ Placing a generic "Features" block above the fold instead of a clear offer.
   * **Instead:** Write the Hero offer using `[Outcome] + [Timeframe] + [Without Pain]`.
   * **Why:** Visitors need to know what the product does and why it matters within five seconds.

2. ❌ Using banned hype clichés (`"innovative"`, `"cutting-edge"`, `"transform your business"`, `"seamlessly"`).
   * **Instead:** Name physical actions and verifiable facts.
   * **Why:** Abstract buzzwords trigger reader skepticism and erode credibility.

3. ❌ Fabricating numbers or unverified claims (`"+43% conversion"`, `"5,000 customers"`).
   * **Instead:** Take numbers strictly from `BRIEF.md`. If metrics are missing, write `[CLARIFY: <metric>]` (or `[УТОЧНИТЬ: ...]` in Russian briefs) and list them in your report.
   * **Why:** Invented statistics are deceptive slop that damages business credibility.

4. ❌ Shipping fake `AggregateRating` or `Review` schema in default JSON-LD.
   * **Instead:** Strip `AggregateRating` and `Review` by default. Include them only when `BRIEF.md` provides real verified reviews and external links.
   * **Why:** Search engines penalize sites that publish synthetic review markup.

5. ❌ Writing vague CTA buttons (`"Get Started"`, `"Learn More"`).
   * **Instead:** Write buttons using `Verb + Object` (`"Build palette"`, `"Run audit"`).
   * **Why:** Visitors must know the exact next step before clicking.

6. ❌ Repeating three identical icon cards with stars above a heading.
   * **Instead:** Build an asymmetric Bento Grid containing live interactive UI fragments.
   * **Why:** Identical placeholder cards signal a generic low-effort template.

**Skill Law:** Every sentence on the page grows from concrete product facts, target audience pain, and the cost of inaction.

---

## 🧭 Landing Build Protocol (6 Steps)

```bash
# 1. Structure: product domain → section pattern and narrative flow
node scripts/search.mjs "idea tracking execution app" --domain landing

# 2. Audience and tone: product domain → buyer profile and pain points
node scripts/search.mjs "idea tracking execution app" --domain product
```

| Step | Decision | Source |
| :--- | :--- | :--- |
| 1 | Section skeleton, narrative order, and CTA placement | `data/landing.csv` |
| 2 | Target pain points, voice tone, and offer framing | `data/products.csv` |
| 3 | Hero: promise, proof, and next step | Section 1 below |
| 4 | Body copy: paragraph rhythm, proof, and objections | Section 2 below |
| 5 | Metadata: Title, Description, Open Graph, and JSON-LD | Section 3 below |
| 6 | Prose check against ASD-STE100 rules | Root `AGENTS.md` |

**Result merging rule:** Search queries return ranked candidates. Read the full CSV row (`Conversion Optimization` and `Aliases`) and record your chosen structure in `BRIEF.md`.

### Input Copy Diagnostics (Before Editing)

| Case | Input State | Editing Mode |
| :--- | :--- | :--- |
| **A. Empty brief or boilerplate** | One-line prompt or corporate jargon | Draft arguments from scratch using verified brief facts only |
| **B. Authentic founder draft** | Distinct voice, phrasing, and stance | Preserve the author's voice while cutting fluff and clichés |
| **C. Targeted edit** | Request to revise one block | Edit only the requested block and leave surrounding copy untouched |

---

## § 1. Hero Block: 4 Proven Offer Frameworks

Above-the-fold copy must answer three questions before scrolling:
* **What is it?** (Headline: verb + object + concrete outcome.)
* **Why should I care?** (Subheadline: specific benefit for a named user role.)
* **What happens next?** (CTA: `Verb + Object`, such as `"Generate tokens"` or `"Run audit"`.)

Pick one of four offer frameworks to avoid repetitive hero templates:

| Framework | Formula | Example | Best For |
| :--- | :--- | :--- | :--- |
| **1. Speed and pain removal** | `[Outcome] + [Timeframe] + [Without Pain]` | "Production design system in one evening without manual HEX guessing" | B2B tools, generators, automation |
| **2. Transformation contrast** | `Before [Chaos] → After [Order]` | "Replace 40 scattered spreadsheets with one live financial dashboard" | Replacing legacy Excel workflows, CRM, ERP |
| **3. Unique mechanism** | `[Problem] + [Engineering Mechanism] + [Result]` | "Stop Git secret leaks by scanning every commit locally" | DevTools, security, engineering SaaS |
| **4. Proof and social validation** | `[Verified Metric] → [How You Replicate It]` | "12,000 developers use these tokens to ship accessible UIs faster" | Mature products with verified metrics |

---

## § 2. Body Copy Engine

1. **Paragraph rhythm:** Follow any long paragraph with a crisp single-line punch. Keep one idea per block.
2. **Proof before adjectives:** Replace vague praise with measurable facts. Write `"Generates palettes from 190 tested schemes"` instead of `"a powerful tool"`.
3. **Adjacent objection handling:** Pair every bold claim with a direct answer nearby (data export, migration effort, pricing transparency).
4. **Math consistency:** Keep chart labels, pricing tiers, and comparison tables mathematically aligned.
5. **Copy describes what is on screen:** Describe the live UI component shown beside the text. Remove or rewrite mismatched claims.
6. **Three-question quality gate:** Test every headline against three filters:
   * **Visualizable:** Can a reader picture a concrete object or action?
   * **Falsifiable:** Can someone prove the statement true or false?
   * **Swap test:** Could a competitor paste the exact phrase onto their homepage? If yes, rewrite with concrete facts.
   * **Evidence unlock:** If proof is missing, replace the unverified promise and log `[CLARIFY: <missing proof or metric>]`.

---

## § 3. Technical SEO Metadata (Including Cyrillic Pixel Widths)

Cyrillic glyphs (`Ш`, `Щ`, `Ю`, `Ж`) render 15–20% wider than Latin letters. Counting characters naively truncates snippets in Yandex and Google:

1. **Title (550px pixel cap):**
   * For Cyrillic pages: **50–55 characters** (versus 60–65 in English).
   * Formula: `[Core Benefit] — [Product Name]` with no trailing period.

2. **Meta Description (960px pixel cap):**
   * For Cyrillic pages: **140–150 characters** (versus 160 in English).
   * Write one concise offer sentence followed by an action verb.

3. **Social and Messaging Previews (Telegram, VK, Open Graph):**
   * Set `og:locale` to `ru_RU` for Russian-market pages (or the target locale).
   * Size `og:image` strictly at `1200×630px`.
   * Include `<meta property="vk:image" content="...">` pointing directly to the preview banner for VK shares.
   * Include `<meta name="twitter:card" content="summary_large_image">` because Telegram reads Twitter card tags for large link previews.

4. **Fact-only JSON-LD:**
   * Emit `Organization`, `SoftwareApplication`, or `FAQPage` schemas strictly matching visible page content.
   * Omit `AggregateRating` and `Review` unless `BRIEF.md` supplies verified customer ratings and source URLs.

5. **Deep reference:** Read `web-ultimate-builder` module `11-seo-and-meta.md` for complete tag templates.

---

## § 4. Conversion Ergonomics and Visual Scanning

1. **Z and F scan paths:**
   * Arrange above-the-fold Hero elements along a Z-pattern (logo → nav → offer → CTA).
   * Structure long body sections along an F-pattern using front-loaded subheadings and bold lead-ins.

2. **Repeat primary CTAs at decision points:**
   * Never force readers to scroll back to the top.
   * Repeat the primary CTA after social proof, pricing tables, and FAQ sections.

3. **Mobile thumb zone:**
   * Place key buttons, forms, and drawers inside the lower thumb-reach area.
   * Keep all interactive controls at least `44×44px`.

4. **Branded 404 page:**
   * Pair every marketing site with a styled 404 page matching its design system.
   * Include a clear navigation link back to the main landing page.

---

## § 5. AEO and GEO: AI Search Optimization

1. **AEO (Answer Engine Optimization):**
   * Format FAQ answers as direct, self-contained statements under 45 words.
   * Search engines lift concise Q&A blocks directly into featured snippets.

2. **GEO (Generative Engine Optimization):**
   * Publish concrete specs, benchmarks, and structured comparison tables.
   * Generative engines (Perplexity, SearchGPT, Gemini) cite clean factual tables over promotional fluff.

---

## 📈 § 6. CRO Audit for Funnels and Forms

1. **Conversion priority order:** Verify 5-second offer clarity and headline first. Then inspect CTA contrast, visual hierarchy, nearby proof, and objection answers.
2. **Field count cost:** Three form fields set the baseline conversion rate. Four to six fields drop conversion by 10–25%. Seven or more fields cut leads roughly in half.
3. **Reduce form friction:** Combine `"First Name"` and `"Last Name"` into one `"Full Name"` field. Catch email domain typos, enrich company info post-submit, and keep single-column layouts.
4. **Clear pricing tables:** Highlight one recommended tier. Surface the core value metric (seats, projects) clearly and state annual discount terms openly.

---

## 🤝 Related Skills

* `design-intelligence` — provides Hero typography, palettes, and design archetypes.
* `motion-tactile` — governs section scroll choreography and micro-interactions.
* `frontend-craft` — implements responsive UI components and form states.
* `security-audit` — checks lead-capture forms and headers before release.

## Reference Modules

* [Humanizer Checklist](references/01-humanizer-checklist.md)
