# Operate App: SaaS Workspaces and Dashboards

`operate-app` builds dense operational interfaces: SaaS applications, admin consoles, CRMs, dashboards, and data-heavy workflows.

It targets **Operate** scenarios where speed, high information density, and zero visual clutter matter most.

---

## 🎯 Purpose and Focus

Unlike marketing landing pages (`persuade-landing`), workspace screens never pitch or entertain. The user is already here to work.

This skill guarantees:
- **High information density:** Compact spacing, crisp data tables, neutral 10–15% borders, and zero decorative clutter.
- **Mathematical strictness:** Right-aligned numeric columns, `tabular-nums` typography, and summary KPIs matching filtered table sums.
- **Keyboard-first ergonomics:** Layout-safe `Cmd+K` / `Ctrl+K` command palettes via `event.code`, row arrow navigation, and 0ms keystroke responses.
- **Six UI states:** Complete coverage of `Loading`, `Empty`, `Error`, `Success`, `Partial/Stale`, and `No-Permission 403`.

---

## 🛠️ Directory Structure

```
skills/operate-app/
├── SKILL.md                           # Main ruleset and skill navigator
├── README.md                          # This guide
├── data/
│   ├── app-interface.csv              # Product UX guidelines catalog
│   └── charts.csv                     # Chart selection catalog
├── references/
│   ├── 01-saas-layouts-and-density.md # Workspace shell anatomy and density rules
│   └── 02-data-tables-and-actions.md  # Data tables, bulk actions, and URL sync
└── scripts/
    └── search.mjs                     # Catalog search engine
```

---

## ⚡ Quick Start

Use the built-in search CLI to retrieve verified UX patterns:

```bash
# Search table and bulk-action guidelines
node skills/operate-app/scripts/search.mjs "table bulk" --domain app

# Search empty-state design patterns
node skills/operate-app/scripts/search.mjs "empty state" --domain app
```
