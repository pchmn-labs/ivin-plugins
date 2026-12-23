import { Fragment } from "react"
import { splitCode } from "../rules/inlineCode.ts"

// Styled by pr-status's `cardCss.ts`, whose card holds every use.
export function InlineCode({ text }: { readonly text: string }) {
  return splitCode(text).map((part, at) => (part.code ? <code key={at}>{part.text}</code> : <Fragment key={at}>{part.text}</Fragment>))
}
