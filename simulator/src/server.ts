import { defineServer } from "@ivin/plugin-api/server"
import { makeHub } from "./hub.ts"
import "./methods.ts"

const NO_ARGS = { type: "object", properties: {}, additionalProperties: false }

export const activate = defineServer((ctx) => {
  const hub = makeHub(ctx)

  ctx.methods.register<"simulator.open">(
    "open",
    {
      description:
        "Starts Expo Device Hub, installing it the first time, and returns at once { state: 'installing' | 'starting' }, { state: 'ready', url } or { state: 'failed', message }. Call it again until it is ready.",
      args: NO_ARGS,
    },
    () => hub.open(),
  )

  ctx.methods.register<"simulator.release">(
    "release",
    { description: "Stops Expo Device Hub after 30 s, unless simulator.open is called before; the devices keep running. Returns null.", args: NO_ARGS },
    () => {
      hub.release()
      return null
    },
  )
})
