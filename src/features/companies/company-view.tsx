import { useLocation, useNavigate, useSearchParams } from "react-router"
import { useCallback, useEffect, useState } from "react"
import { ArrowRightIcon, Building2Icon, InfoIcon, PackageIcon, PencilIcon, SearchIcon, TargetIcon, ZapIcon } from "lucide-react"
import { cn } from "cn"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Avatar, Card, CardFoot, CardHead, DeadlineBadge, Empty, IconDot, LineTabs, Skeleton } from "@/components/app/page"
import { Chip } from "@/components/ui/chip"
import { Floaters } from "@/components/decor/floaters"
import { Rings } from "@/components/decor/rings"
import { CompatRing } from "@/components/opportunity/compat-ring"
import { supplierName, useApp } from "@/features/app/app-provider"
import { UsageCard } from "@/features/app/usage-mini"
import { daysOf, objectOf, plural } from "@/features/opportunities/utils"
import { formatDate } from "@/lib/dates"
import { catalogName, COMPANY_SIZE_LABEL, formatMoney, formatTaxId, MODALITY_LABEL, properName, scoreToPercent } from "@/lib/format"
import type { PreferencesRes, Supplier } from "@/types/api"
import { usePreferences, useTopOpportunities } from "./data"
import { PrefsDialog } from "./prefs-dialog"
import { RemoveCompany } from "./remove-company"
import { PAID_PLANS } from "@/lib/launch"

function Interests({ supplier, prefs, onEdit }: { supplier: Supplier; prefs: PreferencesRes; onEdit: () => void }) {
  const navigate = useNavigate()
  const p = prefs.preferences!
  const top = useTopOpportunities(supplier.id_supplier, 4)
  const classes = new Map((prefs.catalog_classes ?? []).map((c) => [c.id_catalog_class, c.name]))
  const items = new Map((prefs.catalog_items ?? []).map((i) => [i.id_catalog_item, i.name]))
  const itemIds = p.catalog_item_ids ?? []
  const classIds = p.catalog_class_ids ?? []
  const keywords = p.keywords ?? []
  const locations = p.locations ?? []
  const kinds = [p.material !== false && "Materiais", p.service !== false && "Serviços"].filter(Boolean).join(" e ")
  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
      <Card className="lg:col-span-8">
        <CardHead
          band
          title="Produtos e serviços"
          description="Item é mais preciso. Categoria traz tudo o que está dentro dela."
          action={
            <Button size="sm" variant="outline" onClick={onEdit}>
              <PencilIcon /> Editar
            </Button>
          }
        />
        <div className="flex flex-wrap gap-1.5 p-5">
          {itemIds.map((id) => (
            <Chip key={`i${id}`} kind="Item">
              {catalogName(items.get(id) ?? "Item")}
            </Chip>
          ))}
          {classIds.map((id) => (
            <Chip key={`c${id}`} kind="Categoria">
              {catalogName(classes.get(id) ?? "Categoria")}
            </Chip>
          ))}
          {keywords.map((k) => (
            <Chip key={`t${k}`} kind="Palavra-chave">
              {k}
            </Chip>
          ))}
        </div>
        <CardFoot>
          <span className="text-xs text-muted-foreground">
            {[plural(itemIds.length, "item", "itens"), plural(classIds.length, "categoria", "categorias"), plural(keywords.length, "palavra-chave", "palavras-chave")].join(" · ")}
          </span>
        </CardFoot>
      </Card>
      <Card className="lg:col-span-4">
        <CardHead band title="Onde atende" description="Mais perto, mais compatível." />
        <div className="flex flex-wrap gap-1.5 p-5">
          {locations.length ? (
            locations.map((l, i) => (
              <Chip key={i} kind={l.id_city ? "Cidade" : "Estado"}>
                {l.city_name ? `${properName(l.city_name)}/${l.state_code}` : `${l.state_code} inteiro`}
              </Chip>
            ))
          ) : (
            <span className="text-sm text-muted-foreground">Estado da empresa</span>
          )}
        </div>
      </Card>
      <Card className="lg:col-span-5">
        <CardHead band title="Filtros" description="O que fica de fora." />
        <dl className="grid grid-cols-2">
          {(
            [
              ["Valor", p.value_max != null ? `Até ${formatMoney(p.value_max)}` : p.value_min != null ? `A partir de ${formatMoney(p.value_min)}` : "Sem limite"],
              ["Prazo mínimo", p.min_days_to_close ? `${p.min_days_to_close} dias` : "Qualquer"],
              ["Tipo", kinds || "Materiais e Serviços"],
              ["Só ME/EPP", (p.company_size_exclusivity ?? []).length ? "Sim" : "Não"],
            ] as const
          ).map(([k, v], i) => (
            <div key={k} className={cn("border-b border-border px-5 py-3", i % 2 === 0 && "border-r")}>
              <dt className="text-xs text-muted-foreground">{k}</dt>
              <dd className="mt-0.5 font-semibold">{v}</dd>
            </div>
          ))}
        </dl>
        <div className="flex flex-wrap gap-1.5 px-5 py-3">
          {(p.modality ?? []).map((m) => (
            <Badge key={m} variant="blue">
              {MODALITY_LABEL[m]}
            </Badge>
          ))}
        </div>
      </Card>
      <Card className="lg:col-span-7">
        <CardHead
          band
          title="Melhores oportunidades"
          description="O que esses interesses estão trazendo agora."
          action={
            <Button size="sm" variant="ghost" onClick={() => navigate(`/empresas/${supplier.id_supplier}/oportunidades`)}>
              Ver todas <ArrowRightIcon />
            </Button>
          }
        />
        {!top.data ? (
          <div className="space-y-2 p-5">
            <Skeleton className="h-10" />
            <Skeleton className="h-10" />
          </div>
        ) : top.data.data.length ? (
          <ul className="divide-y divide-border">
            {top.data.data.map((o) => (
              <li key={o.id_opportunity_match}>
                <button type="button" onClick={() => navigate(`/empresas/${supplier.id_supplier}/oportunidades?abrir=${o.id_opportunity_match}`)} className="flex w-full items-center gap-3 px-5 py-3 text-left hover:bg-subtle">
                  <CompatRing percent={scoreToPercent(o.score)} size={38} />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-semibold">{objectOf(o)}</span>
                    <span className="block truncate text-xs text-muted-foreground">{o.buyer_name}</span>
                  </span>
                  <span className="hidden sm:block">
                    <DeadlineBadge days={daysOf(o)} closesAt={o.proposal_closes_at} />
                  </span>
                </button>
              </li>
            ))}
          </ul>
        ) : (
          <p className="px-5 py-6 text-sm text-muted-foreground">Nenhuma ainda. Rode uma busca.</p>
        )}
      </Card>
    </div>
  )
}

function ReceitaData({ supplier, saved }: { supplier: Supplier; saved: boolean }) {
  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
      <Card className="lg:col-span-8">
        <CardHead band title="Dados da Receita Federal" description="Vêm da consulta do CNPJ." />
        <dl className="grid grid-cols-1 sm:grid-cols-2">
          {(
            [
              ["Nome fantasia", supplier.trade_name ?? "—"],
              ["Porte", COMPANY_SIZE_LABEL[supplier.company_size]],
              ["Razão social", properName(supplier.legal_name)],
              ["CNPJ", formatTaxId(supplier.tax_id)],
              ["No Publikou desde", formatDate(supplier.created_at)],
              ["Interesses", saved ? "Salvos" : "Pendentes"],
            ] as const
          ).map(([k, v], i) => (
            <div key={k} className={cn("border-b border-border px-5 py-3.5", i % 2 === 0 && "sm:border-r")}>
              <dt className="text-xs text-muted-foreground">{k}</dt>
              <dd className={cn("mt-0.5 font-semibold", k === "CNPJ" && "font-mono text-sm")}>{v}</dd>
            </div>
          ))}
        </dl>
      </Card>
      <div className="flex flex-col gap-4 lg:col-span-4">
        <Card>
          <div className="flex gap-3 p-5">
            <IconDot icon={<InfoIcon />} />
            <div className="text-sm">
              <p className="font-semibold">Por que não dá para editar?</p>
              <p className="text-muted-foreground">Estes dados são da Receita Federal. Se mudaram lá, cadastre a empresa de novo.</p>
            </div>
          </div>
        </Card>
        {PAID_PLANS && <UsageCard idSupplier={supplier.id_supplier} />}
        <RemoveCompany supplier={supplier} />
      </div>
    </div>
  )
}

/** /empresas/:id (interesses) and /empresas/:id/dados — the prototype's company page. */
export function CompanyView({ supplier, tab }: { supplier: Supplier; tab: "interesses" | "dados" }) {
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const [params] = useSearchParams()
  const { me } = useApp()
  const prefs = usePreferences(supplier.id_supplier)
  const [editing, setEditing] = useState(params.get("editar") === "1")
  const base = `/empresas/${supplier.id_supplier}`
  const auto = !!me?.plan.auto_match

  useEffect(() => {
    if (params.get("editar") === "1") setEditing(true)
  }, [params])

  const closeEditor = useCallback(() => {
    setEditing(false)
    if (params.get("editar")) navigate(pathname, { replace: true, preventScrollReset: true })
  }, [params, pathname, navigate])

  return (
    <div className="space-y-6">
      <section className="relative overflow-hidden rounded-[28px] bg-primary-soft">
        <Rings className="-top-28 -right-16 size-[380px]" width={1.5} fill="var(--background)" />
        <Floaters
          className="hidden md:block"
          items={[
            { shape: "square", className: "right-[34%] top-5 size-9", motion: "spin", duration: 16 },
            { shape: "dots", className: "right-[46%] bottom-2 size-14", motion: "bob" },
            { shape: "plus", className: "left-[56%] top-8 size-4", tone: "mid", motion: "sway" },
          ]}
        />
        <div className="relative flex flex-col gap-5 p-6 sm:flex-row sm:items-center sm:p-8">
          <Avatar name={supplierName(supplier)} className="size-20 text-2xl shadow-md ring-4 ring-background" tone="bg-primary text-primary-foreground" />
          <div className="min-w-0 flex-1 space-y-1.5">
            <div className="flex flex-wrap gap-1.5">
              <Badge variant="outline">{COMPANY_SIZE_LABEL[supplier.company_size]}</Badge>
              {PAID_PLANS && (
                <Badge variant="outline">
                  {auto ? <ZapIcon /> : <SearchIcon />} {auto ? "Busca automática" : "Busca manual"}
                </Badge>
              )}
            </div>
            <h1 className="font-heading text-3xl font-semibold tracking-tight sm:text-[36px]">{supplierName(supplier)}</h1>
            <p className="text-sm text-muted-foreground">
              {properName(supplier.legal_name)} · <span className="font-mono">{formatTaxId(supplier.tax_id)}</span>
            </p>
          </div>
          <div className="flex flex-wrap gap-2 [&>*]:flex-1 sm:[&>*]:flex-none">
            <Button variant="outline" onClick={() => setEditing(true)}>
              <PencilIcon /> Editar interesses
            </Button>
            <Button onClick={() => navigate(`${base}/oportunidades`)}>
              <TargetIcon /> Oportunidades
            </Button>
          </div>
        </div>
      </section>

      <LineTabs
        value={tab}
        onChange={(v) => navigate(v === "dados" ? `${base}/dados` : base)}
        items={[
          { value: "interesses", label: "Interesses", icon: <PackageIcon /> },
          { value: "dados", label: "Dados da Receita", icon: <Building2Icon /> },
        ]}
      />

      {tab === "dados" ? (
        <ReceitaData supplier={supplier} saved={!!prefs.data} />
      ) : prefs.data === undefined ? (
        <Skeleton className="h-72" />
      ) : prefs.data ? (
        <Interests supplier={supplier} prefs={prefs.data} onEdit={() => setEditing(true)} />
      ) : (
        <Empty illustration="building" title="Conte o que a empresa vende" action={<Button onClick={() => setEditing(true)}>Dizer o que vende</Button>}>
          É daqui que sai a compatibilidade de cada oportunidade.
        </Empty>
      )}

      <PrefsDialog open={editing} onClose={closeEditor} supplier={supplier} saved={prefs.data} />
    </div>
  )
}
