const KEY = "macroscope-review.treated"

// The threads whose review was sent to the agent, per PR: kept across a relaunch.
const read = (): Record<string, ReadonlyArray<string>> => {
  try {
    const value: unknown = JSON.parse(localStorage.getItem(KEY) ?? "{}")
    return typeof value === "object" && value !== null ? (value as Record<string, ReadonlyArray<string>>) : {}
  } catch {
    return {}
  }
}

export const untreated = (prUrl: string, threadUrls: ReadonlyArray<string>): boolean => {
  const treated = new Set(read()[prUrl] ?? [])
  return threadUrls.some((url) => !treated.has(url))
}

export const markTreated = (prUrl: string, threadUrls: ReadonlyArray<string>): void => {
  try {
    localStorage.setItem(KEY, JSON.stringify({ ...read(), [prUrl]: threadUrls }))
  } catch {
    // Without storage, the button comes back after a relaunch.
  }
}
