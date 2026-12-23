import { ListRow, Pill, type Tone } from "@ivin/plugin-api/ui"
import type { Severity, Thread } from "../rules/coderabbit.ts"
import { withoutBackticks } from "../rules/inlineCode.ts"
import { InlineCode } from "./InlineCode.tsx"
import { THREADS_CSS } from "./threadsCss.ts"

const TONES: Record<Severity, Tone> = { Critical: "danger", Major: "danger", Minor: "hue-2", Trivial: "hue-1" }

export function CodeRabbitThreads({ threads }: { readonly threads: ReadonlyArray<Thread> }) {
  return (
    <div className="coderabbit-review-threads" data-testid="coderabbit-review-threads">
      <style>{THREADS_CSS}</style>
      {threads.map((thread) => (
        <ListRow
          key={thread.url}
          href={thread.url}
          title={withoutBackticks(thread.title)}
          body={
            <span className="coderabbit-review-thread">
              <span>
                <Pill tone={thread.severity === null ? "muted" : TONES[thread.severity]}>{thread.severity ?? "Note"}</Pill>
              </span>
              <span className="coderabbit-review-text">
                <span className="coderabbit-review-title" title={withoutBackticks(thread.title)}>
                  <InlineCode text={thread.title} />
                </span>
                {thread.path !== null && (
                  <span className="coderabbit-review-path" title={thread.path}>
                    {thread.path}
                  </span>
                )}
              </span>
            </span>
          }
        />
      ))}
    </div>
  )
}
