# Module 05: YAGNI Gate Before Code ("Lazy Senior" Discipline)

Cleanup after coding is half the job. Not writing code is cheaper than deleting it later. This gate sits BEFORE the first line: five questions where an honest "no" saves hours.

## The "Do Not Write" Ladder

1. **Does this need to exist at all?** Removing a feature is cheaper than simplifying it; ask "what breaks for the user if this is absent?".
2. **Is it already built in the project?** Search the repo before coding: function, helper, pattern. This prevents duplication at the source.
3. **Does an existing dependency solve it?** Check the lockfile and dependency APIs before adding a new one.
4. **Does the standard library or platform solve it?** Date, path, URL, and crypto utilities almost always exist in stdlib.
5. **What minimal solution covers the case?** Five lines of boring code beat "architecture for growth"; generalize after the third real case, not before.

## Practical Stop Lines

- New **dependency** → check steps 2–4 first; a new dependency is an event, not a habit (`dep-hygiene`).
- New **abstraction** (class/interface/factory) → needed now with ≥ 2 real call sites; otherwise write a direct function.
- New **option/flag/config** → will someone toggle it today? If not, do not add it.
- New **file** → can it be a function in an existing file? A file appears at the second consumer.
- "Thinking ahead" → ask "what change would force us to throw this away in a month?" If "likely", not now.

## Pre-Code Checklist

- [ ] Who needs it and what the user gets (tied to brief, not "best practice")
- [ ] Repo search for existing solutions done, "not found" recorded
- [ ] Dependencies and stdlib checked
- [ ] Minimal solution chosen (one-line alternatives table: "manual parse | existing library | service call")
- [ ] Verification plan: how we prove it works (test from `test-craft`)

## Anti-Patterns

- "For the future" — git handles future requirements, not extra lines of code.
- Skepticism "this is too simple" — simple is the goal; complexity equals risk.
- Generalizing after the first case — the second use case never arrives, and the abstraction chokes changes.

## Connection

`hypothesis-forge` questions BEFORE the product; this module questions BEFORE a line of code. Together they eliminate up to 50% of work that should never happen.
