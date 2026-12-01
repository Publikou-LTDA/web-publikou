import Link from "next/link"
import { CheckIcon, MinusIcon } from "lucide-react"
import { cn } from "cn"
import { Rings } from "@/components/decor/rings"
import { formatPrice } from "@/lib/format"
import type { Plan } from "@/types/api"

/** Sales copy lives on the front end; limits and flags come from the API. */
export function planFeatures(plan: Plan): { included: boolean; label: string }[] {
  const suppliers =
    plan.max_suppliers == null ? "Empresas ilimitadas" : plan.max_suppliers === 1 ? "1 empresa" : `Até ${plan.max_suppliers} empresas`
  const search = plan.auto_match
    ? "Busca automática todo dia"
    : `Busca manual: ${plan.manual_match_per_week ?? "∞"} por semana, ${plan.manual_match_per_month ?? "∞"} por mês`
  return [
    { included: true, label: suppliers },
    { included: true, label: search },
    { included: true, label: "Catálogo, filtros, nota e motivo" },
    { included: plan.opportunity_alerts, label: "Alertas de novas oportunidades" },
    { included: plan.opportunity_export, label: "Exportação de oportunidades" },
  ]
}

type PlanCardProps = {
  plan: Plan
  highlighted?: boolean
  current?: boolean
  ctaHref?: string
  className?: string
}

export function PlanCard({ plan, highlighted = false, current = false, ctaHref = "/criar-conta", className }: PlanCardProps) {
  const cta = plan.code === "free" || plan.is_default ? "Começar grátis" : "Falar com a equipe"
  return (
    <div
      className={cn(
        "relative flex h-full flex-col overflow-hidden rounded-[28px] p-7",
        highlighted ? "bg-primary text-primary-foreground shadow-lg" : "border border-border bg-card",
        className
      )}
    >
      {highlighted && <Rings className="-top-24 -right-20 size-[260px]" color="rgba(255,255,255,.16)" />}
      <div className="relative flex items-center justify-between">
        <h3 className="font-heading text-xl font-semibold">{plan.name}</h3>
        {(current || highlighted) && (
          <span className={cn("rounded-full px-3 py-1 text-xs font-semibold", highlighted ? "bg-white/20" : "bg-primary-soft text-primary-ink")}>
            {current ? "Plano atual" : "Mais escolhido"}
          </span>
        )}
      </div>
      {plan.description && (
        <p className={cn("relative mt-2 text-sm", highlighted ? "text-white/80" : "text-muted-foreground")}>{plan.description}</p>
      )}
      <p className="num relative mt-6 font-heading text-[40px] leading-none font-semibold">
        {plan.price != null ? (
          <>
            R$ {formatPrice(plan.price)}
            <span className={cn("font-sans text-sm font-normal", highlighted ? "text-white/70" : "text-muted-foreground")}>/mês</span>
          </>
        ) : plan.code === "free" || plan.is_default ? (
          "Gratuito"
        ) : (
          "Sob consulta"
        )}
      </p>
      <ul className="relative mt-7 flex-1 space-y-3 text-sm">
        {planFeatures(plan).map((f) => (
          <li key={f.label} className={cn("flex items-center gap-3", !f.included && (highlighted ? "text-white/50" : "text-faint"))}>
            <span
              className={cn(
                "grid size-5 shrink-0 place-items-center rounded-full",
                f.included ? (highlighted ? "bg-white text-primary" : "bg-primary-soft text-primary") : highlighted ? "bg-white/15" : "bg-muted"
              )}
            >
              {f.included ? <CheckIcon className="size-3" strokeWidth={3} /> : <MinusIcon className="size-3" />}
            </span>
            {f.label}
          </li>
        ))}
      </ul>
      <div className="relative mt-8">
        {current ? (
          <span className={cn("grid h-11 w-full place-items-center rounded-full text-sm font-semibold opacity-70", highlighted ? "bg-white/20" : "bg-muted")}>
            Seu plano
          </span>
        ) : (
          <Link
            href={ctaHref}
            className={cn(
              "press grid h-11 w-full place-items-center rounded-full text-sm font-semibold",
              highlighted ? "bg-white text-primary-ink" : "bg-primary-soft text-primary-ink hover:bg-primary-line"
            )}
          >
            {cta}
          </Link>
        )}
      </div>
    </div>
  )
}
