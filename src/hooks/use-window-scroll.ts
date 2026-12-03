"use client"

import { useEffect } from "react"
import { useMotionValue, type MotionValue } from "motion/react"

/** Page scroll position and progress (0–1) as motion values, read straight from the window. */
export function useWindowScroll(): { y: MotionValue<number>; progress: MotionValue<number> } {
  const y = useMotionValue(0)
  const progress = useMotionValue(0)
  useEffect(() => {
    const update = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight
      y.set(window.scrollY)
      progress.set(max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0)
    }
    update()
    window.addEventListener("scroll", update, { passive: true })
    window.addEventListener("resize", update)
    return () => {
      window.removeEventListener("scroll", update)
      window.removeEventListener("resize", update)
    }
  }, [y, progress])
  return { y, progress }
}
