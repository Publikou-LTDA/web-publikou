import { Link, useNavigate } from "react-router"
import { useState } from "react"
import { motion } from "motion/react"
import { Building2Icon, CheckIcon, ClockIcon, LockIcon, PlusIcon } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { useToast } from "@/components/ui/toaster"
import { Avatar, Card, IconDot, LoadError, PageHead, Pill, Skeleton } from "@/components/app/page"
import { Floaters } from "@/components/decor/floaters"
import { Rings } from "@/components/decor/rings"
import { EASE_OUT } from "@/components/motion/reveal"
import { CompatRing } from "@/components/opportunity/compat-ring"
import { supplierName, useApp } from "@/features/app/app-provider"
import { useFreshCount } from "@/features/app/nav"
import { COMPANY_SIZE_LABEL, formatTaxId, scoreToPercent } from "@/lib/format"
import type { Supplier } from "@/types/api"
import { usePreferences, useTopOpportunities } from "./data"
import { NewCompanyDialog } from "./new-company-dialog"
import { PAID_PLANS } from "@/lib/launch"

function CompanyCard({ supplier, index }: { supplier: Supplier; index: number }) {
  const navigate = useNavigate()
  const { active, setActive } = useApp()
  const prefs = usePreferences(supplier.id_supplier)
  const top = useTopOpportunities(supplier.id_supplier, 1)
  const fresh = useFreshCount(supplier.id_supplier)
  const best = top.data?.data[0] ? scoreToPercent(top.data.data[0].score) : 0
  const saved = !!prefs.data
  return (
    <motion.div initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} whileHover={{ y: -4 }} transition={{ delay: index * 0.07, duration: 0.45, ease: EASE_OUT }}>
      <Card className="flex h-full flex-col transition-shadow duration-200 hover:shadow-md">
        <div className="relative h-20 overflow-hidden bg-cover text-cover-foreground">
          <Rings className="-top-16 -right-10 size-[200px]" color="rgba(255,255,255,.14)" />
          <Floaters
            items={[
              { shape: "square", className: "right-[38%] top-3 size-7", tone: "white", motion: "spin", duration: 14 + index * 3 },
              { shape: "plus", className: "right-[20%] bottom-3 size-4", tone: "white", motion: "sway" },
              { shape: "dots", className: "left-[30%] top-2 size-10", tone: "white", motion: "bob" },
            ]}
          />
          {active?.id_supplier === supplier.id_supplier && (
            <span className="absolute top-4 left-4">
              <Badge variant="onBrand" dot="bg-white">
                Ativa
              </Badge>
            </span>
          )}
        </div>
        <Link to={`/empresas/${supplier.id_supplier}`} className="-mt-8 block flex-1 space-y-4 px-5 pb-5">
          <div className="flex items-start gap-3">
            <Avatar name={supplierName(supplier)} className="relative size-16 text-lg shadow-md ring-4 ring-card" tone="bg-primary text-primary-foreground" />
            <div className="min-w-0 flex-1 pt-9">
              <p className="truncate font-heading text-lg font-semibold">{supplierName(supplier)}</p>
              <p className="truncate font-mono text-xs text-muted-foreground">{formatTaxId(supplier.tax_id)}</p>
            </div>
          </div>
          <div className="flex flex-wrap gap-1.5">
            <Badge variant="secondary">{COMPANY_SIZE_LABEL[supplier.company_size]}</Badge>
            {prefs.data === undefined ? (
              <Skeleton className="h-[22px] w-28 rounded-full" />
            ) : (
              <Badge variant={saved ? "success" : "warning"}>
                {saved ? <CheckIcon /> : <ClockIcon />} {saved ? "Interesses salvos" : "Sem interesses"}
              </Badge>
            )}
          </div>
        </Link>
        <div className="flex items-center gap-3 border-t border-border bg-subtle px-5 py-3">
          <CompatRing percent={best} size={36} />
          <div className="min-w-0 flex-1 text-xs">
            <p className="font-semibold text-foreground">{fresh ?? "…"} novas</p>
            <p className="text-muted-foreground">melhor {best}%</p>
          </div>
          <Button
            size="sm"
            variant="outline"
            onClick={() => {
              setActive(supplier.id_supplier)
              navigate(`/empresas/${supplier.id_supplier}/oportunidades`)
            }}
          >
            Oportunidades
          </Button>
        </div>
      </Card>
    </motion.div>
  )
}

/** /empresas — GET /internal/supplier and the plan limit (supplier_count / max_suppliers). */
export function CompaniesList() {
  const navigate = useNavigate()
  const toast = useToast()
  const { suppliers, me, error, retry } = useApp()
  const [dialog, setDialog] = useState(false)
  if (error) return <LoadError error={error} onRetry={retry} />
  const limit = me?.plan.max_suppliers ?? null
  const count = suppliers?.length ?? 0
  const full = limit != null && count >= limit

  function add() {
    if (!full) return setDialog(true)
    if (!PAID_PLANS) return toast({ tone: "error", title: "Limite de empresas", description: `Por enquanto, cada conta acompanha ${limit} empresa(s).` })
    toast({ tone: "error", title: "Limite do plano", description: `No ${me?.plan.name} cabem ${limit} empresa(s).`, action: { label: "Ver planos", run: () => navigate("/plano") } })
  }

  return (
    <div>
      <PageHead
        title="Empresas"
        description="Cada empresa tem os próprios interesses e oportunidades."
        pills={
          PAID_PLANS &&
          me && (
            <Pill lead={<IconDot icon={<Building2Icon />} className="size-6 [&_svg]:size-3.5" />}>
              {count} de {limit == null ? "ilimitadas" : limit} no plano {me.plan.name}
            </Pill>
          )
        }
      >
        <Button variant={full ? "outline" : "default"} onClick={add}>
          {full ? <LockIcon /> : <PlusIcon />} Adicionar empresa
        </Button>
      </PageHead>
      {!suppliers ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          <Skeleton className="h-64" />
          <Skeleton className="h-64" />
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {suppliers.map((s, i) => (
            <CompanyCard key={s.id_supplier} supplier={s} index={i} />
          ))}
          <button
            type="button"
            onClick={() => (full ? (PAID_PLANS ? navigate("/plano") : add()) : setDialog(true))}
            className="press flex min-h-[200px] flex-col items-center justify-center gap-3 rounded-xl border border-dashed border-border bg-raised p-6 text-center transition-colors hover:bg-accent"
          >
            <IconDot icon={full ? <LockIcon /> : <PlusIcon />} className="size-11" tone={full ? "bg-sky-soft text-sky-ink" : "bg-primary-soft text-primary"} />
            <span className="font-semibold">{full ? (PAID_PLANS ? "Mais empresas em outro plano" : "Limite de empresas") : "Adicionar empresa"}</span>
            <span className="max-w-[240px] text-sm text-muted-foreground">{full ? (PAID_PLANS ? `No ${me?.plan.name ?? "seu plano"} cabem ${limit} empresa(s).` : `Por enquanto, cada conta acompanha ${limit} empresa(s).`) : "Informe o CNPJ; o resto vem da Receita."}</span>
          </button>
        </div>
      )}
      <NewCompanyDialog open={dialog} onClose={() => setDialog(false)} />
    </div>
  )
}
