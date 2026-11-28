# Asset Pipeline: Media Optimization, Formats, and Licenses

`asset-pipeline` prepares, compresses, and audits media assets for web applications and landing pages.

## Core Responsibilities

1. Generate modern AVIF and WebP variants at three widths: 480px, 960px, and 1600px.
2. Maintain a strict media registry in `assets/manifest.json` with copyright holder, license type, and alt text.
3. Enforce file size budgets (Hero up to 150 KB, cards up to 60 KB) to meet LCP and Core Web Vitals targets.
4. Block synthetic placeholder images and copyright violations before deployment.

## Directory Layout

* `SKILL.md` — Core rules, anti-manifest, commands, and skill integrations.
* `references/sources.md` — Guidelines for legal media sourcing and license attribution.
* `scripts/assets.mjs` — CLI script that compresses images and validates `assets/manifest.json`.
* `package.json` — Isolated dependency configuration using Sharp for image processing.
