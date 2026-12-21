import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react"
import { createPortal } from "react-dom"
import { AnimatePresence, motion } from "motion/react"
import { CircleAlertIcon, CircleCheckIcon, XIcon } from "lucide-react"
import { cn } from "cn"
import { useHydrated } from "@/hooks/use-hydrated"

type Toast = { id: number; title: string; description?: string; tone?: "success" | "error"; action?: { label: string; run: () => void } }
type ToastInput = Omit<Toast, "id">

const ToastContext = createContext<(toast: ToastInput) => void>(() => {})

/** Time on screen. A notice with an action ("Desfazer") or an error needs time to be read and reached. */
const DURATION = { plain: 5000, long: 10000 }

/** Runs the time of one toast. While paused the time stops, and it goes on from where it was. */
function useExpire(ms: number, paused: boolean, onExpire: () => void) {
  const left = useRef(ms)
  const expire = useRef(onExpire)
  useEffect(() => {
    expire.current = onExpire
  }, [onExpire])
  useEffect(() => {
    if (paused) return
    const start = Date.now()
    const timer = setTimeout(() => expire.current(), left.current)
    return () => {
      clearTimeout(timer)
      left.current -= Date.now() - start
    }
  }, [paused])
}

function ToastCard({ toast: t, paused, onDismiss }: { toast: Toast; paused: boolean; onDismiss: () => void }) {
  useExpire(t.action || t.tone === "error" ? DURATION.long : DURATION.plain, paused, onDismiss)
  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 24, scale: 0.96 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, scale: 0.96, transition: { duration: 0.15 } }}
      transition={{ type: "spring", stiffness: 420, damping: 32 }}
      className="pointer-events-auto flex w-full max-w-sm items-start gap-3 rounded-2xl border border-border bg-popover p-3.5 pr-2 shadow-lg"
      role="status"
    >
      <span className={cn("mt-0.5", t.tone === "error" ? "text-destructive" : "text-success")}>{t.tone === "error" ? <CircleAlertIcon className="size-5" /> : <CircleCheckIcon className="size-5" />}</span>
      <div className="min-w-0 flex-1">
        <p className="text-sm font-semibold">{t.title}</p>
        {t.description && <p className="mt-0.5 line-clamp-2 text-[13px] text-muted-foreground">{t.description}</p>}
      </div>
      {t.action && (
        <button
          type="button"
          onClick={() => {
            t.action?.run()
            onDismiss()
          }}
          className="press shrink-0 rounded-full px-3 py-1.5 text-sm font-semibold text-primary hover:bg-primary-soft"
        >
          {t.action.label}
        </button>
      )}
      <button type="button" aria-label="Fechar aviso" onClick={onDismiss} className="grid size-7 shrink-0 place-items-center rounded-full text-faint hover:bg-accent hover:text-foreground">
        <XIcon className="size-3.5" />
      </button>
    </motion.div>
  )
}

/** Bottom toasts, with an optional action. The time stops while the pointer or the focus is on them and while the tab is hidden. */
export function Toaster({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([])
  const [held, setHeld] = useState(false)
  const [hidden, setHidden] = useState(false)
  const hydrated = useHydrated()
  useEffect(() => {
    const onChange = () => setHidden(document.hidden)
    document.addEventListener("visibilitychange", onChange)
    return () => document.removeEventListener("visibilitychange", onChange)
  }, [])
  const dismiss = useCallback((id: number) => {
    setToasts((all) => all.filter((t) => t.id !== id))
    // The toast under the pointer or with the focus is gone, and no "leave" event comes from it.
    setHeld(false)
  }, [])
  const show = useCallback(
    (toast: ToastInput) => setToasts((all) => [...all.slice(-2), { ...toast, id: Date.now() + Math.random() }]),
    []
  )
  const value = useMemo(() => show, [show])

  return (
    <ToastContext.Provider value={value}>
      {children}
      {hydrated &&
        createPortal(
          <div
            aria-live="polite"
            onPointerEnter={(e) => e.pointerType === "mouse" && setHeld(true)}
            onPointerLeave={() => setHeld(false)}
            onFocus={() => setHeld(true)}
            onBlur={() => setHeld(false)}
            className="pointer-events-none fixed inset-x-0 bottom-4 z-[80] flex flex-col items-center gap-2 px-4 sm:right-6 sm:left-auto sm:items-end"
          >
            <AnimatePresence initial={false}>
              {toasts.map((t) => (
                <ToastCard key={t.id} toast={t} paused={held || hidden} onDismiss={() => dismiss(t.id)} />
              ))}
            </AnimatePresence>
          </div>,
          document.body
        )}
    </ToastContext.Provider>
  )
}

export const useToast = () => useContext(ToastContext)
