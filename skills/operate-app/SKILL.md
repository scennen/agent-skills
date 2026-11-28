---
name: operate-app
version: 1.0.0
description: >-
  Designs dense operational SaaS workspaces, admin consoles, CRMs, and
  analytical dashboards. Enforces tabular-nums alignment, URL query-param
  filter synchronization, layout-independent Cmd+K command palettes via
  event.code, bulk row selection bars, 6 service states, and keyboard-first
  workflows. Trigger on: design a SaaS dashboard, build a data table, add
  Cmd+K palette, sync filters with URL.
---

# Operate App: SaaS, Dashboards, and Operational Interfaces

This skill optimizes operational screen ergonomics. It does not design marketing landing pages or promotional copy.

It builds dense workspaces for operators, analysts, managers, and engineers.

---

## 🚫 Anti-Manifesto (Forbidden Patterns)

1. ❌ Placing decorative blur glow orbs behind workspace screens.
   * **Instead:** Use neutral backgrounds with crisp 10–15% opacity borders.
   * **Why:** Operational screens remove visual noise so users focus on live data.

2. ❌ Using proportional jittering numerals inside data tables.
   * **Instead:** Apply `font-variant-numeric: tabular-nums` or `font-mono` across numeric columns.
   * **Why:** Proportional glyphs shift horizontally whenever table values update.

3. ❌ Showing table totals that disagree with summary cards.
   * **Instead:** Derive summary KPI totals directly from the active dataset.
   * **Why:** Arithmetic discrepancies destroy operator confidence in system calculations.

4. ❌ Omitting loading, empty, error, or permission-denied states.
   * **Instead:** Implement all 6 states (`Loading`, `Empty`, `Error`, `Success`, `Partial/Stale`, and `No-Permission 403`).
   * **Why:** Blank screens during errors or missing permissions strand the operator.

5. ❌ Animating keyboard commands.
   * **Instead:** Open command palettes and dialogs in 0ms with zero transition delay.
   * **Why:** Artificial motion delays make daily keyboard tools feel sluggish.

6. ❌ Leaving tiny desktop targets unadapted on touch devices.
   * **Instead:** Expand interactive controls to 44x44px inside `@media (pointer: coarse)`.
   * **Why:** Dense desktop rows cause frequent mis-taps on tablets and phones.

7. ❌ Binding shortcuts to `event.key` or `metaKey` alone.
   * **Instead:** Match `event.code === 'KeyK'` with `(event.metaKey || event.ctrlKey)`.
   * **Why:** Windows lacks `Cmd`, and Cyrillic keyboard layouts emit `'л'` instead of `'k'` for `event.key`.

**Skill Law:** An operational interface saves seconds on every click and keystroke.

---

## 🧭 Skill Navigator

| Task | Resource |
| :--- | :--- |
| Workspace anatomy, sidebar, density, `Cmd+K` bar, and 6 UI states | [01-saas-layouts-and-density.md](references/01-saas-layouts-and-density.md) |
| Column alignment, tabular numerals, bulk actions, and URL sync | [02-data-tables-and-actions.md](references/02-data-tables-and-actions.md) |
| Mobile and desktop product UX rules catalog | `data/app-interface.csv` |
| Data visualization and chart selection catalog | `data/charts.csv` |

---

## 🔎 Search Product UX Rules (`data/`)

Use the local search CLI to look up verified workspace patterns:

```bash
node scripts/search.mjs "table action bulk" --domain app
node scripts/search.mjs "empty state action" --domain app
```

---

## ⚙️ 4 Workspace Construction Rules

1. **Shell and adaptive density:**
   - Pin a sidebar with a `Cmd+B` / `Ctrl+B` collapse shortcut.
   - Keep compact 32–36px rows under `@media (pointer: fine)` and expand targets to 44x44px under `@media (pointer: coarse)`.
   - Place breadcrumb trails directly above the page heading for instant orientation.

2. **Data density and tables:**
   - Align text columns left and numeric or currency columns right.
   - Apply monospace fonts or `tabular-nums` on every counter and financial figure.
   - Format all dates and currencies with standard `Intl` APIs.

3. **Six required states:**
   - During `Loading`, render skeletons matching final table geometry.
   - During `Empty`, explain why no rows match and offer a primary creation action.
   - During `Error`, state the failure cause and include a `Retry` button.
   - During `Partial / Stale` background refresh, dim existing rows (`opacity: 0.75`) instead of wiping the screen.
   - During `No Permission` (`403`), state the required role and show a `Request access` button.

4. **Cross-platform keyboard hygiene:**
   - Listen to `event.code === 'KeyK'` with `(event.metaKey || event.ctrlKey)`.
   - Bind `Escape` to close dialogs and clear active selections.
   - Bind `Enter` to confirm the focused item.
   - Keep focus rings clearly visible with `focus-visible:ring-2`.

---

## 🔗 URL State and Draft Protection Law

1. **Keep the URL as the single source of truth for tables:**
   - Sync search (`?q=`), filters (`?status=`), sorting (`?sort=`), and pagination (`?cursor=`) with `window.location.search`.
   - Never store active table filters solely inside local component `useState`.
   - Reloading or sharing the URL must restore the exact filtered view.

2. **Protect unsaved multi-field forms:**
   - Persist drafts to `sessionStorage` whenever a form exceeds three fields.
   - Register a `beforeunload` warning while `isDirty` is true.

---

## 📱 Mobile Layer and Worst-Case Resilience

1. **Touch hygiene:** Scope `:hover` styles inside `@media (hover: hover) and (pointer: fine)`. Set `-webkit-tap-highlight-color: transparent` and `touch-action: manipulation` on buttons.
2. **Viewport and overscroll:** Size app shells with `100dvh` and set `overscroll-behavior: none` on `html, body`.
3. **Long-string resilience:** Apply `overflow-wrap: anywhere` to emails and URLs. Middle-truncate long filenames, paths, and hashes (`Q3…final.pdf`).
4. **Numbers and pluralization:** Never truncate monetary sums, counts, or dates. Use `Intl.PluralRules` instead of hardcoded singular/plural branches.

---

## 🤝 Related Skills

* `design-intelligence` — provides color palettes and neutral surface tokens.
* `frontend-craft` — enforces code quality, Craft Floor, and WCAG AA accessibility.
* `motion-tactile` — sets `:active:scale-[0.97]` feedback and 0ms keyboard response.
* `security-audit` — checks API auth, IDOR protection, and server input validation.
* `web-ultimate-builder` — coordinates end-to-end builds across the full collection.
