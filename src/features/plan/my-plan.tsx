import { Building2Icon, CreditCardIcon, SearchIcon, ZapIcon } from "lucide-react"
import { useToast } from "@/components/ui/toaster"
import { LoadError, PageHead, Skeleton, Stat } from "@/components/app/page"
import { Reveal } from "@/components/motion/reveal"
import { PlanCard } from "@/components/plan/plan-card"
import { useApp } from "@/features/app/app-provider"
import { useUsage } from "@/features/app/usage-mini"
import { formatPrice } from "@/lib/format"
import type { Plan } from "@/types/api"

export function priceLabel(plan: Plan) {
  if (plan.price == null) return "Sob consulta"
  if (plan.price === 0) return "Gratuito"
  return `R$ ${formatPrice(plan.price)}/mês`
}

/** /plano — GET /internal/user/:id/plan, GET /public/plan and the usage of the active company. Changes go through the team. */
export function MyPlan({ plans }: { plans: Plan[] }) {
  const toast = useToast()
  const { me, suppliers, active, error, retry } = useApp()
  const usage = useUsage(active?.id_supplier)
  if (error) return <LoadError error={error} onRetry={retry} />
  if (!me)
    return (
      <div className="space-y-6">
        <Skeleton className="h-10 w-56" />
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <Skeleton className="h-32" />
          <Skeleton className="h-32" />
          <Skeleton className="h-32" />
        </div>
      </div>
    )
  const { plan } = me
  const limit = plan.max_suppliers
  const count = suppliers?.length ?? me.supplier_count
  const u = usage.data
  const auto = plan.auto_match
  return (
    <div className="space-y-6">
      <PageHead title="Meu plano" description="Todos os planos têm o mesmo catálogo, filtros, nota e motivo." />
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <Stat icon={<CreditCardIcon />} label="Plano atual" value={plan.name} foot={priceLabel(plan)} />
        <Stat
          icon={<Building2Icon />}
          tone="bg-sky-soft text-sky-ink"
          label="Empresas"
          value={`${count} / ${limit == null ? "∞" : limit}`}
          foot={limit == null ? "sem limite" : limit - count > 0 ? `${limit - count} vaga(s) livre(s)` : "limite atingido"}
        />
        <Stat
          icon={auto ? <ZapIcon /> : <SearchIcon />}
          tone="bg-success-soft text-success"
          label={auto ? "Busca" : "Buscas na semana"}
          value={auto ? "Automática" : u ? `${u.manual.week_used} / ${u.manual.week_limit ?? "∞"}` : "—"}
          foot={auto ? "todo dia e ao salvar interesses" : u ? `${u.manual.month_used} de ${u.manual.month_limit ?? "∞"} no mês · renova segunda` : "por empresa"}
        />
      </div>
      <div className="grid grid-cols-1 items-stretch gap-5 md:grid-cols-3">
        {plans.map((p, i) => (
          <Reveal key={p.id_plan} delay={i * 0.08} className="h-full">
            <PlanCard plan={p} current={p.id_plan === plan.id_plan} highlighted={p.code === "pro"} inApp onPick={() => toast({ title: "Fale com a equipe", description: "A troca de plano é feita pela equipe do Publikou." })} />
          </Reveal>
        ))}
      </div>
    </div>
  )
}
