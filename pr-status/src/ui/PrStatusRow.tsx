import { Text } from "@ivin/plugin-api/ui"
import type { PrStatusRowProps } from "../slots.ts"

export function PrStatusRow({ label, children, detail }: PrStatusRowProps) {
  return (
    <>
      <div className="pr-status-row">
        <Text size="sm" tone="faint">
          {label}
        </Text>
        <div>{children}</div>
      </div>
      {detail !== undefined && <div className="pr-status-detail">{detail}</div>}
    </>
  )
}
