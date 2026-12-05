"use client"

import * as React from "react"
import { AnimatePresence, motion } from "motion/react"
import { CircleAlertIcon, CircleCheckIcon, InfoIcon } from "lucide-react"
import { cn } from "cn"

const TONES = {
  error: { icon: CircleAlertIcon, className: "border-destructive/30 bg-destructive-soft text-destructive" },
  success: { icon: CircleCheckIcon, className: "border-success-line bg-success-soft text-success" },
  info: { icon: InfoIcon, className: "border-primary-line bg-primary-soft text-primary-ink" },
}

type FormAlertProps = {
  /** Nothing is shown while it is empty; changing it re-runs the entrance. */
  show: boolean
  tone?: keyof typeof TONES
  title: React.ReactNode
  children?: React.ReactNode
  /** Changes re-run the entrance, e.g. a new error code. */
  id?: string
}

/** Message at the top of a form, opening its own height so the fields below slide instead of jumping. */
export function FormAlert({ show, tone = "error", title, children, id }: FormAlertProps) {
  const { icon: Icon, className } = TONES[tone]
  return (
    <AnimatePresence initial={false}>
      {show && (
        <motion.div
          key={id ?? tone}
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: "auto" }}
          exit={{ opacity: 0, height: 0 }}
          transition={{ duration: 0.3, ease: [0.23, 1, 0.32, 1] }}
          className="overflow-hidden"
        >
          <div role={tone === "error" ? "alert" : "status"} className={cn("flex items-start gap-3 rounded-2xl border px-4 py-3 text-sm", className)}>
            <Icon className="mt-0.5 size-4 shrink-0" aria-hidden />
            <div className="min-w-0 flex-1 space-y-1">
              <p className="font-semibold">{title}</p>
              {children && <div className="opacity-90">{children}</div>}
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
