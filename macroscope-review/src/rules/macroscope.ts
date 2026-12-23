export type Severity = "Critical" | "High" | "Medium" | "Low"

export interface Thread {
  readonly title: string
  readonly severity: Severity | null
  readonly path: string | null
  readonly url: string
}

export interface MacroscopeStatus {
  // The head commit's "Macroscope - Correctness Check" is queued or running.
  readonly reviewing: boolean
  // Macroscope reviewed the PR at least once (a review or a correctness check run).
  readonly reviewed: boolean
  readonly upToDate: boolean
  readonly head: string
  // The "**Verdict:**" line of its latest approvability comment, such as "Would Approve".
  readonly verdict: string | null
  readonly threads: ReadonlyArray<Thread>
}

export const isMacroscope = (login: string | undefined | null): boolean => login === "macroscopeapp" || login === "macroscopeapp[bot]"

const SEVERITIES: ReadonlyArray<Severity> = ["Critical", "High", "Medium", "Low"]

// A thread's first comment starts with "🟡 **Medium** `src/file.ts:83`".
export const parseSeverity = (body: string): Severity | null => {
  const level = /^\W*\*\*(\w+)\*\*/.exec(body.trim())?.[1]
  return SEVERITIES.find((name) => name.toLowerCase() === level?.toLowerCase()) ?? null
}

// Keeps `code` as it is, asterisks included.
const withoutBold = (markdown: string): string =>
  markdown.replace(/(`[^`]*`)|\*\*([^*]*)\*\*/g, (_, code?: string, bold?: string) => code ?? bold ?? "").replace(/\s+/g, " ").trim()

// The first sentence of the paragraph under the severity line. A period inside `code` does not end it.
export const parseTitle = (body: string): string | null => {
  const paragraph = body
    .replace(/<!--[\s\S]*?-->/g, "")
    .split(/\n\s*\n/)
    .map((text) => text.trim())
    .find((text, at) => at > 0 && text !== "" && !text.startsWith("```") && !text.startsWith("<"))
  if (paragraph === undefined) return null
  return withoutBold(/^(?:`[^`]*`|[^`])*?[.!?](?=\s|$)/.exec(paragraph)?.[0] ?? paragraph)
}

export const parseVerdict = (body: string): string | null => /\*\*Verdict:\*\*\s*(.+)/.exec(body)?.[1]?.trim() ?? null
