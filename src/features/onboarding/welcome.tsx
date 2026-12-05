"use client"

import { useEffect, useState } from "react"
import { createPortal } from "react-dom"
import { motion } from "motion/react"
import { CheckIcon, LoaderCircleIcon } from "lucide-react"
import { cn } from "cn"
import { EASE_OUT } from "@/components/motion/reveal"

/** Full-screen "all set" moment after the first company is ready, then `onDone`. */
export function Welcome({ name, onDone }: { name: string; onDone: () => void }) {
  const [phase, setPhase] = useState(0)
  useEffect(() => {
    const timers = [setTimeout(() => setPhase(1), 700), setTimeout(() => setPhase(2), 1400), setTimeout(() => setPhase(3), 2100), setTimeout(onDone, 3000)]
    return () => timers.forEach(clearTimeout)
  }, [onDone])
  const lines = ["Empresa cadastrada", "O que você vende, salvo", "Tudo pronto para buscar oportunidades"]

  return createPortal(
    <motion.div
      initial={{ clipPath: "circle(0% at 50% 50%)" }}
      animate={{ clipPath: "circle(150% at 50% 50%)" }}
      transition={{ duration: 0.7, ease: [0.77, 0, 0.175, 1] }}
      className="fixed inset-0 z-[90] grid place-items-center overflow-hidden bg-background px-6"
      role="status"
      aria-live="polite"
    >
      {[0, 1, 2].map((k) => (
        <motion.div
          key={k}
          className="absolute top-1/2 left-1/2 rounded-full border border-primary-line"
          style={{ width: 320 + k * 220, height: 320 + k * 220, marginLeft: -(160 + k * 110), marginTop: -(160 + k * 110) }}
          initial={{ scale: 0.4, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 1.2, ease: EASE_OUT, delay: 0.1 * k }}
        />
      ))}
      <div className="relative flex w-full max-w-md flex-col items-center text-center">
        <motion.div initial={{ scale: 0, rotate: -30 }} animate={{ scale: 1, rotate: 0 }} transition={{ type: "spring", stiffness: 260, damping: 16, delay: 0.15 }} className="grid size-24 place-items-center rounded-full bg-primary shadow-lg">
          {/* eslint-disable-next-line @next/next/no-img-element -- brand SVG */}
          <img src="/brand/publikou-simbolo-branco.svg" alt="" className="h-11" />
        </motion.div>
        <motion.h1 initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.35, duration: 0.5, ease: EASE_OUT }} className="mt-8 font-heading text-4xl font-semibold tracking-tight sm:text-5xl">
          Tudo pronto{name ? `, ${name}` : ""}!
        </motion.h1>
        <ul className="mt-8 w-full space-y-3 text-left">
          {lines.map((line, i) => {
            const done = phase > i
            return (
              <motion.li key={line} initial={{ opacity: 0, x: -12 }} animate={{ opacity: phase >= i ? 1 : 0.3, x: 0 }} transition={{ delay: 0.5 + i * 0.1 }} className="flex items-center gap-3 rounded-2xl bg-subtle px-4 py-3 ring-1 ring-border">
                <span className={cn("grid size-7 place-items-center rounded-full transition-colors", done ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground")}>
                  {done ? (
                    <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }}>
                      <CheckIcon className="size-3.5" strokeWidth={3} />
                    </motion.span>
                  ) : (
                    <LoaderCircleIcon className="size-3.5 animate-spin" />
                  )}
                </span>
                <span className="font-medium">{line}</span>
              </motion.li>
            )
          })}
        </ul>
        <div className="mt-8 h-1.5 w-full overflow-hidden rounded-full bg-muted">
          <motion.div className="h-full origin-left rounded-full bg-primary" initial={{ scaleX: 0 }} animate={{ scaleX: 1 }} transition={{ duration: 2.8, ease: "easeInOut" }} />
        </div>
      </div>
    </motion.div>,
    document.body
  )
}
