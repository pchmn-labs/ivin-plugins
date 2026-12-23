import { defineServer } from "@ivin/plugin-api/server"
import "./methods.ts"
import { isMacroscope, parseSeverity, parseTitle, parseVerdict, type MacroscopeStatus } from "./rules/macroscope.ts"
import { parsePrUrl } from "./rules/prUrl.ts"

const CORRECTNESS_CHECK = "Macroscope - Correctness Check"

const QUERY = `query($owner: String!, $name: String!, $number: Int!) {
  repository(owner: $owner, name: $name) {
    pullRequest(number: $number) {
      headRefOid
      commits(last: 1) { nodes { commit { checkSuites(first: 30) { nodes { app { slug } checkRuns(first: 10) { nodes { name status } } } } } } }
      reviews(last: 30) { nodes { author { login } commit { oid } } }
      comments(last: 50) { nodes { author { login } body } }
      reviewThreads(first: 100) { nodes { isResolved comments(first: 1) { nodes { author { login } path url body } } } }
    }
  }
}`

interface PullRequest {
  readonly headRefOid: string
  readonly commits: {
    readonly nodes: ReadonlyArray<{
      readonly commit: {
        readonly checkSuites: {
          readonly nodes: ReadonlyArray<{
            readonly app: { readonly slug: string } | null
            readonly checkRuns: { readonly nodes: ReadonlyArray<{ readonly name: string; readonly status: string }> }
          }>
        }
      }
    }>
  }
  readonly reviews: { readonly nodes: ReadonlyArray<{ readonly author: { readonly login: string } | null; readonly commit: { readonly oid: string } | null }> }
  readonly comments: { readonly nodes: ReadonlyArray<{ readonly author: { readonly login: string } | null; readonly body: string }> }
  readonly reviewThreads: {
    readonly nodes: ReadonlyArray<{
      readonly isResolved: boolean
      readonly comments: {
        readonly nodes: ReadonlyArray<{
          readonly author: { readonly login: string } | null
          readonly path: string | null
          readonly url: string
          readonly body: string
        }>
      }
    }>
  }
}

export const activate = defineServer((ctx) => {
  ctx.methods.register<"macroscope-review.status">(
    "status",
    {
      description: "Returns { reviewing, reviewed, upToDate, head, verdict, threads: [{ title, severity, path, url }] }, Macroscope's state and unresolved review threads on the PR.",
      args: {
        type: "object",
        properties: { url: { type: "string" }, projectPath: { type: "string" } },
        required: ["url", "projectPath"],
      },
    },
    async ({ url, projectPath }) => {
      const data = (await ctx.methods.call("github.query", { projectPath, query: QUERY, variables: parsePrUrl(url) })) as {
        readonly repository?: { readonly pullRequest?: PullRequest | null } | null
      }
      const pr = data?.repository?.pullRequest
      if (!pr) throw new Error("Pull request not found")
      const check = pr.commits.nodes[0]?.commit.checkSuites.nodes
        .filter((suite) => suite.app?.slug === "macroscopeapp")
        .flatMap((suite) => suite.checkRuns.nodes)
        .find((run) => run.name === CORRECTNESS_CHECK)
      const reviews = pr.reviews.nodes.filter((review) => isMacroscope(review.author?.login))
      const verdict = pr.comments.nodes
        .filter((comment) => isMacroscope(comment.author?.login))
        .map((comment) => parseVerdict(comment.body))
        .filter((value) => value !== null)
        .at(-1)
      const status: MacroscopeStatus = {
        reviewing: check !== undefined && check.status !== "COMPLETED",
        reviewed: reviews.length > 0 || check?.status === "COMPLETED",
        upToDate: check?.status === "COMPLETED" || reviews.at(-1)?.commit?.oid === pr.headRefOid,
        head: pr.headRefOid,
        verdict: verdict ?? null,
        threads: pr.reviewThreads.nodes.flatMap((thread) => {
          const first = thread.comments.nodes[0]
          if (thread.isResolved || first === undefined || !isMacroscope(first.author?.login)) return []
          return [{ title: parseTitle(first.body) ?? first.path ?? "Review comment", severity: parseSeverity(first.body), path: first.path, url: first.url }]
        }),
      }
      return status
    },
  )
})
