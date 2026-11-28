# Static Landing Page Starter (Static Starter)

A ready-made reference starter built on clean semantic HTML5, Tailwind CSS, and design tokens in the OKLCH color space.

## 🚀 Features
- **WCAG AA accessibility:** focus rings, touch targets from 44x44px via `@media (pointer: coarse)`.
- **Optical geometry:** nested border-radius using the formula $R_{\text{outer}} = R_{\text{inner}} + \text{Padding}$.
- **Performance budget:** no `transition: all`, iOS Zoom protection (font size from 16px).
- **Cross-platform hotkeys:** `Cmd+K` / `Ctrl+K` support via `event.code === 'KeyK'`.

## 🛠️ Getting Started

```bash
# Install dependencies
npm install

# Start local dev server
npm run dev

# Run engineering budget check with budget-check
node ../../skills/web-ultimate-builder/scripts/budget-check.mjs index.html
```
