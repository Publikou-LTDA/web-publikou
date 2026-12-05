"use client"

import type { ReactNode } from "react"
import { motion } from "motion/react"
import { RotateCwIcon, SearchXIcon, ShieldOffIcon } from "lucide-react"
import { cn } from "cn"
import { Button } from "@/components/ui/button"
import { EASE_OUT } from "@/components/motion/reveal"
import { InternalError } from "@/lib/internal"
import { apiMessage } from "@/lib/messages"

/** Title, description and actions at the top of an app page. */
export function PageHead({ title, description, children, eyebrow }: { title: ReactNode; description?: ReactNode; children?: ReactNode; eyebrow?: ReactNode }) {
  return (
    <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
      <div className="min-w-0 space-y-2">
        {eyebrow && <div className="text-sm font-semibold text-primary">{eyebrow}</div>}
        <h1 className="font-heading text-[30px] leading-none font-semibold tracking-tight sm:text-[36px]">{title}</h1>
        {description && <p className="text-muted-foreground">{description}</p>}
      </div>
      {children && <div className="flex flex-wrap items-center gap-2">{children}</div>}
    </div>
  )
}

/** Bordered card with optional header and footer bands. */
export function Panel({ title, description, action, children, footer, className, bodyClassName }: { title?: ReactNode; description?: ReactNode; action?: ReactNode; children: ReactNode; footer?: ReactNode; className?: string; bodyClassName?: string }) {
  return (
    <section className={cn("overflow-hidden rounded-[22px] border border-border bg-card shadow-xs", className)}>
      {(title || action) && (
        <header className="flex items-center justify-between gap-3 border-b border-border bg-subtle px-5 py-3.5">
          <div className="min-w-0 space-y-0.5">
            {title && <h2 className="font-heading text-base leading-tight font-semibold">{title}</h2>}
            {description && <p className="text-[13px] text-muted-foreground">{description}</p>}
          </div>
          {action}
        </header>
      )}
      <div className={cn("p-5", bodyClassName)}>{children}</div>
      {footer && <footer className="flex flex-wrap items-center gap-2 border-t border-border bg-subtle px-5 py-3">{footer}</footer>}
    </section>
  )
}

/** Empty state with an icon, a sentence and the next step. */
export function Empty({ icon, title, children, action }: { icon: ReactNode; title: string; children?: ReactNode; action?: ReactNode }) {
  return (
    <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, ease: EASE_OUT }} className="flex flex-col items-center rounded-[26px] border border-dashed border-border bg-card px-6 py-14 text-center">
      <span className="grid size-14 place-items-center rounded-full bg-primary-soft text-primary [&_svg]:size-6">{icon}</span>
      <h2 className="mt-5 font-heading text-xl font-semibold">{title}</h2>
      {children && <div className="mt-2 max-w-md text-muted-foreground">{children}</div>}
      {action && <div className="mt-6 flex flex-wrap justify-center gap-2">{action}</div>}
    </motion.div>
  )
}

/** Loading error with "try again"; 403 and 404 get their own wording. */
export function LoadError({ error, onRetry }: { error: unknown; onRetry?: () => void }) {
  const status = error instanceof InternalError ? error.status : 0
  if (status === 403) return <Empty icon={<ShieldOffIcon />} title="Sem acesso">Esta página não está disponível para a sua conta.</Empty>
  if (status === 404) return <Empty icon={<SearchXIcon />} title="Não encontrado">Pode ter sido removido ou o endereço está errado.</Empty>
  return (
    <Empty
      icon={<RotateCwIcon />}
      title="Não conseguimos carregar"
      action={
        onRetry && (
          <Button variant="outline" onClick={onRetry}>
            <RotateCwIcon /> Tentar de novo
          </Button>
        )
      }
    >
      {apiMessage(error instanceof InternalError ? error.code : "network")}
    </Empty>
  )
}

export function Skeleton({ className }: { className?: string }) {
  return <div aria-hidden className={cn("shimmer rounded-2xl", className)} />
}
