# Frontend Craft Skill 🛠️ (v1.0.0)

**Frontend Craft** enforces engineering quality for production web interfaces. It translates design tokens into accessible, mathematically consistent, fast UI code.

## 📁 Directory Structure

```
frontend-craft/
├── SKILL.md                          # Manifest: Craft Floor laws, navigator, sequence
├── README.md                         # This guide
├── references/
│   ├── 01-craft-floor.md             # Craft Floor, optical geometry, WCAG AA, mobile hygiene
│   ├── 02-forms-and-input.md         # Field anatomy, validation timing, autofill, multi-step
│   ├── 03-performance-budget.md      # Core Web Vitals, images, fonts, JS, network budgets
│   ├── 04-ui-states.md               # Tables, toasts, modals, and 6 UI states
│   └── 05-self-verification-loop.md  # Agent self-verification protocol before handoff
├── scripts/
│   └── search.mjs                    # Catalog search engine (canonical byte copy)
└── data/
    ├── charts.csv                    # 25 chart types and selection rules
    ├── app-interface.csv             # 32 product interface UX rules
    ├── react-performance.csv         # 44 React performance patterns
    └── ux-guidelines.csv             # 119 UX rules with good/bad code snippets
```

## ⚡ Quick Start

```bash
# Why does a list lag? Search React performance rules
node scripts/search.mjs "virtual list scroll" --domain react

# Which chart fits percentage shares?
node scripts/search.mjs "share categories percentage" --domain chart

# Search UX guidelines (119 rules)
node scripts/search.mjs "sticky navigation" --domain ux
```

## 🔁 External UI Review Workflow

Follow these steps when auditing an existing frontend codebase:

1. Run the static checks in module 05 to catch stubs and banned `transition: all` rules.
2. Measure Core Web Vitals against the budgets in module 03.
3. Run the 15-point design audit from `web-ultimate-builder` and record fixes in a Before/After table.

## 🤝 Related Skills

* `design-intelligence` — design tokens, typography, and OKLCH palettes.
* `motion-tactile` — micro-interaction timing, easing curves, and tactile feedback.
* `security-audit` — pre-launch security checklist and scanner.
* `web-ultimate-builder` — full-cycle master orchestrator.

## ⚖️ Script Synchronization

`scripts/search.mjs` matches `skills/skill-forge/scripts/lib/search.mjs` byte for byte. Run `npm run validate` to verify sync.
