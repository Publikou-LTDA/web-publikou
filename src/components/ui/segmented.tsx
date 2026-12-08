import { useId, type ReactNode } from "react"
import { motion } from "motion/react"
import { cn } from "cn"
import { RollingNumber } from "@/components/motion/rolling-number"

type Option<T extends string> = { value: T; label: ReactNode; icon?: ReactNode; count?: number | string }

/** Pill segmented control with a sliding highlight (Seg in the prototype). */
export function Segmented<T extends string>({ value, onChange, options, className, label }: { value: T; onChange: (v: T) => void; options: Option<T>[]; className?: string; label: string }) {
  const id = useId()
  return (
    <div role="tablist" aria-label={label} className={cn("inline-flex items-center rounded-full bg-muted p-1 text-muted-foreground", className)}>
      {options.map((o) => {
        const on = o.value === value
        return (
          <button
            key={o.value}
            type="button"
            role="tab"
            aria-selected={on}
            onClick={() => onChange(o.value)}
            className={cn(
              "relative inline-flex h-8 flex-1 items-center justify-center gap-1.5 rounded-full px-3.5 text-[13px] font-medium whitespace-nowrap transition-colors focus-visible:ring-3 focus-visible:ring-ring/40 focus-visible:outline-none [&_svg]:size-3.5",
              on ? "text-primary-ink" : "hover:text-foreground"
            )}
          >
            {on && <motion.span layoutId={id} className="absolute inset-0 rounded-full bg-primary-soft ring-1 ring-primary-line" transition={{ type: "spring", stiffness: 500, damping: 40 }} />}
            <span className="relative inline-flex items-center gap-1.5">
              {o.icon}
              {o.label}
              {o.count != null && <RollingNumber value={o.count} className={cn("text-xs", on ? "text-primary-ink/75" : "text-faint")} />}
            </span>
          </button>
        )
      })}
    </div>
  )
}
