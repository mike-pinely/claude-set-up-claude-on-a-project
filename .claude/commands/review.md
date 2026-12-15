---
description: Review the files changed on the current branch and report issues grouped by severity.
argument-hint: [base branch, default main]
---

Review the changes on the current branch against a base branch. The base branch is "$ARGUMENTS"; if that is empty, use `main`. Use two agents, one after the other:

1. **Gather the changed files.** Use the Agent tool with `subagent_type: "Explore"`. Ask it to list every file changed on the current branch compared with the base branch: committed changes (`git diff --name-status <base>...HEAD`) plus any uncommitted or untracked changes (`git status --short`). Ask it to report each file's path, its status (added, modified, deleted, renamed), and where the change lives: committed, uncommitted (tracked file edited in the working tree or index), or untracked. A file can be both committed and uncommitted. Ask it to leave out `node_modules/` and lockfiles. Wait for its report.

   If it finds no changed files, say so and stop.

2. **Review them.** Use the Agent tool with `subagent_type: "general-purpose"`. Pass it the exact list of changed files from step 1, with each file's status and where the change lives, and the base branch name. Ask it to:
   - read each changed file in full, and see what changed like this:
     - tracked files (committed, uncommitted, or both): `git diff $(git merge-base <base> HEAD) -- <file>`, which compares the branch point with the working tree and so covers committed and uncommitted edits together,
     - untracked files: there is no diff; the whole file is new, so review all of it,
     - deleted files: review the diff only, since the file no longer exists,
   - review for correctness bugs, security problems, broken error handling, missing or weak tests, and violations of the conventions in `CLAUDE.md` (CommonJS only; tests use `node:test`, `node:assert` and `supertest`, import `app` from `../server` and never start a real server),
   - not edit any files or commit anything,
   - hand back the issues grouped by severity, under these headings in this order: **Critical**, **High**, **Medium**, **Low**. Each issue gives `file:line`, a one-line summary, and why it matters. Leave out empty groups, and say so plainly if it found no issues.

3. Present the general-purpose agent's grouped issues to me as the final result, with the list of reviewed files above them. Do not fix anything unless I ask.
