import type { FailedCheck } from "./types.ts"

interface RollupItem {
  readonly __typename?: string
  readonly name?: string
  readonly conclusion?: string
  readonly detailsUrl?: string
  readonly context?: string
  readonly state?: string
  readonly targetUrl?: string
}

const FAILED = new Set(["FAILURE", "TIMED_OUT", "CANCELLED", "ACTION_REQUIRED", "STARTUP_FAILURE", "ERROR"])

export const failedChecks = (rollup: ReadonlyArray<RollupItem>): ReadonlyArray<FailedCheck> =>
  rollup.flatMap((item) =>
    item.__typename === "StatusContext"
      ? FAILED.has(item.state ?? "") ? [{ name: item.context ?? "status", url: item.targetUrl || null }] : []
      : FAILED.has(item.conclusion ?? "") ? [{ name: item.name ?? "check", url: item.detailsUrl || null }] : [],
  )

export const checkLines = (checks: ReadonlyArray<FailedCheck>): string =>
  checks.map((check) => `- ${check.name}${check.url === null ? "" : `: ${check.url}`}`).join("\n")
