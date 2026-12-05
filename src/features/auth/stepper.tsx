"use client"

import type { ReactNode } from "react"
import { AnimatePresence, motion } from "motion/react"
import { EASE_OUT } from "@/components/motion/reveal"

/** "Passo 1 de 2 · Sua conta" with a segmented progress bar. */
export function Stepper({ steps, current, icons }: { steps: string[]; current: number; icons?: ReactNode[] }) {
  return (
    <div className="space-y-2.5">
      <div className="flex items-center justify-between text-xs font-medium text-muted-foreground">
        <span>
          Passo {current + 1} de {steps.length}
        </span>
        <AnimatePresence mode="wait" initial={false}>
          <motion.span key={current} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.2 }} className="inline-flex items-center gap-1.5 text-primary [&_svg]:size-3.5">
            {icons?.[current]}
            {steps[current]}
          </motion.span>
        </AnimatePresence>
      </div>
      <div className="grid gap-1.5" style={{ gridTemplateColumns: `repeat(${steps.length}, minmax(0, 1fr))` }}>
        {steps.map((step, i) => (
          <span key={step} className="h-1.5 overflow-hidden rounded-full bg-muted">
            <motion.span
              className="block h-full origin-left rounded-full bg-primary"
              initial={false}
              animate={{ scaleX: i <= current ? 1 : 0 }}
              transition={{ duration: 0.45, ease: EASE_OUT, delay: i === current ? 0.1 : 0 }}
            />
          </span>
        ))}
      </div>
    </div>
  )
}
