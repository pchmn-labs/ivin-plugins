export type Severity = "Critical" | "Major" | "Minor" | "Trivial"

export interface Thread {
  readonly title: string
  readonly severity: Severity | null
  readonly path: string | null
  readonly url: string
}

export interface CodeRabbitStatus {
  // The submit time of CodeRabbit's latest review, null when it never reviewed the PR.
  readonly lastReviewAt: string | null
  readonly upToDate: boolean
  // Null once a review is in, or when CodeRabbit said nothing.
  readonly request: "running" | "limited" | "skipped" | null
  // The PR's head commit.
  readonly head: string
  readonly threads: ReadonlyArray<Thread>
}

export const isCodeRabbit = (login: string | undefined): boolean => login === "coderabbitai" || login === "coderabbitai[bot]"

export interface Comment {
  readonly author: { readonly login: string } | null
  readonly body: string
  readonly createdAt: string
  readonly lastEditedAt: string | null
}

const REQUEST = /^\s*@coderabbitai\s+(?:full\s+)?review\s*$/i
// A review with nothing to say can end without being submitted: past this, it is taken as over.
const REVIEW_LASTS_MS = 30 * 60_000

// CodeRabbit edits one comment to say what it is doing, and marks each state in it.
const marked = (state: string) => `This is an auto-generated comment: ${state} by coderabbit.ai`

export const requestState = (comments: ReadonlyArray<Comment>, lastReviewAt: string | null, now: number): CodeRabbitStatus["request"] => {
  const reviewedAt = lastReviewAt === null ? -Infinity : Date.parse(lastReviewAt)
  const editedAt = (comment: Comment) => Date.parse(comment.lastEditedAt ?? comment.createdAt)
  const said = (state: string, after: number) =>
    comments.some((comment) => isCodeRabbit(comment.author?.login) && editedAt(comment) >= after && comment.body.includes(marked(state)))

  if (said("review in progress", now - REVIEW_LASTS_MS)) return "running"
  const asked = comments.findLast((comment) => !isCodeRabbit(comment.author?.login) && REQUEST.test(comment.body))
  const askedAt = asked === undefined ? -Infinity : Date.parse(asked.createdAt)
  if (said("rate limited", Math.max(askedAt, reviewedAt))) return "limited"
  if (askedAt > reviewedAt && now - askedAt < REVIEW_LASTS_MS) return "running"
  return lastReviewAt === null && said("skip review", -Infinity) ? "skipped" : null
}

// "**<picture>…</picture> Major** · …" in the current format, "_🟠 Major_" in the older one.
export const parseSeverity = (body: string): Severity | null =>
  (/<\/picture>\s*(Critical|Major|Minor|Trivial)\*\*/.exec(body) ?? /_[^_\n]*?(Critical|Major|Minor|Trivial)_/.exec(body))?.[1] as
    | Severity
    | undefined ?? null

// The first line that is bold as a whole and holds no picture: the header line holds the severity's.
export const parseTitle = (body: string): string | null => {
  const line = body
    .replace(/<!--[\s\S]*?-->/g, "")
    .split("\n")
    .map((text) => text.trim())
    .find((text) => /^\*\*[^*]+\*\*$/.test(text) && !text.includes("<"))
  return line === undefined ? null : line.slice(2, -2).trim()
}

const SEVERITIES: ReadonlyArray<Severity> = ["Critical", "Major", "Minor", "Trivial"]

const plain = (html: string): string =>
  html
    .replace(/<\/?code>/g, "`")
    .replace(/<[^>]+>/g, "")
    .replace(/&amp;/g, "&")
    .replace(/&apos;|&#39;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&nbsp;/g, " ")
    .trim()

const firstSentence = (text: string): string => /^[\s\S]*?[.!?][”"’)]?(?=\s|$)/.exec(text)?.[0] ?? text

// In quiet mode CodeRabbit posts only its main findings as threads and lists the others in the review body.
export const parseReviewBody = (body: string, reviewUrl: string): ReadonlyArray<Thread> => {
  const architecture = [...body.matchAll(/<!-- actionable-architecture-row:start -->([\s\S]*?)<!-- actionable-architecture-row:end -->/g)].map(
    ([, row = ""], at): Thread => {
      const level = /<!-- severity:(\w+) -->/.exec(row)?.[1] ?? ""
      const severity = SEVERITIES.find((name) => name.toLowerCase() === level.toLowerCase()) ?? null
      return { title: firstSentence(plain(row.replace(/<!--[\s\S]*?-->/g, ""))), severity, path: null, url: `${reviewUrl}#architecture-${at}` }
    },
  )
  // Split on items, since the "Step by step" lists inside one hold plain <li>s.
  const listed = body.split("<li><div>").flatMap((item): ReadonlyArray<Thread> => {
    const id = /<!-- cr-comment:v1:(\w+) -->/.exec(item)?.[1]
    if (id === undefined) return []
    const where = /<code>([^<]+)<\/code>, lines[^\n]*/.exec(item)
    const severity = SEVERITIES.find((name) => where?.[0].includes(`<strong>${name}</strong>`)) ?? null
    // A security finding puts its category first, in bold too: the title is the bold line that ends a sentence.
    const title = [...item.matchAll(/<strong>((?:[^<]|<\/?code>)+)<\/strong><\/div>/g)].map(([, text = ""]) => plain(text)).find((text) => /[.!?]$/.test(text))
    return [{ title: title ?? "Review comment", severity, path: where?.[1] ?? null, url: `${reviewUrl}#cr-${id}` }]
  })
  return [...architecture, ...listed]
}
