"use client"

import { useId, type ReactNode } from "react"
import { motion } from "motion/react"
import { cn } from "cn"

type Option<T extends string> = { value: T; label: ReactNode; icon?: ReactNode }

/** Pill segmented control with a sliding highlight. */
export function Segmented<T extends string>({ value, onChange, options, className, label }: { value: T; onChange: (v: T) => void; options: Option<T>[]; className?: string; label: string }) {
  const id = useId()
  return (
    <div role="radiogroup" aria-label={label} className={cn("inline-flex rounded-full bg-muted p-1", className)}>
      {options.map((o) => {
        const on = o.value === value
        return (
          <button
            key={o.value}
            type="button"
            role="radio"
            aria-checked={on}
            onClick={() => onChange(o.value)}
            className={cn(
              "relative inline-flex h-9 flex-1 items-center justify-center gap-2 rounded-full px-4 text-sm font-semibold whitespace-nowrap transition-colors focus-visible:ring-3 focus-visible:ring-ring/40 focus-visible:outline-none [&_svg]:size-4",
              on ? "text-foreground" : "text-muted-foreground hover:text-foreground"
            )}
          >
            {on && <motion.span layoutId={id} className="absolute inset-0 rounded-full bg-background shadow-xs ring-1 ring-border" transition={{ type: "spring", stiffness: 500, damping: 38 }} />}
            <span className="relative inline-flex items-center gap-2">
              {o.icon}
              {o.label}
            </span>
          </button>
        )
      })}
    </div>
  )
}
