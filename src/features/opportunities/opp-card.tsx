import { useState, type MouseEvent, type ReactNode } from "react"
import { motion } from "motion/react"
import { ArrowRightIcon, CheckIcon, ClockIcon, ExternalLinkIcon, HeartIcon, LandmarkIcon, LayersIcon, MapPinIcon, ShieldCheckIcon, ThumbsDownIcon, Undo2Icon, WalletIcon } from "lucide-react"
import { cn } from "cn"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { StatusBadge } from "@/components/app/page"
import { compatTone, CompatRing } from "@/components/opportunity/compat-ring"
import { formatDeadline } from "@/lib/dates"
import { compatibilityLabel, formatMoney, MODALITY_LABEL } from "@/lib/format"
import type { Opportunity } from "@/types/api"
import { benefitsOf, closedLabel, daysOf, objectOf, percentOf, plural, reasonsOf, showsStatus } from "./utils"
import { OriginLink } from "./origin-link"
import { procurementUrl } from "@/lib/procurement-url"

const capital = (text: string) => text.charAt(0).toUpperCase() + text.slice(1)

type Actions = {
  onOpen: () => void
  onInterested: () => void
  onDiscard: () => void
  onUndo: () => void
  onParticipate: () => void
  busy?: boolean
}

/** One opportunity: score, object, buyer, reasons, facts and the answer buttons (PATCH .../opportunity/:id). */
export function OppCard({ o, onOpen, onInterested, onDiscard, onUndo, onParticipate, busy }: { o: Opportunity } & Actions) {
  const pct = percentOf(o)
  const days = daysOf(o)
  const urgent = days >= 0 && days <= 3
  const closed = closedLabel(o)
  const benefit = benefitsOf(o)[0]
  // The ME/EPP benefit already has its own badge above the title.
  const reasons = reasonsOf(o).filter((r) => !benefit || !r.endsWith("ME/EPP"))
  const [pop, setPop] = useState(0)
  const stop = (fn: () => void) => (e: MouseEvent) => {
    e.stopPropagation()
    fn()
  }
  const facts: [ReactNode, string, string, boolean][] = [
    [<WalletIcon key="w" />, "Valor estimado", formatMoney(o.estimated_value), false],
    [<ClockIcon key="c" />, days > 1 ? `Prazo · em ${days} dias` : "Prazo da proposta", closed ?? capital(formatDeadline(o.proposal_closes_at, days)), urgent],
    [<MapPinIcon key="m" />, "Local", `${o.city_name}/${o.state_code}`, false],
    [<LayersIcon key="l" />, "Itens compatíveis", plural(o.matched_item_count ?? o.items.length, "item", "itens"), false],
  ]

  return (
    <article
      onClick={onOpen}
      className={cn(
        "group relative cursor-pointer overflow-hidden rounded-[26px] border transition-[transform,box-shadow,border-color] duration-200 hover:-translate-y-0.5 hover:shadow-lg",
        // Marked "Me interessa": a green outline, so the state reads from across the list.
        o.status === "interested" ? "border-success" : "border-border hover:border-primary-line",
        // Discarded: flat on the page with a quiet title. Fading the whole card made its text hard to read.
        o.status === "discarded" ? "bg-panel" : "bg-card shadow-xs"
      )}
    >
      <div className="flex gap-5 p-4 sm:p-6">
        <div className="hidden w-[76px] shrink-0 flex-col items-center gap-1.5 sm:flex">
          <CompatRing percent={pct} size={66} />
          <span className={cn("text-center text-[11px] leading-tight font-semibold", compatTone(pct))}>{compatibilityLabel(pct)}</span>
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="sm:hidden">
              <Badge variant={pct >= 85 ? "default" : pct >= 65 ? "blue" : "secondary"}>{pct}%</Badge>
            </span>
            {showsStatus(o) && <StatusBadge status={o.status} />}
            {closed && <Badge variant={closed === "Encerrada" ? "secondary" : "destructive"}>{closed}</Badge>}
            <span className="rounded-full bg-muted px-2.5 py-0.5 text-xs font-medium text-muted-foreground">{MODALITY_LABEL[o.modality]}</span>
            {benefit && (
              <span className="inline-flex items-center gap-1 rounded-full bg-primary-soft px-2.5 py-0.5 text-xs font-medium text-primary-ink">
                <ShieldCheckIcon className="size-3" /> {benefit}
              </span>
            )}
          </div>
          <h3 className={cn("mt-2.5 font-heading text-[19px] leading-snug font-semibold transition-colors group-hover:text-primary-ink", o.status === "discarded" && "text-muted-foreground")}>
            {/* A button, so the keyboard opens the details too; the click goes up to the card. */}
            <button type="button" className="line-clamp-3 rounded-md text-left outline-none focus-visible:ring-3 focus-visible:ring-ring/70">
              {objectOf(o)}
            </button>
          </h3>
          <p className="mt-1 flex items-center gap-1.5 truncate text-sm text-muted-foreground">
            <LandmarkIcon className="size-3.5 shrink-0" />
            <span className="truncate">
              {o.buyer_name} · {o.buyer_unit_name}
            </span>
          </p>
          <div className="mt-3 flex flex-wrap items-center gap-1.5">
            {reasons.slice(0, 3).map((r) => (
              <span key={r} className="inline-flex max-w-full items-center gap-1.5 rounded-full bg-muted px-2.5 py-1 text-xs font-medium">
                <CheckIcon className="size-3 shrink-0 text-success" strokeWidth={3} />
                <span className="truncate">{r}</span>
              </span>
            ))}
            {reasons.length > 3 && <span className="text-xs font-medium text-muted-foreground">+{reasons.length - 3}</span>}
          </div>
        </div>
      </div>
      <div className="grid grid-cols-2 border-t border-border bg-subtle sm:grid-cols-4">
        {facts.map(([icon, label, value, warn], k) => (
          <div key={label} className={cn("flex min-w-0 items-center gap-2.5 px-4 py-3 sm:px-5", k % 2 === 0 && "border-r border-border", k === 1 && "sm:border-r", k < 2 && "border-b border-border sm:border-b-0")}>
            <span className={cn("hidden size-8 shrink-0 place-items-center rounded-full sm:grid [&_svg]:size-3.5", warn ? "bg-warning-soft text-warning" : "bg-muted text-muted-foreground")}>{icon}</span>
            <div className="min-w-0">
              <p className="text-[11px] text-muted-foreground">{label}</p>
              <p className={cn("num truncate text-sm font-semibold", warn && "text-warning")}>{value}</p>
            </div>
          </div>
        ))}
      </div>
      <div className="flex flex-wrap items-center gap-2 border-t border-border px-4 py-3 sm:px-6 sm:py-3.5">
        <span className="hidden items-center gap-1 text-sm font-semibold sm:inline-flex text-muted-foreground transition-colors group-hover:text-primary">
          Ver detalhes <ArrowRightIcon className="size-4 transition-transform group-hover:translate-x-1" />
        </span>
        <span className="hidden flex-1 sm:block" />
        {o.status === "interested" ? (
          <>
            <motion.span initial={{ opacity: 0, scale: 0.85 }} animate={{ opacity: 1, scale: 1 }} transition={{ type: "spring", stiffness: 420, damping: 24 }} className="inline-flex h-10 items-center gap-2 rounded-full border border-success-line bg-success-soft pr-4 pl-1.5 text-sm font-semibold text-success">
              <motion.span initial={{ scale: 0, rotate: -30 }} animate={{ scale: 1, rotate: 0 }} transition={{ delay: 0.1, type: "spring", stiffness: 500, damping: 16 }} className="grid size-7 place-items-center rounded-full bg-success text-success-foreground">
                <HeartIcon className="size-3.5 fill-current" />
              </motion.span>
              Interesse marcado
            </motion.span>
            <Button variant="ghost" size="icon" aria-label="Desfazer interesse" title="Desfazer" onClick={stop(onUndo)} disabled={busy}>
              <Undo2Icon />
            </Button>
            <OriginLink o={o} className="w-full sm:w-auto" />
            {procurementUrl(o) && (
              <Button className="w-full sm:w-auto" onClick={stop(onParticipate)}>
                {closed ? "Ver no PNCP" : "Quero participar"} <ExternalLinkIcon />
              </Button>
            )}
          </>
        ) : o.status === "discarded" ? (
          <Button variant="outline" className="flex-1 sm:flex-none" onClick={stop(onUndo)} disabled={busy}>
            <Undo2Icon /> Trazer de volta
          </Button>
        ) : (
          <>
            <Button variant="outline" className="flex-1 sm:flex-none" onClick={stop(onDiscard)} disabled={busy}>
              <ThumbsDownIcon /> Não é pra mim
            </Button>
            {/* Soft, not filled: with a filled button in each card of the list, none of them stood out. */}
            <Button
              variant="secondary"
              className="flex-1 sm:flex-none"
              onClick={stop(() => {
                setPop((p) => p + 1)
                setTimeout(onInterested, 160)
              })}
              disabled={busy}
            >
              <motion.span key={pop} initial={pop ? { scale: 0.4 } : false} animate={{ scale: [null, 1.35, 1] }} transition={{ duration: 0.35 }} className="grid place-items-center">
                <HeartIcon />
              </motion.span>
              Me interessa
            </Button>
          </>
        )}
      </div>
    </article>
  )
}
