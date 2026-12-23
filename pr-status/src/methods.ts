import type { Approval } from "./rules/approvals.ts"
import type { FailedCheck, HeadBranch, MergeMethod } from "./rules/types.ts"

interface PrArgs {
  readonly url: string
  readonly projectPath: string
}

declare module "@ivin/plugin-api/server" {
  interface PluginMethods {
    readonly "pr-status.failedChecks": { readonly args: PrArgs; readonly result: ReadonlyArray<FailedCheck> }
    readonly "pr-status.approvals": { readonly args: PrArgs; readonly result: ReadonlyArray<Approval> }
    readonly "pr-status.mergeMethods": { readonly args: PrArgs; readonly result: ReadonlyArray<MergeMethod> }
    readonly "pr-status.merge": { readonly args: PrArgs & { readonly method: MergeMethod }; readonly result: null }
    // Null for a PR from a fork.
    readonly "pr-status.headBranch": { readonly args: PrArgs; readonly result: HeadBranch | null }
    readonly "pr-status.deleteBranch": { readonly args: PrArgs; readonly result: null }
  }
}
