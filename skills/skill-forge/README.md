# Skill Forge: Repository Meta-Skill

> The foundry that builds and checks every skill: scaffolding, structural validation, and token-economy standards.

## Skill Focus

Without strict conventions, multi-skill repositories drift into inconsistent layouts, broken links, and bloated prompts. `skill-forge` enforces one shared manifest layout, synchronized search scripts, and automated CI gates.

## When to Activate

1. Scaffolding a brand-new skill inside `skills/`.
2. Auditing repository integrity before pushing or merging.
3. Verifying frontmatter, CSV schemas, and links after edits.
4. Compressing verbose instructions without losing actionable constraints.

## Directory Structure

```
skill-forge/
├── SKILL.md                # Manifest: validation rules, generator, token economy
├── README.md               # This guide
└── scripts/
    ├── validate.mjs        # Deep repository integrity validator
    ├── new-skill.mjs       # Compliant skill directory scaffolder
    ├── verify.mjs          # End-to-end 13-step CI verification pipeline
    ├── prose-check.mjs     # ASD-STE100 sentence length and anti-slop linter
    └── lib/
        ├── csv.mjs         # Shared RFC4180 CSV parser (multiline & quotes)
        └── search.mjs      # Canonical search engine copied across skills
```

## Core Tools

### Collection Validation

```bash
node skills/skill-forge/scripts/validate.mjs
```

Checks `SKILL.md` frontmatter, `README.md` length, RFC4180 CSV integrity, byte-identical `search.mjs` copies, local links, and stub patterns. Exits with code `1` on errors to gate CI.

### Skill Scaffolding

```bash
node skills/skill-forge/scripts/new-skill.mjs <name> --description "Focused triggers" --with-data --with-search
```

Flags:
- `--with-data`: creates `data/` with a starter CSV file.
- `--with-search`: copies the canonical `scripts/search.mjs` engine.

Both flags are optional. Skill names must use `kebab-case`.

### Shared CSV Parser (`lib/csv.mjs`)

`lib/csv.mjs` implements RFC4180 parsing with quoted commas, embedded newlines, and escaped `""` quotes. Tests and validators share `parseCSV(content) → {headers, rows}`.

### Canonical Search (`lib/search.mjs`)

Every skill's `scripts/search.mjs` matches `lib/search.mjs` byte for byte. Each copy resolves `data/` relative to its own directory.

## Token Economy

`SKILL.md` acts as a compact navigator rather than an encyclopedia. Detailed references live inside `references/` and load on demand. Concise tables replace repetitive prose.

## Repository Infrastructure

| File | Role |
| :--- | :--- |
| `.github/workflows/ci.yml` | Runs tests and collection validation on pushes and pull requests. |
| `package.json` | Defines `npm test`, `npm run validate`, `npm run verify`, and `npm run new-skill`. |
| `.gitattributes` | Normalizes line endings across CSV, MD, MJS, CSS, HTML, YAML, and JSON. |

## Related Skills

| Sibling | Boundary |
| :--- | :--- |
| `web-ultimate-builder` | Master quality standards and full-cycle web orchestrator. |
| All other skills | Consumers of `skill-forge` templates, `search.mjs`, and CI gates. |
