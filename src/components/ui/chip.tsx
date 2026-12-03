"use client"

import type { ReactNode } from "react"
import { motion } from "motion/react"
import { CheckIcon, PlusIcon, XIcon } from "lucide-react"
import { cn } from "cn"

/** Removable tag for something picked (with an optional kind, e.g. "Categoria"). */
export function Chip({ kind, children, onRemove }: { kind?: string; children: ReactNode; onRemove?: () => void }) {
  return (
    <motion.span
      layout
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.9 }}
      transition={{ duration: 0.18 }}
      className="inline-flex max-w-full items-center gap-1 rounded-full border border-border bg-background py-0.5 pr-1 pl-2.5 text-xs shadow-xs"
    >
      {kind && <span className="shrink-0 text-faint">{kind}</span>}
      <span className="truncate font-medium">{children}</span>
      {onRemove ? (
        <button type="button" aria-label={`Remover ${typeof children === "string" ? children : ""}`} onClick={onRemove} className="grid size-5 shrink-0 place-items-center rounded-full text-faint hover:bg-accent hover:text-foreground">
          <XIcon className="size-3" />
        </button>
      ) : (
        <span className="w-1.5" />
      )}
    </motion.span>
  )
}

/** On/off pill (toggle button) with a check when selected. */
export function ToggleChip({ on, onClick, children, className, disabled }: { on: boolean; onClick: () => void; children: ReactNode; className?: string; disabled?: boolean }) {
  return (
    <motion.button
      type="button"
      aria-pressed={on}
      disabled={disabled}
      whileTap={{ scale: 0.95 }}
      onClick={onClick}
      className={cn(
        "inline-flex h-8 shrink-0 items-center gap-1.5 rounded-full border px-3 text-[13px] font-medium transition-colors focus-visible:ring-3 focus-visible:ring-ring/40 focus-visible:outline-none disabled:opacity-60",
        on ? "border-primary bg-primary-soft text-primary-ink" : "border-border bg-background text-muted-foreground hover:border-primary-line hover:text-foreground",
        className
      )}
    >
      {on ? <CheckIcon className="size-3.5" strokeWidth={3} /> : <PlusIcon className="size-3.5" strokeWidth={2.5} />}
      {children}
    </motion.button>
  )
}

/** Single choice among pills, with a sliding highlight. */
export function ChoiceChips<T extends string>({ value, onChange, options, label }: { value: T; onChange: (v: T) => void; options: [T, string][]; label: string }) {
  return (
    <div role="radiogroup" aria-label={label} className="flex flex-wrap gap-2">
      {options.map(([v, text]) => {
        const on = v === value
        return (
          <button
            key={v}
            type="button"
            role="radio"
            aria-checked={on}
            onClick={() => onChange(v)}
            className={cn(
              "relative h-8 rounded-full px-3.5 text-[13px] font-medium transition-colors focus-visible:ring-3 focus-visible:ring-ring/40 focus-visible:outline-none",
              on ? "text-primary-foreground" : "bg-muted text-muted-foreground hover:text-foreground"
            )}
          >
            {on && <motion.span layoutId={`choice-${label}`} className="absolute inset-0 rounded-full bg-primary" transition={{ type: "spring", stiffness: 500, damping: 36 }} />}
            <span className="relative">{text}</span>
          </button>
        )
      })}
    </div>
  )
}
