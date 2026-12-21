import { useState, type ReactNode } from "react"
import { Button } from "@/components/ui/button"
import { AppDialog } from "@/components/app/page"

/** Asks before an action with side effects; `onConfirm` may be async (the button shows the wait). */
export function ConfirmDialog({ open, onOpenChange, title, description, confirmLabel, cancelLabel = "Cancelar", destructive, onConfirm }: { open: boolean; onOpenChange: (v: boolean) => void; title: string; description: ReactNode; confirmLabel: string; cancelLabel?: string; destructive?: boolean; onConfirm: () => Promise<void> | void }) {
  const [pending, setPending] = useState(false)
  const close = () => !pending && onOpenChange(false)
  return (
    <AppDialog
      open={open}
      onClose={close}
      title={title}
      description={description}
      footer={
        <>
          <Button variant="outline" onClick={close} disabled={pending}>
            {cancelLabel}
          </Button>
          <Button
            variant={destructive ? "destructive" : "default"}
            loading={pending}
            onClick={async () => {
              setPending(true)
              try {
                await onConfirm()
              } finally {
                setPending(false)
              }
            }}
          >
            {confirmLabel}
          </Button>
        </>
      }
    >
      {null}
    </AppDialog>
  )
}
