# Module 02: Using `motion.csv` and Motion Tokens

> `data/motion.csv` indexes tested animation patterns across intensity levels. `motion-tokens.css` supplies starter CSS variables.

## 📊 Catalog Schema

Columns across all 17 pattern rows:

| Column | Meaning |
| :--- | :--- |
| `Category` | Pattern family (Hover, Scroll Reveal, Click, and more) |
| `Intensity Tier` | `Subtle` / `Standard` / `Complex` |
| `Keywords` | Search keywords |
| `Trigger` | Activation trigger (`hover`, `press`, `scroll`, `state change`) |
| `Duration` | Recommended time range |
| `Easing` | Ready-to-paste CSS or JS easing curve |
| `GSAP Snippet` | Working GSAP implementation |
| `Framework Notes` | React/Vue integration and `reduced-motion` guidance |
| `Do` / `Don't` | Guardrails and anti-patterns |
| `Performance Notes` | Composite reasoning and optimization tips |

**Choosing an intensity tier:**

* `Subtle` — tiny shifts (≤ 2px) for operational dashboards and dense data lists.
* `Standard` — everyday surfaces such as cards, toasts, and modal dialogs.
* `Complex` — focal highlights (magnetic buttons, hero reveals), limited to 1–2 per viewport.

---

## 🔎 Catalog Queries

```bash
# Interactive card tilt on hover
node scripts/search.mjs "card hover tilt" --domain motion

# Focal magnetic cursor interaction
node scripts/search.mjs "magnetic cursor follow" --domain motion

# Staggered section reveal on scroll
node scripts/search.mjs "scroll fade reveal stagger" --domain motion

# Animated KPI counter
node scripts/search.mjs "counter number animation" --domain motion
```

---

## ⌨️ Framework Integration

**Plain CSS (zero dependencies):**

```css
.card { transition: transform 150ms cubic-bezier(0.16, 1, 0.3, 1), opacity 150ms ease-out; }
.card:hover { transform: translateY(-4px); }
.card:active { transform: scale(0.97); }
```

**React + GSAP:** Place catalog snippets inside `useEffect` or `useGSAP` with full cleanup (see `Framework Notes`). Use `gsap.quickTo()` for high-frequency pointer updates.

**Framer Motion:** Use crisp spring defaults from module 01 (`stiffness: 400`, `damping: 32`, `mass: 0.8`).

---

## 🧾 Motion Tokens (`templates/motion-tokens.css`)

The stylesheet provides four variable groups:

1. **Durations:** `--duration-instant` (0ms), `--duration-micro` (120ms), `--duration-fast` (180ms), `--duration-base` (250ms), and `--duration-story` (400ms).
2. **Exit ratio:** `--exit-ratio: 0.8` — exit duration equals `0.8 × enter` (Axiom #15).
3. **Curves:** `--ease-snappy: cubic-bezier(0.16, 1, 0.3, 1)` and `--ease-standard: cubic-bezier(0.4, 0, 0.2, 1)`.
4. **Tactile & accessibility:** `--press-scale: 0.97`, `--stagger-step: 30ms`, and `@media (prefers-reduced-motion: reduce)`.

Usage example:

```css
.my-panel {
  transition:
    transform var(--duration-fast) var(--ease-snappy),
    opacity var(--duration-fast) var(--ease-snappy);
}
.my-panel:active { transform: scale(var(--press-scale)); }
```

---

## ♟️ Common Implementation Mistakes (from `Don't` Columns)

1. Adding magnetic effects to 5+ controls clutters the screen. Limit them to 1–2 focal targets.
2. Staggering more than 8 children makes trailing items feel slow.
3. Scoping `ScrollTrigger` to the whole document causes excessive scroll scans. Scope triggers per section.
4. Creating hover tweens without reverse handlers leaves states stuck on fast cursor exits.
5. Omitting cleanup for `addEventListener` in React leaks browser event listeners.
