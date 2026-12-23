import { useState } from "react"
import { Button, Stack, Text, useCallMethod, useSendMessage, useSettings, type SlotProps } from "@ivin/plugin-api/ui"
import { useCopilotStatus } from "../hooks/useCopilotStatus.ts"
import { inProjects } from "../rules/inProjects.ts"
import type { CopilotStatus } from "../rules/copilot.ts"
import { markTreated, wasTreated } from "../rules/treated.ts"
import { CopilotIssues } from "./CopilotIssues.tsx"

const DEFAULT_FIX_PROMPT = "Copilot reviewed the PR {url}. Address its unresolved review comments."

const describe = (status: CopilotStatus | null): string => {
  if (status === null) return "Reading…"
  if (status.requested) return "Reviewing the PR…"
  const last = status.last
  if (last === null) return "No review"
  const issues =
    last.openIssues === null
      ? null
      : last.openIssues === 0
        ? "no open issues"
        : `${last.openIssues} open issue${last.openIssues === 1 ? "" : "s"}`
  return [last.verdict ?? "Reviewed", issues, last.upToDate ? null : "on an earlier commit"].filter(Boolean).join(" · ")
}

export function CopilotReview({ sessionId, projectPath, url, Row, onAction }: SlotProps["pr-status.review"]) {
  const settings = useSettings().plugins["copilot-review"]
  const fixPrompt = settings?.["fixPrompt"]
  const shown = inProjects(projectPath, settings?.["projects"])

  const { status, error, refresh } = useCopilotStatus(url, projectPath, shown)
  const callMethod = useCallMethod()
  const { send } = useSendMessage(sessionId)
  const [requesting, setRequesting] = useState(false)
  const [requestError, setRequestError] = useState<string | null>(null)
  const [, setTreatedCount] = useState(0)

  const request = async () => {
    setRequesting(true)
    setRequestError(null)
    const result = await callMethod("copilot-review.request", { url, projectPath })
    if ("failure" in result) setRequestError(result.failure)
    await refresh()
    setRequesting(false)
    if ("value" in result) onAction()
  }

  const fix = () => {
    const template = typeof fixPrompt === "string" && fixPrompt.trim() !== "" ? fixPrompt : DEFAULT_FIX_PROMPT
    send({ text: template.replaceAll("{url}", url), images: [] })
    if (status?.last) markTreated(url, status.last.submittedAt)
    setTreatedCount((count) => count + 1)
    onAction()
  }

  const last = status?.last ?? null
  const reviewed = last !== null && !status?.requested
  // Once its feedback is sent, or the PR moved past it, a review has nothing left to treat.
  const canFix = reviewed && last.openIssues !== 0 && last.upToDate && !wasTreated(url, last.submittedAt)
  const sent = reviewed && last.openIssues !== 0 && wasTreated(url, last.submittedAt)
  const issues = reviewed ? (last.issues ?? []) : []
  const shownError = requestError ?? error

  if (!shown) return null
  return (
    <Row label="Review" detail={issues.length > 0 ? <CopilotIssues issues={issues} /> : undefined}>
      <Stack direction="row" gap={2} align="center" wrap>
        <Text size="sm" tone={shownError ? "danger" : "muted"} shimmer={!shownError && (status === null || status.requested)}>
          Copilot · {shownError ?? describe(status)}
          {!shownError && sent && " · sent to the agent"}
        </Text>
        <Button
          variant="secondary"
          size="sm"
          icon={requesting ? undefined : "github"}
          disabled={requesting || (status === null && error === null) || status?.requested === true}
          onClick={() => void request()}
        >
          {requesting && <span className="iv-spinner pr-status-spinner" />}
          {requesting ? "Requesting…" : last === null ? "Request a review" : "Re-run"}
        </Button>
        {canFix && (
          <Button variant="ghost" size="sm" icon="wrench" onClick={fix}>
            Address feedback
          </Button>
        )}
      </Stack>
    </Row>
  )
}
