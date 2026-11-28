# Module 10: Searchable Design Intelligence

> Local curated knowledge base: 90 interface styles, 190+ color palettes, typography pairings, charts, and UX guidelines.

Never guess colors or font pairings blindly. Query verified design systems offline using `scripts/search.mjs`.

---

## Running Local Search (Zero-Dependency Node.js Engine)

The script runs completely offline using standard Node.js modules and returns results in ~50 milliseconds:

### 1. Generate a Full Design System
```bash
node scripts/search.mjs "fintech b2b dashboard" --design-system
node scripts/search.mjs "crypto trading app" --design-system
node scripts/search.mjs "luxury e-commerce" --design-system
node scripts/search.mjs "developer tool terminal" --design-system
```
Output includes:
* Recommended UI style with constraints, effects, and motion cues.
* Exact color tokens (`Primary`, `Accent`, `Background`, `Card`, `Border`, `Ring`).
* Verified font pairing (`Display + Body`).
* Suitable chart types and visualization libraries.
* Product-specific UX rules.

### 2. Targeted Domain Queries
* **Colors:** `node scripts/search.mjs "healthcare clinic" --domain color`
* **Styles:** `node scripts/search.mjs "brutalism" --domain style`
* **Charts:** `node scripts/search.mjs "revenue comparison" --domain chart`
* **Typography:** `node scripts/search.mjs "modern editorial serif" --domain typography`
* **UX Rules:** `node scripts/search.mjs "table sorting" --domain ux`

---

## Data Catalog Structure (`data/`)

The `data/` folder stores structured RFC4180 CSV catalogs:
1. `styles.csv` — 90 interface styles (Minimalism, Neumorphism, Glassmorphism, Brutalism, Cyberpunk, Aurora UI, Dark Mode OLED).
2. `colors.csv` — 193 domain-matched color palettes with exact hex values for Tailwind and shadcn.
3. `typography.csv` — Google Fonts pairings with use cases and CSS classes.
4. `charts.csv` — Task-based chart recommendations, constraints, and libraries (`Recharts`, `Chart.js`, `D3`).
5. `ux-guidelines.csv` — 120+ concrete UX rules with good and bad code examples.
6. `app-interface.csv` — Web application layout templates.
7. `motion.csv` — Animation curves and timing parameters.
