import { defineServer } from "@ivin/plugin-api/server"
import { makeGh, parsePrUrl } from "./gh.ts"
import "./methods.ts"
import { approvals } from "./rules/approvals.ts"
import { failedChecks } from "./rules/failedChecks.ts"
import type { MergeMethod } from "./rules/types.ts"

const PR_PROPERTIES = { url: { type: "string" }, projectPath: { type: "string" } }
const PR_ARGS = { type: "object", properties: PR_PROPERTIES, required: ["url", "projectPath"] }

// Null for a PR from a fork, whose branch this account may not delete.
const headBranchOf = async (gh: ReturnType<typeof makeGh>, url: string, projectPath: string) => {
  const output = await gh(["pr", "view", url, "--json", "headRefName,isCrossRepository"], projectPath)
  const { headRefName, isCrossRepository } = JSON.parse(output) as { readonly headRefName: string; readonly isCrossRepository: boolean }
  return isCrossRepository ? null : headRefName
}

const METHODS: ReadonlyArray<MergeMethod> = ["squash", "merge", "rebase"]

export const activate = defineServer((ctx) => {
  const gh = makeGh(ctx)

  ctx.methods.register<"pr-status.failedChecks">(
    "failedChecks",
    {
      description: "Returns the PR's failing checks: [{ name, url }].",
      args: PR_ARGS,
    },
    async ({ url, projectPath }) => {
      const output = await gh(["pr", "view", url, "--json", "statusCheckRollup"], projectPath)
      const { statusCheckRollup } = JSON.parse(output) as { readonly statusCheckRollup: ReadonlyArray<object> }
      return failedChecks(statusCheckRollup)
    },
  )

  ctx.methods.register<"pr-status.approvals">(
    "approvals",
    {
      description: "Returns each reviewer whose latest review approves or requests changes: [{ login, state: 'approved' | 'changes_requested' }].",
      args: PR_ARGS,
    },
    async ({ url, projectPath }) => {
      const output = await gh(["pr", "view", url, "--json", "latestReviews"], projectPath)
      const { latestReviews } = JSON.parse(output) as { readonly latestReviews: ReadonlyArray<object> }
      return approvals(latestReviews)
    },
  )

  ctx.methods.register<"pr-status.mergeMethods">(
    "mergeMethods",
    {
      description: "Returns the merge methods the PR's repository allows: ['squash' | 'merge' | 'rebase'].",
      args: PR_ARGS,
    },
    async ({ url, projectPath }) => {
      const { owner, name } = parsePrUrl(url)
      const output = await gh(
        ["repo", "view", `${owner}/${name}`, "--json", "squashMergeAllowed,mergeCommitAllowed,rebaseMergeAllowed"],
        projectPath,
      )
      const allowed = JSON.parse(output) as Record<string, boolean>
      return METHODS.filter((method) =>
        method === "squash" ? allowed["squashMergeAllowed"] : method === "merge" ? allowed["mergeCommitAllowed"] : allowed["rebaseMergeAllowed"],
      )
    },
  )

  ctx.methods.register<"pr-status.merge">(
    "merge",
    {
      description: "Merges the PR; returns null.",
      args: {
        type: "object",
        properties: { ...PR_PROPERTIES, method: { enum: METHODS } },
        required: ["url", "projectPath", "method"],
      },
    },
    async ({ url, projectPath, method }) => {
      // Given a URL, gh merges on GitHub without touching a local checkout.
      await gh(["pr", "merge", url, `--${method}`], projectPath)
      return null
    },
  )

  ctx.methods.register<"pr-status.headBranch">(
    "headBranch",
    {
      description: "Returns the PR's head branch on GitHub: { branch, exists }, or null for a PR from a fork.",
      args: PR_ARGS,
    },
    async ({ url, projectPath }) => {
      const branch = await headBranchOf(gh, url, projectPath)
      if (branch === null) return null
      const { owner, name } = parsePrUrl(url)
      try {
        await gh(["api", `repos/${owner}/${name}/branches/${branch}`, "--silent"], projectPath)
        return { branch, exists: true }
      } catch (error) {
        if (error instanceof Error && /404|Not Found/.test(error.message)) return { branch, exists: false }
        throw error
      }
    },
  )

  ctx.methods.register<"pr-status.deleteBranch">(
    "deleteBranch",
    {
      description: "Deletes the PR's head branch on GitHub, not a local one; returns null.",
      args: PR_ARGS,
    },
    async ({ url, projectPath }) => {
      const branch = await headBranchOf(gh, url, projectPath)
      if (branch === null) throw new Error("The PR comes from a fork: its branch is not deleted here.")
      const { owner, name } = parsePrUrl(url)
      await gh(["api", "-X", "DELETE", `repos/${owner}/${name}/git/refs/heads/${branch}`, "--silent"], projectPath)
      return null
    },
  )
})
