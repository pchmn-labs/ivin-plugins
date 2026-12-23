import { Button, type ButtonProps } from "@ivin/plugin-api/ui"

export function ActionButton({ loading, disabled, icon, children, ...props }: ButtonProps & { readonly loading?: boolean }) {
  return (
    <Button {...props} size="sm" icon={loading ? undefined : icon} disabled={disabled || loading}>
      {loading && <span className="iv-spinner pr-status-spinner" />}
      {children}
    </Button>
  )
}
