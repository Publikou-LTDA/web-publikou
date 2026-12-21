import { useId, type ReactNode } from "react"
import { motion } from "motion/react"
import { RollingNumber } from "@/components/motion/rolling-number"
import { ClockIcon } from "lucide-react"
import { cn } from "cn"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Floaters } from "@/components/decor/floaters"
import { IlluBuilding, IlluSearch, IlluTarget } from "@/components/illustrations"
import { formatDeadline } from "@/lib/dates"
import { deadlineLabel } from "@/lib/format"
import { InternalError } from "@/lib/internal"
import { apiMessage } from "@/lib/messages"
import type { OpportunityStatus, RunStatus } from "@/types/api"
import { DialogShell } from "./dialog-shell"

/* Blocks of the approved prototype (Card, CardHead, Stat, Pill, Empty…), shared by every app page. */

export function PageHead({ title, description, children, pills }: { title: ReactNode; description?: ReactNode; children?: ReactNode; pills?: ReactNode }) {
  return (
    <div className="mb-8 space-y-3">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="min-w-0 space-y-2">
          <h1 className="font-heading text-[32px] leading-none font-semibold tracking-tight sm:text-[38px]">{title}</h1>
          {description && <p className="text-muted-foreground">{description}</p>}
        </div>
        {children && <div className="flex flex-wrap items-center gap-2">{children}</div>}
      </div>
      {pills && <div className="flex flex-wrap items-center gap-2">{pills}</div>}
    </div>
  )
}

export function Card({ className, children }: { className?: string; children: ReactNode }) {
  return <section className={cn("overflow-hidden rounded-[22px] border border-border bg-card shadow-xs", className)}>{children}</section>
}

export function CardHead({ title, description, action, band, className }: { title: ReactNode; description?: ReactNode; action?: ReactNode; band?: boolean; className?: string }) {
  return (
    <header className={cn("flex items-center justify-between gap-3 px-5 py-4", band && "border-b border-border bg-subtle", className)}>
      <div className="min-w-0 flex-1 space-y-0.5">
        <h3 className="font-heading text-[16px] leading-tight font-semibold">{title}</h3>
        {description && <p className="text-[13px] text-muted-foreground">{description}</p>}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </header>
  )
}

export function CardFoot({ className, children }: { className?: string; children: ReactNode }) {
  return <footer className={cn("flex flex-wrap items-center gap-2 border-t border-border bg-subtle px-5 py-3", className)}>{children}</footer>
}

/** Card with a banded header, body padding and optional footer. */
export function Panel({ title, description, action, children, footer, className, bodyClassName }: { title?: ReactNode; description?: ReactNode; action?: ReactNode; children: ReactNode; footer?: ReactNode; className?: string; bodyClassName?: string }) {
  return (
    <Card className={className}>
      {(title || action) && <CardHead band title={title} description={description} action={action} />}
      <div className={cn("p-5", bodyClassName)}>{children}</div>
      {footer && <CardFoot>{footer}</CardFoot>}
    </Card>
  )
}

export function IconDot({ icon, className, tone = "bg-primary-soft text-primary" }: { icon: ReactNode; className?: string; tone?: string }) {
  return <span className={cn("grid size-9 shrink-0 place-items-center rounded-full [&_svg]:size-4", tone, className)}>{icon}</span>
}

export function Avatar({ name, className, tone = "bg-primary-soft text-primary-ink" }: { name: string; className?: string; tone?: string }) {
  const ini = (name || "?")
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0])
    .join("")
    .toUpperCase()
  return <span className={cn("grid shrink-0 place-items-center rounded-full font-semibold", className ?? "size-8 text-xs", tone)}>{ini}</span>
}

export function Pill({ lead, children, sub }: { lead?: ReactNode; children: ReactNode; sub?: ReactNode }) {
  return (
    <span className="inline-flex items-center gap-2 rounded-full border border-border bg-background py-1 pr-3 pl-1 text-sm shadow-xs">
      {lead}
      <span className="font-medium">{children}</span>
      {sub && <span className="font-mono text-xs text-muted-foreground">{sub}</span>}
    </span>
  )
}

export function Stat({ icon, tone, label, value, foot }: { icon: ReactNode; tone?: string; label: ReactNode; value: ReactNode; foot: ReactNode }) {
  return (
    <Card className="flex flex-col">
      <div className="flex items-start justify-between gap-3 p-5">
        <div>
          <p className="text-sm text-muted-foreground">{label}</p>
          <div className="num mt-1 font-heading text-[32px] leading-none font-semibold">{value}</div>
        </div>
        <IconDot icon={icon} tone={tone} />
      </div>
      <div className="mt-auto border-t border-border bg-subtle px-5 py-2.5 text-xs text-muted-foreground">{foot}</div>
    </Card>
  )
}

export function Bar({ value, tone = "bg-primary", className }: { value: number; tone?: string; className?: string }) {
  return (
    <div className={cn("overflow-hidden rounded-full bg-muted", className ?? "h-2")}>
      <div className={cn("h-full origin-left rounded-full transition-transform duration-700 ease-[var(--ease-out-expo)]", tone)} style={{ transform: `scaleX(${Math.max(0, Math.min(1, value))})` }} />
    </div>
  )
}

export function Dot({ className, pulse }: { className: string; pulse?: boolean }) {
  return <span className={cn("relative inline-flex size-2 shrink-0 rounded-full", className)}>{pulse && <span className={cn("absolute inset-0 animate-ping rounded-full opacity-60", className)} />}</span>
}

export function Kbd({ children }: { children: ReactNode }) {
  return <kbd className="inline-flex h-5 min-w-5 items-center justify-center rounded border border-border bg-subtle px-1 font-mono text-[11px] text-muted-foreground">{children}</kbd>
}

export function KV({ k, v, mono, className }: { k: ReactNode; v: ReactNode; mono?: boolean; className?: string }) {
  return (
    <div className={className}>
      <p className="text-xs text-muted-foreground">{k}</p>
      <p className={cn("num mt-0.5 font-medium", mono && "font-mono text-[13px]")}>{v}</p>
    </div>
  )
}

/** Underlined tabs with a sliding bar (LineTabs). */
export function LineTabs<T extends string>({ value, onChange, items }: { value: T; onChange: (v: T) => void; items: { value: T; label: ReactNode; icon?: ReactNode; count?: number }[] }) {
  const id = useId()
  return (
    <div className="flex gap-6 overflow-x-auto border-b border-border" role="tablist">
      {items.map((it) => {
        const on = it.value === value
        return (
          <button key={it.value} type="button" role="tab" aria-selected={on} onClick={() => onChange(it.value)} className={cn("relative inline-flex shrink-0 items-center gap-1.5 pt-1 pb-3 text-sm font-medium transition-colors [&_svg]:size-4", on ? "text-foreground" : "text-muted-foreground hover:text-foreground")}>
            {it.icon}
            {it.label}
            {it.count != null && <RollingNumber value={it.count} className="rounded-full bg-muted px-1.5 text-xs text-muted-foreground" />}
            {on && <motion.span layoutId={id} className="absolute inset-x-0 -bottom-px h-0.5 rounded-full bg-primary" />}
          </button>
        )
      })}
    </div>
  )
}

const RUN: Record<RunStatus | "stopping", [string, string]> = {
  running: ["bg-primary", "Em andamento"],
  stopping: ["bg-warning", "Parando…"],
  success: ["bg-success", "Concluída"],
  failed: ["bg-destructive", "Falhou"],
  stopped: ["bg-faint", "Parada"],
}

export function RunBadge({ status }: { status: RunStatus | "stopping" }) {
  const [dot, label] = RUN[status]
  return (
    <Badge variant="outline" dot={dot}>
      {label}
    </Badge>
  )
}

/** With `closesAt`, the last two days also show the time: "Encerra hoje às 08:00". */
export function DeadlineBadge({ days, closesAt }: { days: number; closesAt?: string }) {
  if (days < 0) return <Badge variant="secondary">Encerrada</Badge>
  return (
    <Badge variant={days <= 3 ? "warning" : "outline"}>
      <ClockIcon /> {closesAt && days <= 1 ? `Encerra ${formatDeadline(closesAt, days)}` : deadlineLabel(days)}
    </Badge>
  )
}

/** "Nova" pulses; the answers come from the PATCH status. */
export function StatusBadge({ status, label }: { status: OpportunityStatus | null; label?: string }) {
  if (status === "interested")
    return (
      <Badge variant="success" dot="bg-success">
        Me interessa
      </Badge>
    )
  if (status === "discarded") return <Badge variant="secondary">Não é pra mim</Badge>
  if (status === "sent") return <Badge variant="blue">Avisada por e-mail</Badge>
  return (
    <span className="inline-flex items-center gap-1.5 text-xs font-semibold whitespace-nowrap text-primary">
      <span className="relative flex size-2">
        <span className="absolute inset-0 animate-ping rounded-full bg-primary opacity-40" />
        <span className="relative size-2 rounded-full bg-primary" />
      </span>
      {label ?? "Nova"}
    </span>
  )
}

/** Empty state with an animated illustration and floating shapes. */
export function Empty({ illustration = "search", title, children, action }: { illustration?: "search" | "building" | "target"; icon?: ReactNode; title: string; children?: ReactNode; action?: ReactNode }) {
  const Il = illustration === "building" ? IlluBuilding : illustration === "target" ? IlluTarget : IlluSearch
  return (
    <div className="relative flex flex-col items-center justify-center gap-3 overflow-hidden rounded-[24px] border border-dashed border-border bg-subtle px-6 py-10 text-center">
      <Floaters
        items={[
          { shape: "square", className: "left-[8%] top-6 size-8", motion: "spin", duration: 16 },
          { shape: "dots", className: "right-[8%] bottom-6 size-14", motion: "bob" },
          { shape: "plus", className: "right-[14%] top-8 size-4", tone: "mid", motion: "sway" },
        ]}
      />
      <Il className="relative h-32 w-48" />
      <div className="relative max-w-sm space-y-1.5">
        <h3 className="font-heading text-lg font-semibold">{title}</h3>
        {children && <div className="text-sm text-muted-foreground">{children}</div>}
      </div>
      {action && <div className="relative mt-1 flex flex-wrap justify-center gap-2">{action}</div>}
    </div>
  )
}

/** Loading error with "try again"; 403 and 404 get their own wording. */
export function LoadError({ error, onRetry }: { error: unknown; onRetry?: () => void }) {
  const status = error instanceof InternalError ? error.status : 0
  if (status === 403) return <Empty title="Sem acesso">Esta página não está disponível para a sua conta.</Empty>
  if (status === 404)
    return (
      <Empty illustration="target" title="Não encontrado">
        Pode ter sido removido ou o endereço está errado.
      </Empty>
    )
  return (
    <Empty
      title="Não conseguimos carregar"
      action={
        onRetry && (
          <Button variant="outline" onClick={onRetry}>
            Tentar de novo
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

/** The prototype's dialog: rounded card, title, description, close, scrolling body and a banded footer. */
export function AppDialog({
  open,
  onClose,
  title,
  description,
  footer,
  size = "sm",
  raw,
  label,
  children,
}: {
  open: boolean
  onClose: () => void
  title?: ReactNode
  description?: ReactNode
  footer?: ReactNode
  size?: "sm" | "md" | "lg" | "xl"
  /** Full control of the content (header and footer included). */
  raw?: boolean
  label?: string
  children: ReactNode
}) {
  return (
    <DialogShell open={open} onClose={onClose} size={size} label={label ?? (typeof title === "string" ? title : undefined)}>
      {raw ? (
        children
      ) : (
        <>
          <div className="flex items-start gap-3 px-5 pt-5 pb-3 sm:px-6">
            <div className="flex-1 space-y-1">
              <h2 className="font-heading text-lg font-semibold">{title}</h2>
              {description && <p className="text-sm text-muted-foreground">{description}</p>}
            </div>
            <CloseButton onClose={onClose} />
          </div>
          <div className="overflow-y-auto px-5 pb-5 sm:px-6">{children}</div>
          {footer && <div className="flex flex-wrap justify-end gap-2 border-t border-border bg-subtle px-5 py-3 sm:px-6">{footer}</div>}
        </>
      )}
    </DialogShell>
  )
}

export function CloseButton({ onClose }: { onClose: () => void }) {
  return (
    <Button variant="ghost" size="icon-sm" aria-label="Fechar" onClick={onClose}>
      <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
        <path d="M18 6 6 18M6 6l12 12" />
      </svg>
    </Button>
  )
}

