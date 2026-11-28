# Battle-Ready Prompt: "Severnaya" Coffee Shop Landing Page

> Compiled from raw request: "build a website"
> This is a synthetic compilation example: all facts are fictional and do not describe a real business.
> Date: 2026-11-10 · Execution profile: agent, single session · Decision owner: coffee shop owner

## 1. Executor Role

You are a frontend engineer and design engineer experienced in small-business landing pages. You drive the task to delivery without further clarification, except items marked as assumptions.

## 2. Project Context

Coffee shop "Severnaya" (Yekaterinburg, Lenina St. 24) opened three months ago. The site serves as the single entry point from search and maps. Budget: zero for development outside this session; staff is one owner and two baristas. The repo has `starters/static-starter` (HTML5 + Tailwind + OKLCH tokens) — use it. The menu is in `docs/menu.md`; if the file is missing, request it from the owner before starting.

## 3. Goal

A single-page landing site that guides the visitor to the "Book a Table" action.

## 4. Audience

City residents aged 25–40, mostly on mobile, searching "coffee shop nearby" and landing from search and maps. Time for first impression: 5 seconds.

## 5. Scope

**Included:**
* Sections: hero with offer and "Book a Table" button, 6-item menu with prices, 3-photo gallery, map and address, booking form (name, phone, guest count, time), footer with opening hours.
* Hero UI demo (live HTML/CSS, not an image).

**Out of Scope:**
* Online payments and deposits, takeaway orders (escrow and kitchen are not ready).
* Admin panel and user account, blog, mobile app.
* SEO beyond basic semantics and meta tags.

## 6. Requirements

**Functional:**
* The booking form submits to webhook `https://hooks.example.com/north-booking` and shows all 4 states: Loading, Empty, Error, Success.
* The menu renders from a single data array; prices in the menu and footer match.
* The hero booking button scrolls to the form (anchor) without reloading the page.

**Non-Functional:**
* Text contrast at least 4.5:1; touch targets at least 44x44 on touch screens.
* LCP under 2.5s on throttled 4G; CLS equals 0 (explicit aspect-ratio on media).
* All images in AVIF/WebP with explicit width/height; license attribution in `assets/manifest.json`.

## 7. Constraints

* Stack and environment: `starters/static-starter`, HTML5 + Tailwind, no frameworks or build tools beyond Vite.
* Timeline and budget: one session; no external paid services.
* Do not touch: starter layout and tokens outside the task; third-party assets without a manifest license.
* Integrations: only the specified booking webhook.

## 8. Assumptions

* [ASSUMPTION: menu prices come from `docs/menu.md`; if missing, owner provides before start — confirm]
* [ASSUMPTION: copy tone is direct, without ad clichés, per ASD-STE100 — confirm]
* [ASSUMPTION: photos come from owner's `assets/raw/`; if empty, ask before using stock — confirm]

## 9. Acceptance Criteria

* `npm run ci` and `node skills/web-ultimate-builder/scripts/budget-check.mjs index.html` exit with zero errors.
* The form shows all 4 states; on HTTP 500 from webhook, Error state appears with retry.
* Menu price totals match the footer; no `[CLARIFY]` markers exist in code.
* LCP < 2.5s, CLS = 0 in Lighthouse (mobile emulation).
* All images pass `asset-pipeline --check` (hero weight ≤ 150 KB).

## 10. Output Format

Branch `feat/coffee-landing`, pull request into `main` with description, preview link, and checklist from Section 9.

## 11. How to Verify the Result

1. Open preview `index.html` in the browser at 375px and 1440px.
2. Submit the booking form with test data and wait for Success; then repeat with webhook stopped and verify Error.
3. Compare three menu prices against the footer prices — they must match.
4. Attach `budget-check.mjs` and Lighthouse (Performance, Accessibility) output to the PR.

## 12. Agent Prohibitions

* Do not add payments, delivery, or takeaway — they are out of scope.
* Do not invent address, phone, or opening hours: only from `docs/` or the owner.
* Do not use stock photos without a row in `assets/manifest.json`.
* Do not delete or rewrite existing starter design-system tokens.
* When unsure about an irreversible action (publish, DNS, paid service) — stop and ask the owner.
