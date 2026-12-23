import { Pill, Stack, Text, type AnnotationOf } from "@ivin/plugin-api/ui"
import { useApprovals } from "../hooks/useApprovals.ts"
import { PrStatusRow } from "./PrStatusRow.tsx"

export function PrApprovals({ projectPath, pr }: { readonly projectPath: string; readonly pr: AnnotationOf<"pr"> }) {
  const { approvals, error } = useApprovals(pr.data.url, projectPath, `${pr.data.review ?? ""}|${pr.data.activityAt ?? ""}`)

  return (
    <PrStatusRow label="Approvals">
      {error !== null || approvals === null || approvals.length === 0 ? (
        <Text size="sm" tone={error === null ? "muted" : "danger"} shimmer={error === null && approvals === null}>
          {error ?? (approvals === null ? "Reading…" : "None")}
        </Text>
      ) : (
        <Stack direction="row" gap={2} align="center" wrap>
          {approvals.map(({ login, state }) => (
            <Pill
              key={login}
              tone={state === "approved" ? "accent" : "danger"}
              status={state === "approved" ? "passed" : "failed"}
            >
              {state === "approved" ? login : `${login} requested changes`}
            </Pill>
          ))}
        </Stack>
      )}
    </PrStatusRow>
  )
}
