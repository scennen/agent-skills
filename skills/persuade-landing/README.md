# Persuade Landing: From Page Architecture to SEO Meta

> Designs persuasive landing logic: section structure, copywriting engine, and technical SEO metadata. Trigger on "build a landing page", "improve conversion", or "rewrite hero copy".

## Skill Focus

`web-ultimate-builder` orchestrates full end-to-end builds. This skill isolates the **Persuade** layer: narrative structure, conversion copywriting, and metadata. Specialist sibling skills handle styling, motion, and UI implementation.

## When to Activate

1. Architecting a new marketing landing page or launch microsite.
2. Rewriting unclear or cliché-heavy value proposition copy.
3. Selecting a proven section sequence for a specific product category.
4. Writing verb+object CTA labels, microcopy, and Hero offer formulas.
5. Configuring Title, Description, Open Graph, `vk:image`, Telegram cards, and JSON-LD.

## Directory Structure

```
persuade-landing/
├── SKILL.md          # Manifest: build protocol, Hero frameworks, copy and SEO rules
├── README.md         # This document
├── data/
│   ├── landing.csv   # 34 landing page structure patterns
│   └── products.csv  # 192 product categories with audience, tone, and offers
└── scripts/
    └── search.mjs    # Catalog search engine (canonical byte copy)
```

## Search Tool

```bash
# Find section architecture for a product domain
node scripts/search.mjs "idea tracking execution app" --domain landing

# Retrieve audience pain points, tone, and offer guidance
node scripts/search.mjs "idea tracking execution app" --domain product
```

## Catalogs

| Catalog | Rows | Key Columns |
| :--- | :---: | :--- |
| `landing.csv` | 34 | `Pattern Name`, `Section Order`, `Primary CTA Placement`, `Conversion Optimization` |
| `products.csv` | 192 | `Product Type`, `Audience`, `Tone & Voice`, `Landing Page Structure` |

## Related Skills

| Sibling | Handoff |
| :--- | :--- |
| `design-intelligence` | Supplies Hero style, OKLCH palette, and font pairings. |
| `motion-tactile` | Handles scroll choreography and tactile button states. |
| `frontend-craft` | Builds responsive sections, forms, and UI states. |
| `security-audit` | Audits lead-capture forms and security headers pre-launch. |

## Standards

Follows root `AGENTS.md` standards: ASD-STE100 prose (active voice, ≤ 20 words per sentence), Craft Floor completion rules, and strict numeric consistency.
