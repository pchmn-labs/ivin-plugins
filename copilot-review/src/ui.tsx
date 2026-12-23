import { defineUi } from "@ivin/plugin-api/ui"
import "./methods.ts"
import "./slots.ts"
import { CopilotReview } from "./ui/CopilotReview.tsx"

// Before coderabbit-review (110) in pr-status's Review rows.
export const activate = defineUi((ctx) => {
  ctx.slots.add("pr-status.review", CopilotReview, { name: "review", order: 100 })
})
