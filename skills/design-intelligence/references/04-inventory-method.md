# Module 04: Inventory Method and Search CLI Guide

> Two discipline habits beat generic layouts: concrete product inventory and verified catalog queries.

## 🔍 Eight-Fact Inventory Form

Read [01-style-archetypes.md](01-style-archetypes.md) (Product Essence Inventory) for theory. Fill out this quick brief before picking visuals:

| # | Brief Question | Example Answer |
| :-: | :--- | :--- |
| 1 | Who buys this in one sentence? | Independent coffee shop accountant managing 3 locations |
| 2 | Measurable outcome | Cut daily register reconciliation from 4 hours to 15 minutes |
| 3 | Three real numbers from the product | 18 seats, 4 minutes to the beach, 400 tea varieties |
| 4 | Real-world constraint | Small batch of 50 units per month |
| 5 | Daily ritual or fixed time | Brick oven fired at 5:00 AM daily |
| 6 | Signature physical artifact | Embossed ticket, paper receipt, cedar block |
| 7 | What the product never does | Never sells subscriptions over cold calls |
| 8 | Verbatim customer quote | "I never worry about losing paper receipts again" |

Each fact inspires the hero angle, accent hue, microcopy, or UI metaphor. Pick the archetype to match these facts—never bend facts to fit a trendy template.

---

## 🧭 Catalog Search Commands (Cheat Sheet)

`skills/skill-forge/scripts/lib/search.mjs` is the canonical search engine; `scripts/search.mjs` here is its zero-dependency offline copy.

```bash
# Product domain -> interface style archetype
node scripts/search.mjs "medical booking app" --domain style

# Product vertical -> shadcn color palette tokens
node scripts/search.mjs "food delivery" --domain color

# Mood query -> heading + body font pairing
node scripts/search.mjs "playful creative agency" --domain typography

# Cyrillic-safe font pairings and Google Fonts (--lang ru)
node scripts/search.mjs "clean fintech" --domain typography --lang ru
node scripts/search.mjs "grotesque geometric" --domain font --lang ru

# Task domain -> Phosphor/Lucide icons with import snippets
node scripts/search.mjs "inventory tracking" --domain icon

# Font attribute search across 1,934 Google Fonts
node scripts/search.mjs "condensed uppercase display" --domain font

# Full bundle: style + palette + typography + charts + UX rules
node scripts/search.mjs "fintech dashboard" --design-system
```

Supported `--domain` values: `style`, `color`, `typography`, `icon`, `font`, `chart`, `ux`, `motion`, `landing`, `app`, `product`, `react`, `reasoning`. If a domain CSV does not exist in this skill's `data/`, search exits cleanly with zero errors.

**Custom catalog directory** (for shared bundles): pass `--data-dir <path>`.

---

## 📥 Reading Search Results Without Laziness

1. **Never pick result #1 blindly.** Read `Do Not Use For`, `Don't`, and `Notes` across every candidate row. Exclusion rules filter out bad fits faster than keyword hits.
2. **Compare 2–3 candidates** across `Accessibility`, mobile compatibility, and animation weight (`Performance`).
3. **Record the decision in the brief:** Lock the chosen archetype, palette, and font pairing with reasons from the inventory. Builders implement the brief instead of improvising.
4. **Search acts as a filter, not an oracle.** You own the final design judgment.

---

## ♿ Non-Negotiable Contrast Rule

* Treat every colored box containing text as real readable UI, not decoration. Enforce `>= 4.5:1` contrast.
* Small `11px` pill badges fail contrast most often. Check every foreground/background pair with the contrast calculator.
* Applying `opacity` alters both background and text luminance—never eyeball contrast after transparency changes.
