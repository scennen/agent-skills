# 02. Simplification Moves

Module goal: turn complex code into simple code without changing behavior. Each move includes applicability conditions and risk.

Always apply in this order:

1. Delete dead code first (module 01). Simplifying dead code wastes time.
2. Collapse duplication next (module 04).
3. Apply the moves below to the remaining code.

Rule of Three: when a pattern appears three times, extract it. When it appears twice, observe and leave it alone.

---

## 1. Early Return Instead of Nesting

* **When:** a function has more than three nesting levels with pre-checks.
* **Move:** lift checks to the top as guard clauses with `return`.
* **Risk:** low.

## 2. Lookup Table Instead of Conditional Chain

* **When:** the same variable is compared against constants in `if`/`switch`.
* **Move:** use a `Map` or object table mapping key to handler. A new case is a new table row, not a new `case`.
* **Risk:** low if the table is built in place.

## 3. Extract Complex Condition into a Predicate

* **When:** a boolean expression spans more than one line or repeats.
* **Move:** extract a function like `isOrderEligibleForRefund(order)` with a clear name.
* **Risk:** low.

## 4. Collapse Intermediate Variables

* **When:** a variable is used once only to pass a value along.
* **Move:** inline it at the usage site if the line stays readable.
* **Risk:** low; exception — steps whose variable name explains intent.

## 5. Inline Single-Use Helpers

* **When:** a function has one call site, no standalone meaning, and no tests.
* **Move:** substitute its body at the call site and delete the declaration.
* **Risk:** low. Do not touch helpers with tests or two or more call sites.

## 6. Split Function with Boolean Flag

* **When:** a parameter like `isUrgent` or `withDiscount` splits logic inside the body.
* **Move:** create two functions with explicit names. Extract shared logic into a helper.
* **Risk:** medium. Check all call sites.

## 7. Standard Tools Instead of Custom Ones

* **When:** custom date parsers, email validators, `Array#groupBy` wrappers, or custom promisify.
* **Move:** use native platform APIs or an existing dependency (`Intl`, `URL`, `structuredClone`, `Object.groupBy`).
* **Risk:** medium. Verify target runtimes and edge-case behavior.

## 8. Remove Wrapper Layers

* **When:** a file only re-exports symbols or proxies a call without logic.
* **Move:** have consumers import directly and delete the file.
* **Risk:** medium. Re-exports affect public package APIs — check external consumers (R2 if published).

## 9. Reduce State

* **When:** state duplicates props, URL, or query data; two sources of truth drift apart.
* **Move:** use a single source (URL, query cache, derived value). Compute derived values instead of storing them.
* **Risk:** medium. Affects UX; test slow network and error scenarios.

## 10. Eliminate Magic Constants

* **When:** bare numbers and unnamed strings appear in logic.
* **Move:** extract a named constant or a parameter with a meaningful default.
* **Risk:** low.

## 11. Simplify Error Handling

* **When:** multiple `catch` blocks share the same body or a `catch` block is empty.
* **Move:** centralize the handling policy; route different outcomes through branches of one handler.
* **Risk:** low. Empty blocks are forbidden by collection standards; see `backend-craft`.

## 12. Remove Guards for the Impossible

* **When:** branches check `if undefined` when types forbid it, or re-validate after schema validation.
* **Move:** remove the dead branch; let the type system and boundary validation be the source of truth.
* **Risk:** medium. Keep guards at system boundaries (network, storage, user input).

---

## 🚦 When to Stop

* A move creates a new shared module "just in case" — stop, nobody needs that module yet.
* The diff is harder to read after simplification — revert it.
* The change alters edge-case behavior — that is a behavior change, not simplification: open a separate ticket.

## ✅ Move Success Criteria

1. Fewer lines of code than before, or the same count with shallower nesting.
2. Behavior is provably unchanged: tests pass without weakened assertions.
3. The diff reads at a glance; reviewers do not need two files in their head.
