import { useCallMethod } from "@ivin/plugin-api/ui"
import { useCallback, useEffect, useState } from "react"
import type { HubState } from "../rules/hubState.ts"

const POLL_MS = 700

export const useHub = () => {
  const call = useCallMethod()
  const [hub, setHub] = useState<HubState>({ state: "starting" })
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | undefined
    let ended = false
    const poll = async () => {
      const answer = await call("simulator.open", {})
      if (ended) return
      const next: HubState = "value" in answer ? answer.value : { state: "failed", message: answer.failure }
      setHub(next)
      if (next.state === "installing" || next.state === "starting") timer = setTimeout(() => void poll(), POLL_MS)
    }
    void poll()
    return () => {
      ended = true
      clearTimeout(timer)
    }
  }, [call, attempt])

  const retry = useCallback(() => {
    setHub({ state: "starting" })
    setAttempt((count) => count + 1)
  }, [])
  return { hub, retry }
}
