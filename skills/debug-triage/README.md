# Debug Triage

`debug-triage` structures systematic debugging and root-cause investigation. It combines proven engineering standards from `systematic-debugging`, `debugging-and-error-recovery`, `investigate-first`, and `diagnosing-bugs`.

## When to Apply

* Tests fail after a code change or inside CI pipelines.
* A build breaks with unclear runtime or compiler errors.
* An intermittent race condition or flaky bug appears under load.
* You must prove the cause of a regression before writing a fix.

## Modules

* [`SKILL.md`](SKILL.md) — Iron Law, anti-manifest, cross-skill links, and Stop-the-Line protocol.
* [`references/01-root-cause-and-bisect.md`](references/01-root-cause-and-bisect.md) — Layer-by-layer localization, boundary diagnostics, and non-deterministic failure matrix.
* [`references/02-regression-guard.md`](references/02-regression-guard.md) — Hypothesis ranking, RED-GREEN Prove-It pattern, and three-line triage report.
