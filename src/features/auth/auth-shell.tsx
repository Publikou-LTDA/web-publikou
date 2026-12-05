"use client"

import Link from "next/link"
import { useLayoutEffect, useRef, useState, type ReactNode } from "react"
import { motion } from "motion/react"
import { Logo } from "@/components/brand/logo"
import { Floaters } from "@/components/decor/floaters"
import { Rings } from "@/components/decor/rings"
import { EASE_OUT } from "@/components/motion/reveal"

/** Animates its own height to follow the content, so the card grows and shrinks instead of jumping. */
export function AutoHeight({ children }: { children: ReactNode }) {
  const inner = useRef<HTMLDivElement>(null)
  const [height, setHeight] = useState<number | "auto">("auto")
  useLayoutEffect(() => {
    const el = inner.current
    if (!el) return
    // Border box, so the padding of the card counts.
    const observer = new ResizeObserver(() => setHeight(el.offsetHeight))
    observer.observe(el)
    return () => observer.disconnect()
  }, [])
  return (
    <motion.div animate={{ height }} transition={{ duration: 0.35, ease: EASE_OUT }} className="overflow-hidden">
      <div ref={inner} className="p-6 sm:p-8">
        {children}
      </div>
    </motion.div>
  )
}

/** Centered card on the brand background, shared by every sign-in and sign-up screen. */
export function AuthShell({ children }: { children: ReactNode }) {
  return (
    <div className="relative flex min-h-dvh flex-col items-center justify-center overflow-hidden bg-canvas px-4 py-12">
      <Rings className="-top-56 -left-56 size-[680px]" width={1.5} />
      <Rings className="-right-48 -bottom-64 size-[620px]" fill="var(--primary-soft)" />
      <Floaters
        className="hidden sm:block"
        items={[
          { shape: "square", className: "left-[12%] top-[18%] size-12", motion: "spin", duration: 18 },
          { shape: "squareFill", className: "right-[14%] top-[14%] size-9", tone: "sky", motion: "sway" },
          { shape: "dots", className: "left-[8%] bottom-[16%] size-24", motion: "bob" },
          { shape: "plus", className: "right-[10%] bottom-[30%] size-6", tone: "mid", motion: "spin", duration: 12 },
          { shape: "circleFill", className: "left-[22%] bottom-[8%] size-5", tone: "blue", motion: "pulse" },
          { shape: "zigzag", className: "right-[22%] top-[6%] h-5 w-16", tone: "mid", motion: "drift" },
        ]}
      />
      <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, ease: EASE_OUT }} className="relative mb-7">
        <Link href="/" aria-label="Publikou, página inicial" className="block rounded-full focus-visible:ring-3 focus-visible:ring-ring/40 focus-visible:outline-none">
          <Logo height={28} />
        </Link>
      </motion.div>
      <motion.main
        initial={{ opacity: 0, y: 16, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.5, ease: EASE_OUT }}
        className="relative w-full max-w-[440px] rounded-[30px] border border-border bg-background shadow-lg"
      >
        <AutoHeight>{children}</AutoHeight>
      </motion.main>
      <p className="relative mt-7 text-center text-xs text-muted-foreground">Compras públicas para MEI, ME e EPP.</p>
    </div>
  )
}

export function AuthHeading({ title, description, align = "center" }: { title: ReactNode; description?: ReactNode; align?: "center" | "left" }) {
  if (align === "left")
    return (
      <div className="space-y-1.5">
        <h1 className="font-heading text-2xl font-semibold tracking-tight sm:text-[28px]">{title}</h1>
        {description && <p className="text-sm text-muted-foreground">{description}</p>}
      </div>
    )
  return (
    <div className="space-y-2 text-center">
      <h1 className="font-heading text-[28px] leading-tight font-semibold tracking-tight">{title}</h1>
      {description && <p className="text-muted-foreground">{description}</p>}
    </div>
  )
}

/** "texto ——— texto" separator. */
export function AuthDivider({ children }: { children: ReactNode }) {
  return (
    <div className="my-6 flex items-center gap-3 text-xs text-muted-foreground">
      <span className="h-px flex-1 bg-border" />
      {children}
      <span className="h-px flex-1 bg-border" />
    </div>
  )
}
