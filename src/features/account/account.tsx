import { Link } from "react-router"
import { useRef, type ReactNode } from "react"
import { motion, useScroll, useTransform } from "motion/react"
import { ArrowRightIcon, BadgeCheckIcon, Building2Icon, ChevronRightIcon, HeartIcon, LogOutIcon, PlusIcon, SearchIcon, ShieldCheckIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Avatar, IconDot, LoadError, Skeleton } from "@/components/app/page"
import { Floaters } from "@/components/decor/floaters"
import { Rings } from "@/components/decor/rings"
import { EASE_OUT } from "@/components/motion/reveal"
import { CompatRing } from "@/components/opportunity/compat-ring"
import { logoutAction } from "@/features/auth/actions"
import { supplierName, useApp } from "@/features/app/app-provider"
import { useUsage } from "@/features/app/usage-mini"
import { useTopOpportunities } from "@/features/companies/data"
import { priceLabel } from "@/features/plan/my-plan"
import { formatPhone } from "@/features/auth/validation"
import { useRemote } from "@/hooks/use-remote"
import { formatShortDate } from "@/lib/dates"
import { COMPANY_SIZE_LABEL, formatTaxId, scoreToPercent } from "@/lib/format"
import { internalGet } from "@/lib/internal"
import type { Opportunity, Paginated, Supplier } from "@/types/api"
import { PAID_PLANS } from "@/lib/launch"
import { PasswordForm } from "./password-form"
import { ProfileForm } from "./profile-form"

function CompanyRow({ supplier, index }: { supplier: Supplier; index: number }) {
  const top = useTopOpportunities(supplier.id_supplier, 1)
  const best = top.data?.data[0] ? scoreToPercent(top.data.data[0].score) : 0
  return (
    <Link to={`/empresas/${supplier.id_supplier}`} className="group flex items-center gap-4 rounded-[22px] border border-border bg-card p-4 shadow-xs transition-[box-shadow,transform] hover:-translate-y-0.5 hover:shadow-md">
      <Avatar name={supplierName(supplier)} className="size-12 text-sm" tone={index % 2 ? "bg-sky-soft text-sky-ink" : "bg-primary-soft text-primary-ink"} />
      <div className="min-w-0 flex-1">
        <p className="truncate font-semibold">{supplierName(supplier)}</p>
        <p className="truncate font-mono text-xs text-muted-foreground">
          {COMPANY_SIZE_LABEL[supplier.company_size]} · {formatTaxId(supplier.tax_id)}
        </p>
      </div>
      <div className="hidden text-right sm:block">
        <p className="text-xs text-muted-foreground">Melhor</p>
        <p className="num font-semibold">{best}%</p>
      </div>
      <CompatRing percent={best} size={40} />
      <ChevronRightIcon className="size-4 text-faint transition-transform group-hover:translate-x-0.5" />
    </Link>
  )
}

/** Interested opportunities and manual searches of the month, summed across the companies. */
function useTotals(suppliers: Supplier[] | undefined) {
  const key = suppliers ? `opps:totals:${suppliers.map((s) => s.id_supplier).join(",")}` : null
  return useRemote(key, async (signal) => {
    const list = suppliers ?? []
    const counts = await Promise.all(list.map((s) => internalGet<Paginated<Opportunity>>(`/supplier/${s.id_supplier}/opportunity`, { status: "interested", page: 1, page_size: 1 }, { signal }).then((r) => r.total)))
    return counts.reduce((a, b) => a + b, 0)
  })
}

/** /conta — GET /internal/user/:id, the plan and the companies, with the profile and password forms. */
export function Account() {
  const { me, suppliers, active, error, retry } = useApp()
  const cover = useRef<HTMLElement>(null)
  const { scrollYProgress } = useScroll({ target: cover, offset: ["start start", "end start"] })
  const y1 = useTransform(scrollYProgress, [0, 1], [0, 90])
  const y2 = useTransform(scrollYProgress, [0, 1], [0, -60])
  const interested = useTotals(suppliers)
  const usage = useUsage(active?.id_supplier)
  if (error) return <LoadError error={error} onRetry={retry} />
  if (!me)
    return (
      <div className="space-y-6">
        <Skeleton className="h-64 rounded-[30px]" />
        <Skeleton className="h-28" />
      </div>
    )
  const { user, plan } = me
  const limit = plan.max_suppliers
  const count = suppliers?.length ?? me.supplier_count
  const adm = user.type === "adm"
  const auto = plan.auto_match

  return (
    <div className="space-y-6">
      <section ref={cover} className="relative overflow-hidden rounded-[30px] bg-cover text-cover-foreground">
        <motion.div style={{ y: y1 }} className="absolute -top-40 -right-24 size-[520px]">
          <Rings className="inset-0 size-full" color="rgba(255,255,255,.14)" width={1.5} />
        </motion.div>
        <motion.div style={{ y: y2 }} className="absolute bottom-[-180px] -left-20 size-[360px]">
          <Rings className="inset-0 size-full" color="rgba(255,255,255,.12)" />
        </motion.div>
        <Floaters
          items={[
            { shape: "square", className: "right-[30%] top-8 size-12", tone: "white", motion: "spin", duration: 18, y: y1 },
            { shape: "squareFill", className: "right-[12%] bottom-10 size-8", tone: "whiteFill", motion: "sway" },
            { shape: "plus", className: "left-[44%] top-10 size-5", tone: "white", motion: "spin", duration: 10 },
            { shape: "dots", className: "right-[44%] bottom-4 size-16", tone: "white", motion: "bob", y: y2 },
          ]}
        />
        <div className="relative flex flex-col gap-6 px-6 pt-16 pb-7 sm:flex-row sm:items-end sm:px-10 sm:pt-24 sm:pb-9">
          <motion.div initial={{ scale: 0.85, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ duration: 0.45, ease: EASE_OUT }} className="relative w-fit">
            <Avatar name={user.full_name} className="size-24 text-3xl ring-4 ring-cover-tile sm:size-28" tone="bg-white text-brand" />
            <span className="absolute right-1 bottom-1 grid size-7 place-items-center rounded-full bg-sky text-sky-foreground ring-4 ring-cover">{adm ? <ShieldCheckIcon className="size-3.5" /> : <BadgeCheckIcon className="size-3.5" />}</span>
          </motion.div>
          <div className="min-w-0 flex-1 space-y-2">
            <h1 className="font-heading text-3xl font-semibold tracking-tight sm:text-[40px]">{user.full_name}</h1>
            <p className="text-cover-muted">
              {user.email}
              {user.phone ? ` · ${formatPhone(user.phone)}` : ""}
            </p>
            <div className="flex flex-wrap gap-2 pt-1">
              <span className="rounded-full bg-cover-tile px-3 py-1 text-xs font-medium">{adm ? "Administrador" : "Fornecedor"}</span>
              <span className="rounded-full bg-cover-tile px-3 py-1 text-xs font-medium">Desde {formatShortDate(user.created_at)}</span>
              <span className="rounded-full bg-cover-tile px-3 py-1 text-xs font-medium">{user.email_verified_at ? "E-mail confirmado" : "E-mail não confirmado"}</span>
            </div>
          </div>
          <button type="button" onClick={() => logoutAction()} className="press inline-flex h-10 w-fit items-center gap-2 rounded-full bg-cover-tile px-5 text-sm font-semibold hover:bg-white hover:text-brand">
            <LogOutIcon className="size-4" /> Sair
          </button>
        </div>
      </section>

      {/* Administradores só usam a área de administração: o perfil deles não mostra empresas nem plano. */}
      {!adm && (
        <>
      <div className={PAID_PLANS ? "grid gap-4 sm:grid-cols-3" : "grid grid-cols-2 gap-3 sm:gap-4"}>
        {(
          [
            PAID_PLANS
              ? [<Building2Icon key="b" />, "Empresas", `${count}${limit == null ? "" : ` de ${limit}`}`, `no plano ${plan.name}`]
              : [<Building2Icon key="b" />, "Empresas", `${count}`, count === 1 ? "cadastrada" : "cadastradas"],
            [<HeartIcon key="h" />, "Me interessa", interested.data ?? "…", "oportunidades marcadas"],
            // Planos pagos ainda não lançados: o uso da busca não aparece.
            ...(PAID_PLANS ? [[<SearchIcon key="s" />, auto ? "Busca" : "Buscas no mês", auto ? "Automática" : (usage.data?.manual.month_used ?? "…"), auto ? "roda sozinha todo dia" : "da empresa ativa"]] : []),
          ] as [ReactNode, string, ReactNode, string][]
        ).map(([icon, label, value, foot], i) => (
          <motion.div key={label} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.08 + i * 0.06, duration: 0.4, ease: EASE_OUT }} className="flex min-w-0 items-center gap-4 rounded-[22px] bg-raised p-4 ring-1 ring-border sm:p-5">
            <IconDot icon={icon} className={PAID_PLANS ? "size-12 [&_svg]:size-5" : "hidden size-12 sm:grid [&_svg]:size-5"} tone={i === 1 ? "bg-sky-soft text-sky-ink" : "bg-primary-soft text-primary"} />
            <div>
              <p className="text-sm text-muted-foreground">{label}</p>
              <p className="num font-heading text-2xl leading-tight font-semibold">{value}</p>
              <p className="text-xs text-muted-foreground">{foot}</p>
            </div>
          </motion.div>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <div className={PAID_PLANS ? "space-y-3 lg:col-span-7" : "space-y-3 lg:col-span-12"}>
          <div className="flex items-center justify-between px-1">
            <h2 className="font-heading text-lg font-semibold">Suas empresas</h2>
            <Button asChild size="sm" variant="ghost">
              <Link to="/empresas">
                <PlusIcon /> Adicionar
              </Link>
            </Button>
          </div>
          {!suppliers ? <Skeleton className="h-20" /> : suppliers.map((s, i) => <CompanyRow key={s.id_supplier} supplier={s} index={i} />)}
        </div>
        {/* Planos pagos ainda não lançados: o cartão do plano não aparece. */}
        {PAID_PLANS && (
        <div className="lg:col-span-5">
          <div className="relative h-full min-h-[260px] overflow-hidden rounded-[26px] bg-cover p-6 text-cover-foreground shadow-md">
            <Rings className="-right-20 -bottom-24 size-[300px]" color="rgba(255,255,255,.16)" />
            <div className="relative flex h-full flex-col">
              <div className="flex items-center justify-between">
                <img src="/brand/publikou-simbolo-branco.svg" alt="" className="h-[26px]" />
                <span className="rounded-full bg-cover-tile px-3 py-1 text-xs font-semibold">{auto ? "Busca automática" : "Busca manual"}</span>
              </div>
              <p className="mt-8 text-sm text-cover-muted">Seu plano</p>
              <p className="font-heading text-4xl font-semibold">{plan.name}</p>
              <p className="text-cover-muted">{priceLabel(plan)}</p>
              <div className="mt-auto pt-6">
                <div className="flex justify-between text-sm">
                  <span className="text-cover-muted">Empresas</span>
                  <span className="num font-semibold">
                    {count} de {limit == null ? "∞" : limit}
                  </span>
                </div>
                <div className="mt-2 h-2 overflow-hidden rounded-full bg-cover-tile">
                  <div className="h-full origin-left rounded-full bg-white" style={{ transform: `scaleX(${limit ? Math.min(1, count / limit) : 0.2})` }} />
                </div>
                <Link to="/plano" className="press mt-5 inline-flex h-10 items-center gap-2 rounded-full bg-white px-5 text-sm font-semibold text-brand">
                  Ver planos <ArrowRightIcon className="size-4" />
                </Link>
              </div>
            </div>
          </div>
        </div>
        )}
      </div>
        </>
      )}
      <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-2">
        <ProfileForm user={user} />
        <PasswordForm email={user.email} />
      </div>
    </div>
  )
}
