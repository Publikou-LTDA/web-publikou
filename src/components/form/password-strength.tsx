"use client"

import { motion } from "motion/react"
import { cn } from "cn"
import { passwordStrength } from "@/features/auth/validation"

const LABELS = ["", "Fraca", "Razoável", "Boa", "Forte"]

/** Four bars that fill as the password gets stronger. Only a guide: the backend asks for 8–72 characters. */
export function PasswordStrength({ password }: { password: string }) {
  const strength = passwordStrength(password)
  return (
    <div className="flex items-center gap-1.5" aria-live="polite">
      {[0, 1, 2, 3].map((i) => (
        <span key={i} className="h-1.5 flex-1 overflow-hidden rounded-full bg-muted">
          <motion.span
            className={cn("block h-full origin-left rounded-full", strength >= 3 ? "bg-success" : "bg-primary")}
            initial={false}
            animate={{ scaleX: i < strength ? 1 : 0 }}
            transition={{ duration: 0.3, ease: [0.23, 1, 0.32, 1] }}
          />
        </span>
      ))}
      <span className="ml-2 w-16 text-right text-xs text-muted-foreground">{LABELS[strength]}</span>
    </div>
  )
}
