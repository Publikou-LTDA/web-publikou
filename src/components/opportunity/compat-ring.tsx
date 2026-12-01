"use client"

import { motion, useReducedMotion } from "motion/react"
import { compatibilityLabel } from "@/lib/format"

type CompatRingProps = {
  /** 0–100. */
  percent: number
  size?: number
  stroke?: number
  /** Animate the fill when first shown. */
  animate?: boolean
  className?: string
}

/** Compatibility score as a ring: solid blue from 85%, lighter blue from 65%, gray below. */
export function CompatRing({ percent, size = 44, stroke, animate = true, className }: CompatRingProps) {
  const reduced = useReducedMotion()
  const value = Math.max(0, Math.min(100, Math.round(percent)))
  const sw = stroke ?? Math.max(3, Math.round(size / 11))
  const r = (size - sw) / 2
  const color = value >= 85 ? "var(--primary)" : value >= 65 ? "var(--primary-mid)" : "var(--faint)"
  return (
    <span
      role="img"
      aria-label={`${compatibilityLabel(value)}: ${value}%`}
      className={`relative inline-grid shrink-0 place-items-center ${className ?? ""}`}
      style={{ width: size, height: size }}
    >
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="var(--muted)" strokeWidth={sw} />
        <motion.circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke={color}
          strokeWidth={sw}
          strokeLinecap="round"
          pathLength={100}
          initial={animate && !reduced ? { strokeDasharray: "0 100" } : false}
          whileInView={{ strokeDasharray: `${value} 100` }}
          viewport={{ once: true }}
          transition={{ duration: 0.9, ease: [0.23, 1, 0.32, 1] }}
          style={!animate || reduced ? { strokeDasharray: `${value} 100` } : undefined}
        />
      </svg>
      <span className="num absolute font-heading font-semibold" style={{ fontSize: Math.round(size * 0.28) }}>
        {value}
      </span>
    </span>
  )
}
