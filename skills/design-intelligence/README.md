# Design Intelligence Skill 🎨 (v1.0.0)

**Design Intelligence** guides visual UI research before implementation starts. It defines what a product looks like by producing an archetype, OKLCH palette, and typography system.

## 📁 Directory Structure

```
design-intelligence/
├── SKILL.md                     # Core rules, research protocol, and catalog map
├── README.md                    # This guide
├── references/
│   ├── 01-style-archetypes.md   # 4 archetypes, font rules, fact inventory, anti-slop table
│   ├── 02-color-tokens.md       # 60-30-10 rule, OKLCH math, contrast, light/dark themes
│   ├── 03-typography-system.md  # Font pairings, optical tracking, type scale, Cyrillic (--lang ru)
│   └── 04-inventory-method.md   # 8-fact product brief form and search CLI cheat sheet
├── templates/
│   └── design-tokens.css        # Starter tokens (OKLCH, radii, springs, shadows)
├── scripts/
│   └── search.mjs               # Offline catalog search engine (canonical byte-for-byte copy)
└── data/
    ├── styles.csv               # 90 UI style archetypes
    ├── colors.csv               # 192 shadcn-format color palettes
    ├── typography.csv           # 74 font pairings with Cyrillic support metadata
    ├── icons.csv                # 105 icons with import code and ARIA labels
    └── google-fonts.csv         # 1,934 Google Fonts entries with Subsets metadata
```

## ⚡ Quick Start

```bash
# Full design bundle in one query
node scripts/search.mjs "fintech dashboard" --design-system

# Domain-filtered searches and Cyrillic font filtering
node scripts/search.mjs "queue tracking museum" --domain icon
node scripts/search.mjs "editorial serif" --domain font --lang ru
```

## 🤝 Related Skills

* **`frontend-craft`** — Implements approved tokens in accessible UI code.
* **`motion-tactile`** — Adds tactile micro-interactions and motion tokens.
* **`web-ultimate-builder`** — Full end-to-end pipeline built atop Phase 1 of this skill.

## ⚖️ Canonical Copy Integrity

`scripts/search.mjs` matches `skills/skill-forge/scripts/lib/search.mjs` byte for byte. The repository validator (`npm run validate`) compares hashes and blocks mismatched copies.
