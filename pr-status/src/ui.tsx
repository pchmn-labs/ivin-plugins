import { defineUi } from "@ivin/plugin-api/ui"
import "./methods.ts"
import "./slots.ts"
import { PrStatusBottom } from "./ui/PrStatusBottom.tsx"

export const activate = defineUi((ctx) => {
  ctx.slots.add("transcript.bottom", PrStatusBottom, { name: "pr-status", order: 90 })
})
