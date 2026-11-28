# 01. Dead Code Playbook

Module goal: find everything in the codebase that adds no value. Each candidate class has a check method and a risk level.

Work order: from strongest signal to weakest. Run the auto-scanner (`scripts/dead-scan.mjs`) first, then perform a manual audit using this playbook.

---

## 📁 1. Files and Modules

**Signal:** a file has no incoming imports and is not an entry point.

How to check:

```bash
node skills/code-janitor/scripts/dead-scan.mjs .
# Manual double-check for a specific file:
rg -l "from '.*helpers/legacy'" --glob '!node_modules'
```

Entry points the scanner does not treat as orphans (verify with `--entry` flag):

* `package.json`: `main`, `module`, `bin`, `exports`.
* Test files (`*.test.*`, `*.spec.*`, `__tests__/` directories).
* Tool configs (`*.config.*`, CI workflows, `middleware.*`).

Risk level: **R0** for private modules without incoming links. **R1** for files with a public address (routes, endpoints, pages).

Abandonment signal: `git log --follow -- <file>` shows silence longer than 12 months. Age alone does not prove deadness — it queues the file for review.

---

## 🔤 2. Exports and Symbols

**Signal:** an exported name never appears outside its declaring file.

How to check:

```bash
# All mentions of the symbol across the repo except its declaration
rg -n '\bparseLegacyHeader\b' --glob '!node_modules'
```

Candidate classes:

* Private functions with zero calls (R0).
* Exported library utilities without internal consumers (R1: external consumers may exist).
* Unreferenced types and interfaces (R0 if not part of a public contract).
* Constants read only by deleted code (cascade after deletion).

Pitfall: re-exports (`export * from`) and dynamic `import()` hide consumers. Check them explicitly.

---

## 🧩 3. UI Components

**Signal:** a component is never rendered anywhere.

How to check:

```bash
# Search JSX usage by component name
rg -n '<LegacyBanner[\s/>]' --glob '!node_modules'
```

Check separately:

* Components gated behind a `showLegacy` flag (both sides of a dead flag).
* Unused wrappers around the design system (button wrapper with no consumers).
* Styles and classes used only by a deleted component.

Risk level: **R1**. A component may be used outside the repo (micro-frontends, role-based views).

---

## 🛣️ 4. Routes and APIs

**Signal:** a route is not called by any client and not documented as public.

How to check:

```bash
rg -n "/api/v1/legacy" --glob '!node_modules'
```

Cross-check against:

* Client calls (`fetch`, OpenAPI clients, SDKs).
* API specification and public documentation.
* Ingress rules and web server redirects.

Risk level: **R1** for internal routes, **R2** for public endpoints and webhooks.

---

## 📦 5. Dependencies

**Signal:** a package is listed in `package.json`, but no source file imports it.

How to check:

```bash
node skills/code-janitor/scripts/dead-scan.mjs .   # "Unimported dependencies" section
rg -n "from 'lodash'|require\\('lodash'\\)" --glob '!node_modules'
npm ls <package>
```

Account for exceptions:

* Packages used via config without imports (linters, presets, plugins).
* Peer dependencies and types (`@types/*`).
* Packages invoked from CI and build scripts.

Risk level: **R0** for obviously unused libraries, **R1** for plugins and presets, **R2** for security and build packages.

---

## 🎨 6. CSS, Static Files, and Assets

**Signal:** a class or asset file never appears in markup, styles, or JS.

How to check:

```bash
rg -n '\.btn-legacy' --glob '!node_modules'
rg -ln 'hero-old\.png' --glob '!node_modules'
```

Rules:

* Delete orphaned classes together with their media queries.
* Check Open Graph and preview links: an asset may be used in meta tags.
* Cross-check font files against `@font-face` and typography tokens.

Risk level: **R0** for private classes, **R1** for design-system tokens.

---

## 🧬 7. Duplication and Orphaned Fragments

**Signal:** two or more places implement the same logic in different words.

How to check:

* Symbol search by characteristic names (`formatPrice`, `formatMoney`).
* Structural search: identical call sequences in different functions.
* `rg -n 'JSON.parse(localStorage'` for similar state patterns.

Classification:

* Exact duplicates (copy with minor edits) — collapse first.
* Parallel implementations of one policy (two ways to compute a discount) — R2 zone: the owner decides which is "correct".
* Parallel formatters or date helpers — R1.

---

## 🖨️ 8. Redundant Queries and API Calls

**Signal:** the same data is fetched repeatedly without caching or need.

How to check:

```bash
rg -n 'fetch\\(.*orders' --glob '!node_modules'
```

Look for:

* Sequential waterfalls where data can be fetched once.
* Repeated requests under the same key in one render or handler.
* "Consolation" queries: the result is ignored or overwritten.
* Full table scans where specific columns and a few rows suffice (see `backend-craft`).

Risk level: **R1**. Verify that a repeated request does not compensate for a missing upstream cache.

Detailed methodology is in [04-redundancy-sweeper.md](04-redundancy-sweeper.md).

---

## ✅ Inventory Checklist

1. `dead-scan.mjs` run saved to the report.
2. Layer and R-level assigned to each candidate.
3. External consumers checked (routes, public packages, webhooks).
4. Deletion cascades checked (deletions expose dead tails).
5. List ordered by: files → exports → dependencies → duplication.
