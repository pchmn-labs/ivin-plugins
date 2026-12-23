import { StatusTile, Text, type AnnotationOf } from "@ivin/plugin-api/ui"
import { tileOf } from "../rules/tile.ts"

export function PrNumber({ pr, number }: { readonly pr: AnnotationOf<"pr">; readonly number: string | undefined }) {
  return (
    <a className="pr-status-number" href={pr.data.url} target="_blank" rel="noreferrer" title={pr.data.title}>
      <StatusTile {...tileOf(pr.data)} />
      <Text size="sm" tone="muted">
        #{number}
      </Text>
    </a>
  )
}
