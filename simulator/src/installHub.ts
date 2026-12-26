import type { ServerContext } from "@ivin/plugin-api/server"
import { mkdir, readFile, rm, writeFile } from "node:fs/promises"
import { join } from "node:path"
import lock from "./hub-lock.json"

const INSTALL_TIMEOUT_MS = 5 * 60_000

const lockText = JSON.stringify(lock)

export const hubFolder = (ctx: ServerContext) => join(ctx.dataDir, "hub")

// Written last, so an install cut short runs again.
const markerOf = (folder: string) => join(folder, "installed.json")

export const isHubInstalled = async (folder: string) =>
  (await readFile(markerOf(folder), "utf8").catch(() => "")) === lockText

// ivin installs no plugin dependency that has a native module, which the hub has.
export const installHub = async (ctx: ServerContext, folder: string) => {
  await rm(folder, { recursive: true, force: true })
  await mkdir(folder, { recursive: true })
  const { name, dependencies } = lock.packages[""]
  await writeFile(join(folder, "package.json"), JSON.stringify({ name, private: true, dependencies }))
  await writeFile(join(folder, "package-lock.json"), lockText)
  const { exitCode, stderr } = await ctx.exec("npm", ["ci", "--ignore-scripts", "--no-audit", "--no-fund"], {
    cwd: folder,
    timeout: INSTALL_TIMEOUT_MS,
  })
  if (exitCode !== 0) throw new Error(`npm could not install Expo Device Hub: ${stderr.trim().slice(-600)}`)
  await writeFile(markerOf(folder), lockText)
}
