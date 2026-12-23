import { useCallback, useEffect, useState } from "react"
import { useCallMethod } from "@ivin/plugin-api/ui"
import type { HeadBranch } from "../rules/types.ts"

// Outlives the component: a tab shown again starts from the last known state, then reads it again.
const known = new Map<string, HeadBranch | null>()

export function useHeadBranch(url: string, projectPath: string, enabled: boolean) {
  const callMethod = useCallMethod()
  const [head, setHead] = useState<HeadBranch | null>(() => known.get(url) ?? null)

  useEffect(() => {
    setHead(known.get(url) ?? null)
  }, [url])

  useEffect(() => {
    if (!enabled) return
    let cancelled = false
    void callMethod("pr-status.headBranch", { url, projectPath }).then((result) => {
      if (cancelled) return
      if ("failure" in result) return console.warn("head branch not read", result.failure)
      known.set(url, result.value)
      setHead(result.value)
    })
    return () => {
      cancelled = true
    }
  }, [enabled, url, projectPath, callMethod])

  const markDeleted = useCallback(() => {
    setHead((current) => {
      const next = current === null ? null : { ...current, exists: false }
      known.set(url, next)
      return next
    })
  }, [url])

  return { head, markDeleted }
}
