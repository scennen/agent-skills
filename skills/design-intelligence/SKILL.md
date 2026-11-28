---
name: design-intelligence
version: 1.0.0
description: >-
  Guides visual UI research and design-system architecture. Selects one product
  archetype, derives OKLCH color tokens with WCAG 4.5:1 contrast, pairs
  typefaces with Cyrillic subset validation (--lang ru), and queries local CSV
  catalogs via scripts/search.mjs (--domain style|color|typography|icon|font,
  --design-system). Trigger when choosing visual direction, building color
  palettes, pairing Google Fonts, or picking icons.
---

# Design Intelligence: Visual Research and Design Systems

This skill answers one core question: **What distinct visual identity fits this product?** It does not code page layouts. It chooses the archetype, palette, and typography that engineers implement next.

---

## 🚫 Anti-Manifest (Forbidden Practices)

1. ❌ Decorative background blur orbs and generic gradients.
   * **Instead:** Ban decorative gradient blurs and glow orbs. Pick every color strictly from the approved palette tokens.
   * **Why:** Blur blobs hide weak composition and overload GPU filter rendering.
2. ❌ Generic default AI aesthetic (three identical cards with star ratings).
   * **Instead:** Choose one fitting archetype from the 90 entries in `styles.csv` based on product facts.
   * **Why:** Cookie-cutter cards strip away product identity.
3. ❌ Guessing color palettes without contrast verification.
   * **Instead:** Enforce 4.5:1 text contrast (WCAG AA) and the 60-30-10 color balance rule.
   * **Why:** Unchecked colors break readability and fail accessibility compliance.
4. ❌ Defaulting to Inter for every project out of habit.
   * **Instead:** Pick a distinct font pairing from `typography.csv` or `google-fonts.csv` and verify Cyrillic coverage with `--lang ru`.
   * **Why:** Typography sets product voice and separates original designs from templates.

**Core Law:** Derive every visual choice from product facts, target audience, and physical reality.

---

## 🔎 1. Four-Step Research Protocol

Query catalogs step by step to ground the product direction. `scripts/search.mjs` filters rows locally and returns only relevant matches.

```bash
# 1. Style: product character -> interface archetype
node scripts/search.mjs "luxury coffee boutique" --domain style

# 2. Color: same query returns ready shadcn/Tailwind palette tokens
node scripts/search.mjs "luxury coffee boutique" --domain color

# 3. Typography: font pairing (add --lang ru for Cyrillic coverage)
node scripts/search.mjs "luxury coffee boutique" --domain typography
node scripts/search.mjs "editorial serif" --domain font --lang ru

# 4. Icons: domain-specific icon set
node scripts/search.mjs "inventory tracking" --domain icon
```

Run `--design-system` for a full single-pass bundle across all domains. One execution returns style, color tokens, font pair, charts, and UX rules.

**Selection Rule:** Inspect full CSV fields (`Do Not Use For`, `Accessibility`, `Notes`) before choosing. Document the choice in the brief instead of picking row one blindly.

---

## 🎨 2. Design System Deliverables

Deliver one unified design specification after research:

1. **Archetype:** Pick one (`Swiss Minimalist`, `Modern Editorial`, `High-Density Technical`, `Tactile Physical`) backed by product facts.
2. **Color Tokens:** Convert `colors.csv` values (`Primary`, `Secondary`, `Accent`, surfaces) into OKLCH and verify 4.5:1 contrast.
3. **Typography Pair:** Choose display and body fonts from `typography.csv` or `google-fonts.csv` (`--lang ru` for Cyrillic), plus tracking per size.
4. **Icons:** Pick one family (Phosphor or Lucide) with consistent stroke weights and accessible labels.
5. **Token File:** Start implementation from `templates/design-tokens.css` in this skill.

### Three-Layer Token Architecture (Primitive → Semantic → Component)

Split CSS tokens across three layers so themes switch cleanly without hardcoded component values:

1. **Primitive:** Raw scale values (`--palette-ink-900`, `--space-4`) with zero role coupling.
2. **Semantic:** Role aliases (`--color-bg`, `--color-text-main`, `--color-accent-contrast`). Verify 4.5:1 contrast independently in light and dark themes.
3. **Component:** Local component variables (`--btn-bg`, `--card-border`) mapped to semantic tokens. Never hardcode raw hex or arbitrary pixels inside components.

Read the module guides for full specs: [01-style-archetypes.md](references/01-style-archetypes.md), [02-color-tokens.md](references/02-color-tokens.md), [03-typography-system.md](references/03-typography-system.md), [04-inventory-method.md](references/04-inventory-method.md).

---

## 📊 3. Local Data Catalogs (data/)

| File | Rows | Contents |
| :--- | :---: | :--- |
| `styles.csv` | 90 | Interface styles, palettes, motion rules, implementation checklists |
| `colors.csv` | 192 | Ready palette tokens by product vertical (shadcn format) |
| `typography.csv` | 74 | Font pairings with CSS imports, `cyrillic` flag, and Tailwind config |
| `icons.csv` | 105 | Icons with import snippets, stroke weights, and ARIA labels |
| `google-fonts.csv` | 1934 | Full Google Fonts catalog with categories, weights, `Subsets`, and popularity |

Query only the target domain via `--domain style|color|typography|icon|font`. Searching `font` across 1,930 fonts takes ~0.4s—never read large CSVs manually.

---

## 🤝 Related Skills

* `frontend-craft` — Turns approved design tokens into accessible production components.
* `motion-tactile` — Selects spring physics and micro-interaction curves.
* `persuade-landing` — Designs landing page structure and ASD-STE100 copy.
* `web-ultimate-builder` — Runs the complete end-to-end web pipeline from brief to audit.
