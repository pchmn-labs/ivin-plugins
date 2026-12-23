import { useEffect, useState } from "react"
import { useSession } from "@ivin/plugin-api/ui"

export type Fix = "ci" | "conflicts"

const KEY = "pr-status.asked"
// The session takes a moment to show it is working on a message just sent.
const STARTS_WITHIN = 10_000

// Per PR, kept across a relaunch.
const read = (): Record<string, ReadonlyArray<Fix>> => {
  try {
    const value: unknown = JSON.parse(localStorage.getItem(KEY) ?? "{}")
    return typeof value === "object" && value !== null ? (value as Record<string, ReadonlyArray<Fix>>) : {}
  } catch {
    return {}
  }
}

const write = (url: string, fixes: ReadonlyArray<Fix>) => {
  const { [url]: _, ...others } = read()
  try {
    localStorage.setItem(KEY, JSON.stringify(fixes.length === 0 ? others : { ...others, [url]: fixes }))
  } catch {
    // Without storage, the button is back to its first label after a relaunch.
  }
}

export type AskState = "new" | "fixing" | "asked"

// Whether the agent was asked for each fix, until the problem is gone; "fixing" while the agent runs.
export function useAsked(sessionId: string, url: string, problems: Readonly<Record<Fix, boolean>>) {
  const session = useSession(sessionId)
  const [asked, setAsked] = useState<ReadonlyArray<Fix>>(() => read()[url] ?? [])
  const [starting, setStarting] = useState(false)
  const { ci, conflicts } = problems

  useEffect(() => {
    const left = asked.filter((fix) => (fix === "ci" ? ci : conflicts))
    if (left.length === asked.length) return
    write(url, left)
    setAsked(left)
  }, [asked, ci, conflicts, url])

  useEffect(() => {
    if (!starting) return
    const timer = setTimeout(() => setStarting(false), STARTS_WITHIN)
    return () => clearTimeout(timer)
  }, [starting])

  const running =
    starting || (session !== undefined && ((session.status !== "idle" && session.status !== "failed") || session.pendingMessages.length > 0))

  return {
    stateOf: (fix: Fix): AskState => (!asked.includes(fix) ? "new" : running ? "fixing" : "asked"),
    markAsked: (fix: Fix) => {
      const next = [...asked.filter((other) => other !== fix), fix]
      write(url, next)
      setAsked(next)
      setStarting(true)
    },
  }
}
