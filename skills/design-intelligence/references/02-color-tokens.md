# Module 02: Color Tokens and the 60-30-10 Rule

> Color drives immediate brand recognition. Proportions and OKLCH math keep palettes clean without muddy midtones.

## 💯 The 60-30-10 Formula

| Share | Role | Covers |
| :---: | :--- | :--- |
| **60%** | Dominant surface | Neutral light canvas (white, paper) or deep dark surface |
| **30%** | Structural surface | Cards, sidebars, body ink, borders, data tables |
| **10%** | Action accent | Exactly one accent hue: primary CTAs, active tabs, key badges |

Rules:

* Use **exactly one** saturated accent. Adding a second competing accent breaks the rule.
* Keep status colors (success, warning, error) muted rather than competing with the primary CTA.
* Never rely on color alone for hierarchy. Fix spacing and font weight first if a block feels flat.

---

## 🇶 Why OKLCH Replaces HSL

OKLCH models human lightness perception uniformly. Adjusting lightness preserves hue without drifting into muddy greens or washed-out grays. Syntax: `oklch(L C H)` where Lightness is `0–1`, Chroma is `0–0.37`, and Hue is `0–360`.

```css
:root {
  --bg-canvas: oklch(0.99 0.002 240);    /* crisp light canvas */
  --fg-default: oklch(0.14 0.01 260);    /* deep high-contrast ink */
  --card-bg: oklch(1 0 0);
  --border-subtle: oklch(0.92 0.005 240);
  --accent-cta: oklch(0.55 0.22 260);    /* vivid accent without mud */
}
```

Techniques:

* **Near-zero canvas chroma:** Keep `C <= 0.01` on backgrounds so tint never fights content.
* **Saturated action chroma:** Keep `C` between `0.2` and `0.3` so accents hold up on light and dark themes.
* **Dim via Lightness:** Create muted text (`oklch(0.55 0.015 260)`) systematically rather than picking random grays.

---

## 🧩 Using Catalog Color Tokens

`data/colors.csv` stores 192 complete shadcn/Tailwind palettes. Each row defines `Primary`, `On Primary`, `Secondary`, `Accent`, `Background`, `Foreground`, `Card`, `Muted`, `Border`, `Destructive`, `Ring`, and strategy notes.

Workflow:

1. Search palettes by product type: `node scripts/search.mjs "food delivery" --domain color`.
2. Map returned hex or OKLCH values into semantic CSS variables or Tailwind theme tokens.
3. **Verify contrast:** Enforce `>= 4.5:1` for body text and `>= 3:1` for large headings. Adjust OKLCH `L` if contrast fails.
4. Test `Primary`/`On Primary` and `Accent`/`On Accent` pairs as button label text, never as decoration.

---

## 🌗 Light and Dark Mode Parity

* Design both light and dark themes from day one. Bind components to semantic roles instead of raw color values.
* Never drop dark canvases below `oklch(0.13–0.17)`. Pure `#000` kills depth shadows and subtle borders.
* Use soft wide shadows on light themes. On dark themes, rely on crisp `1px` borders (`rgba(255,255,255,0.08)`).
* Avoid stacked semi-transparent `rgba` cards whose brightness shifts unpredictably. Assign solid surface tokens per elevation level.
