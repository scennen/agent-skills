# Module 16: Live Browser QA Protocol

> Static linters catch syntax mistakes. Live browsers catch broken layouts. Ship only after passing both tiers.

---

## 1. Two-Tier Verification

Pair the static check in Module 14 with live runtime verification:

| Tier | Tool | What It Catches |
| :--- | :--- | :--- |
| 1. Static | `scripts/budget-check.mjs` | Code violations: `transition: all`, sub-16px inputs, CLS risks |
| 2. Live Browser | Agent browser / Playwright | Runtime failures: console errors, broken clicks, overlapping sticky headers, offline crashes |

Static linters cannot click buttons or notice when a sticky header covers a CTA.

---

## 2. The 7-Step Live Browser Protocol

Execute every step sequentially and record a clear pass (`✅`) or defect (`❌`) verdict:

### Step 1. Load and Initial Render
Open the target URL or local build in a real browser. If the page fails to render within 5 seconds, flag a blocker.

### Step 2. Zero Console Errors
Inspect the browser console log. Treat red JavaScript errors as release blockers and log deprecation warnings to the backlog.

### Step 3. Core User Click Flows
Walk through every primary user journey manually:
* **Landing (`Persuade`):** Scroll top to bottom -> interact with hero demo -> click CTA -> switch pricing -> open FAQ.
* **App (`Operate`):** Sign in -> filter data table -> submit record form -> verify saved row.

### Step 4. Form Validation (Module 12)
Submit an empty form, invalid inputs, and valid data. Confirm errors guide the user cleanly instead of printing raw codes like `Error: field required`.

### Step 5. Responsive Viewports (375 / 768 / 1440px)
Capture screenshots at `375px`, `768px`, and `1440px`. Hunt for horizontal overflow, overlapping text, illegible contrast, and touch targets under `44px`.

### Step 6. Keyboard-Only Navigation
Navigate the entire page using `Tab`, `Shift+Tab`, `Enter`, and `Escape` only. Confirm logical tab order, visible focus rings, and zero focus traps.

### Step 7. Throttled Network and Empty States
Throttle network to offline or mock a server error. Confirm skeletons render during loading, error banners recover cleanly, and empty states render instead of blank screens.

---

## 3. Browser QA Exit Criteria

Sign off only when all five criteria pass:
1. Browser console shows 0 errors across every step.
2. Primary user journeys complete end to end with zero dead clicks.
3. `375px`, `768px`, and `1440px` captures show zero horizontal scroll and zero element collisions.
4. Keyboard navigation reaches and triggers the primary conversion action cleanly.
5. Every offline error and empty dataset displays a designed recovery state.

Present findings in the same Before/After format used in Modules 07 and 02: before screenshot -> verdict -> after screenshot.
