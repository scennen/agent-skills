---
name: skill-forge
version: 1.0.0
description: >-
  Maintains the skill repository toolkit: scaffolds new skills, validates
  collection integrity, and enforces token-economy writing rules. Owns
  validate.mjs (frontmatter, local links, RFC4180 CSVs, search copies),
  new-skill.mjs, verify.mjs, eval-skill.mjs, and sync-data.mjs. Trigger on:
  scaffold a new skill, validate the skill collection, check CSV integrity,
  trim verbose skill instructions.
---

# Skill Forge: Repository Skill Foundry

This skill answers one question: **Can teams distribute, verify, and maintain every skill reliably?**

It does not build application UIs. It provides the generator, integrity validator, and token-economy standards behind every skill.

---

## 🚫 Anti-Manifesto (Forbidden Patterns)

1. ❌ Shipping a `SKILL.md` without valid YAML frontmatter.
   * **Instead:** Declare `name`, `version`, and a trigger-focused `description` (40–1024 characters).
   * **Why:** Agents and validators fail to discover or classify skills missing metadata.

2. ❌ Letting copied `scripts/search.mjs` files drift across skills.
   * **Instead:** Edit the canonical `scripts/lib/search.mjs`, then sync every copy byte for byte.
   * **Why:** Divergent search copies introduce inconsistent CSV parsing bugs.

3. ❌ Leaving stub markers in skill templates or docs.
   * **Instead:** Write complete instructions and valid working snippets with zero fake data.
   * **Why:** Agents propagate stubs found in skills directly into user projects.

4. ❌ Instructing agents to read entire large CSV files into context.
   * **Instead:** Call `search.mjs` to retrieve only 2–3 matching rows.
   * **Why:** Dumping hundreds of CSV rows wastes context tokens.

5. ❌ Leaving orphan files inside `references/`.
   * **Instead:** Link every `references/*.md` file directly from the skill navigator in `SKILL.md`.
   * **Why:** Agents miss unlinked reference modules during execution.

**Skill Law:** Every skill is a tested product with a manifest, docs, scripts, and automated validation.

---

## 🧭 Skill Navigator

| Task | Guide | Tool |
| :--- | :--- | :--- |
| Scaffold a compliant new skill | Section 2 below | `scripts/new-skill.mjs` |
| Run full collection integrity checks | Section 1 below | `scripts/validate.mjs` |
| Reduce instruction token footprint | Section 3 below | Token rules |
| Parse RFC4180 CSV catalogs | `scripts/lib/csv.mjs` | CSV parser |

---

## ⚙️ 1. Collection Validator

```bash
node skills/skill-forge/scripts/validate.mjs
```

The validator checks every folder inside `skills/`:

1. **`SKILL.md`:** Parses YAML `name`, semantic `version` (`MAJOR.MINOR.PATCH`), and `description` (40–1024 chars). Confirms `name` matches the directory name.
2. **`README.md`:** Confirms documentation exists and exceeds 400 characters.
3. **`data/*.csv`:** Parses RFC4180 syntax, checks at least two headers, and verifies identical field counts per row.
4. **Search copies:** Compares each `scripts/search.mjs` byte for byte against `skills/skill-forge/scripts/lib/search.mjs`.
5. **Local links:** Confirms relative Markdown links in `SKILL.md`, `README.md`, and `references/*.md` exist on disk.
6. **Stub scan:** Scans code and Markdown outside fences for `TODO`, `FIXME`, `XXX`, `lorem ipsum`, and `Item 1`.
7. **Shared CSVs:** Verifies same-named CSV files across skills remain identical byte for byte.
8. **`manifest.json`:** Checks file existence and minimum byte thresholds when present.

Any error exits with code `1` and fails CI.

---

## ⚙️ 2. Skill Scaffolder

```bash
node skills/skill-forge/scripts/new-skill.mjs <name> \
  --description "Focused skill triggers and scope (40+ chars)"
```

Generated layout:

```
skills/<name>/
├── SKILL.md        # Standard manifest starting at version 0.1.0
├── README.md       # Documentation skeleton
├── references/     # Deep reference modules
├── templates/      # Reusable code or CSS templates
└── examples/       # Working example outputs
```

Pass `--with-data` to initialize `data/` with a starter CSV, and `--with-search` to copy `search.mjs`. Name every skill in lowercase `kebab-case`.

---

## ⚙️ 3. Token Economy Rules

1. **Lazy-load references.** Keep `SKILL.md` as a concise index so agents read `references/*.md` only when needed.
2. **Query instead of dumping.** Retrieve three matching CSV rows with `search.mjs` instead of loading entire catalogs.
3. **Prefer tables over paragraphs.** Structured tables convey rules in 30–50% fewer tokens than prose.
4. **Use one term per concept.** Mixing synonyms doubles instruction length and confuses retrieval.
5. **Show short code instead of lectures.** Five lines of concrete code beat twenty lines of prose explanation.
6. **Verify with deterministic scripts.** Automated checks cost fewer tokens than repeated manual reviews.

---

## ⚙️ 4. Skill Authoring Rules

1. **Describe triggers in `description`, never implementation steps.** Summarizing steps in frontmatter encourages agents to skip reading `SKILL.md`.
2. **Pair every ban with a replacement.** Negative-only rules reinforce forbidden patterns; state the target behavior beside each ban.
3. **Follow TDD for instructions.** Reproduce a failure without the skill first, then add the minimal rule fixing it.
4. **End steps with verifiable outputs.** Require an exit code, saved file, or metric rather than vague advice.
5. **Treat the repo as source of truth.** Never duplicate `package.json`, `--help` output, or database schemas in Markdown.
6. **Measure `pass@1` and `pass^3`.** Compare runs with and without the skill using deterministic code graders.
7. **Colocate rules, exceptions, and examples.** Keep each rule next to its exception and snippet under one clear heading.

---

## 🤝 Related Skills

* `web-ultimate-builder` — supplies master quality standards and full build orchestration.
* All sibling skills — use `skill-forge` scaffolding, `lib/search.mjs`, and `validate.mjs` integrity gates.
