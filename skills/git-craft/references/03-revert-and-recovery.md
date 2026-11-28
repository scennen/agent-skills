# Module 03: Revert and Recovery

## revert vs reset

| Tool | What It Does | When to Use |
| :--- | :--- | :--- |
| `git revert <sha>` | Creates an inverse commit | Anything already in a shared branch (always safe) |
| `git reset --hard` | Moves branch pointer and drops commits | Locally only, before push |
| `git revert -m 1 <merge-sha>` | Reverts a merge | When a merge commit broke main |

## Order for Reverting a Bad Merge

1. Run `git revert <sha(s)>` from newest to oldest, or revert the merge commit once.
2. Run CI and ship a hotfix via `release-conductor`.
3. Never force-push an old version. Compare tags first, or you will silently revert other people's work.

## Lost Commits — reflog

`git reflog` stores HEAD pointer history for ~90 days. `git branch recovery <sha>` rescues commits after a hard reset. After `push`, reflog cannot help; use `revert`.

## bisect as a Diagnostic Tool

Run `git bisect start`, mark `bad` and `good`, then run `git bisect run <cmd>`. It finds the first broken commit in log2(N) runs, which beats reading history by hand.

## Corrupted Shared History

Force-push to `main` is forbidden. If it happens, stop pushing. Revert forward, notify the team, and open a postmortem (`observe-ops`).
