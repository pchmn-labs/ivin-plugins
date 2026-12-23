import { useCallback, useEffect, useState } from "react"
import { useCallMethod } from "@ivin/plugin-api/ui"
import type { CodeRabbitStatus } from "../rules/coderabbit.ts"

const POLL_MS = 2 * 60_000
// CodeRabbit may skip a push: past this, the review on an earlier commit is taken as the last one.
const WAIT_FOR_REVIEW_MS = 15 * 60_000

// By PR and head commit: when the wait for CodeRabbit's review of that commit started.
const waitingSince = new Map<string, number>()

const stillWaiting = (url: string, status: CodeRabbitStatus) => {
  const key = `${url}@${status.head}`
  const since = waitingSince.get(key) ?? Date.now()
  waitingSince.set(key, since)
  return Date.now() - since < WAIT_FOR_REVIEW_MS
}

// Outlives the component: a tab shown again starts from the last known state, then reads it again.
const known = new Map<string, CodeRabbitStatus>()

export function useCodeRabbitStatus(url: string, projectPath: string, enabled: boolean, activity: string | undefined) {
  const callMethod = useCallMethod()
  const [status, setStatus] = useState<CodeRabbitStatus | null>(() => known.get(url) ?? null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    setStatus(known.get(url) ?? null)
  }, [url])

  const refresh = useCallback(async () => {
    const result = await callMethod("coderabbit-review.status", { url, projectPath })
    if ("failure" in result) return setError(result.failure)
    known.set(url, result.value)
    setError(null)
    setStatus(result.value)
  }, [url, projectPath, callMethod])

  useEffect(() => {
    if (enabled) void refresh()
  }, [enabled, refresh, activity])

  // CodeRabbit reviews a push minutes later, and a failed call (network down after sleep) must be retried.
  const pending = status === null || error !== null || status.request === "running" || (!status.upToDate && stillWaiting(url, status))
  useEffect(() => {
    if (!enabled || !pending) return
    const timer = setInterval(() => {
      if (!document.hidden) void refresh()
    }, POLL_MS)
    return () => clearInterval(timer)
  }, [enabled, pending, refresh])

  return { status, error }
}
