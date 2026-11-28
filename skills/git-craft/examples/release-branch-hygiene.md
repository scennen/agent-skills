# Fictional Example: Preparing a Release Branch for Tag v1.6.0

> The repository and PRs in this example are fictional.

**Situation.** Over one week, the team accumulated 34 commits. `git log --oneline v1.5.0..HEAD` shows half are "wip" and two are paired revert commits. One is a `fix` without a body, and one is a 2000-line "refactor billing" commit.

**Breakdown.**
1. `pr-size --base v1.5.0` reports +5400 lines. We ask the author to split out the billing refactor into a separate PR. Remaining PRs stay <= 400 lines.
2. For the `fix` without a body, we ask the author to add two lines of context via `git commit --amend -m` before merge.
3. For `fix … revert … fix` pairs, we squash them into one `fix(auth): …` commit. If the revert was an intentional production rollback, we keep both as separate decisions.
4. After cleanup, `git log` reads like a clear story with tickets and types. `release-conductor` builds the CHANGELOG from this history automatically.

**Adoption rule:** Clean up history before merging to `main`. After merge, use only `revert`.
