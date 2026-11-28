# Module 08: TDD Loop — red → green → refactor

Tests after code verify; TDD designs. The loop applies to new code with an explicit contract: functions, validators, calculations, parsers, API endpoints, state machines.

## Loop

1. **RED.** Write a test formalizing one behavior (not implementation). Run it — verify it fails **for the right reason** (not a typo/import error).
2. **GREEN.** Minimal change making the test pass. A stub or constant on step 1 is valid; generalize only for the next test.
3. **REFACTOR.** With green tests, improve code: names, duplicates, structure. Do not touch tests during this step.

One loop = one commit. One test = one meaning.

## When TDD Does Not Apply Literally

* UI pixels and layout — visual check and `verify-browser`, not unit TDD.
* Exploratory code (spike) — hypothesis first, lock with a test afterward (not TDD, locking).
* Legacy without tests: write **characterization tests** first — lock current behavior (even weird), then refactor; the test literally repeats what is observed.

## Discipline

* Money/auth/data first — Module 03 risk matrix sets order even inside TDD.
* Test the public contract, not private details: refactoring must not break tests.
* A failing test is proof; a "test green immediately" either tests nothing or duplicates existing behavior.
* Mocks at boundaries (network, clock, FS), not on domain logic.

## Task Template

`templates/tdd-task.md`: behavior → red case → minimal green → refactor → next case. Fictional example: `parseMoney("1 234,56 ₽")` — from "plain number" to "currencies, non-breaking spaces, and precision".

## Anti-Patterns

* "TDD when sprint allows" — skipping the loop under pressure destroys its value.
* Deleting an "inconvenient" test instead of solving it (that is the regression barrier).
* Five cases in one test hide what actually broke.
* 100% coverage for show: TDD's value is safe change speed, not a percentage.

## Link to the Rest of the Skill

TDD ≈ mini bug-fix protocol (Module 07) with zero steps to "repro". Regression pack (05) is the graveyard of red tests that now always run.
