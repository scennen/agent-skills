---
name: motion-tactile
version: 1.1.0
description: >-
  Governs UI motion physics and tactile feedback across 20 kinematic axioms:
  interaction-frequency gating (0ms for keyboard shortcuts), asymmetric
  exit timing, trigger-origin popovers, active:scale-[0.97] button press,
  composite-only properties (transform/opacity), non-bouncy springs, and
  prefers-reduced-motion. Bundles 17 animation tiers in data/motion.csv and
  templates/motion-tokens.css. Trigger on: add button press feedback, fix
  janky animations, configure springs and scroll choreography.
---

# Motion Tactile: Physics of Micro-Interactions

This skill answers one question: **Does the interface behave like a physical object?**

It does not choose palettes or write business logic. It governs what moves, how long it takes, which easing curve drives it, and how controls push back.

---

## ⚖️ Primary Law: Frequency Governs Motion

Before adding any animation, ask how often the user sees it:

| Frequency | Examples | Decision |
| :--- | :--- | :--- |
| **100+ times daily** | `Cmd+K`, keyboard tab switching, `Esc` dismissal | **0ms. Zero animation.** |
| **Dozens daily** | Menu hovers, primary button clicks | **Micro-feedback:** 100–150ms snappy |
| **Occasional** | Modals, filter drawers, toast alerts | **Physical motion:** 200–300ms ease-out |
| **Rare** | Onboarding, checkout completion, celebration confetti | **Story motion** — expressive delight allowed |

---

## 🧭 Skill Navigator

| Task | Resource |
| :--- | :--- |
| Kinematic rules: 20 motion laws, banned patterns, and easing curves | [01-motion-laws.md](references/01-motion-laws.md) |
| Using `data/motion.csv`: categories, snippets, and reduced-motion | [02-motion-catalog.md](references/02-motion-catalog.md) |
| Ready-to-use CSS motion variables | [templates/motion-tokens.css](templates/motion-tokens.css) |

---

## 🚫 Core Bans (Common Motion Mistakes)

1. Never write `transition: all`.
   * **Instead:** List transitioned properties explicitly: `transform`, `opacity`, `color`, `background-color`, `border-color`, and `box-shadow`. Never animate layout properties (`width`, `height`, `top`, `left`, `margin`, `padding`).
   * **Why:** `transition: all` triggers full-page reflows and drops frame rates.

2. Never animate popovers entering from `scale(0)`.
   * **Instead:** Start entrances from `scale(0.95)` and `opacity: 0`.
   * **Why:** Growing from zero looks artificial and cartoonish.

3. Never leave primary buttons without `:active` tactile feedback.
   * **Instead:** Add `active:scale-[0.97]` only to primary CTA buttons and major actions. Skip scaling on tiny table icons and list rows.
   * **Why:** Scaling dense rows or small icons creates visual jitter during rapid work.

4. Never ignore `prefers-reduced-motion`.
   * **Instead:** Always include the `@media (prefers-reduced-motion: reduce)` reset block below.
   * **Why:** Ignoring WCAG 2.1 Success Criterion 2.3.3 causes vestibular discomfort.

5. Never match enter and exit durations.
   * **Instead:** Make exit transitions 20–30% faster than entrance transitions.
   * **Why:** Once the user clicks close, slow exit animations feel sluggish.

6. Never apply `ease-in` to appearing overlays.
   * **Instead:** Use a sharp start with smooth deceleration: `cubic-bezier(0.16, 1, 0.3, 1)`.
   * **Why:** `ease-in` starts slowly, creating perceived input lag.

7. Never animate keyboard shortcuts.
   * **Instead:** Open `Cmd+K` / `Ctrl+K` palettes and close dialogs on `Escape` in 0ms.
   * **Why:** Keyboard workflows demand instant response without frame delays.

### Required `prefers-reduced-motion` Block (in `motion-tokens.css`)

```css
@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
    scroll-behavior: auto !important;
  }
}
```

---

## ⚡ 8ms Frame Budget (120Hz) and Main Thread Rules

1. **Target 8ms per frame:** Budget frames for 120Hz displays (`8ms`) instead of 60Hz (`16.7ms`).
2. **Shadows and blurs:** Animate `opacity` on a pseudo-element or `filter: drop-shadow()` instead of `box-shadow`. Cap animated `blur()` at `20px`.
3. **Stay outside React render cycles:** Never call `setState` per frame or animate inherited CSS variables. Mutate `ref.current.style` directly.
4. **Move transitions off busy JS threads:** Use CSS or WAAPI instead of `requestAnimationFrame` during page or tab loads.

---

## 📊 Animation Catalog (`data/motion.csv`)

17 categories across 3 intensity tiers (`Subtle`, `Standard`, `Complex`):

| Category | Covers |
| :--- | :--- |
| Hover Micro-interaction | Lift, magnetic button, 3D-tilt cursor feedback |
| Scroll Reveal | Viewport entry reveals and staggered children |
| Click/Press Feedback | Button press compression and confirmation pulse |
| Page Transition | Screen entrance and exit choreography |
| Skeleton & Loading | Skeleton placeholders, shimmer sweeps, and spinners |
| Micro Status | Success checkmarks, confetti, and KPI counters |

Each row includes `Duration`, `Easing`, `GSAP Snippet`, `Framework Notes`, `Do`/`Don't`, and `Performance Notes`. Query examples:

```bash
node scripts/search.mjs "hover card lift" --domain motion
node scripts/search.mjs "toast notification slide" --domain motion
```

---

## 🤝 Related Skills

* `frontend-craft` — enforces frequency and performance rules on working screens.
* `persuade-landing` and `web-ultimate-builder` — apply scroll choreography on marketing landing pages.
