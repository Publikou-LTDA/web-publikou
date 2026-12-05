"use client"

import * as React from "react"
import { AnimatePresence, motion } from "motion/react"
import { cn } from "cn"
import { Label } from "@/components/ui/label"

type FieldProps = {
  id: string
  label: React.ReactNode
  error?: React.ReactNode
  hint?: React.ReactNode
  optional?: boolean
  /** Shown at the end of the label row (e.g. "Esqueceu a senha?"). */
  aside?: React.ReactNode
  className?: string
  children: React.ReactNode
}

/** Label, control and message. The control should set `aria-describedby={fieldMessageId(id)}` and `aria-invalid`. */
export function Field({ id, label, error, hint, optional, aside, className, children }: FieldProps) {
  return (
    <div className={cn("grid gap-2", className)}>
      <div className="flex items-center justify-between gap-3">
        <Label htmlFor={id} className={cn(error && "text-destructive")}>
          {label}
          {optional && <span className="font-normal text-muted-foreground"> (opcional)</span>}
        </Label>
        {aside}
      </div>
      {children}
      <AnimatePresence initial={false} mode="wait">
        {error ? (
          <motion.p
            key="error"
            id={fieldMessageId(id)}
            role="alert"
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.18 }}
            className="text-[13px] text-destructive"
          >
            {error}
          </motion.p>
        ) : hint ? (
          <motion.p key="hint" id={fieldMessageId(id)} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="text-[13px] text-muted-foreground">
            {hint}
          </motion.p>
        ) : null}
      </AnimatePresence>
    </div>
  )
}

export const fieldMessageId = (id: string) => `${id}-message`
