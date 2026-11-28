# Motion Tactile: Physics of Micro-Interactions

> Governs how interfaces move: timing, easing curves, tactile press feedback, and scroll choreography. Trigger on "add tactile feedback", "fix choppy animations", or "tune UI motion".

## Skill Focus

`web-ultimate-builder` embeds motion rules inside module 05 of its full pipeline. This skill isolates that motion layer into 20 kinematic laws, a 17-category catalog, and ready CSS tokens.

## When to Activate

1. Adding tactile press states to buttons, cards, and interactive controls.
2. Fixing layout thrashing and animation frame drops.
3. Configuring transitions for screens, popovers, and modal dialogs.
4. Building scroll-linked choreography on landing pages.
5. Enforcing `prefers-reduced-motion` accessibility defaults.

## Directory Structure

```
motion-tactile/
├── SKILL.md                   # Manifest: frequency law and banned motion patterns
├── README.md                  # This document
├── references/
│   ├── 01-motion-laws.md      # 20 motion axioms and replacement table
│   └── 02-motion-catalog.md   # How to query and apply data/motion.csv
├── data/
│   └── motion.csv             # 17 categories × 3 intensity tiers
├── templates/
│   └── motion-tokens.css      # Ready-to-import CSS motion variables
└── scripts/
    └── search.mjs             # Catalog search engine (canonical byte copy)
```

## Search Tool

```bash
# Card hover lift pattern
node scripts/search.mjs "hover card lift" --domain motion

# Toast notification entrance
node scripts/search.mjs "toast notification slide" --domain motion
```

## Catalog Format

`data/motion.csv` stores 17 motion categories across three tiers (`Subtle`, `Standard`, `Complex`). Each row provides `Duration`, `Easing`, `GSAP Snippet`, `Framework Notes`, `Do`/`Don't`, and `Performance Notes`.

## Related Skills

| Sibling | Boundary |
| :--- | :--- |
| `frontend-craft` | Working screen ergonomics, forms, buttons, and UI states. |
| `persuade-landing` | Scroll choreography for persuasion and marketing pages. |
| `web-ultimate-builder` | Enforces identical laws in module 05 during full builds. |

## Standards

Follows root `AGENTS.md` motion rules: animate only `transform` and `opacity`, and ban `transition: all`. Apply `active:scale-[0.97]` to primary buttons and keep keyboard triggers at 0ms.
