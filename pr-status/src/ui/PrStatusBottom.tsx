import { useAnnotations, useSession, useSettings, type SlotProps } from "@ivin/plugin-api/ui"
import { inProjects } from "../rules/inProjects.ts"
import { pickPrs } from "../rules/pickPr.ts"
import { CARD_CSS } from "./cardCss.ts"
import { PrCard } from "./PrCard.tsx"

export function PrStatusBottom({ sessionId }: SlotProps["transcript.bottom"]) {
  const session = useSession(sessionId)
  const prs = pickPrs(useAnnotations(sessionId, "pr"))
  const settings = useSettings().plugins["pr-status"]
  if (session === undefined || prs.length === 0 || !inProjects(session.projectPath, settings?.["projects"])) return null

  return (
    <div className="pr-status-band">
      <style>{CARD_CSS}</style>
      <div className="pr-status-divider" />
      <div className="pr-status-cards">
        {prs.map((pr) => (
          <PrCard key={pr.data.url} sessionId={sessionId} projectPath={session.projectPath} pr={pr} />
        ))}
      </div>
    </div>
  )
}
