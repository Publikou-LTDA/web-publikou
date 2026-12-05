"use client"

import type { ReactNode } from "react"
import { motion } from "motion/react"
import { ExternalLinkIcon, HeartIcon, ShieldCheckIcon, ThumbsDownIcon, Undo2Icon } from "lucide-react"
import { cn } from "cn"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Dialog, DialogDescription, DialogTitle, SheetContent } from "@/components/ui/dialog"
import { Floaters } from "@/components/decor/floaters"
import { EASE_OUT } from "@/components/motion/reveal"
import { formatDateTime } from "@/lib/dates"
import { BENEFIT_LABEL, compatibilityLabel, formatMoney, MODALITY_LABEL, scoreToPercent } from "@/lib/format"
import type { Opportunity } from "@/types/api"
import { StatusBadge } from "./opp-card"
import { benefitsOf, daysOf, dueText, percentOf } from "./utils"

function Fact({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="rounded-2xl bg-subtle px-4 py-3 ring-1 ring-border">
      <p className="text-xs text-muted-foreground">{label}</p>
      <div className="num mt-0.5 font-semibold">{children}</div>
    </div>
  )
}

const quantity = new Intl.NumberFormat("pt-BR", { maximumFractionDigits: 2 })

/** Side panel with every matched item (GET /internal/opportunity/:id has the same shape as the list). */
export function OppDetail({
  o,
  open,
  onOpenChange,
  onStatus,
  onParticipate,
  busy,
}: {
  o: Opportunity | null
  open: boolean
  onOpenChange: (v: boolean) => void
  onStatus: (status: "interested" | "discarded" | null) => void
  onParticipate: () => void
  busy?: boolean
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <SheetContent className="w-[min(96vw,600px)] p-0">
        {o && (
          <>
            <div className="relative overflow-hidden bg-brand px-6 pt-10 pb-6 text-white">
              <Floaters
                items={[
                  { shape: "square", className: "right-14 top-6 size-10", tone: "white", motion: "spin", duration: 16 },
                  { shape: "circle", className: "-right-10 -bottom-12 size-36", tone: "white", motion: "pulse" },
                  { shape: "plus", className: "right-28 bottom-6 size-4", tone: "white", motion: "sway" },
                ]}
              />
              <div className="relative flex items-center gap-5">
                <div className="relative grid size-[92px] shrink-0 place-items-center">
                  <svg width="92" height="92" className="-rotate-90">
                    <circle cx="46" cy="46" r="39" fill="none" stroke="rgba(255,255,255,.22)" strokeWidth="9" />
                    <motion.circle cx="46" cy="46" r="39" fill="none" stroke="#fff" strokeWidth="9" strokeLinecap="round" pathLength={100} initial={{ strokeDasharray: "0 100" }} animate={{ strokeDasharray: `${percentOf(o)} 100` }} transition={{ duration: 0.9, ease: EASE_OUT }} />
                  </svg>
                  <span className="num absolute font-heading text-3xl font-semibold">{percentOf(o)}</span>
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-medium text-white/80">{compatibilityLabel(percentOf(o))}</p>
                  <DialogTitle className="mt-0.5 text-xl leading-snug text-white">{o.procurement_object ?? o.description}</DialogTitle>
                  <DialogDescription className="mt-1 text-sm text-white/80">
                    {o.buyer_name} · {o.city_name}/{o.state_code}
                  </DialogDescription>
                </div>
              </div>
            </div>

            <div className="flex-1 space-y-6 p-6">
              <div className="flex flex-wrap items-center gap-2">
                <StatusBadge o={o} />
                <Badge variant={daysOf(o) >= 0 && daysOf(o) <= 3 ? "warning" : "outline"}>{dueText(daysOf(o))}</Badge>
                <Badge variant="secondary">{MODALITY_LABEL[o.modality]}</Badge>
                {benefitsOf(o).map((b) => (
                  <Badge key={b} variant="blue">
                    <ShieldCheckIcon /> {b}
                  </Badge>
                ))}
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <Fact label="Valor estimado">{formatMoney(o.estimated_value)}</Fact>
                <Fact label="Propostas até">{formatDateTime(o.proposal_closes_at)}</Fact>
                <Fact label="Órgão">
                  <span className="line-clamp-2 font-medium">{o.buyer_name}</span>
                </Fact>
                <Fact label="Unidade compradora">
                  <span className="line-clamp-2 font-medium">{o.buyer_unit_name}</span>
                </Fact>
              </div>

              <section>
                <h3 className="text-sm font-semibold">Por que combina</h3>
                <p className="mt-1 text-sm text-muted-foreground">{o.description}</p>
              </section>

              <section className="space-y-2.5">
                <h3 className="text-sm font-semibold">Itens compatíveis ({o.items.length})</h3>
                {o.items.map((item, i) => (
                  <motion.div key={item.id_procurement_item} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 * i, duration: 0.3, ease: EASE_OUT }} className="rounded-2xl border border-border p-4">
                    <div className="flex items-start gap-3">
                      <span className="num grid h-7 min-w-11 shrink-0 place-items-center rounded-full bg-primary-soft px-2 text-xs font-bold text-primary-ink">{scoreToPercent(item.score)}%</span>
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-semibold">{item.description ?? "Item sem descrição"}</p>
                        <p className="mt-1 text-xs text-muted-foreground">{item.reason}</p>
                        <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs">
                          {item.quantity != null && (
                            <span>
                              <span className="text-muted-foreground">Quantidade </span>
                              <span className="num font-semibold">
                                {quantity.format(item.quantity)} {item.unit_of_measurement ?? ""}
                              </span>
                            </span>
                          )}
                          <span>
                            <span className="text-muted-foreground">Valor </span>
                            <span className="num font-semibold">{formatMoney(item.total_value)}</span>
                          </span>
                          {item.benefit_type && item.benefit_type !== "no_benefit" && item.benefit_type !== "not_applicable" && <span className="font-medium text-primary-ink">{BENEFIT_LABEL[item.benefit_type]}</span>}
                        </div>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </section>

              <p className="font-mono text-[11px] text-faint">PNCP {o.external_id_procurement}</p>
            </div>

            <div className={cn("sticky bottom-0 flex flex-wrap items-center gap-2 border-t border-border bg-background/95 p-4 backdrop-blur-sm")}>
              {o.status === "interested" ? (
                <Button variant="ghost" onClick={() => onStatus(null)} disabled={busy}>
                  <Undo2Icon /> Desfazer interesse
                </Button>
              ) : o.status === "discarded" ? (
                <Button variant="outline" onClick={() => onStatus(null)} disabled={busy}>
                  <Undo2Icon /> Trazer de volta
                </Button>
              ) : (
                <>
                  <Button variant="outline" onClick={() => onStatus("discarded")} disabled={busy}>
                    <ThumbsDownIcon /> Não é pra mim
                  </Button>
                  <Button variant="secondary" onClick={() => onStatus("interested")} disabled={busy}>
                    <HeartIcon /> Me interessa
                  </Button>
                </>
              )}
              <span className="flex-1" />
              {o.origin_url ? (
                <Button onClick={onParticipate} disabled={busy}>
                  Quero participar <ExternalLinkIcon />
                </Button>
              ) : (
                <span className="text-xs text-muted-foreground">Sem link do portal de origem</span>
              )}
            </div>
          </>
        )}
      </SheetContent>
    </Dialog>
  )
}
