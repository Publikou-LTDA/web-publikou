import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from "react"
import { createPortal } from "react-dom"
import { AnimatePresence, motion } from "motion/react"
import { CircleAlertIcon, CircleCheckIcon, XIcon } from "lucide-react"
import { cn } from "cn"
import { useHydrated } from "@/hooks/use-hydrated"

type Toast = { id: number; title: string; description?: string; tone?: "success" | "error"; action?: { label: string; run: () => void } }
type ToastInput = Omit<Toast, "id">

const ToastContext = createContext<(toast: ToastInput) => void>(() => {})

/** Bottom toasts (5 s), with an optional action such as "Desfazer". */
export function Toaster({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([])
  const hydrated = useHydrated()
  const dismiss = useCallback((id: number) => setToasts((all) => all.filter((t) => t.id !== id)), [])
  const show = useCallback(
    (toast: ToastInput) => {
      const id = Date.now() + Math.random()
      setToasts((all) => [...all.slice(-2), { ...toast, id }])
      setTimeout(() => dismiss(id), 5000)
    },
    [dismiss]
  )
  const value = useMemo(() => show, [show])

  return (
    <ToastContext.Provider value={value}>
      {children}
      {hydrated &&
        createPortal(
          <div aria-live="polite" className="pointer-events-none fixed inset-x-0 bottom-4 z-[80] flex flex-col items-center gap-2 px-4 sm:right-6 sm:left-auto sm:items-end">
            <AnimatePresence initial={false}>
              {toasts.map((t) => (
                <motion.div
                  key={t.id}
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
                        dismiss(t.id)
                      }}
                      className="press shrink-0 rounded-full px-3 py-1.5 text-sm font-semibold text-primary hover:bg-primary-soft"
                    >
                      {t.action.label}
                    </button>
                  )}
                  <button type="button" aria-label="Fechar aviso" onClick={() => dismiss(t.id)} className="grid size-7 shrink-0 place-items-center rounded-full text-faint hover:bg-accent hover:text-foreground">
                    <XIcon className="size-3.5" />
                  </button>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>,
          document.body
        )}
    </ToastContext.Provider>
  )
}

export const useToast = () => useContext(ToastContext)
