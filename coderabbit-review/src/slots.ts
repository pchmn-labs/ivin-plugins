// A copy of pr-status/src/slots.ts: the props of the slot this plugin draws in.
import type { ComponentType, ReactNode } from "react"

export interface PrStatusRowProps {
  readonly label: string
  readonly children: ReactNode
  // Under the row, across the card's width, such as a list of review threads.
  readonly detail?: ReactNode
}

declare module "@ivin/plugin-api/ui" {
  interface SlotProps {
    "pr-status.review": {
      readonly sessionId: string
      readonly projectPath: string
      readonly url: string
      readonly Row: ComponentType<PrStatusRowProps>
      // Call it once an action of the row went through: the card folds.
      readonly onAction: () => void
    }
  }
}
