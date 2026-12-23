import type { MacroscopeStatus } from "./rules/macroscope.ts"

declare module "@ivin/plugin-api/server" {
  interface PluginMethods {
    readonly "macroscope-review.status": {
      readonly args: { readonly url: string; readonly projectPath: string }
      readonly result: MacroscopeStatus
    }
  }
}
