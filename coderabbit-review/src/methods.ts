import type { CodeRabbitStatus } from "./rules/coderabbit.ts"

declare module "@ivin/plugin-api/server" {
  interface PluginMethods {
    readonly "coderabbit-review.status": {
      readonly args: { readonly url: string; readonly projectPath: string }
      readonly result: CodeRabbitStatus
    }
  }
}
