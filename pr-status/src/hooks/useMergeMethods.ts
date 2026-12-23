import { useEffect, useState } from "react"
import { useCallMethod } from "@ivin/plugin-api/ui"
import type { MergeMethod } from "../rules/types.ts"

// A repository's merge settings rarely change: read once per repository per window.
const known = new Map<string, ReadonlyArray<MergeMethod>>()

const repoOf = (url: string) => /github\.com\/[^/]+\/[^/]+/.exec(url)?.[0] ?? url

export function useMergeMethods(url: string, projectPath: string, enabled: boolean) {
  const callMethod = useCallMethod()
  const [methods, setMethods] = useState<ReadonlyArray<MergeMethod> | null>(() => known.get(repoOf(url)) ?? null)

  useEffect(() => {
    if (!enabled) return
    const repo = repoOf(url)
    const cached = known.get(repo)
    if (cached !== undefined) {
      setMethods(cached)
      return
    }
    let cancelled = false
    void callMethod("pr-status.mergeMethods", { url, projectPath }).then((result) => {
      if (cancelled) return
      if ("failure" in result) {
        console.warn("merge methods not read", result.failure)
        return
      }
      const value = result.value
      known.set(repo, value)
      setMethods(value)
    })
    return () => {
      cancelled = true
    }
  }, [enabled, url, projectPath, callMethod])

  return methods
}
