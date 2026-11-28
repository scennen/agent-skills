# Web Ultimate Builder Skill (v2.2.0)

**Web Ultimate Builder** is a master skill for building landing pages, web services, SaaS dashboards, and interactive web apps.

The skill unifies four disciplines:
* **Surface Architecture and Craft Floor:** Four surface modes, zero stubs, and targeted playbooks (`bolder`, `quieter`, `harden`).
* **Art Direction and Product Essence:** Concepts grounded in physical business facts, live HTML demos instead of images, and design archetypes.
* **Kinematics and Tactility (20 Motion Axioms):** Micro-interaction physics, `:active` press feedback, frequency audits, and zero `transition: all`.
* **Copy Discipline (ASD-STE100 & Anti-Slop):** Zero AI clichés, 20-word sentence cap, active voice, and verified facts.

---

## Skill Structure

This skill uses modular **Progressive Disclosure** to load context on demand:

```
web-ultimate-builder/
├── SKILL.md                          # Master orchestrator: manifesto, modes, 6-phase workflow (0–5)
├── README.md                         # Documentation and usage guide
├── AGENTS.md                         # Agent directives (synced from root AGENTS.md)
├── manifest.json                     # File registry and size thresholds for automated checks
├── templates/
│   └── design-tokens.css             # Semantic OKLCH token system + light/dark themes
├── data/                             # 13 design-intelligence CSV catalogs (+ 1934 Google Fonts, icons)
├── scripts/
│   ├── search.mjs                    # Catalog search (RFC4180, --tokens, --design-system)
│   ├── budget-check.mjs              # Static CSS, A11y, and prose budget linter
│   ├── test-skill.mjs                # Integrity test against manifest.json
│   └── verify-browser/               # Live Playwright + Axe Core (WCAG 2.2 AA) browser audit
├── examples/
│   ├── index.html                    # Live examples gallery
│   ├── showcase.html                 # Experience mode: creative showcase
│   ├── saas-dashboard.html           # Operate mode: SaaS dashboard
│   ├── landing-persuade.html         # Persuade mode: landing page with live interactive demo
│   └── docs-reader.html              # Read mode: technical documentation reader
└── references/                       # 19 expert knowledge modules
    ├── 01-archetypes-and-style.md    # 4 design archetypes, font pairings, 60-30-10 rule
    ├── 02-landing-pages.md           # 8-step landing architecture, Hero patterns, Bento Grid
    ├── 03-web-services-ux.md         # SaaS ergonomics, dashboards, data tables, 6 UI states
    ├── 04-copywriting-engine.md      # Anti-slop cleanup, offer formula, button microcopy
    ├── 05-motion-and-polish.md       # 20 motion axioms, easing curves, springs, reduced-motion
    ├── 06-code-quality-and-stack.md  # Craft Floor code bar, WCAG AA, Mobile-first hygiene
    ├── 07-audit-checklist.md         # Dual quality audit and 59-rule landing checklist
    ├── 08-refine-playbooks.md        # Transformation playbooks (bolder, quieter, distill, harden...)
    ├── 09-security-and-prelaunch.md  # Pre-launch security rules (API keys, RLS, cookies)
    ├── 10-searchable-design-intelligence.md # Local style database and search.mjs guide
    ├── 11-seo-and-meta.md            # SEO: Title/Description, Open Graph, JSON-LD, sitemap
    ├── 12-forms-and-input.md         # Form engineering: validation timing, autofill, multi-step
    ├── 13-performance-budget.md      # Core Web Vitals budgets, images, fonts, JS limits
    ├── 14-self-verification-loop.md  # Pre-handoff agent self-verification protocol
    ├── 15-i18n-and-rtl.md            # Localization and RTL: lang/dir, logical properties, Intl
    ├── 16-browser-qa.md              # 7-step live browser QA protocol
    ├── 17-measurement.md             # Success metrics, event taxonomy, privacy, A/B loop
    ├── 18-pricing-tables.md          # Pricing tables: source-only numbers rule, Intl
    └── 19-assets-guide.md            # Icons, media, avatars, and CSS background grids
```

Skill scripts:

* `scripts/search.mjs` — Searches local catalogs; `--tokens` outputs OKLCH CSS tokens plus HEX fallbacks.
* `scripts/budget-check.mjs <path>` — Flags `transition: all`, CLS risks, sub-16px inputs, missing focus rings, and `:active` omissions. Exits 1 on errors; `--strict` treats warnings as failures.
* `scripts/test-skill.mjs` — Runs integrity checks against `manifest.json`.
* `scripts/verify-browser/verify-browser.mjs` — Runs Playwright and Axe Core checks across 375/768/1440px.

---

## Collection Sibling Skills

This master skill covers the full lifecycle. 15 focused sibling skills live in `skills/` for narrow tasks:

* **`grill-me`** — Stress-tests raw ideas with structured interviews before prototyping.
* **`intent-pipeline`** — Orchestrates stages from discovery and brief through verification.
* **`design-intelligence`** — Researches styles, OKLCH palettes, typography, icons, and Google Fonts.
* **`frontend-craft`** — Enforces code standards, forms, UI states, and performance budgets.
* **`motion-tactile`** — Governs micro-interaction physics, 20 motion axioms, and animation catalogs.
* **`persuade-landing`** — Structures landing pages, copy, AEO/GEO, and SEO metadata.
* **`operate-app`** — Designs SaaS shells, dense tables, `Cmd+K`, and URL filter sync.
* **`backend-craft`** — Builds PostgreSQL schemas, transactions, idempotency, cursor pagination, and RFC 7807 errors.
* **`asset-pipeline`** — Converts AVIF/WebP assets, enforces byte budgets, and tracks licenses in `assets/manifest.json`.
* **`security-audit`** — Runs pre-launch security checks across 34 rules with Before/After reviews.
* **`debug-triage`** — Isolates root causes, fixes race conditions, and adds regression tests.
* **`code-quality-review`** — Reviews diffs across 5 axes, checks module depth, and enforces TDD.
* **`diagram-architecture`** — Draws system, flow, lifecycle, and tabular ERD diagrams under a 4/10 density budget.
* **`docs-and-mcp`** — Builds MCP servers and handles PDF, DOCX, and XLSX documents reliably.
* **`skill-forge`** — Generates, validates, audits, and optimizes skills across the collection.

---

## Surface Modes

1. **`Persuade`** — Landing and marketing pages. Prove value with live interactive demos and convert visitors.
2. **`Operate`** — Web services, admin panels, CRMs, and SaaS apps. Maximize speed, table density, tabular numerals, and shortcuts.
3. **`Read`** — Documentation, articles, and blogs. Optimize line measure and calm typography for reading.
4. **`Experience`** — Portfolios and creative showcases. Let visuals and smooth motion lead the interface.

---

## Quick Transformation Commands

Invoke any refinement command during a project:
* **`/bolder`** — Increase visual contrast, scale, and typographic impact.
* **`/quieter`** — Reduce visual noise in crowded dashboards.
* **`/distill`** — Cut filler copy and merge redundant sections.
* **`/harden`** — Stress-test layouts against extreme data and offline errors.
* **`/delight`** — Add tactile button feedback and micro-interactions.
* **`/clarify`** — Rewrite microcopy and button labels to ASD-STE100 rules.
* **`/onboard`** — Design first-run guidance and actionable empty states.
* **`/colorize`** — Add targeted status accents without breaking the 60-30-10 rule.
* **`/optimize`** — Eliminate frame drops and lock `aspect-ratio` dimensions.
* **`/audit`** — Run both design ergonomics and security audits.
