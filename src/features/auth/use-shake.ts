"use client"

import { useEffect, useState } from "react"

/** Horizontal shake for a form, replayed every time `trigger` changes to a truthy value. */
export function useShake(trigger: unknown) {
  const [count, setCount] = useState(0)
  useEffect(() => {
    if (trigger) setCount((c) => c + 1)
  }, [trigger])
  return {
    key: count,
    animate: { x: count ? [0, -10, 10, -6, 6, 0] : 0 },
    transition: { duration: 0.4 },
  }
}
