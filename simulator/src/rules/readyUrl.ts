// The hub prints `Local:   http://localhost:3400/?token=…` once it listens.
export const readyUrl = (output: string) => /Local:\s+(http:\/\/\S+)\s/.exec(output)?.[1] ?? null
