import type { ServerContext } from "@ivin/plugin-api/server"
import { spawn, type ChildProcess } from "node:child_process"
import { randomBytes } from "node:crypto"
import { join } from "node:path"
import { hubFolder, installHub, isHubInstalled } from "./installHub.ts"
import type { HubState } from "./rules/hubState.ts"
import { readyUrl } from "./rules/readyUrl.ts"

const READY_TIMEOUT_MS = 60_000
const STOP_DELAY_MS = 30_000

// The hub outlives a killed ivin unless it watches the pipe ivin holds on its stdin.
const STOP_WITH_IVIN = `data:text/javascript,process.stdin.on("end",()=>process.kill(process.pid,"SIGTERM")).resume().unref()`

const HUB_ARGS = [
  "--host",
  "127.0.0.1",
  "--require-token",
  // The hub's default, MJPEG, sends several times more data and stutters.
  "--transport",
  "h264",
  // The emulator encodes the video itself; the hub's default source needs ffmpeg.
  "--stream-source",
  "scrcpy",
]

const messageOf = (error: unknown) => (error instanceof Error ? error.message : String(error))

// ctx.exec finds programs on the login shell's PATH, which this process does not have.
const readNode = async (ctx: ServerContext) => {
  const { stdout } = await ctx.exec("node", ["-p", "JSON.stringify([process.execPath, process.env.PATH])"])
  const [node, path] = JSON.parse(stdout) as [string, string]
  return { node, path }
}

const whenReady = (child: ChildProcess) =>
  new Promise<string>((resolve, reject) => {
    let output = ""
    const timer = setTimeout(() => reject(new Error("Expo Device Hub did not start within 60 s.")), READY_TIMEOUT_MS)
    const settle = (done: () => void) => {
      clearTimeout(timer)
      done()
    }
    const read = (chunk: { toString(): string }) => {
      output = (output + chunk.toString()).slice(-4000)
      const url = readyUrl(output)
      if (url !== null) settle(() => resolve(url))
    }
    child.stdout.on("data", read)
    child.stderr.on("data", read)
    child.on("error", (error) => settle(() => reject(error)))
    child.on("exit", (code) => settle(() => reject(new Error(`Expo Device Hub stopped (exit code ${code}): ${output.trim().slice(-600)}`))))
  })

export const makeHub = (ctx: ServerContext) => {
  let state: HubState | null = null
  let child: ChildProcess | null = null
  let stopTimer: ReturnType<typeof setTimeout> | undefined
  // Changes at each stop, so a start still under way knows it was stopped.
  let run = 0

  const stop = () => {
    clearTimeout(stopTimer)
    run += 1
    child?.kill("SIGTERM")
    child = null
    state = null
  }

  const start = async () => {
    const thisRun = run
    const folder = hubFolder(ctx)
    if (!(await isHubInstalled(folder))) {
      state = { state: "installing" }
      await installHub(ctx, folder)
      if (run !== thisRun) return
      state = { state: "starting" }
    }
    const { node, path } = await readNode(ctx)
    if (run !== thisRun) return
    const cli = join(folder, "node_modules/expo-device-hub/dist/server/cli.mjs")
    const started = spawn(node, ["--import", STOP_WITH_IVIN, cli, ...HUB_ARGS], {
      cwd: folder,
      env: {
        ...process.env,
        PATH: path,
        NO_COLOR: "1",
        EXPO_DEVICE_HUB_SESSION_TOKEN: randomBytes(24).toString("hex"),
        // Without a window, the emulator's `-gpu auto` picks software rendering on a Mac.
        EXPO_DEVICE_HUB_EMULATOR_EXTRA_ARGS: process.env["EXPO_DEVICE_HUB_EMULATOR_EXTRA_ARGS"] ?? "-gpu host",
      },
    })
    child = started
    const url = await whenReady(started)
    if (run !== thisRun) return
    state = { state: "ready", url }
    started.on("exit", () => {
      if (child === started) stop()
    })
  }

  ctx.signal.addEventListener("abort", stop)

  return {
    open: (): HubState => {
      clearTimeout(stopTimer)
      const current = state
      if (current !== null) {
        // Reported once: the next call starts over.
        if (current.state === "failed") state = null
        return current
      }
      state = { state: "starting" }
      const thisRun = run
      start().catch((error: unknown) => {
        if (run !== thisRun) return
        stop()
        console.error(error)
        state = { state: "failed", message: messageOf(error) }
      })
      return { state: "starting" }
    },
    // Delayed, so closing a view and opening it again keeps the hub.
    release: () => {
      clearTimeout(stopTimer)
      stopTimer = setTimeout(stop, STOP_DELAY_MS)
    },
  }
}
