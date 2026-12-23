import { useEffect, useState } from "react"
import { useCallMethod } from "@ivin/plugin-api/ui"
import type { Approval } from "../rules/approvals.ts"

// Outlives the component: a tab shown again starts from the last known state, then reads it again.
const known = new Map<string, ReadonlyArray<Approval>>()

// `version` changes when the github plugin sees new activity on the PR: the reviews are read again then.
export function useApprovals(url: string, projectPath: string, version: string) {
  const callMethod = useCallMethod()
  const [approvals, setApprovals] = useState<ReadonlyArray<Approval> | null>(() => known.get(url) ?? null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    setApprovals(known.get(url) ?? null)
  }, [url])

  useEffect(() => {
    let cancelled = false
    void callMethod("pr-status.approvals", { url, projectPath }).then((result) => {
      if (cancelled) return
      if ("failure" in result) return setError(result.failure)
      known.set(url, result.value)
      setError(null)
      setApprovals(result.value)
    })
    return () => {
      cancelled = true
    }
  }, [url, projectPath, version, callMethod])

  return { approvals, error }
}
