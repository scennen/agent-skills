# Module 05: Agent Self-Verification Loop

> Prove quality through executed checks instead of verbal claims. Never mark work complete until this loop passes.

---

## 🧭 1. Verification Law

Every deliverable passes one cycle: **check → report → fix → re-verify.**

* Run at most 3 fix iterations. After iteration 3, report any remaining blocker to the user and pause.
* Record a short structured report after each iteration listing checks run, failures, and verified fixes.

---

## ✅ 2. Static Pass (Code Inspection)

Run static checks without a browser. `budget-check.mjs` in `web-ultimate-builder` enforces items 2 and 5 automatically:

1. **Scan for stubs:** Flag `TODO`, `FIXME`, `lorem ipsum`, or empty click handlers as release blockers.
2. **Scan for banned motion:** Reject `transition: all`, `scale(0)` entrances without opacity, and animated layout properties (`width`, `height`, `top`, `left`).
3. **Verify math consistency:** Recompute totals, percentages, and pricing tiers manually to confirm table sums match KPI cards.
4. **Verify links and assets:** Confirm every relative Markdown link and asset file path exists on disk.
5. **Validate markup structure:** Confirm valid `SKILL.md` frontmatter, JSON-LD syntax, semantic `<h1>` hierarchy, and ARIA labels on icon buttons.

---

## 🖥️ 3. Live Pass (Real Browser Checks)

Run live browser verification on every page:

1. **Desktop 1440px and mobile 375px:** Capture screenshots at both widths and confirm zero horizontal scroll.
2. **Tablet 768px:** Check intermediate breakpoints for grid collapse or text clipping.
3. **Tab navigation:** Traverse every interactive control from start to end and confirm visible focus rings.
4. **Clean console:** Confirm zero runtime errors, 404 responses, CORS blocks, or missing font files.
5. **Interactive handlers:** Trigger every button and verify real state updates plus `:active` press feedback.
6. **4 core UI states:** Trigger loading, empty, error (via DevTools Offline mode), and success views physically.
7. **Reduced motion:** Enable `prefers-reduced-motion: reduce` and confirm animations stop. Verify keyboard actions run in 0ms.

---

## 📈 4. Metrics Pass

* **Mobile Lighthouse:** Meet Performance ≥ 90, Accessibility ≥ 95, Best Practices ≥ 95, and SEO ≥ 95 (for public pages).
* **Core Web Vitals:** Confirm LCP ≤ 2.5 s, INP ≤ 200 ms, and CLS ≤ 0.1 under throttled 3G emulation (module 03).
* **Contrast:** Verify body text ≥ 4.5:1 and large headings ≥ 3:1.

---

## 🔐 5. Security Pass

Run this baseline pre-handoff check (see `web-ultimate-builder` module `09-security-and-prelaunch.md` for full audits):

1. Keep secrets out of client bundles.
2. Re-validate all inputs on the server.
3. Enforce server-side authorization and ownership checks against IDOR.
4. Preserve user form inputs when server submissions fail.

---

## 📝 6. Self-Verification Report Format

Keep reports factual and concise across three status buckets:

```
## Self-Verification Report (Iteration N)

CHECKED: static scan, browser 375/768/1440, mobile Lighthouse, contrast
PASSED: <item>: measured result
FAILED: <item>: observed fact (for example, CLS 0.18 > 0.1 from hero image missing width)
FIXED: <change made> + re-measured result
REMAINING: <item>: blocker reason and next action (only after iteration 3)
```

---

## 🧪 7. Static Check Helper Script

Save this helper script into target projects to gate edits before browser tests:

```bash
#!/usr/bin/env bash
# static-pass.sh: fast static scan for stubs and banned CSS rules
# Usage: ./static-pass.sh [source_dir] (defaults to src)
set -uo pipefail

fail=0
SRC="${1:-src}"

if grep -RInE "// ?(TODO|FIXME)|/\* ?(TODO|FIXME)" "$SRC"; then
  echo "❌ TODO/FIXME stubs found — forbidden by Craft Floor"
  fail=1
fi

if grep -RInE "transition:[[:space:]]*all" "$SRC"; then
  echo "❌ transition: all found — replace with explicit properties"
  fail=1
fi

if grep -RInEi "lorem" "$SRC"; then
  echo "❌ Placeholder text lorem found — forbidden by Law of Completion"
  fail=1
fi

if [ "$fail" -eq "0" ]; then
  echo "✅ Static check passed"
else
  echo "💥 Static check failed: fix items above"
fi
exit "$fail"
```

The script prints each failing line and returns a non-zero exit code for headless CI pipelines.

---

## ♟️ 8. Honest Reporting Rule

* Never claim work is done while required checks fail or remain unverified.
* If environment limits prevent a check (such as missing network or credentials), record it explicitly under `REMAINING`.

---

## 🧪 9. Test Discrimination and Screen Reader Checks

1. **Avoid circular mock tests:** Prove mocked tests fail when implementation breaks. Assert real contracts and realistic payloads instead of trivial stubs.
2. **Modal focus management:** Move keyboard focus inside dialogs on open. Return focus to the trigger button when closing with `Escape`.
3. **Form error summary:** On multiple validation errors, move focus to an alert summary (`role="alert"`) linking directly to invalid fields.
4. **Zoom and carousels:** Never use `user-scalable=no` or `maximum-scale=1`. Pause auto-rotating carousels on focus or `prefers-reduced-motion`.
