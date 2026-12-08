import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "cn"
import { LoaderCircleIcon } from "lucide-react"
import { Slot } from "radix-ui"

/**
 * Hover: a pill of color slides in from the left and fills the button (and slides back out on leave).
 * The fill is the `::before` layer; each variant picks its color, the text color on top of it, and a matching border so no rim shows.
 */
const buttonVariants = cva(
  "press group/button relative isolate inline-flex shrink-0 items-center justify-center gap-2 overflow-hidden rounded-full border border-transparent font-semibold whitespace-nowrap outline-none select-none focus-visible:ring-3 focus-visible:ring-ring/40 disabled:pointer-events-none disabled:opacity-50 aria-invalid:border-destructive before:pointer-events-none before:absolute before:inset-0 before:-z-10 before:-translate-x-[101%] before:rounded-[inherit] before:transition-transform before:duration-500 before:ease-[var(--ease-out-expo)] hover:before:translate-x-0 motion-reduce:before:transition-none [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg]:transition-transform [&_svg]:duration-300 [&_svg]:ease-[var(--ease-out-expo)] [&_svg:not([class*='size-'])]:size-4 motion-safe:hover:[&_svg.lucide-arrow-right]:translate-x-1",
  {
    variants: {
      variant: {
        default: "bg-primary text-primary-foreground shadow-xs before:bg-foreground hover:border-foreground",
        outline: "border-border bg-background text-foreground before:bg-primary hover:border-primary hover:text-primary-foreground",
        secondary: "bg-primary-soft text-primary-ink before:bg-primary hover:border-primary hover:text-primary-foreground",
        ghost: "text-foreground before:bg-accent",
        destructive: "bg-destructive text-white before:bg-black/20 hover:border-black/20",
        link: "rounded-none px-0 text-primary underline-offset-4 before:hidden hover:underline",
        white: "bg-white text-brand shadow-md before:bg-deep hover:border-deep hover:text-white",
        glass: "bg-white/15 text-primary-foreground before:bg-white hover:border-white hover:text-brand",
      },
      size: {
        default: "h-10 px-5 text-sm",
        sm: "h-8 px-3.5 text-[13px]",
        lg: "h-11 px-6 text-sm",
        xl: "h-12 px-7 text-[15px]",
        icon: "size-10",
        "icon-sm": "size-8",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

function Button({
  className,
  variant = "default",
  size = "default",
  asChild = false,
  loading = false,
  disabled,
  children,
  ...props
}: React.ComponentProps<"button"> &
  VariantProps<typeof buttonVariants> & {
    asChild?: boolean
    /** Shows a spinner in place of the leading content and blocks clicks (not with `asChild`). */
    loading?: boolean
  }) {
  const Comp = asChild ? Slot.Root : "button"

  return (
    <Comp
      data-slot="button"
      data-variant={variant}
      data-size={size}
      data-loading={loading || undefined}
      aria-busy={loading || undefined}
      disabled={asChild ? undefined : disabled || loading}
      className={cn(buttonVariants({ variant, size, className }), loading && "pointer-events-none")}
      {...props}
    >
      {asChild ? (
        children
      ) : (
        <>
          {loading && <LoaderCircleIcon className="animate-spin" aria-hidden />}
          {children}
        </>
      )}
    </Comp>
  )
}

export { Button, buttonVariants }
