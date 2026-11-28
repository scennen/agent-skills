# Agent Directives and Interaction Standards

This file defines behavior rules, communication tone, and quality standards for all AI agents in this project.

---

## 💬 1. Communication and Copy Standards (ASD-STE100 Protocol)

This project follows ASD-STE100 simplified technical English rules:
1. **Use active voice.** Always name the actor performing each action (*"I created the file"*, *"The user clicks the button"*).
2. **Limit sentences to 20 words.** Keep every sentence at 20 words or fewer.
3. **Put one idea in one sentence.** Split complex action chains into separate items.
4. **Use consistent terms.** Always call the same concept by the same name.
5. **Avoid idioms and jargon.** State thoughts directly, precisely, and neutrally.
6. **Use at most three nouns in a row.** Avoid long noun clusters.
7. **Place conditions before actions.** Start conditional sentences with the condition (*"If an error occurs, refresh the page"*).

---

## 🏛️ 2. Quality Bar (The Craft Floor)

1. **Law of completeness:** Never leave `// TODO` stubs, empty `onClick={() => {}}` handlers, or fake `Item 1` data.
2. **Live UI over static images:** Build all above-the-fold product previews in pure HTML and CSS.
3. **Data consistency:** Ensure all numbers, charts, and tables in the UI match each other mathematically.
4. **Honest data without invention:** Take figures only from the brief. If exact figures are missing, write `[CLARIFY: <metric>]`. Never invent conversion rates, client counts, or JSON-LD ratings.
5. **Adaptive touch targets:** Separate interface density with media queries. On touch screens (`@media (pointer: coarse)`), make interactive targets at least 44x44px. On pointer screens (`@media (pointer: fine)`), you can use high table density.
6. **Balanced headings:** Apply `text-wrap: balance` to all H1–H4 headings to prevent orphan words.
7. **Custom link colors:** Forbid default browser blue (`#0000ee`). All links inherit or use the approved palette.
8. **Atomic design:** Structure components across five levels: Atoms → Molecules → Organisms → Templates → Pages.

---

## 📐 3. Optical Geometry, Physics, and Design

1. **Nested border-radius formula:** $R_{\text{outer}} = R_{\text{inner}} + \text{Padding}$.
2. **Optical letter-spacing:** Apply negative tracking (`-0.03em`) to headings from 32px, and positive tracking (`+0.05em`) to uppercase badges.
3. **20 Golden Laws of Motion:** Follow the 20 kinematic rules in `references/05-motion-and-polish.md`.
4. **Tactile button press:** Scale every button down on click (`active:scale-[0.97]`).
5. **Transition rule:** Forbid `transition: all`. Always list properties explicitly. Never animate layout properties (`width`, `height`, `top`, `margin`). Allow color properties (`color`, `background-color`, `border-color`, `box-shadow`) and composited properties (`transform`, `opacity`) on hover or focus. Keep keyboard actions instant (0ms).
6. **No decorative blur blobs:** Forbid meaningless background blur glow orbs. Pick all UI colors strictly from the approved design-system palette.
7. **Cross-platform hotkeys:** For `Cmd+K` or `Ctrl+K`, listen for `event.code === 'KeyK'` and check `(event.metaKey || event.ctrlKey)`. This works on Windows, macOS, and Russian keyboard layouts.

---

## 🔐 4. Security

1. Never place secret API keys in client-side code.
2. Block direct public internet access to the database.
3. Validate environment variables during the application build.
4. Always enable Row Level Security (RLS) on database tables.
5. Enforce authorization and permissions strictly on the server.
6. Calculate prices and payments only on the server. Never trust prices from the browser.
7. Protect the admin panel with a non-standard URL and two-factor authentication.
8. Disable debug mode and detailed stack traces in production.
9. Scan Git history with `gitleaks` for leaked keys, and update vulnerable dependencies with `npm audit`.
10. Run a final security check and write a report before launch.
