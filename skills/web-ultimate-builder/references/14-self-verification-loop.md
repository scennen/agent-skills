# Module 14: Agent Self-Verification Loop

> Agents prove quality with executed checks, never claims. Work is incomplete until this verification loop passes.

---

## 1. The Verification Law

Every deliverable passes a structured loop: **verify -> report -> fix -> re-verify.**

* Allow at most 3 iterations. After the third failed iteration, report the blocker and wait for user direction.
* Log each iteration concisely: what ran, what failed, and what changed.

---

## 2. Static Pass

Run static checks without launching a browser. Execute `scripts/budget-check.mjs <path>` to catch `transition: all`, sub-16px inputs, unsized images, and missing press states.

1. **Scan for stubs:** Flag `` `TODO` ``, `` `FIXME` ``, `` `lorem ipsum` ``, and empty handlers as blockers.
2. **Scan banned CSS:** Flag `transition: all`, `scale(0)` without opacity, and animated `width`/`height`/`top`/`left`.
3. **Verify data math:** Reconcile totals, percentages, and pricing breakdowns manually (table total equals sum of rows).
4. **Verify local paths:** Confirm all relative links and referenced asset files exist on disk.
5. **Verify markup and metadata:** Check valid `SKILL.md` frontmatter, valid JSON-LD, single `<h1>`, and ARIA labels on icon buttons.

---

## 3. Live Browser Pass

Follow the full 7-step QA protocol in Module 16 (`references/16-browser-qa.md`) covering console, responsiveness, keyboard flow, and slow networks.

Execute on every delivered page:

1. **Desktop 1440px and Mobile 375px:** Capture screenshots at both widths with zero horizontal scrolling.
2. **Tablet 768px:** Check intermediate breakpoints so grids never break or overlap.
3. **Keyboard Tab flow:** Step from start to finish verifying visible focus rings and logical order.
4. **Clean console:** Confirm zero console errors and zero failed requests (404, CORS, fonts).
5. **Click flows:** Trigger every interactive control and verify `:active` press feedback on buttons.
6. **UI states:** Trigger `loading -> empty -> error -> success` states (simulate offline failures in DevTools).
7. **Reduced motion:** Enable `prefers-reduced-motion: reduce` and confirm animations stop while keyboard actions run in 0ms.

---

## 4. Metrics Pass

* **Mobile Lighthouse:** Target Performance >= 90, Accessibility >= 95, Best Practices >= 95, SEO >= 95 on public pages.
* **Core Web Vitals:** Confirm `LCP <= 2.5s`, `INP <= 200ms`, and `CLS <= 0.1` on slow 3G throttling (Module 13).
* **Color contrast:** Verify >= 4.5:1 for body text and >= 3:1 for large display headings.

---

## 5. Security Pass

Run a fast pre-handoff check (full checklist in `09-security-and-prelaunch.md`):

1. Zero private secrets exposed in client code.
2. Server validates every input payload.
3. Server enforces authentication and row ownership (IDOR checked).
4. Form validation errors preserve all entered user values.

---

## 6. Self-Verification Report Format

Keep reports to three factual blocks with zero fluff:

```
## Self-Verification Report (Iteration N)

CHECKED: static pass, browser 375/768/1440, mobile Lighthouse, contrast
PASSED: <item>: measured result
FAILED: <item>: factual defect (e.g., CLS 0.18 > 0.1 from unsized hero image)
FIXED: <change> + re-measured result
REMAINING: <item>: blocker and next step (only after iteration 3)
```

---

## 7. Quick Static Check Script

Save this script inside project deliverables and run before handoff:

```bash
#!/usr/bin/env bash
# static-pass.sh: fast static check for stubs and banned CSS
# Usage: ./static-pass.sh [source-dir] (defaults to src)
set -uo pipefail

fail=0
SRC="${1:-src}"

if grep -RInE "// ?(TODO|FIXME)|/\* ?(TODO|FIXME)" "$SRC"; then
  echo "❌ Found TODO/FIXME stubs — banned by Module 06"
  fail=1
fi

if grep -RInE "transition:[[:space:]]*all" "$SRC"; then
  echo "❌ Found transition: all — replace with transform and opacity (Module 05)"
  fail=1
fi

if grep -RInEi "lorem" "$SRC"; then
  echo "❌ Found lorem placeholder text — banned by Craft Floor (Module 06)"
  fail=1
fi

if [ "$fail" -eq "0" ]; then
  echo "✅ Static pass succeeded"
else
  echo "💥 Static pass failed: fix issues above"
fi
exit "$fail"
```

This script prints exact failure reasons and exits non-zero in headless CI environments.

---

## 8. Honest Reporting Rule

* Never claim "done" while requirements fail or remain unchecked. Hidden defects break trust.
* If any check cannot run locally (missing network or credentials), log it explicitly under `REMAINING`.
