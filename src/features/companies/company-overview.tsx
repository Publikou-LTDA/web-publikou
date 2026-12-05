"use client"

import Link from "next/link"
import type { ReactNode } from "react"
import { motion } from "motion/react"
import { ArrowRightIcon, ClockIcon, MapPinIcon, PackageIcon, SearchIcon, TagIcon, TargetIcon, ZapIcon } from "lucide-react"
import { buttonVariants } from "@/components/ui/button"
import { Empty, Panel, Skeleton } from "@/components/app/page"
import { EASE_OUT } from "@/components/motion/reveal"
import { CompatRing } from "@/components/opportunity/compat-ring"
import { useUsage } from "@/features/app/usage-mini"
import { daysUntil, formatDate, formatDayMonth, relativeTime } from "@/lib/dates"
import { COMPANY_SIZE_LABEL, deadlineLabel, formatMoney, formatTaxId, properName, scoreToPercent } from "@/lib/format"
import type { Supplier } from "@/types/api"
import { usePreferences, useTopOpportunities } from "./data"

function Stat({ icon, label, value, foot, index }: { icon: ReactNode; label: string; value: ReactNode; foot: ReactNode; index: number }) {
  return (
    <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, ease: EASE_OUT, delay: index * 0.06 }} className="flex flex-col overflow-hidden rounded-[22px] border border-border bg-card shadow-xs">
      <div className="flex items-start justify-between gap-3 p-5">
        <div className="min-w-0">
          <p className="text-sm text-muted-foreground">{label}</p>
          <div className="num mt-1 font-heading text-[30px] leading-none font-semibold">{value}</div>
        </div>
        <span className="grid size-10 shrink-0 place-items-center rounded-full bg-primary-soft text-primary [&_svg]:size-[18px]">{icon}</span>
      </div>
      <div className="mt-auto border-t border-border bg-subtle px-5 py-2.5 text-xs text-muted-foreground">{foot}</div>
    </motion.div>
  )
}

/** /empresas/:id — summary: open opportunities, search usage, what it sells and the company data. */
export function CompanyOverview({ supplier }: { supplier: Supplier }) {
  const id = supplier.id_supplier
  const top = useTopOpportunities(id)
  const usage = useUsage(id)
  const prefs = usePreferences(id)
  const p = prefs.data?.preferences
  const picks = (p?.catalog_class_ids?.length ?? 0) + (p?.catalog_item_ids?.length ?? 0) + (p?.keywords?.length ?? 0)
  const u = usage.data

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-3">
        <Stat index={0} icon={<TargetIcon />} label="Oportunidades abertas" value={top.data ? top.data.total : <Skeleton className="h-8 w-12" />} foot="Sem as descartadas e as encerradas" />
        <Stat
          index={1}
          icon={u?.auto_match ? <ZapIcon /> : <SearchIcon />}
          label={u?.auto_match ? "Busca automática" : "Buscas nesta semana"}
          value={!u ? <Skeleton className="h-8 w-16" /> : u.auto_match ? "Ativa" : u.manual.week_limit != null ? `${u.manual.week_used}/${u.manual.week_limit}` : u.manual.week_used}
          foot={!u ? "…" : u.last_run_at ? `Última ${relativeTime(u.last_run_at)}` : "Ainda não rodou"}
        />
        <Stat index={2} icon={<PackageIcon />} label="O que vende" value={prefs.data === undefined ? <Skeleton className="h-8 w-12" /> : picks} foot={prefs.data === null ? "Ainda não configurado" : "Itens, categorias e palavras"} />
      </div>

      {prefs.data === null && (
        <Empty
          icon={<PackageIcon />}
          title="Conte o que a empresa vende"
          action={
            <Link href={`/empresas/${id}/o-que-eu-vendo`} className={buttonVariants()}>
              Dizer o que vende <ArrowRightIcon />
            </Link>
          }
        >
          Sem isso não dá para calcular a compatibilidade das compras.
        </Empty>
      )}

      <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_340px]">
        <Panel
          title="Melhores oportunidades"
          action={
            <Link href={`/empresas/${id}/oportunidades`} className="inline-flex items-center gap-1 text-sm font-semibold text-primary-ink hover:underline">
              Ver todas <ArrowRightIcon className="size-4" />
            </Link>
          }
          bodyClassName="p-2"
        >
          {!top.data ? (
            <div className="space-y-2 p-2">
              <Skeleton className="h-16" />
              <Skeleton className="h-16" />
            </div>
          ) : top.data.data.length === 0 ? (
            <p className="p-5 text-sm text-muted-foreground">Nenhuma oportunidade aberta por enquanto. Rode uma busca na aba Oportunidades.</p>
          ) : (
            top.data.data.map((o) => {
              const days = daysUntil(o.proposal_closes_at)
              return (
                <Link key={o.id_opportunity_match} href={`/empresas/${id}/oportunidades?abrir=${o.id_opportunity_match}`} className="flex items-center gap-3.5 rounded-2xl p-3 transition-colors hover:bg-accent">
                  <CompatRing percent={scoreToPercent(o.score)} size={46} />
                  <span className="min-w-0 flex-1">
                    <span className="line-clamp-1 text-[15px] font-semibold">{o.procurement_object ?? o.description}</span>
                    <span className="mt-0.5 flex flex-wrap items-center gap-x-3 text-xs text-muted-foreground">
                      <span className="truncate">{o.buyer_name}</span>
                      <span className={days <= 3 ? "inline-flex items-center gap-1 font-medium text-warning" : "inline-flex items-center gap-1"}>
                        <ClockIcon className="size-3" /> {deadlineLabel(days)}
                      </span>
                    </span>
                  </span>
                  <span className="num hidden text-sm font-semibold sm:block">{formatMoney(o.estimated_value)}</span>
                </Link>
              )
            })
          )}
        </Panel>
        <div className="space-y-5">
          <Panel title="Dados da empresa" description="Da Receita Federal, no cadastro.">
            <dl className="space-y-3 text-sm">
              <div>
                <dt className="text-xs text-muted-foreground">Razão social</dt>
                <dd className="font-medium">{properName(supplier.legal_name)}</dd>
              </div>
              {supplier.trade_name && (
                <div>
                  <dt className="text-xs text-muted-foreground">Nome fantasia</dt>
                  <dd className="font-medium">{supplier.trade_name}</dd>
                </div>
              )}
              <div className="flex gap-6">
                <div>
                  <dt className="text-xs text-muted-foreground">CNPJ</dt>
                  <dd className="font-mono text-[13px] font-medium">{formatTaxId(supplier.tax_id)}</dd>
                </div>
                <div>
                  <dt className="text-xs text-muted-foreground">Porte</dt>
                  <dd className="font-medium">{COMPANY_SIZE_LABEL[supplier.company_size]}</dd>
                </div>
              </div>
              <div>
                <dt className="text-xs text-muted-foreground">No Publikou desde</dt>
                <dd className="font-medium">{formatDate(supplier.created_at)}</dd>
              </div>
            </dl>
          </Panel>
          {p && (
            <Panel
              title="O que vende"
              action={
                <Link href={`/empresas/${id}/o-que-eu-vendo`} className="text-sm font-semibold text-primary-ink hover:underline">
                  Alterar
                </Link>
              }
            >
              <ul className="space-y-2.5 text-sm">
                <li className="flex items-center gap-2">
                  <PackageIcon className="size-4 text-primary" /> {(p.catalog_item_ids?.length ?? 0) + (p.catalog_class_ids?.length ?? 0)} do catálogo (itens e categorias)
                </li>
                <li className="flex items-center gap-2">
                  <TagIcon className="size-4 text-primary" /> {p.keywords?.length ?? 0} {(p.keywords?.length ?? 0) === 1 ? "palavra-chave" : "palavras-chave"}
                </li>
                <li className="flex items-center gap-2">
                  <MapPinIcon className="size-4 text-primary" /> {p.locations?.length ? `${p.locations.length} ${p.locations.length === 1 ? "local" : "locais"}` : "Estado da empresa"}
                </li>
              </ul>
            </Panel>
          )}
          {u && !u.auto_match && !u.manual.available && u.manual.next_at && <p className="rounded-2xl border border-warning-line bg-warning-soft px-4 py-3 text-sm text-warning">A busca manual volta {formatDayMonth(u.manual.next_at)}.</p>}
        </div>
      </div>
    </div>
  )
}
