export interface Approval {
  readonly login: string
  readonly state: "approved" | "changes_requested"
}

interface LatestReview {
  readonly author?: { readonly login?: string } | null
  readonly state?: string
}

// From `gh pr view --json latestReviews`: each reviewer's latest review that decides the merge.
export const approvals = (latestReviews: ReadonlyArray<LatestReview>): ReadonlyArray<Approval> =>
  latestReviews.flatMap((review): ReadonlyArray<Approval> => {
    const login = review.author?.login
    if (typeof login !== "string") return []
    if (review.state === "APPROVED") return [{ login, state: "approved" }]
    if (review.state === "CHANGES_REQUESTED") return [{ login, state: "changes_requested" }]
    return []
  })
