# Module 03: Spec and Roadmap

## Spec Structure (Canonical)

1. Context and goal (one page: why we build, for whom).
2. Goals and success metrics (3–5, with thresholds and event dictionary).
3. Scope and deliberate exclusions (Won't).
4. Functional requirements (FR-*, each with an acceptance criterion).
5. Non-functional requirements (table by category).
6. User stories (US-*, format "As a <role>, I want <capability>, so that <value>", INVEST).
7. Constraints and dependencies (stacks, regulations, peer system owners).
8. Risks and rollback plan (for R2 — link to `release-conductor`).
9. Glossary (terms — so nobody argues about the same word).

## INVEST for User Stories

Independent · Negotiable · Valuable · Estimable · Small · Testable. A story that cannot be tested does not belong in the spec.

## Roadmap: Now / Next / Later

- **Now:** milestone in progress (quarter): goal + 3–5 FRs + exit metric ("ship X to prod and get Y").
- **Next:** next iteration: what enters if Now succeeds (otherwise pivot/kill).
- **Later:** candidates, not commitments; may drop based on data.
- For each milestone: date (or "after metric M ≥ N"), owner, kill/scale criterion.
- A roadmap is milestones, not dates; the team sets concrete timelines, not the document.

## Spec Readiness Criteria

- Every FR/NFR is testable and has an owner.
- Conflict table is closed.
- Success metrics and event dictionary are locked BEFORE code.
- Traceability FR → US → test is closed.
- Deliberate exclusions are listed (scope creep locked out).
