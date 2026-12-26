import { useCallMethod, type ViewLive } from "@ivin/plugin-api/ui"
import { useEffect } from "react"

const LIVE: ViewLive = {}

let openViews = 0

// ivin mounts it for every open view, on screen or not: the hub stops once the last one closes.
export const useHoldHub = (): ViewLive => {
  const call = useCallMethod()
  useEffect(() => {
    openViews += 1
    return () => {
      openViews -= 1
      if (openViews === 0) void call("simulator.release", {})
    }
  }, [call])
  return LIVE
}
