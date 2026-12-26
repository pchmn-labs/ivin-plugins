import { EmptyMessage, ErrorMessage, StatusMark, WebPage, type ViewProps } from "@ivin/plugin-api/ui"
import { useHub } from "../hooks/useHub.ts"

export function SimulatorView({ sessionId }: ViewProps) {
  const { hub, retry } = useHub()
  switch (hub.state) {
    case "ready":
      return <WebPage url={hub.url} pageKey={`simulator:${sessionId}`} />
    case "failed":
      return <ErrorMessage message={hub.message} onRetry={retry} />
    default:
      return (
        <EmptyMessage>
          <StatusMark
            status="working"
            label={hub.state === "installing" ? "Installing Expo Device Hub (first time only)" : "Starting Expo Device Hub"}
            showLabel
          />
        </EmptyMessage>
      )
  }
}
