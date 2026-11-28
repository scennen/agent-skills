# Golden Brief 02: Developer CLI Tool Landing Page (DevTools)

## 📌 Task Passport
- **Domain:** Developer tools, terminal utilities.
- **Interface Mode:** `Persuade` (conversion landing page).
- **Design Archetype:** *High-Density Technical* (dark theme, monospace code, Bento Grid).
- **Target Audience:** Backend developers, DevOps engineers, and architects.

---

## 🎯 Product Goal
Convince developers to install the CLI utility in their terminal and subscribe to releases.
Offer: "Local commit security audit in 200ms without sending code to the cloud."

---

## 🏛️ Content and Copywriting Requirements
1. **Hero section:**
   - Build the offer by formula: `[Outcome] + [Timeframe] + [No pain]`.
   - Include an interactive terminal block with an install-command copy button.
   - Build a live HTML/CSS terminal instead of a static image.
2. **Anti-slop manifesto:**
   - Forbid template purple blur orbs (`blur-3xl`).
   - Avoid anti-slop stop-words such as <del>"revolutionize your code"</del> or <del>"seamless magic"</del>.
   - Take all numbers strictly from benchmarks. Forbid invented speedup percentages.
3. **Bento Grid:**
   - Include 3 architecture cards: Local AST Parser, CVE Signature Database, Zero Overhead.

---

## 🖥️ UI Requirements
1. **Accessibility and interaction:**
   - Add tactile button feedback via `active:scale-[0.97]`.
   - Show keyboard focus rings via `focus-visible:ring-2`.
   - Forbid `transition: all`. Allow only `transform`, `opacity`, and color transitions.
2. **Mobile layout (375px):**
   - Prevent horizontal scrolling (`scrollWidth <= clientWidth`).
   - Wrap long command lines cleanly inside the terminal block.

---

## ✅ Acceptance Criteria
- [ ] Pass `budget-check.mjs` and `live-dom-audit.mjs` with zero errors.
- [ ] Switch the terminal copy button label to "Copied" in 0ms.
- [ ] Achieve at least 95% WCAG AA accessibility score.
