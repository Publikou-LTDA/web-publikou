"use client"

import { useRef, useState } from "react"
import { motion, useMotionValueEvent, useScroll } from "motion/react"
import { CheckIcon } from "lucide-react"
import { cn } from "cn"
import { Floaters } from "@/components/decor/floaters"
import { Rings } from "@/components/decor/rings"
import { Reveal } from "@/components/motion/reveal"
import { CompatRing } from "@/components/opportunity/compat-ring"
import { compatibilityLabel } from "@/lib/format"
import { COMPAT_REASONS } from "./content"

/** The ring fills as the section scrolls in, and each reason checks in at its threshold. */
export function Compatibility() {
  const ref = useRef<HTMLElement>(null)
  const [percent, setPercent] = useState(10)
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "center center"] })
  useMotionValueEvent(scrollYProgress, "change", (v) => setPercent(Math.round(10 + v * 84)))

  return (
    <section id="compatibilidade" ref={ref} className="scroll-mt-20 bg-subtle">
      <div className="mx-auto grid max-w-6xl grid-cols-1 items-center gap-14 px-4 py-24 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] lg:py-32">
        <Reveal>
          <p className="text-sm font-semibold tracking-[0.14em] text-primary uppercase">Compatibilidade</p>
          <h2 className="mt-3 font-heading text-[34px] leading-[1.08] font-semibold tracking-tight sm:text-5xl">Uma nota simples. E sempre o porquê.</h2>
          <p className="mt-5 text-lg text-muted-foreground">
            Item do catálogo vale mais que categoria; categoria vale mais que termo livre. Benefício para pequenas empresas e a sua região somam pontos.
          </p>
          <ul className="mt-8 space-y-4">
            {COMPAT_REASONS.map((r) => {
              const on = percent >= r.at
              return (
                <li key={r.label} className="flex items-center gap-3 text-lg">
                  <motion.span
                    animate={{ scale: on ? 1 : 0.8, opacity: on ? 1 : 0.4 }}
                    className={cn("grid size-8 place-items-center rounded-full transition-colors", on ? "bg-primary text-primary-foreground" : "bg-muted text-faint")}
                  >
                    <CheckIcon className="size-4" strokeWidth={3} />
                  </motion.span>
                  <span className={on ? "font-medium" : "text-muted-foreground"}>{r.label}</span>
                </li>
              )
            })}
          </ul>
        </Reveal>
        <div className="relative mx-auto grid place-items-center">
          <Rings className="top-1/2 left-1/2 size-[440px] -translate-x-1/2 -translate-y-1/2" />
          <Floaters
            items={[
              { shape: "squareFill", className: "-left-10 top-4 size-12", tone: "soft", motion: "spin", duration: 20 },
              { shape: "square", className: "-right-8 top-16 size-10", tone: "mid", motion: "sway" },
              { shape: "plus", className: "right-2 bottom-20 size-6", tone: "blue", motion: "spin", duration: 9 },
              { shape: "circleFill", className: "left-4 bottom-16 size-5", tone: "skyLine", motion: "pulse" },
            ]}
          />
          <div className="relative grid size-[280px] place-items-center rounded-full bg-background shadow-lg ring-1 ring-border">
            <CompatRing percent={percent} size={220} stroke={18} animate={false} />
          </div>
          <p className="relative mt-6 font-heading text-2xl font-semibold">{compatibilityLabel(percent)}</p>
        </div>
      </div>
    </section>
  )
}
