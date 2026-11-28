# Gates: Executable Checks

Blocking gates are not chat promises; they are utility exit codes.

Stage gates are confirmed not by agent promises in chat, but by a utility exit code:

```bash
# Project passport and auto-mode blocking gates (Stage 0)
node skills/intent-pipeline/scripts/gate.mjs 0 docs/plans/<slug>

# Brief readiness check (Stage 1)
node skills/intent-pipeline/scripts/gate.mjs 1 docs/plans/<slug>

# Spec completeness and acceptance criteria check (Stage 3)
node skills/intent-pipeline/scripts/gate.mjs 3 docs/plans/<slug>

# Slice plan and checkboxes check (Stage 4)
node skills/intent-pipeline/scripts/gate.mjs 4 docs/plans/<slug>

# All slice criteria closed check (Stage 5)
node skills/intent-pipeline/scripts/gate.mjs 5 docs/plans/<slug>
```

---

---

See also: [SKILL.md](../SKILL.md) · [01-rhythm.md](01-rhythm.md) · [02-stages-detail.md](02-stages-detail.md)
