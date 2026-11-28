# Case Study: Splitting `intent-pipeline` (Reconstructed from Real Numbers)

> Numbers from 1.18.0 of this repository: 2026-11; behavior preserved, evals 132/132.

**Before.** `SKILL.md` was 31534 bytes (~8k tokens). Sections: anti-manifesto, orchestrator, profiles, "Day 2", gates, stage map, MVP, LEDGER, modes, stages 0–6 with templates, skill links. The agent loaded all of it for every task, even "change button text".

**Splitting.**
1. Section map (`grep -n '^#'`) — 32 anchors; tagged: contract / phase / duplicate.
2. Verbatim move: `references/01-rhythm.md` ("Day 2", MVP loop, LEDGER, modes), `references/02-stages-detail.md` (stages 0–6), `references/03-gates.md` (`gate.mjs` commands).
3. In `SKILL.md`: "What to load per phase" navigator (7 lines), summary, anti-manifesto, stage map.
4. Gates: links resolve, triggers untouched (`description` unchanged), golden 9/9.

**After.** `SKILL.md` 13.2 KB (−58%); at stage 1 the agent loads stages 1–2 instead of 34 KB; evals 132/132; doc-drift clean.

**Lessons.** Move verbatim without "rewriting along the way". Leave `description` alone if behavior did not change. Enforce budget with a gate, or the monolith grows back.
