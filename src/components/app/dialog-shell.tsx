import { useEffect, type ReactNode } from "react"
import { createPortal } from "react-dom"
import { AnimatePresence, motion } from "motion/react"
import { cn } from "cn"
import { useHydrated } from "@/hooks/use-hydrated"

const WIDTH = { sm: "max-w-[460px]", md: "max-w-[600px]", lg: "max-w-[820px]", xl: "max-w-[1040px]" }
const EASE = [0.23, 1, 0.32, 1] as const

/** Overlay + animated panel; Esc and a click outside close it; the page behind does not scroll. */
export function DialogShell({ open, onClose, size, label, children }: { open: boolean; onClose: () => void; size: keyof typeof WIDTH; label?: string; children: ReactNode }) {
  const hydrated = useHydrated()
  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose()
    document.addEventListener("keydown", onKey)
    const overflow = document.body.style.overflow
    document.body.style.overflow = "hidden"
    return () => {
      document.removeEventListener("keydown", onKey)
      document.body.style.overflow = overflow
    }
  }, [open, onClose])

  if (!hydrated) return null
  return createPortal(
    <AnimatePresence>
      {open && [
        <motion.div key="overlay" className="fixed inset-0 z-40 bg-deep/50 backdrop-blur-[2px]" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }} onClick={onClose} />,
        <div key="wrap" className="pointer-events-none fixed inset-0 z-50 grid items-end justify-items-center pt-6 sm:place-items-center sm:p-3">
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={label}
            initial={{ opacity: 0, scale: 0.96, y: 8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97 }}
            transition={{ duration: 0.25, ease: EASE }}
            className={cn("pointer-events-auto flex max-h-[min(92dvh,860px)] w-full flex-col overflow-hidden rounded-t-[28px] border border-b-0 border-border bg-background shadow-lg sm:max-h-[min(90dvh,860px)] sm:rounded-[28px] sm:border-b", WIDTH[size])}
          >
            {children}
          </motion.div>
        </div>,
      ]}
    </AnimatePresence>,
    document.body
  )
}
