import { useLayoutEffect, useRef, useState } from "react"

// Whether a one-line text overflows its box: only cut text fades.
export function useIsCut<T extends HTMLElement>() {
  const ref = useRef<T>(null)
  const [cut, setCut] = useState(false)
  useLayoutEffect(() => {
    const element = ref.current
    if (element === null) return
    const measure = () => setCut(element.scrollWidth > element.clientWidth)
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(element)
    return () => observer.disconnect()
  }, [])
  return [ref, cut] as const
}
