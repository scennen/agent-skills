# Intent Pipeline: Questions First, Implementation Second

> Guides work from a rough idea to verified code through file-backed stages and explicit user approval gates.

## Skill Focus

Typical failure mode: a user pitches an idea, and an agent guesses requirements in one pass. This pipeline enforces order: interviews settle choices, specs lock contracts, and vertical slices guide implementation.

## When to Activate

1. The user asks for structured delivery ("follow the pipeline", "don't code yet").
2. Work spans multiple sessions and needs persistent planning files.
3. Key requirements remain unclear and need guided rounds or throwaway prototypes.

## Artifact Map

```
docs/plans/<slug>/
├── BRIEF.md        # interview decisions: goal, choices, boundaries, assumptions
├── PROTO-*.html    # throwaway prototypes for unresolvable visual questions
├── SPEC.md         # problem, user-facing solution, stories, implementation decisions
└── TICKETS.md      # vertical slices with blockers and verification criteria
```

Each stage enforces a gate. Only explicit user confirmation opens the next stage.

## Stages at a Glance

1. **Route:** Agree on `<slug>` and initialize the planning folder.
2. **Interview:** Run `grill-me` and record confirmed choices in `BRIEF.md`.
3. **Prototype:** Build throwaway HTML options for questions words cannot settle.
4. **Spec:** Synthesize `BRIEF.md` and prototype choices into `SPEC.md` without extra questions.
5. **Plan:** Break the spec into vertical slices with explicit dependencies in `TICKETS.md`.
6. **Build:** Work the unblocked slice frontier and verify every ticket criterion.
7. **Measure:** Verify success metrics and `object_action` tracking after release.

## Related Skills

| Sibling | Role in Pipeline |
| :--- | :--- |
| `grill-me` | Drives Stage 1 structured interviews. |
| `design-intelligence` | Supplies tokens and palettes during Stage 5. |
| `frontend-craft` | Enforces code quality and UI states during Stage 5. |
| `motion-tactile` | Governs motion physics during Stage 5. |
| `persuade-landing` | Crafts landing copy and SEO meta during Stage 5. |
| `security-audit` | Gates release readiness before delivery. |
| `skill-forge` | Validates collection integrity when editing skills. |

## Origin

Synthesized from Matt Pocock's `grilling`, `to-spec`, `to-tickets`, and `prototype` skills. Adapted to persist artifacts in project files, embed throwaway prototypes explicitly, and coordinate specialist skills in this collection.
