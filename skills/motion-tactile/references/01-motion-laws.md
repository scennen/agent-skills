# Module 01: 20 Motion Axioms and Banned Patterns

> Complete kinematics from master module 05. Apply these rules across CSS transitions, Framer Motion, and GSAP.

## 🎯 20 Interface Motion Axioms

| # | Principle | Implementation Rule | Purpose |
| :-: | :--- | :--- | :--- |
| **1** | Ease-out on entrances | `cubic-bezier(0.16, 1, 0.3, 1)` | Fast arrival, gentle settle |
| **2** | 150–250ms menu duration | `transition: 180ms ease-out` | Menus open without perceived drag |
| **3** | 30ms row stagger | `staggerChildren: 0.03` | Lists cascade smoothly |
| **4** | Compress buttons to 0.97 | `active:scale-[0.97]` | Physical press feedback |
| **5** | 12% switch thumb stretch | `scaleX(1.12)` while sliding | Switch thumb stretches along axis |
| **6** | Settle secondary details late | 50ms delay on badges | Secondary metadata lands after frame |
| **7** | Curved travel paths | `offset-path: path(...)` | Natural physical arcs |
| **8** | Confirmation pulse | `scale: [1, 1.05, 1]` over 200ms | Payment or save confirmation |
| **9** | Ease-in-out inside viewport | `cubic-bezier(0.4, 0, 0.2, 1)` | Balanced acceleration and braking |
| **10** | Start popovers at scale(0.95) | `scale: 0.95, opacity: 0` | Elements expand from 95%, not zero |
| **11** | Enter from trigger origin | `transform-origin: trigger` | Popover grows out of clicked button |
| **12** | Exit back toward trigger | exit: `scale: 0.95 → trigger` | Popover collapses back into button |
| **13** | Zero bounce on frequent modals | `damping: 35, stiffness: 400` | Workspace tools never wobble |
| **14** | Direct 1:1 gesture tracking | `touch-action: none`, follow 1:1 | UI tracks finger immediately |
| **15** | Exit 20% faster than entrance | Enter 250ms → Exit 180ms | Dismissals never keep users waiting |
| **16** | Overlap enter and exit | `mode="popLayout"` | Transitions never show empty frames |
| **17** | Mask color and shape reveals | `clip-path`, `mask-image` | Reveal content without layout shift |
| **18** | Zoom crossfade for icons | `opacity + scale(0.8) + blur(2px)` | Smooth theme icon swaps |
| **19** | Elastic boundary damping | `damping: 0.5 * deltaY` | Natural overscroll resistance |
| **20** | Shared `layoutId` for linked pills | `layoutId="active-pill"` | Indicator glides across tabs |

---

## 🚫 Banned Patterns and Replacements (Motion Review)

| Bad (AI-default) | Craft Standard | Why |
| :--- | :--- | :--- |
| `transition: all 300ms` | `transition: transform 150ms cubic-bezier(0.16,1,0.3,1), opacity 150ms ease-out` | `all` triggers layout thrashing and drops FPS |
| `transform: scale(0)` on entrance | `scale(0.95); opacity: 0` | Physical objects never materialize from a zero point |
| Missing `:active` on buttons | `active:scale-[0.97] transition-transform` | Static buttons feel unresponsive |
| `ease-in` on popups | `cubic-bezier(0.16, 1, 0.3, 1)` or `ease-out` | `ease-in` creates sluggish start lag |
| Equal enter and exit timing | Exit 20–30% faster | User already committed to closing |
| Popover from viewport center | `transform-origin` at trigger | Menus belong spatially to their button |

---

## ⚡ Performance: Composite-Only Rule

Let the GPU composite changes without triggering browser layout or paint:

* ✅ **Allowed properties:** `transform`, `opacity`, plus hover/focus properties (`color`, `background-color`, `border-color`, `box-shadow`).
* ❌ **Forbidden properties:** `height`, `width`, `max-height`, `top`, `left`, `margin`, `padding`.

Animate accordion height using CSS Grid: `grid-template-rows: 0fr → 1fr`. For heavy shadows, animate `opacity` on an `::after` pseudo-element.

---

## 🧲 Easing Curves and Springs

```css
/* Snappy Out — dialogs, dropdown lists, tooltips */
transition-timing-function: cubic-bezier(0.16, 1, 0.3, 1);
```

```tsx
/* Framer Motion: crisp spring without wobble */
<motion.div
  initial={{ opacity: 0, scale: 0.95, y: 8 }}
  animate={{ opacity: 1, scale: 1, y: 0 }}
  exit={{ opacity: 0, scale: 0.95, y: 4 }}
  transition={{ type: "spring", stiffness: 400, damping: 32, mass: 0.8 }}
/>
```

Import ready durations, curves, and press variables from [templates/motion-tokens.css](../templates/motion-tokens.css).

---

## 🌊 Scroll Choreography (Meng To Pattern)

1. Size the outer container to `h-[250vh]` with a pinned `sticky top-20 h-[80vh]` viewport inside.
2. Map scroll progress directly to transform and opacity values:

```tsx
const { scrollYProgress } = useScroll({ target: containerRef });
const scale = useTransform(scrollYProgress, [0, 0.5, 1], [0.95, 1, 1]);
const opacity = useTransform(scrollYProgress, [0, 0.2, 0.8, 1], [0.6, 1, 1, 0.4]);
```

---

## 💎 Surface Material: Specular Rim and Glass

```css
/* Dual shadow: top rim highlight plus soft ambient drop shadow */
box-shadow:
  inset 0 1px 0 0 rgba(255, 255, 255, 0.12),
  0 12px 24px -4px rgba(0, 0, 0, 0.2);
```

```css
background: rgba(18, 20, 26, 0.75);
backdrop-filter: blur(16px);
border: 1px solid rgba(255, 255, 255, 0.08);
```

---

## ♿ Motion Accessibility

```css
@media (prefers-reduced-motion: reduce) {
  *, ::before, ::after {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
    scroll-behavior: auto !important;
  }
}
```

In Tailwind, write `motion-safe:transition-transform motion-reduce:transition-none`. Keep keyboard-triggered actions at 0ms for instant opening.
