import { Pill, Stack } from "@ivin/plugin-api/ui"
import type { PrPill } from "../hooks/usePrActions.tsx"

export function PrPills({ pills }: { readonly pills: ReadonlyArray<PrPill> }) {
  return (
    <Stack direction="row" gap={2} align="center" wrap>
      {pills.map((pill) => (
        <Pill key={pill.text} tone={pill.tone} icon={pill.icon} status={pill.status}>
          {pill.text}
        </Pill>
      ))}
    </Stack>
  )
}
