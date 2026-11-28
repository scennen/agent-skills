# Module 01: Craft Floor Standards and Optical Geometry

> Write code a principal frontend engineer approves immediately. Never ship throwaway prototypes as production work.

## 🏛️ Three Craft Floor Laws

### 1. Law of Completion (Finish the Job)
* ❌ **Strictly forbidden:** `// TODO: implement later` comments, `<div>Chart goes here</div>` stubs, empty `onClick={() => {}}` handlers, and fake `Item 1, Item 2, Item 3` labels.
* ✅ **Mandatory:** Ship working components. Render real SVG/Canvas charts. Filter live arrays. Copy text via `navigator.clipboard` and trigger feedback toasts.

### 2. Law of Math Consistency
* **Executable rule:** Compute summary cards and totals reactively with `.reduce()` from one data array. Never hardcode totals separately.
* Keep numbers consistent everywhere. If a KPI card shows `$14,250`, transaction rows must sum to `$14,250`.

```javascript
// ✅ Reference pattern: derive metrics from one source array
const transactions = [
  { id: 'TX-1', amount: 4500, fee: 135 },
  { id: 'TX-2', amount: 7200, fee: 216 },
  { id: 'TX-3', amount: 2550, fee: 76.5 }
];

// Compute KPI totals dynamically instead of hardcoding values:
const totalAmount = transactions.reduce((sum, t) => sum + t.amount, 0); // 14250
const totalFees = transactions.reduce((sum, t) => sum + t.fee, 0);       // 427.5

// Validate data consistency in tests:
console.assert(
  transactions.reduce((s, t) => s + t.amount, 0) === totalAmount,
  'Consistency error: table sum does not match summary card!'
);
```

### 3. Law of Live Fragments (No Fake Assets)
* Never display gray placeholder boxes with crossed lines. Build every product preview as a live interactive HTML/CSS component.

---

## 📐 Optical Geometry

### 1. Nested Border Radius Formula
The outer container radius always equals the inner element radius plus padding:

$$R_{outer} = R_{inner} + Padding$$

Example: a `rounded-md` (8px) button inside a card with `p-3` (12px) requires a 20px card radius (`rounded-[20px]`).

### 2. Optical Icon Compensation
* **Play button:** Shift the triangle 1px right (`<Play class="translate-x-[1px]" />`) to center its visual mass.
* **Trailing arrows:** Check text spacing and apply `group-hover:translate-x-0.5` on hover.

---

## ♿ WCAG AA Accessibility

1. **Visible keyboard focus:**
   ```html
   focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2
   ```
   Never strip `outline: none` without adding a visible replacement focus ring.

2. **Semantic HTML5:** Use `<header>`, `<nav>`, `<main>`, `<aside>`, `<section>`, `<article>`, and `<footer>`. Keep heading levels sequential: one `<h1>`, then `<h2>` → `<h3>`.

3. **Icon-only buttons require accessible labels:**
   ```html
   <button aria-label="Close modal">
     <X aria-hidden="true" /><span class="sr-only">Close</span>
   </button>
   ```

4. **Contrast ratios:** Body text ≥ 4.5:1, large headings ≥ 3:1, and interactive borders ≥ 3:1.

---

## 🧩 Component Architecture: Atomic Design

Structure components across five hierarchy tiers:
1. **Atoms:** Color, font, and spacing tokens, icons, base buttons, and inputs.
2. **Molecules:** Combined atoms such as a search input with button or a status badge.
3. **Organisms:** Independent sections such as headers, Bento grids, data tables, and pricing cards.
4. **Templates:** Page layout skeletons with named content slots.
5. **Pages:** Complete screens populated with real data and verified totals.

---

## 🎨 Visual Details and Typography

1. **Balanced headings (`text-wrap: balance`):** Set `text-wrap: balance;` on all H1–H4 headings. This avoids orphan words and produces clean line breaks.

2. **Custom link colors:** Never leave browser-default blue (`#0000ee`). Style all links strictly from project palette tokens.

3. **Seven required element states:** Support `hover`, `focus`, `focus-visible`, `active`, `loading`, `disabled`, and `error` on every interactive control.

4. **Graceful fallbacks:** Attach `onError` handlers to images. Set `font-display: swap;` on custom fonts. Always provide a `poster="..."` image on `<video>` tags.

5. **Branded loaders:** Style loaders to match the product palette. Never add fake `setTimeout` delays to artificially hold loading screens.

---

## 📱 Mobile Hygiene

Test across five viewports: **360px**, **768px**, **1024px**, **1280px**, and **1440px**, plus widths between them.

0. **Container width:** Cap main content at 1440px (`max-w-[1440px] mx-auto`) while backgrounds span full width (`w-full`). Use fluid units (`clamp()`, `rem`, `%`, `vw`).
1. **Prevent horizontal overflow:** Set `overflow-x: clip` on the root wrapper.
2. **Adaptive touch targets:** Enforce ≥ 44×44px targets under `@media (pointer: coarse)`. Allow 32–36px compact rows under `@media (pointer: fine)`.
3. **Safe bottom inset:** Add `padding-bottom: env(safe-area-inset-bottom, 16px);` above the iOS home indicator.
4. **Prevent iOS zoom:** Set mobile input font size to at least 16px.
