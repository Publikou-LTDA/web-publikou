import { useEffect, useRef, type KeyboardEvent as ReactKeyboardEvent, type ReactNode } from "react"
import { createPortal } from "react-dom"
import { AnimatePresence, motion } from "motion/react"
import { cn } from "cn"
import { useHydrated } from "@/hooks/use-hydrated"

const WIDTH = { sm: "max-w-[460px]", md: "max-w-[600px]", lg: "max-w-[820px]", xl: "max-w-[1040px]" }
const EASE = [0.23, 1, 0.32, 1] as const

const FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex="0"]'

/** Open dialogs, the last one on top: Esc closes only that one (a confirmation over an editor, for example). */
const stack: object[] = []

/**
 * Overlay + animated panel; Esc and a click outside close it; the page behind does not scroll.
 * The keyboard focus enters the panel, stays in it and goes back to where it was when it closes (WAI-ARIA dialog pattern).
 */
export function DialogShell({ open, onClose, size, label, children }: { open: boolean; onClose: () => void; size: keyof typeof WIDTH; label?: string; children: ReactNode }) {
  const hydrated = useHydrated()
  const panel = useRef<HTMLDivElement>(null)
  const close = useRef(onClose)
  useEffect(() => {
    close.current = onClose
  }, [onClose])

  useEffect(() => {
    if (!open || !hydrated) return
    const token = {}
    stack.push(token)
    const before = document.activeElement as HTMLElement | null
    // A field with autoFocus keeps it.
    if (!panel.current?.contains(before)) panel.current?.focus({ preventScroll: true })
    // `defaultPrevented`: a menu or select open inside the dialog already took this Esc.
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && !e.defaultPrevented && stack.at(-1) === token && close.current()
    document.addEventListener("keydown", onKey)
    const overflow = document.body.style.overflow
    document.body.style.overflow = "hidden"
    return () => {
      document.removeEventListener("keydown", onKey)
      document.body.style.overflow = overflow
      stack.splice(stack.indexOf(token), 1)
      if (before?.isConnected) before.focus({ preventScroll: true })
    }
  }, [open, hydrated])

  function keepFocus(e: ReactKeyboardEvent<HTMLDivElement>) {
    if (e.key !== "Tab" || !panel.current?.contains(e.target as Node)) return
    const fields = [...panel.current.querySelectorAll<HTMLElement>(FOCUSABLE)].filter((el) => el.offsetParent !== null)
    if (!fields.length) return e.preventDefault()
    const [first, last] = [fields[0], fields[fields.length - 1]]
    const at = document.activeElement
    if (e.shiftKey ? at === first || at === panel.current : at === last) {
      e.preventDefault()
      ;(e.shiftKey ? last : first).focus()
    }
  }

  if (!hydrated) return null
  return createPortal(
    // Each dialog is a layer of its own, so a confirmation also dims the dialog under it.
    <div className="relative isolate z-50">
      <AnimatePresence>
        {open && [
          <motion.div key="overlay" className="fixed inset-0 z-40 bg-deep/50 backdrop-blur-[2px]" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }} onClick={onClose} />,
          <div key="wrap" className="pointer-events-none fixed inset-0 z-50 grid items-end justify-items-center pt-6 sm:place-items-center sm:p-3">
            <motion.div
              ref={panel}
              tabIndex={-1}
              onKeyDown={keepFocus}
              role="dialog"
              aria-modal="true"
              aria-label={label}
              initial={{ opacity: 0, scale: 0.96, y: 8 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.97 }}
              transition={{ duration: 0.25, ease: EASE }}
              className={cn("pointer-events-auto flex outline-none max-h-[min(92dvh,860px)] w-full flex-col overflow-hidden rounded-t-[28px] border border-b-0 border-border bg-background shadow-lg sm:max-h-[min(90dvh,860px)] sm:rounded-[28px] sm:border-b", WIDTH[size])}
            >
              {children}
            </motion.div>
          </div>,
        ]}
      </AnimatePresence>
    </div>,
    document.body
  )
}
