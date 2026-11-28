# Module 19: Assets and Media Guide

This guide sets the rules for choosing, importing, and optimizing icons, photos, avatars, and CSS background textures.

---

## 1. Icons: Lucide and Phosphor

Pick one icon library per project. Never mix different icon families across the same interface.

### Recommended Libraries:
1. **Lucide Icons** — Best for crisp SaaS apps, dashboards, and high-density technical UI.
2. **Phosphor Icons** — Best for expressive interfaces needing multiple stroke weights (`thin`, `regular`, `bold`, `duotone`).

### Integration Rules:
1. In React projects, import icon components explicitly:
   ```tsx
   import { CheckCircle2, ChevronRight, AlertTriangle } from 'lucide-react';
   ```
2. In static HTML projects, inline clean SVG paths:
   ```html
   <svg class="w-5 h-5 text-emerald-500" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
     <path d="M12 22c5.523 0 10-4.477 10-10S17.523 2 12 2 2 6.477 2 12s4.477 10 10 10z"/>
     <path d="m9 12 2 2 4-4"/>
   </svg>
   ```
3. Add `aria-hidden="true"` to all decorative icons.
4. Add `aria-label="Action description"` to every icon-only button.

---

## 2. Photos: Unsplash CDN Patterns

Serve compressed, pre-cropped URLs sized to match their layout container.

### Unsplash CDN URL Format:
```text
https://images.unsplash.com/photo-[PHOTO_ID]?auto=format&fit=crop&w=[WIDTH]&q=80
```

### Curated Photo IDs by Domain:

#### Finance, SaaS, and Analytics:
- Modern workspace: `photo-1497215728101-856f4ea42174?auto=format&fit=crop&w=1200&q=80`
- Architectural office facade: `photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=1200&q=80`
- Laptop analytics dashboard: `photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=1200&q=80`

#### Engineering and Cloud Infrastructure:
- Server racks: `photo-1558494949-ef010cbdcc31?auto=format&fit=crop&w=1200&q=80`
- Code monitor: `photo-1555066931-4365d14bab8c?auto=format&fit=crop&w=1200&q=80`
- Minimal mechanical keyboard: `photo-1587829741301-dc798b83add3?auto=format&fit=crop&w=1200&q=80`

#### Products and E-Commerce:
- Minimal product packaging: `photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=1200&q=80`
- Designer desk flatlay: `photo-1513542789411-b6a5d4f31634?auto=format&fit=crop&w=1200&q=80`

### Image Rules:
1. Always declare explicit `width` and `height` attributes on `<img>` tags to prevent layout shift (`CLS = 0`).
2. Add `loading="lazy"` to every image rendered below the fold.
3. Add `fetchpriority="high"` on the primary above-the-fold Hero image.

---

## 3. Avatars and Fallbacks

Never load random unverified third-party stock faces for user profiles.

### Initials Avatar Component (Zero External Requests):
```html
<div class="w-10 h-10 rounded-full bg-slate-800 text-slate-200 font-medium text-sm flex items-center justify-center border border-slate-700 select-none" aria-hidden="true">
  AI
</div>
```

### DiceBear API Generator (Deterministic Initials):
```text
https://api.dicebear.com/7.x/initials/svg?seed=AlexanderIvanov&backgroundColor=0f172a&textColor=f8fafc
```

---

## 4. Background Patterns and Textures

Never place heavy raster textures or blurred gradient orbs behind content.

### Lightweight CSS Grid:
```css
.bg-grid-pattern {
  background-size: 32px 32px;
  background-image:
    linear-gradient(to right, rgba(255, 255, 255, 0.05) 1px, transparent 1px),
    linear-gradient(to bottom, rgba(255, 255, 255, 0.05) 1px, transparent 1px);
}
```

### Dot Matrix Pattern:
```css
.bg-dot-matrix {
  background-image: radial-gradient(rgba(255, 255, 255, 0.1) 1px, transparent 1px);
  background-size: 20px 20px;
}
```
