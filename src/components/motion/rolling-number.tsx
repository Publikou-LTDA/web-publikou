import { useState } from "react"
import { AnimatePresence, motion } from "motion/react"
import { cn } from "cn"
import { EASE_OUT } from "./reveal"

/**
 * A count that rolls to its new value: up when it grows, down when it shrinks.
 * Tells where an item went (e.g. the "Me interessa" tab ticks up after a click). With reduced motion it only crossfades.
 */
export function RollingNumber({ value, className }: { value: number | string; className?: string }) {
  const [prev, setPrev] = useState(value)
  const [dir, setDir] = useState(1)
  if (value !== prev) {
    setPrev(value)
    setDir(Number(value) >= Number(prev) ? 1 : -1)
  }
  return (
    <span className={cn("num relative inline-grid overflow-hidden", className)}>
      <AnimatePresence initial={false} mode="popLayout" custom={dir}>
        <motion.span
          key={value}
          custom={dir}
          variants={{ enter: (d: number) => ({ y: `${d * 100}%`, opacity: 0 }), center: { y: 0, opacity: 1 }, exit: (d: number) => ({ y: `${d * -100}%`, opacity: 0 }) }}
          initial="enter"
          animate="center"
          exit="exit"
          transition={{ duration: 0.22, ease: EASE_OUT }}
          className="inline-block"
        >
          {value}
        </motion.span>
      </AnimatePresence>
    </span>
  )
}
