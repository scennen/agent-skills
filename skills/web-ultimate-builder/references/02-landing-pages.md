# Module 02: Premium Landing Page Architecture

> Combines Task-Driven Design and sticky scroll choreography to prove product value interactively.

A strong landing page tells an interactive story. It removes visitor skepticism by demonstrating the product in action.

---

## Core Rule: "Show, Don't Just Tell"

* **Bad approach:** Write "We built a fast spreadsheet editor" beside an abstract illustration or static screenshot.
* **Professional approach:** Embed an interactive mini-widget directly above the fold. Let visitors click, sort columns, and see instant feedback.

---

## Task-Driven Design

Most AI-generated landing pages fail because they list passive marketing claims that nobody reads. Task-Driven Design structures the page around **an action the visitor takes right now**:

| Product | Passive Approach (Weak) | Task-Driven Approach (3x Conversion) |
| :--- | :--- | :--- |
| **B2B Fintech** | Cards saying "Fast payouts", "Low fees" | **Interactive simulator:** Enter monthly volume and drag a slider to see net savings vs. your bank. |
| **DevOps / Cloud** | Feature bullets: "Auto-deploy", "Log monitoring" | **Live sandbox:** Paste a repo URL to parse `package.json` in 1 second and render the architecture map. |
| **SaaS Calendar** | "Easy team scheduling for everyone" | **Interactive time slot:** Click an open slot directly on the landing page to preview event creation. |

---

## Sticky Scroll Choreography

Replace long monotonous stacks of sections with **Sticky Storytelling**:

```
┌───────────────────────────────┬───────────────────────────────┐
│ Left Column (Story Steps)     │ Right Column (Sticky Screen)  │
│                               │                               │
│ [Step 1: Connect Data Source] │ ┌───────────────────────────┐ │
│ Step 1 copy (active)          │ │ UI Preview: Step 1        │ │
│                               │ │ (Live diagram animation)  │ │
│ [Step 2: Automated Analysis]  │ └───────────────────────────┘ │
│ Step 2 copy (scrolls)         │ Right panel stays pinned      │
│                               │ (`sticky top-24`) on scroll   │
│ [Step 3: Export Report]       │ and transitions its internal  │
│ Step 3 copy (scrolls)         │ UI state smoothly             │
└───────────────────────────────┴───────────────────────────────┘
```

* As the user scrolls down, the left column steps through each stage of solving the problem.
* Pin the right column with `sticky top-28`. Keep the product frame fixed while switching tabs and updating live data per step.

---

## 8-Step Master Landing Structure

```
[1. Hero Section with Live Product Fragment]
       │
[2. Immediate Social Proof (Trust Anchor)]
       │
[3. Problem & Contrast Demo (Before / After)]
       │
[4. Narrative Bento Grid (Features in Action)]
       │
[5. Sticky Scroll Choreography or Task Simulator]
       │
[6. Transparent Pricing Matrix]
       │
[7. Objection-Handling Smart FAQ]
       │
[8. Closing Conversion Anchor (Closing CTA)]
```

---

## 1. Hero Section: 4 Proven Patterns

### Pattern A: Split-Screen Tactical
* **Left (45–50%):** Crisp 2–3 line `<h1>`, subhead, CTA, and customer avatars (`4.9/5`). Add a friction reducer ("14 days free • No card needed").
* **Right (50–55%):** Interactive mock of the live application with real tabs, mode toggles, thin borders, and soft elevation shadows.

### Pattern B: Interactive Sandbox Hero
* Center the headline, then place a **full-width interactive sandbox** right below it with live inputs and instant output.

### Pattern C: Developer / Terminal First
* Left: concrete engineering benefit.
* Right: terminal window with a copyable install command (`npm i @package`) or syntax-highlighted tabs (`TypeScript` / `Python` / `Go`).

### Pattern D: Bold Editorial
* Oversized full-width high-contrast headline with an italic accent word above an interactive visual canvas.

---

## 2. Narrative Bento Grid

* **Avoid:** 4 identical squares containing generic icons and paragraphs.
* **Use instead:**
  * **1 King Card (2/3 width or 2 rows):** Demonstrates the flagship feature as a working micro-interface.
  * **2 Medium Cards (1/3 width):** Show supporting capabilities such as integrations, security, or team workflows.
  * **1 Narrow Strip:** Highlights throughput, latency benchmarks, or supported formats.

---

## 3. Pricing Architecture

* **Billing toggle:** Place a "Monthly / Annual (Save 20%)" switch with smooth numeric transitions.
* **Recommended plan highlight:** Increase height slightly and apply an accent border. Add a verified badge ("Chosen by 75% of teams").
* **Clear scope:** Use green checkmarks for included features and muted strikethrough text for lower-tier limits.
* **Risk reversal:** Add a clear reassurance note ("14-day trial. Cancel in 1 click inside settings.").

---

## 4. Objection-Handling Smart FAQ

Answer **real buyer objections** directly:
* "What happens to my data if I cancel my subscription?"
* "How do I migrate existing records from another tool without data loss?"
* "Does the platform meet security and privacy standards (`GDPR`, `152-FZ`, `SOC2`)?"

Render answers inside accessible, smoothly animated accordion items.

---

## 5. Responsiveness, Breakpoints, and Max Width

1. **Breakpoint grid:**
   * Verify layouts at five core widths: `360px`, `768px`, `1024px`, `1280px`, and `1440px`.
   * Test intermediate widths between breakpoints to catch wrapping bugs.
2. **Content width cap:**
   * Constrain main content containers to 1440px (`max-w-[1440px] mx-auto`).
   * Stretch section backgrounds and horizontal dividers across the full viewport (`w-full`).
3. **Responsive units:**
   * Use `clamp()`, `rem`, `%`, and `vw` for fluid type and spacing scales.
   * Eliminate horizontal scrollbars at every viewport width.

---

## 6. F- and Z-Reading Patterns

1. **Z-pattern above the fold:**
   * Eyes enter at the top-left logo.
   * Gaze sweeps right to the primary navigation CTA.
   * Gaze travels diagonally down to the Hero value proposition.
   * Scanning lands on the primary Hero action button.
2. **F-pattern in content sections:**
   * Put the core claim in the first words of each heading.
   * Left-align clear subheadings and bullet lists.
   * Visitors scan headings and bullets before reading dense paragraphs.

---

## 7. Adaptive Composition and Mobile Flows

1. **Restructure beyond scaling:**
   * Reflow section grids deliberately on mobile screens instead of shrinking desktop columns.
   * Reorder key blocks with `order-first` or `order-last` when priority shifts.
   * Place interactive product widgets directly beneath the value proposition.
2. **One-Thumb Zone ergonomics:**
   * Place primary mobile controls and sticky CTAs in the lower half of the viewport.
   * Verify form typing and tap reach using one thumb on real phones.

---

## 8. Shrinking Header and Back to Top

1. **Shrinking header:**
   * Show a spacious header above the fold.
   * On scroll, compact header height and apply subtle backdrop blur (`backdrop-blur-md`).
2. **Back-to-Top button:**
   * On long landing pages, provide a floating Back-to-Top control.
   * Reveal the button only after the user scrolls past the first viewport.
   * Scroll smoothly back to the top when clicked.

---

## 9. Repeating CTAs and Custom 404 Page

1. **Repeat primary CTAs:**
   * Never force visitors to scroll back to the top to sign up.
   * Repeat the primary CTA after major proof and pricing sections.
2. **Custom 404 error page:**
   * Style the 404 page using the active project design system.
   * Include a direct link to the home page and a quick search input.
