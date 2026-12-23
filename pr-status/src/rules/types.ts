export type MergeMethod = "squash" | "merge" | "rebase"

export interface FailedCheck {
  readonly name: string
  readonly url: string | null
}

export interface HeadBranch {
  readonly branch: string
  readonly exists: boolean
}
