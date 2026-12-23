import type { ServerContext } from "@ivin/plugin-api/server"

export const parsePrUrl = (url: string) => {
  const match = /github\.com\/([^/]+)\/([^/]+)\/pull\/(\d+)/.exec(url)
  if (match === null) throw new Error(`Unexpected PR URL: ${url}`)
  return { owner: match[1]!, name: match[2]!, number: match[3]! }
}

// Runs gh as the account the github plugin assigns to the project, else as gh's active account.
export const makeGh = (ctx: ServerContext) => {
  const tokens = new Map<string, string | null>()

  const envFor = async (projectPath: string): Promise<{ readonly GH_TOKEN: string } | undefined> => {
    try {
      const { login } = await ctx.methods.call("github.projectAccount", { projectPath })
      if (login === null) return undefined
      if (!tokens.has(login)) {
        const result = await ctx.exec("gh", ["auth", "token", "--hostname", "github.com", "--user", login])
        tokens.set(login, result.exitCode === 0 && result.stdout.trim() !== "" ? result.stdout.trim() : null)
      }
      const token = tokens.get(login)
      return token ? { GH_TOKEN: token } : undefined
    } catch (error) {
      console.warn("project account not found", error)
      return undefined
    }
  }

  return async (args: ReadonlyArray<string>, projectPath: string): Promise<string> => {
    const env = await envFor(projectPath)
    const result = await ctx.exec("gh", args, { timeout: 30_000, ...(env === undefined ? {} : { env }) })
    if (result.exitCode !== 0) throw new Error(result.stderr.trim() || `gh failed (${result.exitCode})`)
    return result.stdout
  }
}
