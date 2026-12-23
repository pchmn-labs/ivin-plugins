import { useCallback, useEffect, useState } from "react"
import { useCallMethod } from "@ivin/plugin-api/ui"
import type { CopilotStatus } from "../rules/copilot.ts"

const POLL_MS = 20_000
const ERROR_POLL_MS = 2 * 60_000

// Outlives the component: a tab shown again starts from the last known state, then reads it again.
const known = new Map<string, CopilotStatus>()

export function useCopilotStatus(url: string, projectPath: string, enabled: boolean) {
  const callMethod = useCallMethod()
  const [status, setStatus] = useState<CopilotStatus | null>(() => known.get(url) ?? null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    setStatus(known.get(url) ?? null)
  }, [url])

  const refresh = useCallback(async () => {
    const result = await callMethod("copilot-review.status", { url, projectPath })
    if ("failure" in result) setError(result.failure)
    else {
      const next = result.value
      known.set(url, next)
      setError(null)
      setStatus(next)
    }
  }, [url, projectPath, callMethod])

  useEffect(() => {
    if (enabled) void refresh()
  }, [enabled, refresh])

  // A failed call (network down after sleep) is retried, or its error would stay on screen.
  const pending = status?.requested === true || error !== null
  const delay = status?.requested === true ? POLL_MS : ERROR_POLL_MS
  useEffect(() => {
    if (!enabled || !pending) return
    const timer = setInterval(() => {
      if (!document.hidden) void refresh()
    }, delay)
    return () => clearInterval(timer)
  }, [enabled, pending, delay, refresh])

  return { status, error, refresh }
}
