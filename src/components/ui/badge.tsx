import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "cn"
import { Slot } from "radix-ui"

const badgeVariants = cva(
  "group/badge inline-flex w-fit shrink-0 items-center justify-center gap-1.5 overflow-hidden rounded-full border border-transparent px-2.5 py-0.5 text-xs font-medium whitespace-nowrap [&>svg]:pointer-events-none [&>svg]:size-3!",
  {
    variants: {
      variant: {
        default: "bg-primary text-primary-foreground",
        secondary: "bg-muted text-muted-foreground",
        outline: "border-border bg-background text-foreground",
        blue: "border-primary-line bg-primary-soft text-primary-ink",
        sky: "border-sky-line bg-sky-soft text-sky-ink",
        orange: "border-sky-line bg-sky-soft text-sky-ink",
        success: "border-success-line bg-success-soft text-success",
        warning: "border-warning-line bg-warning-soft text-warning",
        destructive: "bg-destructive-soft text-destructive",
        onBrand: "bg-white/15 text-white",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
)

function Badge({
  className,
  variant = "default",
  asChild = false,
  dot,
  children,
  ...props
}: React.ComponentProps<"span"> &
  VariantProps<typeof badgeVariants> & {
    asChild?: boolean
    /** Color class of a small dot before the text (e.g. "bg-success"). */
    dot?: string
  }) {
  const Comp = asChild ? Slot.Root : "span"

  return (
    <Comp data-slot="badge" data-variant={variant} className={cn(badgeVariants({ variant }), className)} {...props}>
      {dot && !asChild && <span className={cn("size-1.5 rounded-full", dot)} aria-hidden />}
      {children}
    </Comp>
  )
}

export { Badge, badgeVariants }
