# Module 03: Splitting a Monolith (Protocol)

## Step 1. Section Map

Extract the monolith outline: `grep -n '^#' SKILL.md`. Tag each section: **contract** (stays), **phase** (to references), **duplicate** (delete).

## Step 2. Verbatim Move

Each phase goes to `references/0N-name.md` without rewriting. Rewriting during a split hides behavior changes.

Key moves:
* action rules (stage algorithm) → phase context;
* artifact templates → references or `templates/`;
* examples → `examples/`.

## Step 3. Navigator

In the new `SKILL.md`, add a table "stage/phase → what to load". One row per phase; file links required.

## Step 4. Gates

- links resolve (validator),
- evals pass (triggers barely change — leave `description` alone unless needed),
- copy byte-gates are green.

## Step 5. Growth Control

CHANGELOG entry: "X → Y KB". Rule for the next person adding a section: new section ≤ N KB or a new reference.

## Case Study

`intent-pipeline` 2026-11: `SKILL.md` 31.5 → 13.2 KB (−58%); created `references/01-rhythm.md` ("Day 2", MVP, LEDGER), `02-stages-detail.md` (stages 0–6 verbatim), `03-gates.md` (gate commands); added phase navigator. Behavior preserved: evals 132/132, all links resolve, gates green. Details in [examples/intent-pipeline-case-study.md](../examples/intent-pipeline-case-study.md).
