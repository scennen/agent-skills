# Module 07: Final Audit Checklist and Review Format

Before declaring work done or deploying to production, pass a **dual quality audit**:
1. **Design and Engineering Audit (16 items)** — visual hygiene, responsiveness, accessibility, and motion physics.
2. **Security and Pre-Launch Audit (27 base + 7 stack rules = 34 rules)** — keys, RLS, cookies, injection defense, and HTTP headers.

---

## PART I: Design, Copy, and Ergonomics (16 Items)

### I. Visual Cleanliness and Style (Anti-Slop Check)
- [ ] **1. No purple AI gradients:** Background uses a clean dark or light surface with subtle texture (`bg-grid-subtle`).
- [ ] **2. No uniform icon cards:** Features use an asymmetric Bento Grid anchored by a strong King Card.
- [ ] **3. No fake screenshots:** Product previews render as live interactive HTML and CSS components.
- [ ] **4. Strict 60-30-10 color balance:** One canvas tone, one structural surface tone, and one primary CTA accent.

### II. Copy, Clarity, and ASD-STE100
- [ ] **5. Banned phrases removed:** Copy contains zero template clichés such as `` `not just X, but Y` `` or marketing fluff.
- [ ] **6. ASD-STE100 compliance:** Sentences stay within 20 words, use active voice, put conditions first, and limit noun clusters.
- [ ] **7. Action-oriented CTAs:** Buttons follow Verb + Object (`"Calculate savings"`, never `"Next"`).
- [ ] **8. Friction reducer present:** Primary CTA displays a reassurance note about trial terms or card requirements.

### III. Mobile Responsiveness
- [ ] **9. Verified at 375px:** Zero horizontal scrolling (`overflow-x: clip` active).
- [ ] **10. Adequate touch targets:** All mobile buttons and links measure at least 44x44px.
- [ ] **11. Zero Safari auto-zoom:** Every `input` renders at 16px font size or larger on mobile.

### IV. Accessibility and Ergonomics (A11y Check)
- [ ] **12. Visible keyboard focus:** Pressing `Tab` reveals a crisp focus ring around every interactive element.
- [ ] **13. Semantics and icon labels:** Icon-only buttons include `aria-label` or `<span class="sr-only">`.
- [ ] **14. Text contrast:** Body text meets a minimum contrast ratio of 4.5:1 against its background.

### V. Micro-Interactions and Motion Physics
- [ ] **15. Tactile button compression:** Buttons compress cleanly on press (`active:scale-[0.97]`).
- [ ] **16. Action-frequency compliance:** High-frequency shortcuts (`Cmd+K`, `Esc`) open in 0ms; `transition: all` is absent.

---

## PART II: Pre-Launch Security and Hardening

> See [references/09-security-and-prelaunch.md](09-security-and-prelaunch.md) and the `security-audit` skill for full rules and remediation snippets.

### Keys, Database, and Git Hygiene
- [ ] **1. API keys hidden:** Client bundles expose zero private secrets and no sensitive `NEXT_PUBLIC_` or `VITE_` keys.
- [ ] **2. Database isolated:** Database ports remain closed to `0.0.0.0/0`; connections require private VPC or SSL.
- [ ] **3. Git history clean:** `gitleaks` confirms zero leaked secrets; exposed keys are rotated immediately.
- [ ] **4. Environment variables validated:** Build fails fast if any required `.env` variable is missing.
- [ ] **5. Public DB key only on client:** Only `anon_key` runs client-side; `service_role` remains strictly server-side.
- [ ] **6. Row Level Security enabled:** Every database table enforces RLS policies.
- [ ] **7. Sensitive PII encrypted:** Personal identifiers and integration tokens use AES-256 encryption at rest.

### Auth, Access Control, and Admin Protection
- [ ] **8. Server-side authorization:** Every Server Action and Route Handler re-verifies the user session.
- [ ] **9. Admin panel locked down:** Admin routes use non-obvious paths plus mandatory 2FA.
- [ ] **10. IDOR defense:** Queries scope strictly to `user_id` from the verified server session.
- [ ] **11. Mass assignment blocked:** Zod schemas strip protected fields (`role`, `is_admin`, `balance`).
- [ ] **12. Hardened session cookies:** Cookies set `HttpOnly`, `Secure`, `SameSite=Lax`, and `__Host-` prefix.
- [ ] **13. CSRF defense active:** State-changing requests (`POST`/`PUT`/`DELETE`) validate CSRF tokens or origins.
- [ ] **14. Passwords hashed securely:** Passwords use `argon2id` or `bcrypt` with cost factor >= 12.

### Attack Mitigation and Payment Integrity
- [ ] **15. Server-side pricing:** Clients send IDs and quantities only; servers compute totals from the database.
- [ ] **16. Login rate limiting:** Auth endpoints cap attempts at 5 tries per 15 minutes.
- [ ] **17. Bot protection:** Public forms enforce Cloudflare Turnstile or honeypot checks.
- [ ] **18. Parameterized SQL:** All queries use bound parameters or ORM builders to block SQL injection.
- [ ] **19. Strict input validation:** Servers validate every body, query, and path parameter.
- [ ] **20. XSS sanitization:** User-supplied HTML passes through `DOMPurify` before rendering.

### API, Uploads, Infrastructure, and Testing
- [ ] **21. Upload restrictions:** Uploads check Magic Bytes, cap file size, and store assets in isolated S3 buckets.
- [ ] **22. Strict CORS:** Config bans `Access-Control-Allow-Origin: *` alongside credentialed cookies.
- [ ] **23. Security headers set:** Responses send CSP, `X-Frame-Options: DENY`, and `X-Content-Type-Options: nosniff`.
- [ ] **24. HTTPS and HSTS enforced:** All HTTP traffic redirects to HTTPS with `Strict-Transport-Security`.
- [ ] **25. Debug mode disabled:** Production disables detailed stack traces and public source maps.
- [ ] **26. Clean dependencies:** `npm audit` reports 0 Critical and 0 High vulnerabilities.
- [ ] **27. Security tests documented:** Fault-tolerance and authorization checks pass with a written security report.

---

## PART III: Complete Landing Page Checklist (59 Rules Across 8 Sections)

This checklist covers end-to-end creation, layout, polish, and verification for landing pages:

### 1. Responsiveness and Structure
- [ ] **1. Breakpoints:** Verify layout at 360, 768, 1024, 1280, and 1440px plus widths in between.
- [ ] **2. Fluid sizing:** Use `clamp()`, `rem`, `%`, and `vw` with zero horizontal overflow.
- [ ] **3. 1440px max container:** Center content with `max-w-[1440px] mx-auto` while extending backgrounds `w-full`.
- [ ] **4. F- and Z-patterns:** Arrange hero scanning in a Z-pattern and body sections in an F-pattern.
- [ ] **5. Adaptive layout order:** Restructure blocks for mobile viewports rather than shrinking desktop columns.

### 2. Performance
- [ ] **6. Image optimization:** Serve AVIF/WebP photos and vector SVG with `srcset` and `sizes`.
- [ ] **7. Lazy loading:** Add `loading="lazy"` to below-the-fold images only, never on the LCP image.
- [ ] **8. WOFF2 fonts:** Serve WOFF2 subsets only and apply `font-display: swap;`.
- [ ] **9. Asset fallbacks:** Handle image `onError`, system font fallbacks, and video `poster` frames.
- [ ] **10. Custom loader:** Match project styling without fake timer delays.
- [ ] **11. Core Web Vitals:** Pass `LCP < 2.5s`, `CLS < 0.1`, and `INP < 200ms` with zero layout shift.
- [ ] **12. Lean JS and CSS:** Remove dead code and minimize external client libraries.
- [ ] **13. Priority hints:** Add `fetchpriority="high"` on the hero LCP asset and preload critical fonts.

### 3. Motion and Interactivity
- [ ] **14. Intentional easing:** Specify duration, easing curve, and delay for every transition.
- [ ] **15. Smooth scroll:** Wrap `scroll-behavior: smooth;` inside `prefers-reduced-motion: no-preference`.
- [ ] **16. Overlay transitions:** Use `@starting-style` to animate opacity and scale from `0.9` to `1`.
- [ ] **17. Tactile buttons:** Apply `active:scale-[0.97]` or CSS `linear(...)` spring feedback.
- [ ] **18. Custom cursor:** Enable only on fine pointers and disable on touch screens.
- [ ] **19. Custom scrollbar:** Set ~16px track width and expand thumb hit area on hover.
- [ ] **20. Back to Top:** Reveal a smooth-scroll top button after the first viewport.
- [ ] **21. Hover states:** Style hover states for buttons, links, cards, icons, and nav items.
- [ ] **22. Padded icon hits:** Add padding around small icons so click targets stay generous.
- [ ] **23. Mobile touch targets:** Keep all touch controls at least 44x44px.
- [ ] **24. Micro-interactions:** Provide crisp feedback on clicks, tabs, accordions, and form submits.
- [ ] **25. Scroll choreography:** Use subtle reveals and sticky states without over-animating the page.

### 4. UI/UX and Visual Craft
- [ ] **26. Branded link color:** Never leave browser default `#0000ee` blue on links.
- [ ] **27. Keyboard focus ring:** Style high-contrast `focus-visible` outlines using the brand ring token.
- [ ] **28. Shrinking header:** Compact the tall initial header smoothly on scroll.
- [ ] **29. UI kit first:** Build base tokens, buttons, inputs, and cards before assembling pages.
- [ ] **30. Tight headline tracking:** Apply negative tracking (`-0.03em`) to headings 32px and larger.
- [ ] **31. Balanced headings:** Set `text-wrap: balance;` on `h1`–`h4` to avoid single-word orphans.
- [ ] **32. Tabular numbers:** Apply `font-variant-numeric: tabular-nums;` on prices, timers, and counters.
- [ ] **33. Modular spacing:** Align section gaps and inner padding to a consistent spacing scale.
- [ ] **34. Type hierarchy:** Establish a clear modular type scale across `h1`–`h6`, body, and captions.
- [ ] **35. Nested radius harmony:** Enforce `R_outer = R_inner + Padding` across all nested cards.
- [ ] **36. 7 control states:** Design `hover`, `focus`, `focus-visible`, `active`, `loading`, `disabled`, and `error`.

### 5. SEO and Search Visibility
- [ ] **37. Core SEO:** Write unique Title (50–55 chars for Cyrillic or <= 60 Latin), Description (140–150 chars), headings, `alt`, `sitemap.xml`, and `robots.txt`.
- [ ] **38. AEO snippets:** Write concise FAQ answers (30–45 words) directly under question headings.
- [ ] **39. GEO tables:** Present facts, specs, and pricing in semantic `<table>` elements for AI citation.
- [ ] **40. Social cards:** Configure Open Graph, Twitter `summary_large_image`, and VK/TG 1200x630px covers.
- [ ] **41. Schema.org JSON-LD:** Add `Organization`, `Product`, and `FAQPage` markup without fabricated ratings.

### 6. Accessibility and Security
- [ ] **42. WCAG AA:** Meet 4.5:1 text contrast, keyboard navigation, and screen-reader semantics.
- [ ] **43. Cross-browser QA:** Verify rendering in Chrome, Safari, Firefox, and Edge on desktop and mobile.
- [ ] **44. Form feedback:** Implement loading, success, error, and field-level validation states.
- [ ] **45. Form protection:** Enforce Honeypot or Turnstile spam defense plus server-side validation.
- [ ] **46. Privacy and consent:** Show cookie notices, analytics consent, and privacy links (`152-FZ` / `GDPR`).

### 7. Content and Conversion
- [ ] **47. Strong CTAs:** Contrast primary actions clearly and label them with Verb + Object.
- [ ] **48. Repeated CTAs:** Repeat primary CTAs after key proof and pricing blocks.
- [ ] **49. Verified proof:** Display real logos, testimonials, and metrics sourced strictly from the brief.
- [ ] **50. Thumb-zone UX:** Verify bottom-half reachability on single-handed mobile sessions.
- [ ] **51. Custom 404 page:** Provide a branded 404 screen with search and a link home.

### 8. Final Testing and Methodology
- [ ] **52. Link audit:** Test every button, anchor jump, and external URL.
- [ ] **53. Viewport audit:** Inspect visual layouts continuously from 360px to 1440px+.
- [ ] **54. Motion audit:** Verify smooth 60 FPS motion and disable animation under `prefers-reduced-motion`.
- [ ] **55. Clean console:** Confirm 0 JS errors, 0 warnings, and 0 failed network requests.
- [ ] **56. Lighthouse check:** Pass high Performance and Accessibility scores on mobile presets.
- [ ] **57. Copy proofread:** Check spelling, typography (em dashes, smart quotes), and zero placeholder text.
- [ ] **58. Post-deploy check:** Re-test form submissions, webhooks, and analytics goals on live production.
- [ ] **59. Atomic structure:** Compose UI bottom-up from Atoms -> Molecules -> Organisms -> Templates -> Pages.

---

## Mandatory Code and UI Review Format

Present code or UI audit findings **strictly as a Before/After Markdown table**:

| Before | After | Why |
| :--- | :--- | :--- |
| `transition: all 300ms` | `transition: transform 150ms cubic-bezier(0.16, 1, 0.3, 1), opacity 150ms` | `all` causes layout jank. Animate composited properties only. |
| `transform: scale(0)` | `transform: scale(0.95); opacity: 0` | Physical elements never materialize from a zero-size point. |
| `const stripe = new Stripe(process.env.NEXT_PUBLIC_STRIPE_KEY)` | `const stripe = new Stripe(process.env.STRIPE_KEY)` on server | Prevents leaking private API secrets to the browser bundle. |
| `SELECT * FROM docs WHERE id = req.body.id` | `SELECT * FROM docs WHERE id = $1 AND user_id = $2` | Prevents IDOR attacks by scoping queries to session user ID. |
| Missing `:active` press state | `active:scale-[0.97] transition-transform` | Buttons must give immediate tactile feedback on tap or click. |
| `font-size: 13px` input on mobile | `text-base sm:text-sm` (16px on mobile) | Stops iOS Safari from zooming into input fields automatically. |
| `<button><X /></button>` | `<button aria-label="Close"><X aria-hidden="true" /></button>` | Gives screen-reader users a clear label instead of silence. |
| Copy `` `Revolutionize your workflows` `` | Copy `"Cut report prep from 4 days to 15 minutes"` | Replaces empty AI hype with a verifiable physical outcome. |
