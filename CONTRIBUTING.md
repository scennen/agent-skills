# Contributing

Thank you for contributing to this collection. This guide describes the path from an idea to a merged pull request.

## 1. Contribution Types

* **New skill:** Add an isolated directory in `skills/` with its own `SKILL.md`.
* **New knowledge module:** Add a file to `references/` inside an existing skill.
* **New data catalog:** Add a CSV table for a skill's `search.mjs` script.
* **Example fix:** Improve live HTML and CSS examples in `examples/`.

## 2. Creating a New Skill

Run the scaffold generator:

```bash
npm run new-skill -- my-new-skill --description "Short and precise skill purpose"
```

The generator creates the directory, `SKILL.md` with valid frontmatter, and `README.md`. Next, follow the quality gates in Section 4.

## 3. Skill Anatomy

Every skill directory must contain this minimum structure:

```
skills/my-new-skill/
├── SKILL.md          # frontmatter (name, version, description) + task router
├── README.md         # human-readable skill overview
├── references/       # numbered knowledge modules
└── data/             # CSV catalogs (optional)
```

Modularity rules:

* Keep `SKILL.md` compact. It routes tasks rather than acting as an encyclopedia.
* Move deep rules into `references/` with `01-`, `02-` prefixes.
* Store structured data in `data/` as CSV files. The collection parser follows RFC4180.
* Keep each example self-contained as a single file without network calls or build steps.

## 4. Quality Gates Before PR

1. **Integrity gate:** Run `npm run ci`. All checks must pass without errors.
2. **Frontmatter gate:** Include `name` (matching the directory name) and `version` (SemVer format).
3. **Link gate:** Verify all relative Markdown links inside the skill resolve to existing files.
4. **Completeness gate:** Forbid `TODO`, `lorem ipsum`, and empty handlers in code and examples.
5. **Consistency gate:** Ensure all numbers, sums, and tables in examples match mathematically.
6. **Documentation gate:** Register the skill in the root `README.md` table and add a `CHANGELOG.md` entry.

## 5. Updating an Existing Skill

* Bump the `SKILL.md` version using SemVer. Use PATCH for facts, MINOR for modules, and MAJOR for breaking changes.
* Document the change as a separate item in `CHANGELOG.md`.
* If you edit a shared file (such as `search.mjs`), verify copy parity. The validator compares file hashes automatically.

## 6. Writing Style

Documentation and UI copy follow ASD-STE100 from root `AGENTS.md`: active voice, 20-word sentences, one term per concept.

## 7. Commits

Use this header format: `type: short imperative description`.

* `feat:` adds a new skill, module, catalog, or tool.
* `fix:` fixes data, logic, or documentation errors.
* `docs:` updates documentation without logic changes.
* `chore:` updates build or CI infrastructure.
