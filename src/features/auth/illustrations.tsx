"use client"

import { motion, useReducedMotion } from "motion/react"
import { cn } from "cn"
import { EASE_OUT } from "@/components/motion/reveal"

/** An envelope that opens and lets a letter rise, for "check your inbox". */
export function MailIllustration({ className }: { className?: string }) {
  const reduced = useReducedMotion()
  return (
    <svg viewBox="0 0 220 150" className={cn("h-32 w-48", className)} aria-hidden>
      <ellipse cx="110" cy="138" rx="70" ry="7" fill="var(--primary-soft)" />
      <motion.g initial={{ y: 30, opacity: 0 }} animate={{ y: reduced ? 0 : [30, -12, -6], opacity: 1 }} transition={{ delay: 0.35, duration: 0.9, ease: EASE_OUT }}>
        <rect x="62" y="30" width="96" height="74" rx="10" fill="var(--background)" stroke="var(--primary-line)" strokeWidth="2.5" />
        <rect x="76" y="46" width="44" height="8" rx="4" fill="var(--primary)" />
        <rect x="76" y="62" width="68" height="6" rx="3" fill="var(--primary-line)" />
        <rect x="76" y="74" width="54" height="6" rx="3" fill="var(--primary-line)" />
      </motion.g>
      <path d="M46 70 L110 112 L174 70 V128 a6 6 0 0 1 -6 6 H52 a6 6 0 0 1 -6 -6 Z" fill="var(--primary)" />
      <path d="M46 128 L96 98 M174 128 L124 98" stroke="var(--primary-hover)" strokeWidth="2.5" strokeLinecap="round" />
      <motion.path
        d="M46 70 L110 28 L174 70"
        fill="none"
        stroke="var(--primary)"
        strokeWidth="2.5"
        strokeLinejoin="round"
        initial={{ pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={{ duration: 0.6, ease: EASE_OUT }}
      />
      <motion.circle cx="176" cy="36" r="9" fill="var(--sky)" initial={{ scale: 0 }} animate={{ scale: reduced ? 1 : [0, 1.3, 1] }} transition={{ delay: 0.9, duration: 0.5 }} />
      <motion.circle cx="40" cy="46" r="5" fill="var(--primary-mid)" initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: 1.05, type: "spring", stiffness: 400, damping: 14 }} />
    </svg>
  )
}

/** A check that pops in with rings, for "done". */
export function SuccessMark({ tone = "success" }: { tone?: "success" | "primary" }) {
  const fill = tone === "success" ? "bg-success text-success-foreground" : "bg-primary text-primary-foreground"
  const ring = tone === "success" ? "border-success" : "border-primary"
  return (
    <div className="relative mx-auto grid size-24 place-items-center" aria-hidden>
      {[0, 1].map((i) => (
        <motion.span
          key={i}
          className={cn("absolute inset-0 rounded-full border-2", ring)}
          initial={{ scale: 0.6, opacity: 0.7 }}
          animate={{ scale: 1.7 + i * 0.4, opacity: 0 }}
          transition={{ delay: 0.25 + i * 0.15, duration: 1, ease: "easeOut" }}
        />
      ))}
      <motion.span
        className={cn("grid size-20 place-items-center rounded-full shadow-lg", fill)}
        initial={{ scale: 0, rotate: -30 }}
        animate={{ scale: 1, rotate: 0 }}
        transition={{ type: "spring", stiffness: 260, damping: 16 }}
      >
        <svg viewBox="0 0 24 24" className="size-10" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
          <motion.path d="M5 12.5 L10 17.5 L19 7.5" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ delay: 0.2, duration: 0.45, ease: EASE_OUT }} />
        </svg>
      </motion.span>
    </div>
  )
}

/** Searching pulse while a link is being checked. */
export function CheckingMark() {
  return (
    <div className="relative mx-auto grid size-24 place-items-center" aria-hidden>
      <motion.span
        className="absolute inset-0 rounded-full border-2 border-primary-line border-t-primary"
        animate={{ rotate: 360 }}
        transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
      />
      <motion.span className="size-12 rounded-full bg-primary-soft" animate={{ scale: [0.85, 1, 0.85] }} transition={{ duration: 1.4, repeat: Infinity, ease: "easeInOut" }} />
    </div>
  )
}

/** A broken link mark, for invalid or expired links. */
export function ProblemMark() {
  return (
    <motion.div
      className="mx-auto grid size-20 place-items-center rounded-full bg-warning-soft text-warning ring-1 ring-warning-line"
      initial={{ scale: 0.6, opacity: 0 }}
      animate={{ scale: 1, opacity: 1, rotate: [0, -8, 8, -4, 0] }}
      transition={{ duration: 0.6 }}
      aria-hidden
    >
      <svg viewBox="0 0 24 24" className="size-9" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M9 17H7A5 5 0 0 1 7 7" />
        <path d="M15 7h2a5 5 0 0 1 4 8" />
        <path d="M8 12h4" />
        <path d="m2 2 20 20" />
      </svg>
    </motion.div>
  )
}
