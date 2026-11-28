<div align="center">

# Agent Skills

**Deterministic skills, offline design catalogs, and executable verification gates for AI coding agents.**

![Skills](https://img.shields.io/badge/skills-16_modular-111827?style=flat-square)
![Catalogs](https://img.shields.io/badge/offline_data-3%2C113_rows-0f766e?style=flat-square)
![Verify Gate](https://img.shields.io/badge/verify_pipeline-13_steps-1d4ed8?style=flat-square)
![Node](https://img.shields.io/badge/node-%3E%3D22.18-166534?style=flat-square)
![Zero Root Deps](https://img.shields.io/badge/root_deps-zero-374151?style=flat-square)
[![License: MIT](https://img.shields.io/badge/license-MIT-2563eb?style=flat-square)](LICENSE)

<p>
  <a href="#why-guardrails">Why Guardrails</a> ·
  <a href="#how-the-pipeline-chains">Pipeline</a> ·
  <a href="#quick-start">Quick Start</a> ·
  <a href="#skill-catalog">Skill Catalog</a> ·
  <a href="#built-in-cli-tools">CLI Tools</a> ·
  <a href="#measured-benchmarks">Benchmarks</a> ·
  <a href="#authoring-new-skills">Authoring</a>
</p>

</div>

Most skill packs store static prose files.
Agents read them once, drift under load, and produce generic output.
This collection pairs compact skill routers with offline CSV catalogs, linters, and verification scripts.

---

## Why Guardrails

Each skill pairs clear rules with automated local checks.

| Failure without guardrails | What this repository enforces instead | Verified mechanism |
| :--- | :--- | :--- |
| Generic fonts, purple gradients, low contrast | Offline search across 192 palettes and 1,934 fonts | [`search.mjs`](skills/design-intelligence/scripts/search.mjs) and [`contrast.mjs`](scripts/contrast.mjs) |
| Full prompt dumps overflowing the context window | Progressive disclosure loads 3.8%–5.0% per task | [`measure-tokens.mjs`](benchmarks/measure-tokens.mjs) |
| Hidden `TODO` stubs, missing RLS, unsafe SQL | Static checks block leaks, `FLOAT` money, empty `catch` | [`budget-check.mjs`](skills/web-ultimate-builder/scripts/budget-check.mjs) and [`backend-check.mjs`](skills/backend-craft/scripts/backend-check.mjs) |
| Missing mobile targets and weak contrast | Geometry rules check `44x44px` zones and nested radii | [`live-dom-audit.mjs`](skills/skill-forge/scripts/live-dom-audit.mjs) and [`verify-browser`](skills/web-ultimate-builder/scripts/verify-browser/) |
| Overlapping triggers and bloated marketing prose | Jaccard overlap checks and strict 20-word prose rules | [`validate.mjs`](skills/skill-forge/scripts/validate.mjs) and [`prose-check.mjs`](skills/skill-forge/scripts/prose-check.mjs) |

---

## How the Pipeline Chains

Skills activate sequentially from discovery through shipping.
Each stage produces a verifiable artifact for the next stage.

```mermaid
flowchart LR
    P1["1. Discover and Plan"] --> P2["2. Design and UI"]
    P1 --> P3["3. Backend and Docs"]
    P2 --> P3
    P2 --> P4["4. Verify and Ship"]
    P3 --> P4
```

1. **Discover and Plan** — Turn vague requests into `BRIEF.md`, `SPEC.md`, `TICKETS.md`, and clean architecture diagrams.
2. **Design and UI** — Select palettes, fonts, tactile physics, landing persuasion, dashboard tables, and AVIF media assets.
3. **Backend and Docs** — Define transactional Postgres schemas, idempotent endpoints, MCP servers, and Office document pipelines.
4. **Verify and Ship** — Run root-cause debug triage, five-axis review, 34-rule security checks, and skill validation.

---

## Quick Start

All root verification tools run directly on **Node.js `>= 22.18`** with zero external packages.

### 1. Clone the collection

```bash
git clone https://github.com/scennen/agent-skills.git
cd agent-skills
```

### 2. Copy skills into your coding agent

<details>
<summary><strong>Antigravity</strong> (<code>~/.gemini/config/skills/</code>)</summary>

Copy all 16 skills or a single module into your global Antigravity folder.

```bash
# macOS / Linux — install all skills
mkdir -p ~/.gemini/config/skills
cp -r skills/* ~/.gemini/config/skills/

# macOS / Linux — install one orchestrator skill
cp -r skills/web-ultimate-builder ~/.gemini/config/skills/web-ultimate-builder
```

```powershell
# Windows PowerShell — install all skills
New-Item -ItemType Directory -Force "$env:USERPROFILE\.gemini\config\skills" | Out-Null
Copy-Item -Recurse -Force "skills\*" "$env:USERPROFILE\.gemini\config\skills\"

# Windows PowerShell — install one orchestrator skill
Copy-Item -Recurse -Force "skills\web-ultimate-builder" "$env:USERPROFILE\.gemini\config\skills\web-ultimate-builder"
```

</details>

<details>
<summary><strong>Claude Code</strong> (<code>~/.claude/skills/</code> or project-local)</summary>

Place skills inside your user directory or current repository `.claude/skills/` folder.

```bash
# Global install (macOS / Linux)
mkdir -p ~/.claude/skills
cp -r skills/* ~/.claude/skills/

# Project-local install
mkdir -p /path/to/your-project/.claude/skills
cp -r skills/* /path/to/your-project/.claude/skills/
```

```powershell
# Windows PowerShell — global install
New-Item -ItemType Directory -Force "$env:USERPROFILE\.claude\skills" | Out-Null
Copy-Item -Recurse -Force "skills\*" "$env:USERPROFILE\.claude\skills\"
```

</details>

<details>
<summary><strong>Codex, Cursor, Gemini CLI, and cross-agent workspaces</strong></summary>

Copy the skills folder into the shared `.agents/skills/` or `.agent/skills/` path.

```bash
# Cross-agent workspace install (Codex / Cursor / Gemini CLI)
mkdir -p /path/to/your-project/.agents/skills
cp -r skills/* /path/to/your-project/.agents/skills/
```

```powershell
# Windows PowerShell — project workspace install
New-Item -ItemType Directory -Force "C:\path\to\your-project\.agents\skills" | Out-Null
Copy-Item -Recurse -Force "skills\*" "C:\path\to\your-project\.agents\skills\"
```

</details>

### 3. Verify collection integrity locally

```bash
npm run validate   # Check manifests, frontmatter, CSV schemas, links, and trigger overlap
npm run ci         # Run validation, fixtures, unit tests, contrast math, and 96 trigger evals
npm run verify     # Execute the complete 13-step verification pipeline
```

---

## Skill Catalog

The repository contains **16 modular skills** organized into four engineering stages.

### Stage 1 · Discovery, Planning, and Architecture

| Skill | Responsibility | Primary Artifact or Tool |
| :--- | :--- | :--- |
| [**`grill-me`**](skills/grill-me/) | Runs structured adversarial interviews before writing code | Round trees and confirmed `BRIEF.md` |
| [**`intent-pipeline`**](skills/intent-pipeline/) | Drives seven stages from raw brief to vertical slices | [`gate.mjs`](skills/intent-pipeline/scripts/gate.mjs) |
| [**`diagram-architecture`**](skills/diagram-architecture/) | Draws clear topologies, flowcharts, and FK-indexed ERDs | 9 semantic patterns and density caps |

### Stage 2 · Visual Design, Frontend, and Media

| Skill | Responsibility | Primary Artifact or Tool |
| :--- | :--- | :--- |
| [**`web-ultimate-builder`**](skills/web-ultimate-builder/) | Orchestrates end-to-end delivery for landings and SaaS UIs | [`budget-check.mjs`](skills/web-ultimate-builder/scripts/budget-check.mjs) and [`verify-browser`](skills/web-ultimate-builder/scripts/verify-browser/) |
| [**`design-intelligence`**](skills/design-intelligence/) | Picks UI archetypes, OKLCH palettes, and Cyrillic pairings | [`search.mjs`](skills/design-intelligence/scripts/search.mjs) across 5 catalogs |
| [**`frontend-craft`**](skills/frontend-craft/) | Enforces six UI states, accessible forms, and performance rules | 44 React rules and 119 UX guidelines |
| [**`motion-tactile`**](skills/motion-tactile/) | Controls compositor motion, springs, and `44x44px` touch hits | CSS motion tokens and 17 motion laws |
| [**`persuade-landing`**](skills/persuade-landing/) | Structures editorial offers, proof blocks, and Open Graph tags | Honest `[CLARIFY: ...]` claim discipline |
| [**`operate-app`**](skills/operate-app/) | Builds dense tables, `Cmd+K` palettes, and URL-synced filters | 32 app patterns and 25 chart rules |
| [**`asset-pipeline`**](skills/asset-pipeline/) | Compresses responsive AVIF/WebP images and checks licenses | [`assets.mjs`](skills/asset-pipeline/scripts/assets.mjs) (`sharp`) |

### Stage 3 · Backend and Tool Integrations

| Skill | Responsibility | Primary Artifact or Tool |
| :--- | :--- | :--- |
| [**`backend-craft`**](skills/backend-craft/) | Designs RLS schemas, transactions, idempotency, and RFC 7807 | [`backend-check.mjs`](skills/backend-craft/scripts/backend-check.mjs) and [`db-audit.sql`](skills/backend-craft/scripts/db-audit.sql) |
| [**`docs-and-mcp`**](skills/docs-and-mcp/) | Builds paginated MCP servers and verified Office exports | LibreOffice and `pdftoppm` render checks |

### Stage 4 · Debugging, Review, Security, and Authoring

| Skill | Responsibility | Primary Artifact or Tool |
| :--- | :--- | :--- |
| [**`debug-triage`**](skills/debug-triage/) | Localizes failures from stack traces before making edits | RED-GREEN regression guard template |
| [**`code-quality-review`**](skills/code-quality-review/) | Reviews diffs with callers across five engineering axes | Deep-module and test-value checklists |
| [**`security-audit`**](skills/security-audit/) | Blocks release on secret leaks, missing RLS, and unsafe input | [`check.mjs`](skills/security-audit/scripts/check.mjs) with 34 security rules |
| [**`skill-forge`**](skills/skill-forge/) | Scaffolds, validates, lints, and benchmarks skills in this repo | [`verify.mjs`](skills/skill-forge/scripts/verify.mjs) and [`validate.mjs`](skills/skill-forge/scripts/validate.mjs) |

---

## Built-In CLI Tools

You can run every verification tool standalone against your own projects.

### Offline Design & Schema Search

Query 17 unique CSV catalogs (**3,113 curated rows**) with zero network calls:

```bash
# Full design direction: archetype, OKLCH palette, font pair, charts, UX rules
npm run search -- "fintech dashboard" --design-system

# Emit ready CSS tokens in OKLCH with WCAG AA contrast and sRGB fallback
npm run search -- "b2b saas" --tokens --lang ru

# Generate a starter RLS PostgreSQL policy from schema-archetypes.csv
npm run search -- "multi tenant saas" --schema

# Query a single catalog with seeded diverse alternatives
npm run search -- "editorial minimal" --domain style --diverse
```

### Static Gates, Security, and Prose Linting

Run targeted static gates on generated apps, plans, or SQL migrations:

```bash
# CSS motion rules, image attributes, TODO stubs, and banned copy phrases
npm run verify:static

# Strict pre-release mode (blocks unresolved [CLARIFY] or [УТОЧНИТЬ] markers)
node skills/web-ultimate-builder/scripts/budget-check.mjs starters/static-starter --release --strict

# OKLCH relative luminance contrast verifier (minimum 4.5:1 WCAG AA)
npm run contrast

# Live HTML geometry audit (overflow at 375px, 44px touch targets, radius math)
npm run live-dom -- skills/web-ultimate-builder/examples/saas-dashboard.html

# Backend SQL and API static audit (per-table RLS, SQLi interpolation, empty catch)
npm run backend-check -- skills/backend-craft/templates

# 34-rule security gate (AWS, Anthropic, GitHub, Stripe keys, Supabase service roles)
npm run security

# Stage gate verification for BRIEF.md, SPEC.md, and TICKETS.md
npm run gate -- 1 docs/plans/example-feature

# Strict ASD-STE100 sentence length and anti-slop prose check
npm run prose -- AGENTS.md --strict
```

### Optional Isolated Subpackages & Starters

Two optional tools isolate external packages (`playwright` or `sharp`) inside nested `package.json` directories.
This layout keeps the repository root dependency-free.

- **Real Browser Audit (`verify-browser`):** Runs Playwright Chromium plus `@axe-core/playwright` WCAG 2.2 AA scans at `375px`, `768px`, and `1440px`. It also checks CLS, LCP, console errors, and HTTP failures. Install inside [`skills/web-ultimate-builder/scripts/verify-browser/`](skills/web-ultimate-builder/scripts/verify-browser/) before calling `npm run verify:browser`.
- **Media Compression (`asset-pipeline`):** Generates `480px`, `960px`, and `1600px` AVIF/WebP variants and checks [`assets/manifest.json`](skills/asset-pipeline/) attribution. Install inside [`skills/asset-pipeline/`](skills/asset-pipeline/) before running `node skills/asset-pipeline/scripts/assets.mjs`.
- **Starter Repositories:** [`starters/static-starter/`](starters/static-starter/) ships semantic HTML5 + OKLCH tokens. [`starters/app-starter/`](starters/app-starter/) provides a React 18 + TypeScript SaaS dashboard with `Cmd+K`, loading skeletons, empty states, and cursor pagination.
- **Evaluation Briefs:** [`benchmarks/golden-briefs/`](benchmarks/golden-briefs/) holds 10 realistic product briefs for repeatable end-to-end testing.

---

## Measured Benchmarks

All measurements below come directly from running the scripts in this repository.

### Progressive Disclosure Token Economy

Loading only workflow-relevant `SKILL.md` routers keeps most of a `128k` context window open for application code.

| Workflow Scenario | Active Skills Loaded | Est. Tokens | Share of 128k Window |
| :--- | :--- | ---: | ---: |
| **Marketing Landing Page** | `persuade-landing`, `design-intelligence`, `motion-tactile` | 4,866 | 3.80% |
| **Full-Stack SaaS App** | `operate-app`, `frontend-craft`, `backend-craft`, `security-audit` | 5,145 | 4.02% |
| **Brownfield Vertical Slice** | `intent-pipeline`, `backend-craft`, `frontend-craft`, `code-quality-review` | 6,369 | 4.98% |
| **Monolithic Load (Baseline)** | All 16 `SKILL.md` files loaded together | 23,139 | 18.08% |

### Verification and Trigger Coverage

- **Trigger Accuracy (`node evals/run.mjs`):** `96 / 96` tests pass (`100%`) across positive and negative prompts for all 16 skills.
- **Unified Verify Pipeline (`npm run verify`):** 13 sequential checks pass cleanly across structure, fixtures, unit tests (`node --test`), contrast, budgets, SQL, prose, and security.
- **Deduplicated Offline Knowledge Base:** 17 unique CSV catalogs containing **3,113 rows** (including 1,934 Google Fonts, 192 color palettes, 192 reasoning rules, and 119 UX guidelines).

Reproduce every figure locally with two commands:

```bash
npm run tokens
npm run ci && npm run verify
```

---

## Authoring New Skills

Scaffold a compliant skill, test its triggers, and synchronize shared helpers across the repository:

```bash
# 1. Create a new skill directory with valid frontmatter and README
npm run new-skill -- my-skill --description "Describe scope, rules, and concrete triggers in 40+ characters"

# 2. Register triggers in evals/triggers.json and test routing accuracy
npm run eval -- --all

# 3. Sync shared search scripts and canonical CSV catalogs
npm run sync-data

# 4. Run full collection validation
npm run validate
```

Read [AGENTS.md](AGENTS.md) for prose, design, optical geometry, and security rules.
Read [CONTRIBUTING.md](CONTRIBUTING.md) for pull request quality gates and commit format.
See [CHANGELOG.md](CHANGELOG.md) for release history.

---

## License

Released under the [MIT License](LICENSE).
