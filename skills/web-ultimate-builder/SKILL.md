---
name: web-ultimate-builder
version: 2.2.0
description: >-
  Full-cycle web engineering skill for landing pages, web services, SaaS dashboards,
  and interactive web apps under the Craft Floor standard. Synthesizes visual design,
  ergonomics, micro-interactions, prose discipline, and layout or accessibility audits
  via budget-check.mjs. Do not run standalone if docs/plans/<slug>/ exists; invoke
  through intent-pipeline.
---

# Web Ultimate Builder: Full-Cycle Web Engineering Skill

This skill sets measurable quality gates for web products:
* **Engineering budget:** 0 errors in `budget-check.mjs` (no layout animations, 16px+ input fonts, visible focus rings).
* **Performance and layout:** `CLS = 0` (explicit `aspect-ratio` on media), `LCP < 2.5s`, and semantic HTML5.
* **WCAG AA accessibility:** 4.5:1 text contrast, accessible labels on icon buttons, and 0ms keyboard actions.
* **Code completeness:** 0 `` `// TODO` `` stubs, 0 fake numbers, and 6 UI states (`Loading`, `Empty`, `Error`, `Success`, `Partial/Stale`, `No-Permission 403`).

---

## Anti-Manifesto: What This Skill Never Generates ("AI Slop")

Default AI-generated sites reveal themselves through six patterns:
1. Decorative blurred blobs (`blur-3xl`) and generic purple gradients.
   * **Instead:** Avoid decorative blurred backgrounds and random gradients. Pick colors only from the active palette.
   * **Why:** Blurred blobs waste GPU cycles and hide weak layouts.
2. Centered three-line headlines with sparkle icons (`✨ AI-Powered Solution`).
   * **Instead:** Build an asymmetric hero using `[Outcome] + [Timeframe] + [Without Pain]` plus a live demo.
   * **Why:** Sparkle badges and centered clichés trigger banner blindness.
3. Three identical cards with abstract icons inside tinted squares.
   * **Instead:** Design an asymmetric Bento Grid with live interactive product fragments.
   * **Why:** Identical empty cards signal a generic template with no real product.
4. Padded marketing prose (`` `In today's fast-paced world...` ``).
   * **Instead:** Follow ASD-STE100 rules (max 20 words per sentence, verified facts only).
   * **Why:** Empty clichés lower conversion and frustrate readers.
5. Fake or static screenshots instead of live interactive UI.
   * **Instead:** Render real HTML/CSS components powered by realistic data.
   * **Why:** Live UI lets you verify ergonomics, contrast, and responsiveness.
6. Missing UI states such as loading skeletons, empty screens, and error recovery.
   * **Instead:** Build 4 base states (`Loading`, `Empty`, `Error`, `Success`) and 2 SaaS states (`Partial/Stale`, `No-Permission 403`).
   * **Why:** Blank screens during network failures confuse users and operators.

**Core rule:** Every design choice must serve a real function and reflect the physical reality of the product.

---

## Master Orchestrator and Phase Mapping

`intent-pipeline` owns the end-to-end flow from idea to release. `web-ultimate-builder` acts as the build engine in stages 5 and 6:

| Pipeline Stage | Owner | Builder Phases |
|---|---|---|
| 0–4 (Discovery, Brief, Spec, Plan) | `intent-pipeline` + `grill-me` | — |
| 5 Build | `web-ultimate-builder` | Phases 2–4 (shell, build, polish) |
| 6 Measure | `intent-pipeline` | Phase 5 (check), `verify` |

If `docs/plans/<slug>/` exists, do not run standalone. Invoke this skill only through `intent-pipeline`.

---

## Agent and Interface Copy Standards (ASD-STE100 Protocol)

Follow these 7 ASD-STE100 rules for agent messages and interface copy:
1. **Use active voice.** Name the actor in every sentence ("I created the component", "Users click the button").
2. **Cap sentences at 20 words.** Keep every sentence or instruction within 20 words.
3. **Put one action per sentence.** Split multi-step chains into separate sentences.
4. **Keep terms consistent.** Use one name for each concept. Never swap synonyms.
5. **Avoid idioms and jargon.** Write direct, exact, and neutral statements.
6. **Limit noun clusters to 3 words.** Break up long noun chains.
7. **Place conditions before actions.** Start with the condition ("If data fails to load, click Retry.").

---

## Surface Modes

The user goal on each page determines the surface mode:

| Mode | Page Type | Interface Goal | Design Rule |
| :--- | :--- | :--- | :--- |
| **`Persuade`** | Landing pages, promo, marketing, pricing | Earn attention, resolve skepticism, convert | Bold type, live product demos, social proof, Bento Grid |
| **`Operate`** | SaaS, dashboards, CRM, settings, tables | Finish work fast and accurately | Zero visual noise, dense tables, shortcuts, clear forms |
| **`Read`** | Documentation, blogs, changelogs | Support comfortable deep reading | Steady vertical rhythm, readable scale, 65–75 char lines |
| **`Experience`** | Portfolios, art projects, showcases | Immerse users in the work itself | Minimal chrome, full-bleed visuals, smooth interactions |

---

## Slash Commands and Chat Prompts

If your environment lacks slash commands, use the chat prompt equivalents (see `references/08-refine-playbooks.md`):

| Slash Command | Chat Prompt | What It Does |
| :--- | :--- | :--- |
| **`/bolder`** | "Make the design bolder and higher contrast" | Scales headings up 30%, deepens backgrounds, adds asymmetry |
| **`/quieter`** | "Calm the UI and reduce visual noise" | Drops extra borders, shifts secondary icons to monochrome |
| **`/distill`** | "Simplify the page and cut filler" | Merges duplicate sections, removes decorative icons, trims copy |
| **`/harden`** | "Stress-test against worst-case data" | Tests 80+ char names, `0.00 RUB` balances, offline errors |
| **`/delight`** | "Add tactile feedback and polish" | Adds `:active:scale-[0.97]` on CTAs and animated counters |
| **`/clarify`** | "Rewrite copy to ASD-STE100 standards" | Rewrites buttons to Verb + Object and removes passive voice |
| **`/audit`** | "Run the dual quality audit" | Runs `budget-check.mjs` and the security check |
| **`/qa`** | "Run live browser QA" | Executes the 7 browser checks in module 16 (375/768/1440px) |
| **`/measure`** | "Define success metrics and event schema" | Creates an `object_action` event taxonomy per module 17 |

---

## 6-Phase Workflow (Phases 0–5)

```
[Phase 0: Brief Discovery] ──> [Phase 1: Brief & Archetype] ──> [Phase 2: Structure & Clean Copy]
                                                                        │
                                                                        ▼
[Phase 4: Quality Audit, QA & Polish] <── [Phase 3: Engineering Build (Craft Floor)]
                                                                        │
                                                                        ▼
                                         [Phase 5: Post-Release Measurement → /distill & /bolder]
```

### Phase 0: Brief Discovery (`grill-me`, `intent-pipeline`)
* If the brief lacks audience, goal, success metrics, or pricing sources, run `grill-me` or `intent-pipeline` first.
* Phase 0 outputs: page goal, surface mode (`Persuade`/`Operate`/`Read`/`Experience`), success metric, and verified fact/price sources (see module 18).

### Phase 1: Brief and Archetype (`references/01-archetypes-and-style.md`)
* Identify the physical essence of the product and its measurable benefit.
* Lock one design archetype: *Swiss Minimalist*, *Modern Editorial*, *High-Density Technical*, or *Tactile Physical*.
* Apply the 60-30-10 color rule (background, surfaces/text, one action accent).

### Phase 2: Semantic Structure and Copy (`references/02`, `03`, `04`)
* **For `Persuade`:** Build the 8-step landing flow (Hero with live demo -> Trust proof -> Bento Grid -> Pricing -> FAQ).
* **For `Operate`:** Build the app shell (Sidebar + `Cmd+K` + dense tabular-nums table + 6 UI states).
* **Remove AI clichés:** Cut phrases like `` `in today's world` `` and `` `not just X, but Y` ``. Write offers as `[Outcome] + [Timeframe] + [Without Pain]`.

### Phase 3: Engineering Build (The Craft Floor — `references/06`)
* **Finish the job:** Allow zero `` `// TODO` `` stubs, half-built states, or fake data.
* **Semantics and A11y:** Add keyboard focus rings (`focus-visible:ring-2`), `sr-only` labels on icons, and HTML5 landmarks.
* **Responsiveness (375px / 768px / 1440px):** Set `overflow-x: clip`, 44x44px touch targets, and 16px+ input fonts (prevents iOS zoom).

### Phase 4: Physics, Tactility, and Audit (`references/05`, `07`, `09`)
* **Motion physics:** Ban `transition: all`. List properties explicitly. Never animate layout properties (`width`, `height`, `top`, `left`, `margin`, `padding`).
* **Allowed transitions:** Animate color properties (`color`, `background-color`, `border-color`, `box-shadow`) and composited properties (`transform`, `opacity`).
* **Interaction speed:** Open keyboard actions in 0ms. Animate popovers from `scale(0.95)`, not zero. Compress primary CTAs with `:active:scale-[0.97]`.
* **Quality and security audit:** Pass the 16 design checks and 34 security rules (RLS, API keys, cookies, headers) before delivery.
* **Static budget gate:** Run `node scripts/budget-check.mjs <path>` to catch layout animations, sub-16px inputs, missing focus rings, and clichés.
* **Live browser QA:** Run the 7-step browser check (console errors, click flows, 375/768/1440px viewports, LCP/CLS — see `references/16-browser-qa.md`).
* **Screenshot critique:** Inspect `.verify/screens/*.png` (375px, 768px, 1440px), name 3 concrete defects, and fix them before finishing.

## Definition of Done

Never report completion until every condition holds:
1. `npm run verify` exits with code 0 and you attach `.verify/report.json`.
2. You list every remaining warning and explain why it stays.
3. If a check fails, fix the root cause instead of editing `budget-check.mjs` or adding unjustified `budget-ignore` comments.

---

### Phase 5: Post-Release Measurement (`references/17-measurement.md`)
* Define success metrics in Phase 0 and track events via an `object_action` data layer.
* After release, feed live analytics into `/distill`, `/bolder`, and `/clarify` instead of guessing.

---

## References Index

Consult the 19 focused knowledge modules during execution:
* [01-archetypes-and-style.md](references/01-archetypes-and-style.md) — 4 design archetypes, font pairings, token systems, and anti-slop rules.
* [02-landing-pages.md](references/02-landing-pages.md) — 8-step landing architecture, Hero patterns, Bento Grid, and pricing.
* [03-web-services-ux.md](references/03-web-services-ux.md) — SaaS ergonomics, dashboards, aligned data tables, forms, and 6 UI states.
* [04-copywriting-engine.md](references/04-copywriting-engine.md) — Anti-slop cleanup, sentence rhythm, value formulas, and microcopy.
* [05-motion-and-polish.md](references/05-motion-and-polish.md) — Motion physics, action-frequency audit, composited properties, and springs.
* [06-code-quality-and-stack.md](references/06-code-quality-and-stack.md) — Code standards, Craft Floor quality bar, WCAG AA accessibility, and mobile-first hygiene.
* [07-audit-checklist.md](references/07-audit-checklist.md) — Dual quality audit (16 design items, 34 security rules, 59 landing checks) and Before/After format.
* [08-refine-playbooks.md](references/08-refine-playbooks.md) — Refinement playbooks: `bolder`, `quieter`, `distill`, `harden`, `delight`, and `clarify`.
* [09-security-and-prelaunch.md](references/09-security-and-prelaunch.md) — 27 pre-launch security rules covering API keys, RLS, cookies, and injection defense.
* [10-searchable-design-intelligence.md](references/10-searchable-design-intelligence.md) — Local design intelligence database (90 styles, 190+ palettes, charts) queried via `scripts/search.mjs`.
* [11-seo-and-meta.md](references/11-seo-and-meta.md) — SEO and metadata: Title/Description, Open Graph, JSON-LD, sitemap, `robots.txt`, and canonicals.
* [12-forms-and-input.md](references/12-forms-and-input.md) — Form engineering: field anatomy, blur validation timing, autofill, and multi-step flows.
* [13-performance-budget.md](references/13-performance-budget.md) — Performance budgets: Core Web Vitals, images, fonts, JS limits, and network caching.
* [14-self-verification-loop.md](references/14-self-verification-loop.md) — Self-verification protocol: static, browser, metrics, and security passes before handoff.
* [15-i18n-and-rtl.md](references/15-i18n-and-rtl.md) — Localization: `lang`/`dir`, logical CSS properties, `Intl` formatting, and RTL testing.
* [16-browser-qa.md](references/16-browser-qa.md) — Live browser QA: console logs, click flows, viewports, keyboard navigation, and slow networks.
* [17-measurement.md](references/17-measurement.md) — Post-release measurement: success metrics, event taxonomy, privacy compliance, and A/B loops.
* [18-pricing-tables.md](references/18-pricing-tables.md) — Grounded pricing tables: source-only numbers rule, plan anatomy, and `Intl` formatting.
* [19-assets-guide.md](references/19-assets-guide.md) — Assets guide: Lucide/Phosphor icons, Unsplash CDN patterns, DiceBear avatars, and CSS grids.

---

## Collection Map

This skill acts as the full-cycle master pipeline. 15 focused sibling skills live in `skills/`. Load a narrow skill when a task targets one domain:

| Master Pipeline Phase | Focused Skill | Scope |
| :--- | :--- | :--- |
| Full-Cycle Master (Phases 0–5) | `web-ultimate-builder` | End-to-end web builds: archetypes, copy, Craft Floor, motion, and audits |
| Brief Discovery (Phase 0) | `grill-me` | Structured interview to resolve missing brief answers |
| Brief Discovery (Phase 0) | `intent-pipeline` | User intent extraction and stage orchestration |
| Design Research (Phase 1) | `design-intelligence` | Archetypes, palettes, typography, icons, fonts, and search engine |
| Engineering Build (Phase 3) | `frontend-craft` | Code floor, forms, UI states, performance budgets, and self-checks |
| Physics and Tactility (Phase 4) | `motion-tactile` | 20 motion axioms, animation catalog, and motion tokens |
| Landing and Copy (Extended Phases 1–2) | `persuade-landing` | Landing page architecture, copy engine, and SEO metadata |
| SaaS and Dashboards (Extended Phases 2–3) | `operate-app` | App shell, dense tables, `Cmd+K`, and 6 UI states |
| Backend and Data (Phase 3) | `backend-craft` | Idempotency, transactions, cursor pagination, DB schemas, and RFC 7807 |
| Media Optimization (Phase 3) | `asset-pipeline` | AVIF/WebP conversion (480/960/1600px), licenses, and byte budgets |
| Audit (Phase 4) | `security-audit` | 34 pre-launch security rules, dual audit, and review format |
| Debugging and Triage (Phases 3–4) | `debug-triage` | Root-cause analysis, race isolation, and regression tests |
| Code Review (Phase 4) | `code-quality-review` | Deep modules, 5-axis diff review, refactoring, and TDD |
| Diagrams and ERDs (Phase 2) | `diagram-architecture` | System, flow, and ERD diagrams within a 4/10 density budget |
| Documents and MCP (Integrations) | `docs-and-mcp` | TypeScript/Python MCP servers plus PDF, DOCX, and XLSX workflows |
| Collection Meta-Layer | `skill-forge` | Skill anatomy, validator, generator, token savings, and canonical search |

### Pipeline Role: Execution Engine vs Master Orchestrator

* `intent-pipeline` acts as the **Master Orchestrator** across all 7 product stages from idea to release.
* `web-ultimate-builder` acts as the **Execution Engine** during stages 5 and 6 of `intent-pipeline`.

| Builder Phase | Intent-Pipeline Stage | Output Artifact |
| :--- | :--- | :--- |
| **Phase 0: Discovery** | Stage 0 (Route) + Stage 1 (Interview) | `BRIEF.md` with audience and decisions |
| **Phase 1: Style** | Stage 2 (Prototype) | `PROTO-*.html` and design archetype |
| **Phase 2: Structure** | Stage 3 (Spec) + Stage 4 (Slice Plan) | `SPEC.md` and `TICKETS.md` |
| **Phase 3: Craft Floor** | Stage 5 (Build Slices) | Component and API implementation |
| **Phase 4: Polish** | Stage 5 (Verify Slices) | 0 `budget-check` errors, UI and security audits |
| **Phase 5: Measurement** | Stage 6 (Measure) | Success metrics, event schema, and A/B loop |

Routing rule: if a task spans two or more phases, run this master skill end to end. If a task is narrow (only palette, forms, or security audit), invoke the matching focused skill.
