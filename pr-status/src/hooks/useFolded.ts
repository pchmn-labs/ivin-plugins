import { useState } from "react"

const KEY = "pr-status.folded"

// Per PR, kept across a relaunch.
const read = (): Record<string, boolean> => {
  try {
    const value: unknown = JSON.parse(localStorage.getItem(KEY) ?? "{}")
    return typeof value === "object" && value !== null ? (value as Record<string, boolean>) : {}
  } catch {
    return {}
  }
}

// `byDefault` holds until the user folds or unfolds the card.
export function useFolded(url: string, byDefault: boolean): readonly [boolean, (next: boolean) => void] {
  const [chosen, setChosen] = useState(() => read()[url])
  const folded = chosen ?? byDefault
  const setFolded = (next: boolean) => {
    setChosen(next)
    try {
      localStorage.setItem(KEY, JSON.stringify({ ...read(), [url]: next }))
    } catch {
      // Without storage, the card is back to its default after a relaunch.
    }
  }
  return [folded, setFolded] as const
}
