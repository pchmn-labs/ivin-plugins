import { ListRow, Pill, type Tone } from "@ivin/plugin-api/ui"
import type { CopilotIssue, Severity } from "../rules/copilot.ts"
import { withoutBackticks } from "../rules/inlineCode.ts"
import { InlineCode } from "./InlineCode.tsx"
import { ISSUES_CSS } from "./issuesCss.ts"

// The hues closest to the badges GitHub draws: red, ochre, blue.
const TONES: Record<Severity, Tone> = { High: "danger", Medium: "hue-2", Low: "hue-1" }

export function CopilotIssues({ issues }: { readonly issues: ReadonlyArray<CopilotIssue> }) {
  return (
    <div className="copilot-review-issues" data-testid="copilot-review-issues">
      <style>{ISSUES_CSS}</style>
      {issues.map((issue) => (
        <ListRow
          key={issue.url}
          href={issue.url}
          title={withoutBackticks(issue.title)}
          body={
            <span className="copilot-review-issue">
              <span>
                <Pill tone={issue.severity === null ? "muted" : TONES[issue.severity]}>{issue.severity ?? "Issue"}</Pill>
              </span>
              <span className="copilot-review-text">
                <span className="copilot-review-title" title={withoutBackticks(issue.title)}>
                  <InlineCode text={issue.title} />
                </span>
                {issue.isNew && <span className="copilot-review-new">New</span>}
              </span>
            </span>
          }
        />
      ))}
    </div>
  )
}
