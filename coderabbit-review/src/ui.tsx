import { defineUi } from "@ivin/plugin-api/ui"
import "./methods.ts"
import "./slots.ts"
import { CodeRabbitReview } from "./ui/CodeRabbitReview.tsx"

// After copilot-review (100) in pr-status's Review rows.
export const activate = defineUi((ctx) => {
  ctx.slots.add("pr-status.review", CodeRabbitReview, { name: "review", order: 110 })
})
