import { useState } from "react"
import { Button, Stack, Text, useAnnotations, useSendMessage, useSettings, type SlotProps } from "@ivin/plugin-api/ui"
import { useCodeRabbitStatus } from "../hooks/useCodeRabbitStatus.ts"
import type { CodeRabbitStatus } from "../rules/coderabbit.ts"
import { inProjects } from "../rules/inProjects.ts"
import { fillPrompt } from "../rules/prompt.ts"
import { markTreated, untreated } from "../rules/treated.ts"
import { CodeRabbitThreads } from "./CodeRabbitThreads.tsx"

const DEFAULT_FIX_PROMPT = "Treat CodeRabbit's unresolved review threads on the PR {url}, and the findings its latest review lists in its body."

const describe = (status: CodeRabbitStatus | null, sent: boolean): string => {
  if (status === null) return "Reading…"
  if (status.request === "running") return "Reviewing the PR…"
  if (status.request === "limited") return "Review limit reached"
  if (status.request === "skipped") return "Review skipped"
  if (status.lastReviewAt === null) return "No review"
  const count = status.threads.length
  const threads = count === 0 ? "Nothing to treat" : `${count} finding${count === 1 ? "" : "s"} ${sent ? "sent to the agent" : "to treat"}`
  return [threads, status.upToDate ? null : "last review on an earlier commit"].filter(Boolean).join(" · ")
}

export function CodeRabbitReview({ sessionId, projectPath, url, Row, onAction }: SlotProps["pr-status.review"]) {
  const settings = useSettings().plugins["coderabbit-review"]
  const shown = inProjects(projectPath, settings?.["projects"])
  // The github plugin updates it on a push, a comment or a review.
  const activity = useAnnotations(sessionId, "pr").find((pr) => pr.data.url === url && pr.data.activityAt !== undefined)?.data.activityAt
  const { status, error } = useCodeRabbitStatus(url, projectPath, shown, activity)
  const { send } = useSendMessage(sessionId)
  const [, setTreatedCount] = useState(0)

  if (!shown) return null
  const threadUrls = status?.threads.map((thread) => thread.url) ?? []
  const canFix = threadUrls.length > 0 && untreated(url, threadUrls)

  const fix = () => {
    send({ text: fillPrompt(settings?.["fixPrompt"], DEFAULT_FIX_PROMPT, { url }), images: [] })
    markTreated(url, threadUrls)
    setTreatedCount((count) => count + 1)
    onAction()
  }

  return (
    <Row
      label="Review"
      detail={status !== null && status.threads.length > 0 ? <CodeRabbitThreads threads={status.threads} /> : undefined}
    >
      <Stack direction="row" gap={2} align="center" wrap>
        <Text size="sm" tone={error ? "danger" : "muted"} shimmer={!error && (status === null || status.request === "running")}>
          CodeRabbit · {error ?? describe(status, threadUrls.length > 0 && !canFix)}
        </Text>
        {canFix && (
          <Button variant="secondary" size="sm" icon="wrench" onClick={fix}>
            Treat findings
          </Button>
        )}
      </Stack>
    </Row>
  )
}
