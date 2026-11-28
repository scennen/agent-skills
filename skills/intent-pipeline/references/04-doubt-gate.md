# Module 04: Doubt Before Decision (Doubt Gate)

Agent confidence does not equal correctness: in a long session, assumptions quietly become "facts". Doubt is not a plan overhaul, but a **forced skepticism pass BEFORE locking**. A fresh mind challenges the decision while changing it is still cheap.

## When It Triggers (Only Expensive Decisions)

- architectural choices of module, storage, or protocol;
- contract changes: external APIs, event schemas, file formats;
- R2 zones: money, auth, DB schema, deployment;
- irreversible or costly-to-revert changes (data migrations, public names);
- library or dependency choices with long-lived consequences.

Mechanics, cosmetics, and following the brief do not need doubt.

## Protocol (5 steps, ≤ 5 min for normal decisions, ≤ 15 for R2)

1. **One-line decision.** "We choose Postgres JSONB for order attributes." Without one line, the decision cannot be doubted — it blurs.
2. **Assumptions.** What are we treating as fact without checking? (3–5 items: "load will be low", "consumers read only the API", "single DB").
3. **Fresh-context doubt.** A second mind (new conversation or explicit role switch) receives the one-line decision, assumptions, and "your job is to DISPROVE". Verdict: `survives` (refuted by facts) / `wounded` (unclosed assumption remains) / `dead` (decision failed).
4. **Response.** `survives` → record as usual (BRIEF/SPEC/LEDGER). `wounded` → one `grill-me` branch: one question with a recommendation, answer → into brief and spec. `dead` → change the decision; record the old option in LEDGER as rejected with the reason.
5. **Recording.** `LEDGER.md`: decision, assumptions, doubt verdict. This is the only trace that the choice was deliberate.

## Anti-Patterns

- "Rubber-stamp doubt": the second mind approves in 30 seconds — it challenged zero assumptions; require ≥ 2 concrete attacks on the decision.
- Doubt as a brake: applying it to every variable name. No — only expensive decisions.
- "I changed my mind silently": changing a decision without writing it to LEDGER.
- Trusting a gut doubt: a `dead` verdict by feel, without an assumption or fact, is an opinion, not a gate.

## Links

Stage 3 (spec) — doubt before locking the contract; Stage 5 (build) — doubt before an irreversible slice step; LEDGER — log of verdicts. Lesson from `constraint-driven-development`: the bar lives in the record, not in the head.
