export type Severity = "High" | "Medium" | "Low"

export interface CopilotIssue {
  readonly severity: Severity | null
  readonly title: string
  readonly url: string
  readonly isNew: boolean
}

export interface CopilotReview {
  readonly verdict: string | null
  readonly openIssues: number | null
  readonly issues: ReadonlyArray<CopilotIssue>
  readonly upToDate: boolean
  readonly submittedAt: string
}

export interface CopilotStatus {
  readonly requested: boolean
  readonly last: CopilotReview | null
}

export const isCopilot = (login: string | undefined | null) => /copilot/i.test(login ?? "")

// The review body starts with "### 🟡 Changes recommended" and lists "**2 open issues**" or "No open issues".
export const parseVerdict = (body: string): string | null =>
  /^###\s+(.+)$/m.exec(body)?.[1]?.trim() ?? null

export const parseOpenIssues = (body: string): number | null => {
  if (/No open issues/i.test(body)) return 0
  const count = /(\d+)\s+open issues?/i.exec(body)?.[1]
  return count === undefined ? null : Number(count)
}

const SEVERITIES: ReadonlyArray<Severity> = ["High", "Medium", "Low"]

// An issue line: a badge image with `alt="Medium severity"`, then `[title](link)`, then " · New" when it is new.
const ISSUE_LINE = /^-\s.*?alt="(\w+) severity".*?\[(.+)\]\((https:\/\/[^)\s]+)\)(.*)$/

export const parseIssues = (body: string): ReadonlyArray<CopilotIssue> =>
  body.split("\n").flatMap((line) => {
    const match = ISSUE_LINE.exec(line.trim())
    if (match === null) return []
    const severity = SEVERITIES.find((s) => s.toLowerCase() === match[1]!.toLowerCase()) ?? null
    return [{ severity, title: match[2]!, url: match[3]!, isNew: /\bNew\b/.test(match[4]!) }]
  })
