const pathsOf = (setting: unknown): ReadonlyArray<string> =>
  Array.isArray(setting)
    ? setting.flatMap((item: unknown) => {
        const path = (item as { readonly path?: unknown } | null)?.path
        return typeof path === "string" && path.trim() !== "" ? [path.trim().replace(/\/+$/, "")] : []
      })
    : []

export const inProjects = (projectPath: string, setting: unknown): boolean => {
  const paths = pathsOf(setting)
  return paths.length === 0 || paths.some((path) => projectPath === path || projectPath.startsWith(`${path}/`))
}
