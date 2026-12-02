# Third-Party Notices

This file contains required copyright notices for borrowed and adapted materials in the `agent-skills` collection ([`LICENSE`](LICENSE)).

---

## 1. MIT-Licensed Materials

### Next Level Builder (`ui-ux-pro-max-skill`)

The design CSV catalogs (`styles.csv`, `colors.csv`, `typography.csv`, `google-fonts.csv`, `icons.csv`, `landing.csv`, `motion.csv`, `products.csv`, `react-performance.csv`, `ui-reasoning.csv`, `ux-guidelines.csv`, `charts.csv`, `app-interface.csv`) under `skills/pipeline/builder/data/`, `skills/designer/*/data/`, and `skills/engineer/*/data/` are derived from `nextlevelbuilder/ui-ux-pro-max-skill` and extended with Cyrillic and contrast fields.

```text
MIT License

Copyright (c) 2024 Next Level Builder

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```

### Matt Pocock (`mattpocock/skills`)

The staged workflow for interviews, specifications, prototypes, and vertical slices in `skills/pipeline/intent/` and `skills/pipeline/interview/` adapts concepts from `mattpocock/skills`.

```text
MIT License

Copyright (c) 2026 Matt Pocock

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```

---

## 2. Conceptual Inspirations (Independent Implementations)

The following modules are independent implementations written without copying upstream source code or prompt files:

* **Elephant–Goldfish Model (EGM)** in `agents/` and `skills/pipeline/intent/references/06-egm-and-subagents.md` — inspired by the methodology in `google/elephant-goldfish-model` (Apache-2.0). This collection is an independent implementation and is not an official product of any upstream author.
* **Refine Command Taxonomy** (`/bolder`, `/quieter`, `/distill`, `/harden`, `/delight`, `/clarify`, `/onboard`, `/colorize`, `/optimize`, `/audit`) in `skills/pipeline/builder/references/08-refine-playbooks.md` — inspired by `pbakaus/impeccable` (Apache-2.0).
* **Motion, Copywriting, and Engineering Checklists** in `skills/pipeline/builder/references/`, `skills/designer/communication/references/01-humanizer-checklist.md`, `skills/pipeline/context/`, `skills/engineer/cleanup/`, and `skills/qa-engineer/testing/` — inspired by open-source community patterns (`emilkowalski/skills`, `MengTo/Skills`, `blader/humanizer`, `vercel-labs/agent-skills`, `muratcankoylan/Agent-Skills-for-Context-Engineering`, `obra/superpowers` — all MIT).

---

## 3. External Tools and Media

* Optional dev packages (`sharp` under Apache-2.0 in `skills/designer/assets/`, `playwright` under Apache-2.0 and `@axe-core/playwright` under MPL-2.0 in `skills/pipeline/builder/scripts/verify-browser/`) are not bundled in this repository.
* External fonts, icon libraries, stock photos, and avatar APIs remain subject to their respective provider licenses. Record media authors and licenses in `assets/manifest.json` per `skills/designer/assets/references/sources.md`.
