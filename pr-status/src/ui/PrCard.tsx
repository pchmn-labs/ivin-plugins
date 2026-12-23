import { useRef } from "react"
import { Icon, Slot, Text, type AnnotationOf } from "@ivin/plugin-api/ui"
import { useFolded } from "../hooks/useFolded.ts"
import { useIsCut } from "../hooks/useIsCut.ts"
import { usePrActions } from "../hooks/usePrActions.tsx"
import { Fold } from "./Fold.tsx"
import { InlineCode } from "./InlineCode.tsx"
import { PrApprovals } from "./PrApprovals.tsx"
import { PrNumber } from "./PrNumber.tsx"
import { PrPills } from "./PrPills.tsx"
import { PrStatusRow } from "./PrStatusRow.tsx"

// A PR of the session: its title folds the card down to that line, which then carries the pills.
export function PrCard(props: { readonly sessionId: string; readonly projectPath: string; readonly pr: AnnotationOf<"pr"> }) {
  const { sessionId, projectPath, pr } = props
  const [titleRef, cut] = useIsCut<HTMLSpanElement>()
  const ended = pr.data.state === "merged" || pr.data.state === "closed"
  const [folded, setFolded] = useFolded(pr.data.url)
  const toggle = () => setFolded(!folded)
  const cardRef = useRef<HTMLDivElement>(null)
  const toggleRef = useRef<HTMLButtonElement>(null)
  const fold = () => {
    // The folded content is inert: the keyboard focus would be lost with it.
    if (cardRef.current?.contains(document.activeElement)) toggleRef.current?.focus()
    setFolded(true)
  }
  const { number, pills, progress, actions, error } = usePrActions(sessionId, projectPath, pr, fold)
  const checks = pills.filter((pill) => pill.status !== undefined)
  const merge = pills.filter((pill) => pill.status === undefined)
  const summary = [...pills, ...progress]

  return (
    <div ref={cardRef} className="pr-status-card" data-testid="pr-status">
      <div className="pr-status-head">
        <PrNumber pr={pr} number={number} />
        <button ref={toggleRef} className="pr-status-toggle" aria-expanded={!folded} onClick={toggle}>
          <span ref={titleRef} className={`pr-status-title${cut ? " cut" : ""}`}>
            <InlineCode text={pr.data.title ?? ""} />
          </span>
          {folded && summary.length > 0 && <PrPills pills={summary} />}
        </button>
        {folded && ended && actions}
        <button className={`pr-status-chevron${folded ? " folded" : ""}`} aria-hidden tabIndex={-1} onClick={toggle}>
          <Icon name="chevron-down" size={14} />
        </button>
      </div>
      <Fold open={!folded}>
        <div className="pr-status-content">
          <div className="pr-status-body">
            {checks.length > 0 && (
              <PrStatusRow label="Checks">
                <PrPills pills={checks} />
              </PrStatusRow>
            )}
            {!ended && <Slot slot="pr-status.review" props={{ sessionId, projectPath, url: pr.data.url, Row: PrStatusRow, onAction: fold }} />}
            <PrApprovals projectPath={projectPath} pr={pr} />
            {!ended && merge.length > 0 && (
              <PrStatusRow label="Merge">
                <PrPills pills={merge} />
              </PrStatusRow>
            )}
            {error !== null && (
              <PrStatusRow label="Error">
                <Text size="sm" tone="danger">
                  {error}
                </Text>
              </PrStatusRow>
            )}
          </div>
          {actions.length > 0 && <div className="pr-status-actions">{actions}</div>}
        </div>
      </Fold>
      {folded && error !== null && (
        <div className="pr-status-body">
          <PrStatusRow label="Error">
            <Text size="sm" tone="danger">
              {error}
            </Text>
          </PrStatusRow>
        </div>
      )}
    </div>
  )
}
