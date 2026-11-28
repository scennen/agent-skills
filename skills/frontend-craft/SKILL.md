---
name: frontend-craft
version: 1.0.0
description: >-
  Enforces frontend engineering quality through Craft Floor laws: complete
  handlers without stubs, mathematical data consistency, semantic HTML5,
  WCAG AA accessibility, mobile viewport hygiene (360-1440px), 44x44px coarse
  touch targets, form ergonomics, 6 UI states, and Core Web Vitals budgets.
  Trigger on: fix CLS layout shifts, build accessible forms, enforce touch
  targets, verify frontend states.
---

# Frontend Craft: Engineering Quality Floor

This skill answers one question: **Does this frontend code meet production quality?**

It does not choose brand palettes or typography. It turns design tokens into complete, accessible, fast interfaces.

Knowledge sources: extracts from `web-ultimate-builder` (modules 03, 06, 12, 13, 14) plus local UX and performance catalogs.

---

## 🏛️ Four Laws of Craft Floor

1. **Law of Completion.** Never leave `// TODO` stubs, empty `onClick` handlers, or fake placeholder items.
   * **Instead:** Implement working handlers or insert `[CLARIFY: <metric>]` (or `[УТОЧНИТЬ: <metric>]` in Russian briefs).
   * **Why:** Stubs create false progress and hide unfinished technical debt.

2. **Law of Data Consistency.** Table row sums always equal dashboard summary totals.
   * **Instead:** Compute KPIs reactively from one shared data array.
   * **Why:** Arithmetic mismatches destroy user trust in the product.

3. **Law of Live Fragments.** Never place static screenshot mocks in product showcases.
   * **Instead:** Render interactive components with semantic HTML and CSS.
   * **Why:** Live markup lets you test responsiveness, focus states, and accessibility directly.

4. **Law of Adaptive Density.** Separate touch ergonomics from desktop mouse density.
   * **Instead:** Enforce 44x44px hit targets under `@media (pointer: coarse)`. Allow 32–36px compact table rows under `@media (pointer: fine)`.
   * **Why:** Touch users need larger tap zones to prevent misclicks.

Read the full rules in [01-craft-floor.md](references/01-craft-floor.md).

---

## 🧱 Domain Filter, Browser Surfaces, and i18n Resilience

1. **Business-type visual filter:** Use dark mode, shaders, and counters for `software`, `gaming`, and `hardware`. Use real photography and flat clean surfaces for `place`, `service`, and `product` domains.

2. **Browser surfaces:** Style `::selection`, `caret-color`, custom scrollbars, `focus-visible`, `text-underline-offset`, and `tabular-nums` using palette tokens.

3. **Banned templates:** Reject uniform "icon + title + 2 lines" cards, single-sided decorative borders, gradient text, and geometric photo masks.

4. **Layout and i18n resilience:** Set `min-width: 0` on flex and grid children. Reserve 30–40% extra width for translations. Hide decorative icons with `aria-hidden="true"` and never block `paste` in password fields.

---

## 🗺️ Skill Navigator

| Task | Module |
| :--- | :--- |
| Code quality floor, optical geometry, WCAG AA, and responsiveness | [01-craft-floor.md](references/01-craft-floor.md) |
| Design or fix forms and validation flows | [02-forms-and-input.md](references/02-forms-and-input.md) |
| Eliminate jank and meet Core Web Vitals budgets | [03-performance-budget.md](references/03-performance-budget.md) |
| Build tables, toasts, modals, and 6 UI states | [04-ui-states.md](references/04-ui-states.md) |
| Run self-verification before final handoff | [05-self-verification-loop.md](references/05-self-verification-loop.md) |

---

## 🔎 Data Catalogs (`data/`)

| File | Rows | Contents |
| :--- | :---: | :--- |
| `charts.csv` | 25 | Chart selection by data type, accessibility, and libraries |
| `app-interface.csv` | 32 | Product UX rules (iOS, Android, RN, Web) with code snippets |
| `react-performance.csv` | 44 | React performance bottlenecks and verified optimization patterns |
| `ux-guidelines.csv` | 119 | Consolidated UX rules with good/bad patterns and snippets |

Query catalogs with `node scripts/search.mjs "<query>" --domain ux|chart|app|react` (byte-identical copy of canonical search).

---

## ✅ Standard Execution Sequence

1. **Inputs:** Load tokens and font pairings from `design-intelligence` or follow `web-ultimate-builder`.
2. **Skeleton:** Build semantic HTML5 structure, layout grids, and data states.
3. **Density:** Implement forms and tables using modules 02 and 04.
4. **Motion:** Ban `transition: all`. Animate explicit color, shadow, or GPU properties via `motion-tactile`.
5. **Budget:** Verify metrics from module 03 and complete the self-verification loop in module 05.
6. **Audit:** Run a double security check via `security-audit` before release.

---

## 🤝 Related Skills

* `design-intelligence` — provides color tokens, OKLCH palettes, and font pairings.
* `motion-tactile` — governs micro-interaction physics and reduced-motion rules.
* `security-audit` — executes pre-launch security verification.
* `web-ultimate-builder` — orchestrates the full end-to-end build pipeline.
