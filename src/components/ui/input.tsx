import * as React from "react"
import { cn } from "cn"

type InputProps = React.ComponentProps<"input"> & {
  /** Icon shown inside the field, on the left. */
  icon?: React.ReactNode
  /** Content shown inside the field, on the right (e.g. a show-password button). */
  trailing?: React.ReactNode
}

function Input({ className, icon, trailing, type = "text", ...props }: InputProps) {
  const field = (
    <input
      type={type}
      data-slot="input"
      className={cn(
        "h-11 w-full min-w-0 rounded-xl border border-input bg-background px-3.5 text-base shadow-xs sm:text-[15px] outline-none transition-[border-color,box-shadow] duration-200 placeholder:text-faint",
        "focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/25",
        "disabled:cursor-not-allowed disabled:bg-subtle disabled:text-muted-foreground",
        "aria-invalid:border-destructive aria-invalid:focus-visible:ring-destructive/25",
        icon && "pl-10",
        trailing && "pr-11",
        className
      )}
      {...props}
    />
  )
  if (!icon && !trailing) return field
  return (
    <div className="relative">
      {icon && (
        <span className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-faint [&_svg]:size-4" aria-hidden>
          {icon}
        </span>
      )}
      {field}
      {trailing && <span className="absolute top-1/2 right-1.5 -translate-y-1/2">{trailing}</span>}
    </div>
  )
}

export { Input }
