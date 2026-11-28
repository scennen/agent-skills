# Module 17: Post-Release Measurement and Growth

> Launch is the start of real product telemetry, not the finish line. Measure behavior before optimizing design.

---

## 1. Metrics First (Define Before Coding)

Lock success metrics during Phase 0/1 of the brief before writing a pixel of UI:

```
[User Action] + [Measurement Method] + [Target Threshold]
```

Examples for landing pages (`Persuade`):
* **CTA conversion:** Page visits -> Primary CTA clicks. Target: `>= 4%`.
* **Read depth:** Scroll depth `>= 75%` across `>= 40%` of sessions.
* **Above-the-fold capture:** Newsletter or demo signup in Hero. Target: `>= 6%`.

Examples for web services (`Operate`):
* **Time-to-value:** Account creation -> first completed core action `<= 3 minutes`.
* **Retention:** `WAU/MAU` ratio and weekly adoption of core workflow features.

Without pre-assigned metrics, redesigns rely on opinion instead of evidence.

---

## 2. Event Taxonomy (`object_action`)

Maintain one consistent analytics dictionary across the entire product using `object_action` naming:

| Event | Parameters | Meaning |
| :--- | :--- | :--- |
| `cta_click` | `location`, `label` | Click on a primary call-to-action |
| `form_submit` | `form_id`, `status` (`ok`/`error`) | Form submission and validation outcome |
| `pricing_view` | `plan`, `source_scroll` | User reaches or compares pricing plans |
| `signup_started` / `signup_done` | `method` | Registration funnel progression |
| `feature_used` | `feature_id` | Actual feature adoption in app |
| `error_shown` | `screen`, `code` | User-facing error observability |

Naming rules: use `snake_case`, allow zero ad-hoc event names, and cap core events at 30. Dispatch events through a dedicated data layer (`window.dataLayer.push(...)`), not inline JSX handlers.

---

## 3. Privacy by Design

* Never send PII (emails, phone numbers, names) in analytics payloads; send salted hashes or internal UUIDs only.
* Display a consent banner before activating non-essential tracking scripts (`GDPR`, `152-FZ`).
* Enable IP anonymization by default inside the analytics provider.
* Document every tracked event and parameter inside `privacy.md` alongside source code.

Design cookie-free or consent-mode analytics upfront rather than stripping telemetry retroactively.

---

## 4. Controlled Experiments (A/B Loop)

* Test one hypothesis per experiment with one variant against control and one primary decision metric.
* Calculate minimum sample size beforehand and run each test for at least one full weekly cycle.
* Never peek and stop early; conclude experiments strictly at pre-defined sample thresholds.
* Close every experiment with an explicit `ship` / `iterate` / `kill` entry in `CHANGELOG.md`.

---

## 5. Pipeline Feedback Loop

Measurement closes the loop across Modules 11, 14, and 16:
1. **SEO (Module 11):** Drives qualified traffic -> standardize UTM tags and funnel goals first.
2. **Browser QA (Module 16):** Verifies event firing -> broken tracking events block release.
3. **Self-Verification (Module 14):** Confirms events match the taxonomy before deployment.
4. **Refinement (Module 08):** Feeds real post-launch numbers into `/distill` and `/bolder` decisions instead of guesswork.
