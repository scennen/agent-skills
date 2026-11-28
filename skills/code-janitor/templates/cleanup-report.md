# Cleanup Pass Report: <scope> (<date>)

> Fill out for each `code-janitor` pass. Store next to pass tickets.

## Scope and Coverage

* Target cleaned: <directory/package/entire repository>
* Save point: <branch or tag before start>
* Metrics before: files <N>, lines <N>, dependencies <N>, build <N sec>

## Candidate Inventory

| Candidate | Layer | Why Unused | Impact | Risk | Plan |
| :--- | :--- | :--- | :--- | :--- | :--- |
| <path/to/file> | file | no incoming imports | −240 lines | R0 | delete in commit `<sha>` |

## Executed Steps

| Step | Commit | Check | Result |
| :--- | :--- | :--- | :--- |
| Deleted orphan files | <sha> | tests green | −12 files |

## Metrics After

* files <N>, lines <N>, dependencies <N>, build <N sec>
* Delta: <−N files / −N lines / −N packages>

## Risks and Rollback

* What may break: <list R1/R2 deletions>
* How to revert: <git revert <sha> / reverse migration / re-enable route>

## Owner Approvals (R2 Only)

* <what was deleted under R2 and approval quote or thread link>

## Remaining Debt

* Deletion tickets opened from red flags: <ticket id, deadline>
