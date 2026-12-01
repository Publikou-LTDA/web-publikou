"use client"

import { motion } from "motion/react"
import type { ReactNode } from "react"

export const EASE_OUT = [0.23, 1, 0.32, 1] as const

type RevealProps = {
  children: ReactNode
  className?: string
  /** Delay in seconds. */
  delay?: number
  /** Vertical travel in pixels. */
  y?: number
  as?: "div" | "section" | "li"
}

/** Fades and lifts its content the first time it scrolls into view. */
export function Reveal({ children, className, delay = 0, y = 18, as = "div" }: RevealProps) {
  const Comp = motion[as]
  return (
    <Comp
      className={className}
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "0px 0px -12% 0px" }}
      transition={{ duration: 0.7, ease: EASE_OUT, delay }}
    >
      {children}
    </Comp>
  )
}
