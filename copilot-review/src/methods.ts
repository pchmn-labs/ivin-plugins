import type { CopilotStatus } from "./rules/copilot.ts"

interface PrArgs {
  readonly url: string
  readonly projectPath: string
}

declare module "@ivin/plugin-api/server" {
  interface PluginMethods {
    readonly "copilot-review.status": { readonly args: PrArgs; readonly result: CopilotStatus }
    readonly "copilot-review.request": { readonly args: PrArgs; readonly result: null }
  }
}
