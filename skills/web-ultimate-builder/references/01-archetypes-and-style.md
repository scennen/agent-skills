# Module 01: Design Archetypes, Aesthetics, and Anti-Slop Rules

This module ensures every generated site has a distinct identity instead of looking like generic neural output.

---

## Design Archetypes Catalog

Select **one** primary archetype before designing, and enforce its rules across every view:

### 1. Swiss Minimalist (International Typographic)
* **Best for:** Architecture, design studios, modern fintech, B2B consulting, and minimal utilities.
* **Philosophy:** Function dictates form. High contrast, dominant typography, and generous negative space carry the composition.
* **Typography:**
  * Headings: `Inter Display`, `Plus Jakarta Sans`, `Cabinet Grotesk` (heavy weight, tight tracking `letter-spacing: -0.03em`).
  * Body: `Inter`, `Geist`, or system grotesques.
* **Palette:**
  * Light theme: Canvas `#FBFBF9` or `#FFFFFF`, Text `#0A0A0A`, Borders `#E5E5E5`. Use Accent `#000000`, Signal Orange `#FF4500`, or Cobalt `#0038FF`.
* **Geometry:** Crisp rectangles, minimal corner radius (`rounded-none` or `rounded-sm` 2px–4px), and thin `1px solid` dividers.

### 2. Modern Editorial
* **Best for:** Media, lifestyle brands, venture funds, research-focused AI products, and luxury e-commerce.
* **Philosophy:** Traditional editorial typography meets responsive interactive layouts.
* **Typography:**
  * Headings: `Instrument Serif`, `Playfair Display`, `Fraunces`, `Newsreader` (expressive italic accents, large display scale).
  * Body: `Plus Jakarta Sans`, `Inter`, `DM Sans` (neutral readable grotesque).
* **Palette:**
  * Paper `#F7F5F0` (light) or `#161513` (deep dark), warm gray `#5E5B53`, accent terracotta `#C84B31` or emerald `#1B4D3E`.
* **Geometry:** Asymmetric columns, large lead quotes, hairline rules, and structured image captions.

### 3. High-Density Technical / B2B SaaS
* **Best for:** Developer tools, analytics platforms, cloud services, data dashboards, and DevOps consoles.
* **Philosophy:** Maximize useful information per viewport with high legibility, utility, and precision.
* **Typography:**
  * Headings: `Geist Sans`, `Inter`, `Space Grotesk`.
  * Data and metrics: `JetBrains Mono`, `Geist Mono`, `Fira Code`.
* **Palette:**
  * Dark canvas: Background `#090A0F` or `#0B0F17`, Cards `#111622`, Borders `rgba(255, 255, 255, 0.08)`, Text `#F1F5F9`, Muted `#94A3B8`.
  * Accent: Luminous Emerald `#10B981`, Electric Cyan `#06B6D4`, or Indigo `#6366F1`.
* **Geometry:** 6px–8px radius (`rounded-md`), thin borders with active highlights, coordinate grids, and status pills with indicator dots.

### 4. Tactile Physical
* **Best for:** Consumer apps, audio players, smart home controls, creative tools, and mobile web apps.
* **Philosophy:** Controls feel like real hardware objects with switches, recessed press depth, and frosted glass layers.
* **Palette:** Neutral grays paired with layered elevation shadows:
  * Outer soft shadow: `box-shadow: 0 4px 20px -2px rgba(0,0,0,0.08)`.
  * Inner top specular highlight: `box-shadow: inset 0 1px 0 0 rgba(255,255,255,0.2)`.
* **Geometry:** Smooth surfaces (`rounded-xl` / `rounded-2xl` 12px–20px) and spring-damped transitions.

---

## Inventory of the Subject

> Ground unique visual identity in physical facts instead of generic category templates.

Default AI averages the category: coffee beans for a café, blue credit cards for fintech. Strong design pulls concepts **from the physical reality of the actual business**.

Before writing markup, list 8–12 concrete facts about the subject:
1. **Real address and texture:** Street number, brick color, concrete finish, or vintage facade sign.
2. **Exact numbers from the brief:** 18 seats inside, 4 minutes to the sea, built in 1924, 400 tea varieties.
3. **Physical constraint:** Closed Mondays, 50 units roasted per month, entry by reservation only.
4. **Rituals and timing:** Wood oven lit at 5:00 AM, Thursday roast batch, 3:00 AM nightly backup.
5. **Materials and artifacts:** Printed paper ticket, thermal receipt, oak block, or stamped brass plaque.

Award-winning sites draw concepts from this concrete inventory rather than category clichés.

---

## Anti-Slop Catalog (Patterns to Reject)

If you spot any of these patterns in code, replace them at once:

| Bad AI Slop | Why It Fails | Professional Alternative |
| :--- | :--- | :--- |
| **Centered purple blurred glow** (`blur-3xl bg-purple-500/20`) | Lazy attempt to disguise weak layout composition | Subtle modular grid (`bg-grid-subtle`), sharp product screenshot, or high-contrast typography |
| **Centered headline + sparkle badge** (`✨ AI-Powered`) | Looks identical to millions of templates and adds zero meaning | Asymmetric Hero (strong offer and form on the left, live interactive UI on the right) |
| **3 identical cards** with icons in glowing squares | Visitors skip uniform icon cards from banner blindness | Asymmetric **Bento Grid**: one large interactive King Card plus two compact feature cards |
| **Rainbow text gradients** (`bg-clip-text text-transparent bg-gradient-to-r`) | Degrade legibility and signal generic template code | Clean high-contrast text (`#FFFFFF` or `#0F172A`) with a single brand accent word |
| **Decorative charts** lacking numbers or axis labels | Destroy credibility with technical and executive buyers | Real chart component with labeled axes, hover tooltips, and view toggles |

---

## Optical Typography and Tracking (Jakub Krehel Rule)

Type renders according to human optical perception rather than uniform linear math:

1. **Negative tracking for display headings:**
   * As font size increases (H1 and H2 from 32px to 80px), letters drift apart visually. Tighten letter spacing to keep headings cohesive:
     * `text-4xl` -> `tracking-tight` (`-0.025em`).
     * `text-6xl` and larger -> `tracking-tighter` (`-0.035em` to `-0.045em`).
2. **Positive tracking for small uppercase badges:**
   * Small uppercase labels at 10–12px (such as `CATEGORY` or `STATUS: ACTIVE`) crowd together visually. Add positive tracking:
     * `text-xs uppercase` -> `tracking-widest` (`+0.05em` to `+0.1em`).
3. **Line-height (Leading):**
   * Large headings need tight leading: `leading-[1.05]` or `leading-tight`.
   * Body paragraphs need open leading (`leading-relaxed` / `1.6`) so eyes track line wraps cleanly.

---

## Color Token Architecture and OKLCH

Follow the strict 60-30-10 color distribution in every project:
* **60% — Dominant canvas:** Neutral base (deep dark or crisp light).
* **30% — Structural surfaces:** Cards, sidebars, text, borders, and tables.
* **10% — Single action accent:** Primary CTA buttons, status badges, and active states.

> **Why OKLCH?** Unlike RGB or HSL, OKLCH matches human perceptual lightness. Changing lightness never shifts hues into muddy green or washed-out gray tones.

### Semantic Palette Example:
```css
:root {
  --bg-canvas: oklch(0.99 0.002 240); /* Clean light canvas */
  --fg-default: oklch(0.14 0.01 260); /* Deep high-contrast text */
  --card-bg: oklch(1 0 0);
  --border-subtle: oklch(0.92 0.005 240);
  --accent-cta: oklch(0.55 0.22 260); /* Vivid accent without mud */
}
```
