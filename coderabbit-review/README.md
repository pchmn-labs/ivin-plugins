# coderabbit-review

A Review row in the card `pr-status` draws under the last turn (its `pr-status.review` slot, order 110, after `copilot-review`), when the session's project is in the `projects` setting (`inProjects`; an empty list means every project): CodeRabbit's review of the card's PR. Without `pr-status`, it shows nothing.

- State: `coderabbit-review.status` reads with `github.query` CodeRabbit's latest review (whether it is on the PR's head) and the unresolved review threads it opened. Polled every 60 s while the review is not on the head, or the last call failed (`useCodeRabbitStatus`).
- Request: "Reviewing the PR…" from a `@coderabbitai review` comment until the review or 30 min, "Review limit reached" when CodeRabbit answered so, "Review skipped" when its comment says so (automatic reviews are off), "No review" when it said nothing (`requestState`). The state is read again when the PR's `activityAt` changes.
- Threads: under the row, one row per unresolved thread, with its severity (`parseSeverity`) and title (`parseTitle`, the first line bold as a whole, cut after two lines) from the first comment's body, and its path, on the title's right in a wide card and under it otherwise (`threadsCss.ts`); a click opens the thread.
- **Treat findings**: sends the `fixPrompt` setting (`{url}` = the PR) while some unresolved thread was not sent yet (`rules/treated.ts`, in `localStorage`).

GitHub is read with the github plugin's `github.query`, which runs as the project's account and pauses while it has no points left.
