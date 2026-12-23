# macroscope-review

A Review row in the card `pr-status` draws under the last turn (its `pr-status.review` slot, order 120, after `copilot-review` and `coderabbit-review`), when the session's project is in the `projects` setting (`inProjects`; an empty list means every project): Macroscope's review of the card's PR. Without `pr-status`, it shows nothing.

- State: `macroscope-review.status` reads with `github.query` the head commit's "Macroscope - Correctness Check" run (queued or running = reviewing), Macroscope's reviews, the `**Verdict:**` line of its latest approvability comment, and the unresolved review threads it opened. Polled every 2 min while the check runs, the review is not on the head (up to 15 min), or the last call failed (`useMacroscopeStatus`).
- Threads: under the row, one row per unresolved thread, with its severity (`parseSeverity`, from `🟡 **Medium** \`path:line\``) and title (`parseTitle`, the first sentence of the paragraph under it, cut after two lines) and path, on the title's right in a wide card and under it otherwise (`threadsCss.ts`); a click opens the thread.
- **Treat findings**: sends the `fixPrompt` setting (`{url}` = the PR) while some unresolved thread was not sent yet (`rules/treated.ts`, in `localStorage`).

GitHub is read with the github plugin's `github.query`, which runs as the project's account and pauses while it has no points left.
