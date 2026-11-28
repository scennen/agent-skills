# Module 03: Typography System and Optical Tracking

> Typography anchors visual character in three out of four archetypes. Font pairing and tracking matter more than a logo.

## 🔤 Pairing Heading and Body Fonts

`data/` provides two discovery paths:

1. **Curated pairs** (`typography.csv`, 74 rows): Run `node scripts/search.mjs "editorial magazine" --domain typography`. Output includes Heading/Body pair, CSS import, Tailwind config, and pairing notes.
2. **Open font discovery** (`google-fonts.csv`, 1,934 rows): Run `node scripts/search.mjs "handwriting display" --domain font`. Filter by mood keywords, categories, and designers.

Pairing rules:

* Contrast **voice**, not just font weight: pair serif against sans, or geometric grotesque against humanist sans.
* **Cap at 2 families and 4 weights.** Keep discipline: `400/500` for body, `600/700` for headings, plus monospace for dense tables.
* **Align table numbers** with a monospace font (`JetBrains Mono`) and `font-variant-numeric: tabular-nums` so columns stay aligned.

---

## 📐 Optical Tracking by Font Size (Krehel Rule)

Human eyes perceive letter spacing differently across scales. Adjust tracking inversely to size:

| Context | Size | Tracking | Tailwind |
| :--- | :--- | :---: | :--- |
| Hero display headline | 48–80px | `-0.035em`–`-0.045em` | `tracking-tighter` |
| Section heading | 32–48px | `-0.025em` | `tracking-tight` |
| Buttons and links | 14–16px | `0` | `tracking-normal` |
| Uppercase badges (10–12px) | ~11px | `+0.05em`–`+0.1em` | `tracking-widest` |

Line-height rules:

* Large display headings: `leading-tight` or `leading-[1.05]` so headlines stay compact.
* Reading paragraphs: `leading-relaxed` (`1.6`) so eyes track lines smoothly.
* Measure width: keep 65–75 characters per line. Narrower columns break rhythm; wider lines lose the next row.

---

## 🧮 Modular Type Scale (Major Third × 1.25)

Enforce a predictable geometric scale using a `1.25` ratio:

```
12 → 16 (body) → 20 → 25 → 31 → 39 → 49 (display)
```

* Assign each step one clear role (`caption`, `body`, `h4`, `h3`, `h2`, `h1`, `display`) without overlap.
* Adjacent steps like `h2 = 31` and `h3 = 30` signal broken hierarchy. Stick strictly to scale steps.

---

## 🌍 Multilingual and Cyrillic Typography (`--lang ru`)

* **Verify Cyrillic glyph coverage before locking a font.** Latin-only fonts fall back to broken system glyphs on Russian UIs.
* Pass `--lang ru` to `scripts/search.mjs` when selecting Cyrillic fonts:
  * `node scripts/search.mjs "editorial serif" --domain font --lang ru` filters `google-fonts.csv` by `Subsets` containing `cyrillic`.
  * `node scripts/search.mjs "saas modern" --domain typography --lang ru` filters `typography.csv` where `cyrillic === 'yes'`.
* Match **x-height** across paired fonts. Pairing a tall sans with a tiny-x-height serif creates jarring inline rhythm.
* Follow module 15 (`i18n`) in the master skill for localized punctuation, quotes, and UI string expansion budgets.
