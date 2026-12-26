import type { HubState } from "./rules/hubState.ts"

declare module "@ivin/plugin-api/server" {
  interface PluginMethods {
    readonly "simulator.open": { readonly args: Record<string, never>; readonly result: HubState }
    readonly "simulator.release": { readonly args: Record<string, never>; readonly result: null }
  }
}
