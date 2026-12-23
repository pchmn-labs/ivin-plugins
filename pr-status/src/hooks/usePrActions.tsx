import { useEffect, useState } from "react"
import {
  prStatusPills,
  useCallMethod,
  useSendMessage,
  useSettings,
  type AnnotationOf,
  type IconName,
  type Tone,
} from "@ivin/plugin-api/ui"
import { checkLines } from "../rules/failedChecks.ts"
import { fillPrompt } from "../rules/prompt.ts"
import type { MergeMethod } from "../rules/types.ts"
import { ActionButton } from "../ui/ActionButton.tsx"
import { MergeButtons } from "../ui/MergeButtons.tsx"
import { useAsked, type AskState } from "./useAsked.ts"
import { useHeadBranch } from "./useHeadBranch.ts"
import { useMergeMethods } from "./useMergeMethods.ts"

const DEFAULT_CI_PROMPT = "The CI of the PR {url} fails:\n{checks}\nFix it."
const DEFAULT_CONFLICTS_PROMPT = "Resolve the merge conflicts of the PR {url}."

export interface PrPill {
  readonly tone: Tone
  readonly icon?: IconName
  readonly status?: "passed" | "failed" | "running"
  readonly text: string
}

const REFRESH_EVERY = 6_000
const MERGE_SHOWS_WITHIN = 60_000

const running = (text: string): PrPill => ({ tone: "muted", status: "running", text })

const CI_LABELS: Readonly<Record<AskState, string>> = { new: "Fix CI failure", fixing: "Fixing CI…", asked: "Fix CI again" }
const CONFLICTS_LABELS: Readonly<Record<AskState, string>> = {
  new: "Fix merge conflicts",
  fixing: "Fixing conflicts…",
  asked: "Fix conflicts again",
}

// A PR's pills, the buttons that act on it, and the last action's failure. `onAction` runs once an action is under way.
export function usePrActions(sessionId: string, projectPath: string, pr: AnnotationOf<"pr">, onAction: () => void) {
  const settings = useSettings().plugins["pr-status"]
  const data = pr.data
  const url = data.url

  const mergeable = data.state === "open" && data.merge === "ready" && data.checks !== "failing" && data.checks !== "pending"
  const methods = useMergeMethods(url, projectPath, mergeable)
  const ended = data.state === "merged" || data.state === "closed"
  const { head, markDeleted } = useHeadBranch(url, projectPath, ended)
  const callMethod = useCallMethod()
  const { send } = useSendMessage(sessionId)
  const [busy, setBusy] = useState<"ci" | "merge" | "branch" | null>(null)
  const [merged, setMerged] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const failing = data.checks === "failing"
  const conflict = data.merge === "conflict"
  const { stateOf, markAsked } = useAsked(sessionId, url, { ci: failing, conflicts: conflict })
  const ci = stateOf("ci")
  const conflicts = stateOf("conflicts")

  // github.refresh skips a PR it has just read, so the first one can leave the annotation on "open".
  useEffect(() => {
    if (!merged || ended) return
    const refresh = setInterval(() => void callMethod("github.refresh", { sessionId }), REFRESH_EVERY)
    // A merge queue accepts the PR and leaves it open: the card stops waiting.
    const giveUp = setTimeout(() => {
      setMerged(false)
      setBusy(null)
    }, MERGE_SHOWS_WITHIN)
    return () => {
      clearInterval(refresh)
      clearTimeout(giveUp)
    }
  }, [merged, ended, callMethod, sessionId])

  const fixCi = async () => {
    setBusy("ci")
    setError(null)
    const result = await callMethod("pr-status.failedChecks", { url, projectPath })
    setBusy(null)
    if ("failure" in result) return setError(result.failure)
    send({ text: fillPrompt(settings?.["ciPrompt"], DEFAULT_CI_PROMPT, { url, checks: checkLines(result.value) }), images: [] })
    markAsked("ci")
    onAction()
  }

  const fixConflicts = () => {
    send({ text: fillPrompt(settings?.["conflictsPrompt"], DEFAULT_CONFLICTS_PROMPT, { url }), images: [] })
    markAsked("conflicts")
    onAction()
  }

  const merge = async (method: MergeMethod) => {
    setBusy("merge")
    setError(null)
    onAction()
    const result = await callMethod("pr-status.merge", { url, projectPath, method })
    if ("failure" in result) {
      setBusy(null)
      setError(result.failure)
    }
    await callMethod("github.refresh", { sessionId })
    if ("value" in result) setMerged(true)
  }

  const deleteBranch = async () => {
    setBusy("branch")
    setError(null)
    const result = await callMethod("pr-status.deleteBranch", { url, projectPath })
    setBusy(null)
    if ("failure" in result) return setError(result.failure)
    markDeleted()
    onAction()
  }

  const merging = busy === "merge" && !ended
  const acting = merging || (busy !== null && busy !== "merge")
  const canMerge = mergeable && methods !== null && methods.length > 0
  // The number's icon already says a PR is merged or closed, and the merge button that it is ready.
  const pills: ReadonlyArray<PrPill> = ended ? [] : prStatusPills(data).filter((pill) => !(canMerge && pill.icon === "git-merge"))
  // What the folded card adds, since it hides the buttons that say it.
  const progress = [
    merging && running("Merging…"),
    failing && ci === "fixing" && running(CI_LABELS.fixing),
    conflict && conflicts === "fixing" && running(CONFLICTS_LABELS.fixing),
  ].filter((pill) => pill !== false)
  const actions = [
    failing && (
      <ActionButton key="ci" icon="wrench" loading={busy === "ci" || ci === "fixing"} disabled={acting} onClick={() => void fixCi()}>
        {CI_LABELS[ci]}
      </ActionButton>
    ),
    conflict && (
      <ActionButton key="conflicts" icon="wrench" loading={conflicts === "fixing"} disabled={acting} onClick={fixConflicts}>
        {CONFLICTS_LABELS[conflicts]}
      </ActionButton>
    ),
    canMerge && (
      <MergeButtons key="merge" methods={methods} prTitle={data.title} merging={merging} disabled={acting} onMerge={(method) => void merge(method)} />
    ),
    ended && head?.exists === true && (
      <ActionButton key="branch" icon="trash" loading={busy === "branch"} disabled={acting} onClick={() => void deleteBranch()}>
        {busy === "branch" ? "Deleting…" : "Delete branch"}
      </ActionButton>
    ),
  ].filter(Boolean)

  return { number: /\/pull\/(\d+)/.exec(url)?.[1], pills, progress, actions, error }
}
