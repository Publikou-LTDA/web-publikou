import * as React from "react"
import { ChevronsUpDownIcon } from "lucide-react"
import { cn } from "cn"

/** Native select in the input style, with the up/down chevron. */
function Select({ className, children, ...props }: React.ComponentProps<"select">) {
  return (
    <div className="relative">
      <select
        data-slot="select"
        className={cn("h-11 w-full appearance-none rounded-xl border border-input bg-background pr-9 pl-3 text-base shadow-xs sm:text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/25", className)}
        {...props}
      >
        {children}
      </select>
      <ChevronsUpDownIcon className="pointer-events-none absolute top-1/2 right-3 size-3.5 -translate-y-1/2 text-faint" aria-hidden />
    </div>
  )
}

export { Select }
