"use client"

import { useState, type MouseEvent, type ReactNode } from "react"
import { motion } from "motion/react"
import { ArrowRightIcon, CheckIcon, ClockIcon, ExternalLinkIcon, HeartIcon, LandmarkIcon, LayersIcon, MailIcon, MapPinIcon, ShieldCheckIcon, ThumbsDownIcon, Undo2Icon, WalletIcon } from "lucide-react"
import { cn } from "cn"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { NewBadge } from "@/components/opportunity/badges"
import { CompatRing } from "@/components/opportunity/compat-ring"
import { compatibilityLabel, formatMoney, MODALITY_LABEL } from "@/lib/format"
import type { Opportunity } from "@/types/api"
import { benefitsOf, daysOf, dueText, percentOf, plural, reasonsOf } from "./utils"

export function StatusBadge({ o }: { o: Opportunity }) {
  const closed = daysOf(o) < 0
  if (o.status === "interested")
    return (
      <Badge variant="success">
        <HeartIcon className="fill-current" /> Me interessa
      </Badge>
    )
  if (o.status === "discarded") return <Badge variant="secondary">Descartada</Badge>
  if (closed) return <Badge variant="secondary">Encerrada</Badge>
  if (o.status === "sent")
    return (
      <Badge variant="outline">
        <MailIcon /> Avisada por e-mail
      </Badge>
    )
  return <NewBadge />
}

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
  const reasons = reasonsOf(o)
  const benefit = benefitsOf(o)[0]
  const [pop, setPop] = useState(0)
  const stop = (fn: () => void) => (e: MouseEvent) => {
    e.stopPropagation()
    fn()
  }
  const facts: [ReactNode, string, string, boolean][] = [
    [<WalletIcon key="w" />, "Valor estimado", formatMoney(o.estimated_value), false],
    [<ClockIcon key="c" />, "Prazo da proposta", dueText(days), urgent],
    [<MapPinIcon key="m" />, "Local", `${o.city_name}/${o.state_code}`, false],
    [<LayersIcon key="l" />, "Itens compatíveis", plural(o.matched_item_count ?? o.items.length, "item", "itens"), false],
  ]

  return (
    <article
      onClick={onOpen}
      className={cn(
        "group relative cursor-pointer overflow-hidden rounded-[26px] border bg-card shadow-xs transition-[transform,box-shadow,border-color] duration-200 hover:-translate-y-0.5 hover:shadow-lg",
        o.status === "interested" ? "border-success-line" : "border-border hover:border-primary-line",
        o.status === "discarded" && "opacity-70"
      )}
    >
      <div className="flex gap-5 p-5 sm:p-6">
        <div className="hidden w-[76px] shrink-0 flex-col items-center gap-1.5 sm:flex">
          <CompatRing percent={pct} size={66} />
          <span className="text-center text-[11px] leading-tight font-semibold text-primary-ink">{compatibilityLabel(pct)}</span>
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="sm:hidden">
              <Badge>{pct}%</Badge>
            </span>
            <StatusBadge o={o} />
            <span className="rounded-full bg-muted px-2.5 py-0.5 text-xs font-medium text-muted-foreground">{MODALITY_LABEL[o.modality]}</span>
            {benefit && (
              <span className="inline-flex items-center gap-1 rounded-full bg-primary-soft px-2.5 py-0.5 text-xs font-medium text-primary-ink">
                <ShieldCheckIcon className="size-3" /> {benefit}
              </span>
            )}
          </div>
          <h3 className="mt-2.5 font-heading text-[19px] leading-snug font-semibold transition-colors group-hover:text-primary-ink">{o.procurement_object ?? o.description}</h3>
          <p className="mt-1 flex items-center gap-1.5 truncate text-sm text-muted-foreground">
            <LandmarkIcon className="size-3.5 shrink-0" />
            <span className="truncate">
              {o.buyer_name} · {o.buyer_unit_name}
            </span>
          </p>
          <div className="mt-3 flex flex-wrap items-center gap-1.5">
            {reasons.slice(0, 2).map((r) => (
              <span key={r} className="inline-flex max-w-full items-center gap-1.5 rounded-full border border-success-line bg-success-soft px-2.5 py-1 text-xs font-medium text-success">
                <CheckIcon className="size-3 shrink-0" strokeWidth={3} />
                <span className="truncate">{r}</span>
              </span>
            ))}
            {reasons.length > 2 && <span className="text-xs font-medium text-muted-foreground">+{reasons.length - 2}</span>}
          </div>
        </div>
      </div>
      <div className="grid grid-cols-2 border-t border-border bg-subtle sm:grid-cols-4">
        {facts.map(([icon, label, value, warn], k) => (
          <div key={label} className={cn("flex items-center gap-2.5 px-5 py-3", k % 2 === 0 && "border-r border-border", k === 1 && "sm:border-r", k < 2 && "border-b border-border sm:border-b-0")}>
            <span className={cn("grid size-8 shrink-0 place-items-center rounded-full [&_svg]:size-3.5", warn ? "bg-warning-soft text-warning" : "bg-background text-primary ring-1 ring-border")}>{icon}</span>
            <div className="min-w-0">
              <p className="text-[11px] text-muted-foreground">{label}</p>
              <p className={cn("num truncate text-sm font-semibold", warn && "text-warning")}>{value}</p>
            </div>
          </div>
        ))}
      </div>
      <div className="flex flex-wrap items-center gap-2 border-t border-border px-5 py-3.5 sm:px-6">
        <span className="inline-flex items-center gap-1 text-sm font-semibold text-muted-foreground transition-colors group-hover:text-primary">
          Ver detalhes <ArrowRightIcon className="size-4 transition-transform group-hover:translate-x-1" />
        </span>
        <span className="flex-1" />
        {o.status === "interested" ? (
          <>
            <motion.span initial={{ opacity: 0, scale: 0.85 }} animate={{ opacity: 1, scale: 1 }} transition={{ type: "spring", stiffness: 420, damping: 24 }} className="inline-flex h-10 items-center gap-2 rounded-full bg-success pr-4 pl-1.5 text-sm font-semibold text-success-foreground shadow-sm">
              <motion.span initial={{ scale: 0, rotate: -30 }} animate={{ scale: 1, rotate: 0 }} transition={{ delay: 0.1, type: "spring", stiffness: 500, damping: 16 }} className="grid size-7 place-items-center rounded-full bg-white/25">
                <HeartIcon className="size-3.5 fill-current" />
              </motion.span>
              Interesse marcado
            </motion.span>
            <Button variant="ghost" size="icon" aria-label="Desfazer interesse" title="Desfazer" onClick={stop(onUndo)} disabled={busy}>
              <Undo2Icon />
            </Button>
            {o.origin_url && (
              <Button onClick={stop(onParticipate)}>
                Quero participar <ExternalLinkIcon />
              </Button>
            )}
          </>
        ) : o.status === "discarded" ? (
          <Button variant="outline" onClick={stop(onUndo)} disabled={busy}>
            <Undo2Icon /> Trazer de volta
          </Button>
        ) : (
          <>
            <Button variant="outline" onClick={stop(onDiscard)} disabled={busy}>
              <ThumbsDownIcon /> Não é pra mim
            </Button>
            <Button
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
