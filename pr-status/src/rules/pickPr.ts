import type { AnnotationOf } from "@ivin/plugin-api/ui"

type PrAnnotation = AnnotationOf<"pr">

const rank = (pr: PrAnnotation) =>
  pr.data.role === "subject" ? 0 : pr.data.fromBranch ? 1 : pr.data.relation === "created" ? 2 : 3

const own = (pr: PrAnnotation) => rank(pr) < 3

const ended = (pr: PrAnnotation) => pr.data.state === "merged" || pr.data.state === "closed"

// The github plugin's copy of a PR carries its state; the one `ivin link` wrote only its URL.
const withState = (prs: ReadonlyArray<PrAnnotation>) =>
  prs.filter(
    (pr) =>
      pr.data.state !== undefined ||
      !prs.some((other) => other !== pr && other.data.url === pr.data.url && other.data.state !== undefined),
  )

const onePerUrl = (prs: ReadonlyArray<PrAnnotation>) => {
  const seen = new Set<string>()
  return prs.filter((pr) => !seen.has(pr.data.url) && seen.add(pr.data.url))
}

const numberOf = (pr: PrAnnotation) => Number(/\/pull\/(\d+)/.exec(pr.data.url)?.[1] ?? 0)

// The session's own PRs, open ones first, then the ended ones from the newest; with none, one open PR it only mentioned.
export const pickPrs = (prs: ReadonlyArray<PrAnnotation>): PrAnnotation[] => {
  const candidates = onePerUrl(
    withState(prs)
      .filter((pr) => pr.data.relation !== "reviewed")
      .toSorted((a, b) => rank(a) - rank(b)),
  )
  const owned = candidates.filter(own)
  if (owned.length > 0) return [...owned.filter((pr) => !ended(pr)), ...owned.filter(ended).toSorted((a, b) => numberOf(b) - numberOf(a))]
  return candidates.filter((pr) => !ended(pr)).slice(0, 1)
}
