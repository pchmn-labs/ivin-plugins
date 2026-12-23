import { defineServer } from "@ivin/plugin-api/server"
import "./methods.ts"
import { isCodeRabbit, parseReviewBody, parseSeverity, parseTitle, requestState, type CodeRabbitStatus, type Comment } from "./rules/coderabbit.ts"
import { parsePrUrl } from "./rules/prUrl.ts"

const QUERY = `query($owner: String!, $name: String!, $number: Int!) {
  repository(owner: $owner, name: $name) {
    pullRequest(number: $number) {
      headRefOid
      reviews(last: 30) { nodes { author { login } submittedAt url body commit { oid } } }
      comments(last: 50) { nodes { author { login } body createdAt lastEditedAt } }
      reviewThreads(first: 100) { nodes { isResolved comments(first: 1) { nodes { author { login } path url body } } } }
    }
  }
}`

interface PullRequest {
  readonly headRefOid: string
  readonly reviews: {
    readonly nodes: ReadonlyArray<{
      readonly author: { readonly login: string } | null
      readonly submittedAt: string
      readonly url: string
      readonly body: string
      readonly commit: { readonly oid: string } | null
    }>
  }
  readonly comments: { readonly nodes: ReadonlyArray<Comment> }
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
  ctx.methods.register<"coderabbit-review.status">(
    "status",
    {
      description: "Returns { lastReviewAt, upToDate, request, threads: [{ title, severity, path, url }] }, CodeRabbit's unresolved review threads on the PR, then the findings its latest review lists in its body.",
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
      const pr = data.repository?.pullRequest
      if (!pr) throw new Error("Pull request not found")
      const last = pr.reviews.nodes.filter((review) => isCodeRabbit(review.author?.login)).at(-1)
      const status: CodeRabbitStatus = {
        lastReviewAt: last?.submittedAt ?? null,
        upToDate: last?.commit?.oid === pr.headRefOid,
        request: requestState(pr.comments.nodes, last?.submittedAt ?? null, Date.now()),
        head: pr.headRefOid,
        threads: [
          ...pr.reviewThreads.nodes.flatMap((thread) => {
            const first = thread.comments.nodes[0]
            if (thread.isResolved || first === undefined || !isCodeRabbit(first.author?.login)) return []
            return [{ title: parseTitle(first.body) ?? first.path ?? "Review comment", severity: parseSeverity(first.body), path: first.path, url: first.url }]
          }),
          // Only the latest review's: an earlier one's findings were answered or come back in the next.
          ...(last === undefined ? [] : parseReviewBody(last.body, last.url)),
        ],
      }
      return status
    },
  )
})
