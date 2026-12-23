import { defineUi } from "@ivin/plugin-api/ui"
import "./methods.ts"
import "./slots.ts"
import { MacroscopeReview } from "./ui/MacroscopeReview.tsx"

// After copilot-review (100) and coderabbit-review (110) in pr-status's Review rows.
export const activate = defineUi((ctx) => {
  ctx.slots.add("pr-status.review", MacroscopeReview, { name: "review", order: 120 })
})
