# Module 02: Budgets and Measurements

## Frontier Measurement

`node scripts/budget-check.mjs <repo>` — sum of `description` across all `SKILL.md`, top 5 heaviest, remaining budget. Run in CI as a gate.

Empirical baseline (22-skill collection, 2026-11): ~12000/15000 chars ≈ 3000 tokens of constant tax. Every +1000 chars adds +250 tokens to every session.

## Body Measurement

`wc -c skills/*/SKILL.md`. Red flags: > 15 KB — split candidate; > 25 KB — almost certainly a "just in case" monolith.

Rule of thumb: English text ≈ 4 chars/token; 13 KB ≈ 3.2k tokens.

## References Measurement

Size does not matter; link discipline and naming do. The collection validator verifies all links from `SKILL.md`/README resolve.

## Budget Checklist

- [ ] Sum of descriptions ≤ 15000 (CI gate)
- [ ] Heaviest `SKILL.md` ≤ 13 KB (or justified in README)
- [ ] Every new `SKILL.md` section states what space it replaced
- [ ] `references/0N` are numbered and link forward only
- [ ] Copies of scripts/CSV and `AGENTS.md` are under a byte-gate
