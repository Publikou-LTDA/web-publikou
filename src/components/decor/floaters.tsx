"use client"

import { useRef } from "react"
import { motion, useInView, type MotionValue } from "motion/react"
import { cn } from "cn"

export type ShapeKind = "square" | "squareFill" | "circle" | "circleFill" | "half" | "plus" | "dots" | "zigzag"
export type ShapeTone = "line" | "soft" | "sky" | "skyLine" | "blue" | "mid" | "white" | "whiteFill"
export type ShapeMotion = "spin" | "bob" | "sway" | "pulse" | "drift"

export type Floater = {
  shape: ShapeKind
  /** Tailwind classes for position and size, e.g. "left-[10%] top-8 size-12". */
  className: string
  tone?: ShapeTone
  motion?: ShapeMotion
  /** Seconds per cycle. */
  duration?: number
  /** Optional parallax offset driven by scroll. */
  y?: MotionValue<number>
}

const TONE: Record<ShapeTone, string> = {
  line: "var(--primary-line)",
  soft: "var(--primary-soft)",
  sky: "var(--sky-soft)",
  skyLine: "var(--sky-line)",
  blue: "var(--primary)",
  mid: "var(--primary-mid)",
  white: "rgba(255,255,255,.22)",
  whiteFill: "rgba(255,255,255,.12)",
}

/** Keyframes live in globals.css; spin loops forward, the rest go back and forth. */
const LOOP: Record<ShapeMotion, { name: string; timing: string; direction: "normal" | "alternate" }> = {
  spin: { name: "floater-spin", timing: "linear", direction: "normal" },
  bob: { name: "floater-bob", timing: "ease-in-out", direction: "alternate" },
  sway: { name: "floater-sway", timing: "ease-in-out", direction: "alternate" },
  pulse: { name: "floater-pulse", timing: "ease-in-out", direction: "alternate" },
  drift: { name: "floater-drift", timing: "ease-in-out", direction: "alternate" },
}

function Shape({ shape, color }: { shape: ShapeKind; color: string }) {
  switch (shape) {
    case "square":
      return <div className="size-full rounded-[24%] border-2" style={{ borderColor: color }} />
    case "squareFill":
      return <div className="size-full rounded-[24%]" style={{ background: color }} />
    case "circle":
      return <div className="size-full rounded-full border-2" style={{ borderColor: color }} />
    case "circleFill":
      return <div className="size-full rounded-full" style={{ background: color }} />
    case "half":
      return <div className="mt-[50%] h-1/2 w-full rounded-t-full" style={{ background: color }} />
    case "plus":
      return (
        <svg viewBox="0 0 24 24" className="size-full">
          <path d="M12 3v18M3 12h18" stroke={color} strokeWidth="3.2" strokeLinecap="round" />
        </svg>
      )
    case "dots":
      return (
        <svg viewBox="0 0 100 100" className="size-full">
          {Array.from({ length: 25 }, (_, i) => (
            <circle key={i} cx={10 + (i % 5) * 20} cy={10 + Math.floor(i / 5) * 20} r="3.2" fill={color} />
          ))}
        </svg>
      )
    case "zigzag":
      return (
        <svg viewBox="0 0 60 20" className="size-full">
          <path d="M2 14 L12 4 L22 14 L32 4 L42 14 L52 4" fill="none" stroke={color} strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      )
  }
}

/**
 * Decorative, animated geometry. Purely visual: hidden from assistive tech and pointer events.
 * The loops are CSS animations (compositor only, no JavaScript per frame) and pause while the group is off screen.
 */
export function Floaters({ items, className }: { items: Floater[]; className?: string }) {
  const ref = useRef<HTMLDivElement>(null)
  const inView = useInView(ref, { margin: "120px" })

  return (
    <div ref={ref} aria-hidden data-paused={inView ? undefined : ""} className={cn("pointer-events-none absolute inset-0", className)}>
      {items.map((item, i) => {
        const loop = LOOP[item.motion ?? "bob"]
        return (
          <motion.div key={i} className={cn("absolute", item.y && "will-change-transform", item.className)} style={item.y ? { y: item.y } : undefined}>
            <div
              className="floater size-full"
              style={{
                animationName: loop.name,
                animationDuration: `${item.duration ?? 7 + (i % 4)}s`,
                animationTimingFunction: loop.timing,
                animationDirection: loop.direction,
                animationDelay: `${(i % 5) * -0.9}s`,
              }}
            >
              <Shape shape={item.shape} color={TONE[item.tone ?? "line"]} />
            </div>
          </motion.div>
        )
      })}
    </div>
  )
}
