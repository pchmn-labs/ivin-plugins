import { defineUi } from "@ivin/plugin-api/ui"
import { useHoldHub } from "./hooks/useHoldHub.ts"
import "./methods.ts"
import { OpenCommand } from "./ui/OpenCommand.tsx"
import { PhoneIcon } from "./ui/PhoneIcon.tsx"
import { SimulatorView } from "./ui/SimulatorView.tsx"

export const activate = defineUi((ctx) => {
  ctx.views.register("devices", { component: SimulatorView, useLive: useHoldHub, icon: () => <PhoneIcon /> })
  ctx.commands.register("simulator.open", { title: "Open simulator" })
  ctx.slots.add("window.overlay", () => <OpenCommand notify={ctx.notify} />, { name: "commands" })
  // Not `views.addLauncher`, which takes only the names of ivin's own icons.
  ctx.sessionActions.add({ title: "Simulator", icon: PhoneIcon, command: "simulator.open" })
})
