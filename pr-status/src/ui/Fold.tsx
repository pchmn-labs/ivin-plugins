import { useEffect, useState, type ReactNode } from "react"

// Longer than --iv-duration-base, the time the card takes to fold.
const UNMOUNT_AFTER = 250

// Unmounts what it folds once closed, so a folded card's review rows stop polling.
export function Fold({ open, children }: { readonly open: boolean; readonly children: ReactNode }) {
  const [mounted, setMounted] = useState(open)
  if (open && !mounted) setMounted(true)
  useEffect(() => {
    if (open) return
    const timer = setTimeout(() => setMounted(false), UNMOUNT_AFTER)
    return () => clearTimeout(timer)
  }, [open])

  return (
    <div className="pr-status-fold" data-open={open} inert={!open}>
      <div>{mounted && children}</div>
    </div>
  )
}
