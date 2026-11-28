---
name: asset-pipeline
version: 1.0.0
description: >-
  Optimizes media assets and tracks image licenses. Generates responsive AVIF
  and WebP files at 480px, 960px, and 1600px widths. Maintains source,
  author, and alt metadata in assets/manifest.json while enforcing LCP image
  size budgets. Trigger when compressing heavy graphics, configuring
  responsive images, or auditing media attribution.
---

# Asset Pipeline: Media Optimization, Formats, and Licenses

This skill checks one core question: **Do images load fast under LCP budgets without license violations?**

---

## 🚫 Anti-Manifest (Forbidden Practices)

1. ❌ Unoptimized heavy images (a raw 5MB PNG above the fold).
   * **Instead:** Generate AVIF and WebP variants with `scripts/assets.mjs`.
   * **Why:** Heavy images degrade LCP scores and drive user bounce.
2. ❌ Images without source attribution or license entries in the manifest.
   * **Instead:** Record the source URL and author for every file in `assets/manifest.json`.
   * **Why:** Unlicensed third-party images expose the business to legal claims.
3. ❌ Synthetic placeholder images (*picsum.photos* or blank gray boxes).
   * **Instead:** Request real photos via `grill-me` or build live HTML UI fragments.
   * **Why:** Fake placeholders look cheap and obscure the real product.

---

## 🧭 Skill Navigator

* [references/sources.md](references/sources.md) — Approved media sources, Unsplash rules, and license attribution.
* [scripts/assets.mjs](scripts/assets.mjs) — Batch AVIF/WebP compressor and manifest validator.

---

## ⚡ Usage Commands

```bash
# 1. Compress all raw source images from assets/raw into AVIF and WebP
node skills/asset-pipeline/scripts/assets.mjs

# 2. Validate alt text, license metadata, and file weight budgets
node skills/asset-pipeline/scripts/assets.mjs --check
```

---

## 🤝 Related Skills

* `web-ultimate-builder` — Validates `width`, `height`, `alt`, and lazy loading through `budget-check.mjs`.
* `grill-me` — Collects real project photos from the user during discovery interviews.
* `persuade-landing` — Uses optimized banners for hero sections and Open Graph tags.
