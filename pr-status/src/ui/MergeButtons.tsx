import { useState } from "react"
import { Button, Dialog, Stack } from "@ivin/plugin-api/ui"
import type { MergeMethod } from "../rules/types.ts"
import { ActionButton } from "./ActionButton.tsx"

// The dialog renders outside the card, so the card's cursor rule does not reach its buttons.
const DIALOG_CSS = `.pr-status-dialog-actions button:not(:disabled) { cursor: pointer; }`

const LABELS: Record<MergeMethod, { readonly button: string; readonly title: string }> = {
  squash: { button: "Squash and merge", title: "Squash and merge the PR?" },
  merge: { button: "Merge", title: "Merge the PR with a merge commit?" },
  rebase: { button: "Rebase and merge", title: "Rebase and merge the PR?" },
}

export function MergeButtons(props: {
  readonly methods: ReadonlyArray<MergeMethod>
  readonly prTitle: string | undefined
  readonly merging: boolean
  readonly disabled: boolean
  readonly onMerge: (method: MergeMethod) => void
}) {
  const [asked, setAsked] = useState<MergeMethod | null>(null)

  return (
    <>
      <style>{DIALOG_CSS}</style>
      {props.methods.map((method, index) => (
        <ActionButton
          key={method}
          variant={index === 0 ? "primary" : "secondary"}
          icon={index === 0 ? "git-merge" : undefined}
          loading={props.merging && index === 0}
          disabled={props.disabled}
          onClick={() => setAsked(method)}
        >
          {props.merging && index === 0 ? "Merging…" : LABELS[method].button}
        </ActionButton>
      ))}
      <Dialog
        open={asked !== null}
        onOpenChange={(open) => !open && setAsked(null)}
        title={asked === null ? "" : LABELS[asked].title}
        description={props.prTitle}
        actions={
          <div className="pr-status-dialog-actions">
          <Stack direction="row" gap={2} justify="end">
            <Button variant="secondary" onClick={() => setAsked(null)}>
              Cancel
            </Button>
            <Button
              variant="primary"
              icon="git-merge"
              onClick={() => {
                if (asked !== null) props.onMerge(asked)
                setAsked(null)
              }}
            >
              {asked === null ? "" : LABELS[asked].button}
            </Button>
          </Stack>
          </div>
        }
      />
    </>
  )
}
