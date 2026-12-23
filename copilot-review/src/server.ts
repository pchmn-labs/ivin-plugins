import { defineServer } from "@ivin/plugin-api/server"
import "./methods.ts"
import { isCopilot, parseIssues, parseOpenIssues, parseVerdict, type CopilotStatus } from "./rules/copilot.ts"

// `gh pr view --json reviewRequests` and the REST API leave the Copilot bot out of pending requests; GraphQL lists it.
const QUERY = `query($owner: String!, $name: String!, $number: Int!) {
  repository(owner: $owner, name: $name) {
    pullRequest(number: $number) {
      headRefOid
      reviewRequests(first: 20) { nodes { requestedReviewer { ... on Bot { login } ... on User { login } } } }
      reviews(last: 50) { nodes { author { login } body submittedAt commit { oid } } }
    }
  }
}`

interface PullRequest {
  readonly headRefOid: string
  readonly reviewRequests: { readonly nodes: ReadonlyArray<{ readonly requestedReviewer: { readonly login?: string } | null }> }
  readonly reviews: {
    readonly nodes: ReadonlyArray<{
      readonly author: { readonly login: string } | null
      readonly body: string
      readonly submittedAt: string
      readonly commit: { readonly oid: string } | null
    }>
  }
}

const parsePrUrl = (url: string) => {
  const match = /github\.com\/([^/]+)\/([^/]+)\/pull\/(\d+)/.exec(url)
  if (match === null) throw new Error(`Unexpected PR URL: ${url}`)
  return { owner: match[1]!, name: match[2]!, number: Number(match[3]) }
}

const ARGS = {
  type: "object",
  properties: { url: { type: "string" }, projectPath: { type: "string" } },
  required: ["url", "projectPath"],
}

export const activate = defineServer((ctx) => {
  const tokens = new Map<string, string | null>()

  // The account the github plugin assigns to the project, so gh does not fall back to the active one.
  const envFor = async (projectPath: string): Promise<{ readonly GH_TOKEN: string } | undefined> => {
    try {
      const { login } = await ctx.methods.call("github.projectAccount", { projectPath })
      if (login === null) return undefined
      if (!tokens.has(login)) {
        const result = await ctx.exec("gh", ["auth", "token", "--hostname", "github.com", "--user", login])
        tokens.set(login, result.exitCode === 0 && result.stdout.trim() !== "" ? result.stdout.trim() : null)
      }
      const token = tokens.get(login)
      return token ? { GH_TOKEN: token } : undefined
    } catch (error) {
      console.warn("project account not found", error)
      return undefined
    }
  }

  const gh = async (args: ReadonlyArray<string>, projectPath: string) => {
    const env = await envFor(projectPath)
    const result = await ctx.exec("gh", args, { timeout: 20_000, ...(env === undefined ? {} : { env }) })
    if (result.exitCode !== 0) throw new Error(result.stderr.trim() || `gh failed (${result.exitCode})`)
    return result.stdout
  }

  ctx.methods.register<"copilot-review.status">("status", {
    description: "Returns { requested, last }, Copilot's pending request and its last review of the PR.",
    args: ARGS,
  }, async ({ url, projectPath }) => {
    const data = (await ctx.methods.call("github.query", { projectPath, query: QUERY, variables: parsePrUrl(url) })) as {
      readonly repository?: { readonly pullRequest?: PullRequest | null } | null
    }
    const pr = data.repository?.pullRequest
    if (!pr) throw new Error("Pull request not found")
    const last = pr.reviews.nodes.filter((review) => isCopilot(review.author?.login)).at(-1)
    const status: CopilotStatus = {
      requested: pr.reviewRequests.nodes.some((r) => isCopilot(r.requestedReviewer?.login)),
      last: last
        ? {
            verdict: parseVerdict(last.body),
            openIssues: parseOpenIssues(last.body),
            issues: parseIssues(last.body),
            upToDate: last.commit?.oid === pr.headRefOid,
            submittedAt: last.submittedAt,
          }
        : null,
    }
    return status
  })

  ctx.methods.register<"copilot-review.request">("request", {
    description: "Asks Copilot to review the PR; returns null.",
    args: ARGS,
  }, async ({ url, projectPath }) => {
    await gh(["pr", "edit", url, "--add-reviewer", "@copilot"], projectPath)
    return null
  })
})
