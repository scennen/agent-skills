# Golden Brief 07: Developer API Documentation Reader (API Docs)

## 📌 Task Passport
- **Domain:** Technical documentation, REST and GraphQL API specifications.
- **Interface Mode:** `Read` (optimal readability for long technical text).
- **Design Archetype:** *Swiss Minimalist* (focus on typographic hierarchy and code).
- **Target Audience:** Third-party developers, integrators, and systems engineers.

---

## 🎯 Product Goal
Provide instant endpoint search and comfortable documentation reading with runnable request examples.
Offer: "Complete payment gateway API reference with ready-to-run cURL and TypeScript examples."

---

## 🏛️ Typography and Layout Requirements
1. **Reading column:**
   - Constrain text line width to 65–75 characters to reduce eye strain.
   - Keep body copy line-height at least 1.6.
2. **Code blocks:**
   - Use a monospace font with ligature support (`JetBrains Mono` or `Fira Code`).
   - Add a "Copy Code" button with instant 0ms state feedback.
3. **Navigation:**
   - Render a two-level Table of Contents highlighting the active section on scroll.

---

## 🖥️ UI Requirements
1. **Documentation search:**
   - Open full-text documentation search on `Cmd+K` / `Ctrl+K`.
2. **Color themes:**
   - Provide light and dark OKLCH themes maintaining at least 7:1 contrast for code.

---

## ✅ Acceptance Criteria
- [ ] Exceed WCAG AAA contrast (>= 7:1) across all text.
- [ ] Open hotkey full-text search instantly in 0ms.
- [ ] Ship with 0 typography or accessibility errors.
