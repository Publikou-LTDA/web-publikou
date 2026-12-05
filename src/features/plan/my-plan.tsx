"use client"

import Link from "next/link"
import { motion } from "motion/react"
import { ArrowRightIcon, Building2Icon, CheckIcon, MinusIcon, SearchIcon, ZapIcon } from "lucide-react"
import { cn } from "cn"
import { buttonVariants } from "@/components/ui/button"
import { LoadError, PageHead, Panel, Skeleton } from "@/components/app/page"
import { Rings } from "@/components/decor/rings"
import { EASE_OUT } from "@/components/motion/reveal"
import { PlanCard, planFeatures } from "@/components/plan/plan-card"
import { supplierName, useApp } from "@/features/app/app-provider"
import { useUsage } from "@/features/app/usage-mini"
import { CONTACT_URL } from "@/lib/contact"
import { formatDate, formatDayMonth, relativeTime } from "@/lib/dates"
import { formatPrice } from "@/lib/format"
import type { Plan, Supplier } from "@/types/api"

function Meter({ used, limit }: { used: number; limit: number | null }) {
  if (limit == null) return <span className="text-xs text-muted-foreground">Sem limite</span>
  return (
    <span className="block h-2 overflow-hidden rounded-full bg-muted">
      <motion.span className={cn("block h-full origin-left rounded-full", used >= limit ? "bg-warning" : "bg-primary")} initial={{ scaleX: 0 }} animate={{ scaleX: Math.min(1, used / limit) }} transition={{ duration: 0.8, ease: EASE_OUT }} />
    </span>
  )
}

/** Search usage of one company (GET .../match/usage). */
function CompanyUsage({ supplier }: { supplier: Supplier }) {
  const usage = useUsage(supplier.id_supplier)
  const u = usage.data
  return (
    <div className="flex flex-wrap items-center gap-4 py-3.5">
      <Link href={`/empresas/${supplier.id_supplier}/oportunidades`} className="min-w-[180px] flex-1 truncate font-medium hover:text-primary-ink">
        {supplierName(supplier)}
      </Link>
      {!u ? (
        <Skeleton className="h-4 w-48" />
      ) : u.auto_match ? (
        <span className="inline-flex items-center gap-1.5 text-sm text-success">
          <ZapIcon className="size-4" /> Automática {u.last_run_at ? `· ${relativeTime(u.last_run_at)}` : ""}
        </span>
      ) : (
        <span className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm">
          {u.manual.week_limit != null && (
            <span className="num">
              <span className="text-muted-foreground">Semana </span>
              <span className="font-semibold">
                {u.manual.week_used}/{u.manual.week_limit}
              </span>
            </span>
          )}
          {u.manual.month_limit != null && (
            <span className="num">
              <span className="text-muted-foreground">Mês </span>
              <span className="font-semibold">
                {u.manual.month_used}/{u.manual.month_limit}
              </span>
            </span>
          )}
          {!u.manual.available && u.manual.next_at && <span className="text-warning">volta {formatDayMonth(u.manual.next_at)}</span>}
        </span>
      )}
    </div>
  )
}

/** /plano — GET /internal/user/:id/plan, GET /public/plan and the usage of each company. Upgrades are by contact. */
export function MyPlan({ plans }: { plans: Plan[] }) {
  const { me, suppliers, error, retry } = useApp()
  if (error) return <LoadError error={error} onRetry={retry} />
  if (!me)
    return (
      <div className="space-y-5">
        <Skeleton className="h-10 w-56" />
        <Skeleton className="h-64" />
      </div>
    )
  const { plan, user_plan, supplier_count } = me
  const others = plans.filter((p) => p.id_plan !== plan.id_plan)
  return (
    <>
      <PageHead title="Meu plano" description="O que o seu plano inclui e quanto você já usou." />
      <div className="grid gap-5 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]">
        <motion.section initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.45, ease: EASE_OUT }} className="relative overflow-hidden rounded-[28px] bg-brand p-7 text-white shadow-lg">
          <Rings className="-top-28 -right-24 size-[300px]" color="rgba(255,255,255,.16)" />
          <p className="relative text-sm font-medium text-white/80">Plano atual</p>
          <h2 className="relative mt-1 font-heading text-4xl font-semibold">{plan.name}</h2>
          <p className="num relative mt-2 text-white/85">
            {plan.price != null ? (plan.price === 0 ? "Gratuito" : `R$ ${formatPrice(plan.price)} por mês`) : "Sob consulta"}
            {" · "}
            {user_plan ? `desde ${formatDate(user_plan.started_at)}` : "plano padrão"}
          </p>
          <ul className="relative mt-6 space-y-2.5 text-sm">
            {planFeatures(plan).map((f) => (
              <li key={f.label} className={cn("flex items-center gap-3", !f.included && "text-white/55")}>
                <span className={cn("grid size-5 shrink-0 place-items-center rounded-full", f.included ? "bg-white text-brand" : "bg-white/15")}>{f.included ? <CheckIcon className="size-3" strokeWidth={3} /> : <MinusIcon className="size-3" />}</span>
                {f.label}
              </li>
            ))}
          </ul>
        </motion.section>
        <div className="space-y-5">
          <Panel title="Empresas" description="Cada empresa tem as próprias oportunidades.">
            <div className="flex items-end justify-between gap-3">
              <p className="num font-heading text-3xl font-semibold">
                {supplier_count}
                <span className="text-base font-normal text-muted-foreground">{plan.max_suppliers != null ? ` de ${plan.max_suppliers}` : " (sem limite)"}</span>
              </p>
              <Link href="/empresas" className="inline-flex items-center gap-1 text-sm font-semibold text-primary-ink hover:underline">
                <Building2Icon className="size-4" /> Ver empresas
              </Link>
            </div>
            <div className="mt-3">
              <Meter used={supplier_count} limit={plan.max_suppliers} />
            </div>
          </Panel>
          <Panel title="Uso da busca" description={plan.auto_match ? "Roda sozinha todo dia; você também pode buscar na hora." : "Busca manual: semana de segunda a domingo, mês civil."} bodyClassName="py-1">
            {!suppliers ? (
              <Skeleton className="my-3 h-6" />
            ) : suppliers.length ? (
              <div className="divide-y divide-border">
                {suppliers.map((s) => (
                  <CompanyUsage key={s.id_supplier} supplier={s} />
                ))}
              </div>
            ) : (
              <p className="flex items-center gap-2 py-3 text-sm text-muted-foreground">
                <SearchIcon className="size-4" /> Cadastre uma empresa para começar a buscar.
              </p>
            )}
          </Panel>
        </div>
      </div>

      {others.length > 0 && (
        <section className="mt-12">
          <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 className="font-heading text-2xl font-semibold">Comparar planos</h2>
              <p className="text-muted-foreground">Mudar de plano é com a equipe: ela ajusta na hora.</p>
            </div>
            {CONTACT_URL && (
              <Link href={CONTACT_URL} className={buttonVariants()}>
                Falar com a equipe <ArrowRightIcon />
              </Link>
            )}
          </div>
          <div className="grid items-stretch gap-5 md:grid-cols-3">
            {plans.map((p, i) => (
              <motion.div key={p.id_plan} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, ease: EASE_OUT, delay: i * 0.07 }} className="h-full">
                <PlanCard plan={p} current={p.id_plan === plan.id_plan} highlighted={p.code === "pro" && p.id_plan !== plan.id_plan} inApp />
              </motion.div>
            ))}
          </div>
        </section>
      )}
    </>
  )
}
