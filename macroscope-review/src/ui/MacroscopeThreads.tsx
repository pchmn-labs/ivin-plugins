import { ListRow, Pill, type Tone } from "@ivin/plugin-api/ui"
import type { Severity, Thread } from "../rules/macroscope.ts"
import { withoutBackticks } from "../rules/inlineCode.ts"
import { InlineCode } from "./InlineCode.tsx"
import { THREADS_CSS } from "./threadsCss.ts"

const TONES: Record<Severity, Tone> = { Critical: "danger", High: "danger", Medium: "hue-2", Low: "hue-1" }

export function MacroscopeThreads({ threads }: { readonly threads: ReadonlyArray<Thread> }) {
  return (
    <div className="macroscope-review-threads" data-testid="macroscope-review-threads">
      <style>{THREADS_CSS}</style>
      {threads.map((thread) => (
        <ListRow
          key={thread.url}
          href={thread.url}
          title={withoutBackticks(thread.title)}
          body={
            <span className="macroscope-review-thread">
              <span>
                <Pill tone={thread.severity === null ? "muted" : TONES[thread.severity]}>{thread.severity ?? "Note"}</Pill>
              </span>
              <span className="macroscope-review-text">
                <span className="macroscope-review-title" title={withoutBackticks(thread.title)}>
                  <InlineCode text={thread.title} />
                </span>
                {thread.path !== null && (
                  <span className="macroscope-review-path" title={thread.path}>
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
