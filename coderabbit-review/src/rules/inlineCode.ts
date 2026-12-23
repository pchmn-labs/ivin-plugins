export interface TextPart {
  readonly text: string
  readonly code: boolean
}

export const splitCode = (text: string): ReadonlyArray<TextPart> =>
  text
    .split(/`([^`]+)`/)
    .map((part, at) => ({ text: part, code: at % 2 === 1 }))
    .filter((part) => part.text !== "")

// For a tooltip, which cannot draw code.
export const withoutBackticks = (text: string): string =>
  splitCode(text)
    .map((part) => part.text)
    .join("")
