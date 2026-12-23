# copilot-review

A Review row in the card `pr-status` draws under the last turn (its `pr-status.review` slot, order 100), when the session's project is in the `projects` setting (`inProjects`; an empty list means every project), for the card's PR. Without `pr-status`, it shows nothing. It holds:

Copilot's state is read with the github plugin's `github.query`. To request a review, gh runs as the account the github plugin assigns to the session's project (`github.projectAccount`, then `gh auth token --user`), else as gh's active account.

- **Request a review / Re-run**: the server runs `gh pr edit <url> --add-reviewer @copilot`.
- **Address feedback**: when Copilot's last review lists open issues, is on the PR's head and was not treated yet (`rules/treated.ts`, in `localStorage`), sends the `fixPrompt` setting to the agent (`{url}` = the PR).
- Copilot's state: parsed from its last review's body (`### <verdict>`, `N open issues`), "on an earlier commit" when it reviewed an older head. Polled every 20 s while the request is pending or the last call failed. The last state read for each PR is kept in memory (`useCopilotStatus`): a tab shown again starts from it, then reads it again.
- Open issues: under the row, one row per issue of the last review (`parseIssues`: the badge image's `alt="<Severity> severity"`, then `[title](link)`, then `· New`), with its severity as a pill, its title cut after two lines, and "New" on the title's right in a wide card and under it otherwise (`issuesCss.ts`); a click opens the review comment.
