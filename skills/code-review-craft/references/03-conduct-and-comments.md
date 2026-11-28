# Module 03: Conduct and Comment Format

## Questions Instead of Assertions (When Unsure)

"What happens if `user` is `null` after `findOne`?" beats "bug here". If the answer reveals a problem, log it as a separate Required comment.

## Comment Format

`file:line` → what I see → why it is a risk → suggestion. One comment = one idea. Group complex topics into one connected block.

## Batching

Group minor items (Nit): "Nit batch: variable names in `x.ts`, helper order" — one line instead of ten. Never batch Critical/Required: each gets its own comment.

## Tone

- Critique code, not people: "this function can return `undefined`", not "you forgot".
- Praise publicly where earned: it raises precision of other comments.
- Not "could be", but "worth doing because…"; otherwise Nit or stay silent.

## SLA and Escalation

First response within 4 working hours; if a PR waits > 1 working day, ping the author or reassign reviewer. Required dispute > 2 rounds → pull author and tech lead for 15 minutes, record decision in PR.

## What We Do Not Do

- Do not skim ("50 files, quick glance") — ask to split PRs (> ~400 added lines).
- Do not rewrite someone else's code in comments — suggest, do not dictate style.
- Do not accept "will fix later" on Required items: use request changes.
