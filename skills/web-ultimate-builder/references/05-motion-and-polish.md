# Module 05: Motion, Physics, and Tactile Polish

> Kinematics, physical easing curves, tactile press feedback, and scroll choreography for modern interfaces.

When anyone can scaffold layout code, **motion physics and tactile feedback separate average pages from memorable craft**.

---

## 1. The 20 Motion Axioms

These 20 rules govern the kinematics and feel of every interactive element:

| # | Principle | Code Rule | Purpose |
| :-: | :--- | :--- | :--- |
| **1** | **Ease-out on enter** | `cubic-bezier(0.16, 1, 0.3, 1)` | Elements enter decisively and decelerate smoothly into place. |
| **2** | **Menu timing 150–250ms** | `transition: 180ms ease-out` | Menus and dropdowns open crisply without sluggish lag. |
| **3** | **30ms list stagger** | `staggerChildren: 0.03` | List rows enter sequentially at 30ms intervals. |
| **4** | **Button press at 0.97** | `active:scale-[0.97]` | Clicks feel like depressing a physical keycap. |
| **5** | **12% toggle stretch** | `scaleX(1.12)` while sliding | Switch thumbs elongate subtly along the drag axis. |
| **6** | **Settle badges 50ms later** | 50ms delay on secondary chips | Secondary details settle just after the main container. |
| **7** | **Arc trajectories** | `offset-path: path(...)` | Moving objects follow natural physical arcs instead of robotic lines. |
| **8** | **Confirmation pulse** | `scale: [1, 1.05, 1]` in 200ms | Soft pulse confirms payment or save success. |
| **9** | **Ease-in-out inside viewport** | `cubic-bezier(0.4, 0, 0.2, 1)` | On-screen repositioning accelerates and decelerates symmetrically. |
| **10** | **Popovers start at scale(0.95)** | `scale: 0.95, opacity: 0` | Overlays scale up from 95% rather than popping from zero. |
| **11** | **Originate from trigger** | `transform-origin: trigger` | Menus physically expand out of the button that opened them. |
| **12** | **Exit back toward trigger** | `exit: scale: 0.95 -> trigger` | Closing overlays retract cleanly into their trigger control. |
| **13** | **Zero bounce in productivity UI** | `damping: 35, stiffness: 400` | Work tools avoid distracting jelly bounce on frequent controls. |
| **14** | **1:1 gesture tracking** | `touch-action: none, 1:1 follow` | Dragging tracks the finger directly with zero laggy tweens. |
| **15** | **Exit 20% faster than enter** | Enter 250ms, exit 180ms | Dismissing overlays never blocks the user's next action. |
| **16** | **Cross-enter during exit** | `mode="popLayout"` / overlap | Incoming view starts entering while the outgoing view clears. |
| **17** | **Clip masks for reveals** | `clip-path` or `mask-image` | Reveal content smoothly without causing layout shifts. |
| **18** | **Icon crossfade with scale/blur** | `opacity + scale(0.8) + blur(2px)` | Smoothly swap paired icons such as Sun and Moon. |
| **19** | **Rubber-band boundaries** | `damping: 0.5 * deltaY` | Overscrolling resists gently like an elastic boundary. |
| **20** | **Shared layoutId for tabs** | `layoutId="active-pill"` | Active pill backgrounds glide smoothly between selected tabs. |

---

## 2. The Motion Review Table

| Bad (AI-Default) | Good (Craft Standard) | Why |
| :--- | :--- | :--- |
| `transition: all 300ms` | `transition: transform 150ms cubic-bezier(0.16, 1, 0.3, 1), opacity 150ms ease-out` | `all` triggers layout thrashing and drops frames under load. |
| `transform: scale(0)` on enter | `transform: scale(0.95); opacity: 0` | Real objects never materialize from a zero-pixel dot. Entering from 95% feels physical. |
| Missing `:active` state on buttons | `active:scale-[0.97] transition-transform` | Unresponsive buttons feel flat. A 3% press confirms physical contact. |
| `ease-in` on popups | `cubic-bezier(0.16, 1, 0.3, 1)` or `ease-out` | `ease-in` starts slow and feels sticky. Entrances must snap fast and settle softly. |
| Equal enter and exit durations | **Exit 20–30% faster than enter** (enter 250ms, exit 180ms) | Once a user dismisses a modal, clear it out of the way immediately. |
| Popover spawns from screen center | `transform-origin: var(--radix-popover-content-transform-origin)` | Context menus must anchor physically to their trigger button. |

---

## 3. Core Law of Motion: Frequency Decides Everything

Before writing any `transition` or `framer-motion` rule, ask: **How often will a user trigger this?**

| Action Frequency | Examples | Motion Decision |
| :--- | :--- | :--- |
| **100+ times per day** | Hotkeys, `Cmd+K`, arrow tab switching, `Esc` to close | **Zero animation (0ms).** Any delay here feels like input lag. |
| **Dozens of times per day** | Menu hovers, button clicks, list scrolling | **Micro-response:** 100–150ms snappy or critically damped spring. |
| **Occasional** | Opening modals, filter drawers, toast notifications | **Standard physical motion:** 200–300ms ease-out. |
| **Rare / First-time** | Onboarding, checkout success, confetti, welcome screens | **Narrative motion:** add celebratory timing and polish. |

---

## 4. Performance: Composited and Safe Properties

The browser animates composited properties on the GPU without recalculating page geometry.
* **Safe to animate:**
  * `transform` (`translate`, `scale`, `rotate`) and `opacity` (GPU-composited priority).
  * `color`, `background-color`, `border-color`, `box-shadow` (for hover and focus; use `::after` opacity for heavy shadows).
* **Strictly forbidden to animate:**
  * `height`, `width`, `max-height` (use CSS Grid `grid-template-rows: 0fr -> 1fr` or `transform: scale`).
  * `top`, `left`, `margin`, `padding`.

---

## 5. Physical Curves and Springs

### 1. Snappy Out (Fast start, smooth deceleration)
```css
/* Ideal for dialogs, dropdowns, and tooltips */
transition-timing-function: cubic-bezier(0.16, 1, 0.3, 1);
```

### 2. Critically Damped Springs (Framer Motion / Motion One)
```tsx
// High damping prevents distracting rubbery oscillation
<motion.div
  initial={{ opacity: 0, scale: 0.95, y: 8 }}
  animate={{ opacity: 1, scale: 1, y: 0 }}
  exit={{ opacity: 0, scale: 0.95, y: 4 }}
  transition={{
    type: "spring",
    stiffness: 400,
    damping: 32,
    mass: 0.8
  }}
/>
```

---

## 6. Scroll Choreography

Bind section state directly to scroll progress for product walkthroughs:
1. **Pin the stage:** Give the outer wrapper `h-[250vh]` and lock the inner viewport with `sticky top-20 h-[80vh]`.
2. **Interpolate progress:** Map `scrollYProgress` from `0` to `1` across storytelling stages.

```tsx
const { scrollYProgress } = useScroll({ target: containerRef });
const scale = useTransform(scrollYProgress, [0, 0.5, 1], [0.95, 1, 1]);
const opacity = useTransform(scrollYProgress, [0, 0.2, 0.8, 1], [0.6, 1, 1, 0.4]);
```

---

## 7. Spatial Depth and Materials

Create tactile surface depth with layered highlights and translucent glass:
* **Double-layer shadow:**
  ```css
  /* Subtle top edge highlight + soft ambient drop shadow */
  box-shadow:
    inset 0 1px 0 0 rgba(255, 255, 255, 0.12),
    0 12px 24px -4px rgba(0, 0, 0, 0.2);
  ```
* **Accessible frosted glass:**
  ```css
  background: rgba(18, 20, 26, 0.75);
  backdrop-filter: blur(16px);
  border: 1px solid rgba(255, 255, 255, 0.08);
  ```

---

## 8. Accessibility and Reduced Motion

Every interface must respect the user's operating system motion preference:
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
In Tailwind CSS, pair motion classes with `motion-safe:transition-transform motion-reduce:transition-none`.

---

## 9. Popup and Toast Entry with `@starting-style`

Modern CSS animates elements entering from `display: none` without JavaScript wrappers:

```css
.popup-dialog, .toast-notification, .context-menu {
  transition: opacity 0.3s ease-out, scale 0.3s cubic-bezier(0.16, 1, 0.3, 1);
  opacity: 1;
  scale: 1;
}

@starting-style {
  .popup-dialog, .toast-notification, .context-menu {
    opacity: 0;
    scale: 0.9;
  }
}
```

---

## 10. Spring Button Physics with CSS `linear(...)`

Build physical spring curves in native CSS using `linear()` without external dependencies:

```css
.btn-spring-feedback {
  transition: scale 0.6s linear(
    0,
    0.55 10%,
    1.12 30%,
    0.98 55%,
    1.01 75%,
    1
  );
}
```

---

## 11. Smooth Scroll Navigation

Enable smooth scrolling only when users allow motion:

```css
@media (prefers-reduced-motion: no-preference) {
  html {
    scroll-behavior: smooth;
  }
}
```

---

## 12. Custom Cursor and Scrollbar

1. **Custom cursor:**
   * Enable custom cursors only on precision pointer devices (`@media (pointer: fine)`).
   * Disable custom cursors completely on touch devices (`@media (pointer: coarse)`).
   * Change cursor feedback visibly when hovering over interactive elements.
2. **Custom scrollbar:**
   * Set scrollbar track width around 16px.
   * Expand the interactive thumb area on hover:

```css
::-webkit-scrollbar {
  width: 16px;
}
::-webkit-scrollbar-track {
  background: transparent;
}
::-webkit-scrollbar-thumb {
  background-color: rgba(255, 255, 255, 0.15);
  border: 4px solid transparent;
  background-clip: padding-box;
  border-radius: 9999px;
}
::-webkit-scrollbar-thumb:hover {
  background-color: rgba(255, 255, 255, 0.35);
  border-width: 2px;
}
```
