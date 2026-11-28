# Prompt Compiler: From Raw Request to Battle-Ready Prompt

`prompt-compiler` is a collection skill that turns a vague request ("build a website") into a complete, structured prompt for an executing agent.

Central question: **Is the prompt detailed enough for an agent to build it right on the first try without guessing?**

## When to Activate

* "expand the prompt", "clarify the task for an agent", "turn a raw request into a proper spec";
* "turn an idea into a prompt", "write a prompt for implementation";
* the user gave one line and expects the agent to grow a work plan from it.

## What the Skill Does

1. **Records facts verbatim** from the raw request without inventing details.
2. **Analyzes ambiguity** across 8 classes (goal, audience, scope, context, constraints, format, quality bar, risks) — see `references/01-ambiguity-classes.md`.
3. **Reads the project**: decisions in `BRIEF.md`, `docs/plans/`, and configs answer questions before they are asked.
4. **Asks blocking questions** — at most 4 per round, options with recommendations (see `references/03-questioning-protocol.md`). Deep strategic forks go to `grill-me`.
5. **Compiles the prompt** using the 12-section canonical template (`templates/compiled-prompt.md`). Sections: role, context, goal, audience, scope, requirements, constraints, assumptions, acceptance criteria, output format, verification, prohibitions.
6. **Checks with the linter** `scripts/lint-prompt.mjs`: catches empty sections, forgotten placeholders, and unmeasurable criteria.

## Directory Contents

```
prompt-compiler/
├── SKILL.md                          # manifest: laws, anti-manifesto, 8-step protocol
├── README.md                         # this document
├── references/
│   ├── 01-ambiguity-classes.md       # 8 ambiguity classes + "ask vs assume" matrix
│   ├── 02-prompt-anatomy.md          # anatomy of 12 sections, bad vs good prompt breakdown
│   └── 03-questioning-protocol.md    # questioning protocol: forks, "don't know", stop conditions
├── scripts/
│   └── lint-prompt.mjs               # compiled prompt linter (exit 1 on violations)
├── templates/
│   └── compiled-prompt.md            # canonical battle-ready prompt template
└── examples/
    └── coffee-landing.md             # full worked example: "build a website" -> prompt
```

## Tools

```bash
node skills/prompt-compiler/scripts/lint-prompt.mjs compiled-prompt.md
node skills/prompt-compiler/scripts/lint-prompt.mjs compiled-prompt.md --json
```

The linter checks: presence of all 12 sections, non-empty content, absence of `<...>` placeholders, and measurability of acceptance criteria.

## Boundary with Peers

* `grill-me` — deep interviews (dozens of questions, `BRIEF.md`). Prompt Compiler — fast targeted questions when building a prompt.
* `intent-pipeline` — stage orchestration. Prompt Compiler produces one artifact: a battle-ready prompt.
* `web-ultimate-builder` and other execution skills — receive the compiled prompt as input.

## Collection Standards

1. Craft Floor — quality bar from `AGENTS.md`.
2. ASD-STE100 — copy standards.
3. No stubs: `validate.mjs` from `skill-forge` catches unfinished work markers.

Skill validation:

```bash
node skills/skill-forge/scripts/validate.mjs
npm run ci
```
