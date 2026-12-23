export const parsePrUrl = (url: string) => {
  const match = /github\.com\/([^/]+)\/([^/]+)\/pull\/(\d+)/.exec(url)
  if (match === null) throw new Error(`Unexpected PR URL: ${url}`)
  return { owner: match[1]!, name: match[2]!, number: Number(match[3]) }
}
