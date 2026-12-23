const KEY = "copilot-review.treated"

// The reviews whose feedback was sent to the agent, per PR: kept across a relaunch.
const read = (): Record<string, string> => {
  try {
    const value: unknown = JSON.parse(localStorage.getItem(KEY) ?? "{}")
    return typeof value === "object" && value !== null ? (value as Record<string, string>) : {}
  } catch {
    return {}
  }
}

export const wasTreated = (url: string, submittedAt: string): boolean => read()[url] === submittedAt

export const markTreated = (url: string, submittedAt: string): void => {
  try {
    localStorage.setItem(KEY, JSON.stringify({ ...read(), [url]: submittedAt }))
  } catch {
    // Without storage, the button comes back after a relaunch.
  }
}
