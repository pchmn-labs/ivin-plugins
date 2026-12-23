import type { PrAnnotationData, StatusTileProps } from "@ivin/plugin-api/ui"

// The tile the work-items plugin draws on the session's tab, for this one PR.
const ICON = {
  open: "git-pull-request",
  draft: "git-pull-request-draft",
  merged: "git-merge",
  closed: "git-pull-request-closed",
} as const
const TONE = { open: "hue-0", draft: "muted", merged: "hue-3", closed: "hue-4" } as const

export const tileOf = (pr: PrAnnotationData): StatusTileProps => {
  const state = pr.state ?? "open"
  const live = state === "open" || state === "draft"
  const dot = !live
    ? undefined
    : pr.merge === "conflict" || pr.checks === "failing"
      ? "danger"
      : pr.checks === "pending"
        ? "attention"
        : state === "open" && pr.merge === "ready"
          ? "accent"
          : undefined
  return { icon: ICON[state], tone: TONE[state], ...(dot !== undefined && { dot }), label: `Pull request, ${state}` }
}
