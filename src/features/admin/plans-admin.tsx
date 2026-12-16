import { useState } from "react"
import { CheckIcon, InfoIcon, MinusIcon, PencilIcon, PlusIcon, Trash2Icon } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Input } from "@/components/ui/input"
import { Select } from "@/components/ui/select"
import { useToast } from "@/components/ui/toaster"
import { AppDialog, Card, LoadError, PageHead, Skeleton } from "@/components/app/page"
import { Field } from "@/components/form/field"
import { FormAlert } from "@/components/form/form-alert"
import { priceLabel } from "@/features/plan/my-plan"
import { invalidate, useRemote } from "@/hooks/use-remote"
import { apiMessage } from "@/lib/messages"
import type { Plan, PlanCode, PlanInput } from "@/types/api"
import { createPlanAction, deletePlanAction, updatePlanAction } from "./actions"
import { UsersAdmin } from "./users-admin"

function usePlans() {
  return useRemote("admin:plans", async () => {
    const res = await fetch("/api/plans")
    if (!res.ok) throw new Error("plans")
    return ((await res.json()) as { data: Plan[] }).data
  })
}

type Draft = Record<"code" | "name" | "description" | "price" | "max_suppliers" | "week" | "month", string> & { auto_match: boolean; opportunity_alerts: boolean; opportunity_export: boolean; is_default: boolean }

const toDraft = (p?: Plan): Draft => ({
  code: p?.code ?? "pro",
  name: p?.name ?? "",
  description: p?.description ?? "",
  price: p?.price != null ? String(p.price) : "",
  max_suppliers: p?.max_suppliers != null ? String(p.max_suppliers) : "",
  week: p?.manual_match_per_week != null ? String(p.manual_match_per_week) : "",
  month: p?.manual_match_per_month != null ? String(p.manual_match_per_month) : "",
  auto_match: p?.auto_match ?? false,
  opportunity_alerts: p?.opportunity_alerts ?? false,
  opportunity_export: p?.opportunity_export ?? false,
  is_default: p?.is_default ?? false,
})

const intOrNull = (v: string) => (v.trim() === "" ? null : Math.max(0, Math.round(Number(v))))

function toInput(d: Draft): PlanInput {
  return {
    code: d.code as PlanCode,
    name: d.name.trim(),
    description: d.description.trim() || null,
    price: d.price.trim() === "" ? null : Number(d.price.replace(",", ".")),
    max_suppliers: intOrNull(d.max_suppliers),
    manual_match_per_week: intOrNull(d.week),
    manual_match_per_month: intOrNull(d.month),
    auto_match: d.auto_match,
    opportunity_alerts: d.opportunity_alerts,
    opportunity_export: d.opportunity_export,
    is_default: d.is_default,
  }
}

/** Create (POST /internal/plan), replace every field (PUT /internal/plan/:id) or remove (DELETE). Empty limits mean unlimited. */
function PlanDialog({ plan, open, onClose }: { plan: Plan | null; open: boolean; onClose: () => void }) {
  const toast = useToast()
  const [draft, setDraft] = useState<Draft>(toDraft(plan ?? undefined))
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState<"save" | "remove" | null>(null)
  const set = (patch: Partial<Draft>) => setDraft((d) => ({ ...d, ...patch }))
  const nums = (v: string) => v.replace(/[^\d,.]/g, "")
  const ints = (v: string) => v.replace(/\D/g, "")

  async function save() {
    if (!draft.name.trim()) return setError("Dê um nome ao plano.")
    setBusy("save")
    setError(null)
    const res = plan ? await updatePlanAction(plan.id_plan, toInput(draft)) : await createPlanAction(toInput(draft))
    setBusy(null)
    if (!res.ok) return setError(apiMessage(res.code))
    toast({ title: "Plano salvo", description: draft.name })
    invalidate("admin:plans")
    onClose()
  }

  async function remove() {
    if (!plan) return
    setBusy("remove")
    const res = await deletePlanAction(plan.id_plan)
    setBusy(null)
    if (!res.ok) return setError(apiMessage(res.code))
    toast({ title: "Plano removido" })
    invalidate("admin:plans")
    onClose()
  }

  return (
    <AppDialog
      open={open}
      onClose={() => !busy && onClose()}
      size="md"
      title={plan ? `Editar ${plan.name}` : "Novo plano"}
      description="Limite vazio = ilimitado."
      footer={
        <>
          {plan && !plan.is_default && (
            <Button variant="ghost" className="mr-auto text-destructive" onClick={remove} loading={busy === "remove"} disabled={!!busy}>
              {busy !== "remove" && <Trash2Icon />} Remover
            </Button>
          )}
          <Button variant="outline" onClick={onClose} disabled={!!busy}>
            Cancelar
          </Button>
          <Button onClick={save} loading={busy === "save"} disabled={!!busy}>
            Salvar
          </Button>
        </>
      }
    >
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {error && (
          <div className="sm:col-span-2">
            <FormAlert show title={error} />
          </div>
        )}
        <Field id="pc" label="Código">
          <Select id="pc" className="font-mono" value={draft.code} onChange={(e) => set({ code: e.target.value })}>
            <option value="free">free</option>
            <option value="pro">pro</option>
            <option value="premium">premium</option>
          </Select>
        </Field>
        <Field id="pn" label="Nome">
          <Input id="pn" value={draft.name} maxLength={100} onChange={(e) => set({ name: e.target.value })} />
        </Field>
        <Field id="pp" label="Preço mensal" hint="Vazio = sob consulta.">
          <Input id="pp" inputMode="decimal" value={draft.price} onChange={(e) => set({ price: nums(e.target.value) })} />
        </Field>
        <Field id="ps" label="Empresas" hint="Vazio = ilimitado.">
          <Input id="ps" inputMode="numeric" value={draft.max_suppliers} onChange={(e) => set({ max_suppliers: ints(e.target.value) })} />
        </Field>
        <Field id="pw" label="Buscas por semana">
          <Input id="pw" inputMode="numeric" value={draft.week} onChange={(e) => set({ week: ints(e.target.value) })} />
        </Field>
        <Field id="pm" label="Buscas por mês">
          <Input id="pm" inputMode="numeric" value={draft.month} onChange={(e) => set({ month: ints(e.target.value) })} />
        </Field>
        <div className="grid grid-cols-1 gap-3 rounded-xl border border-border bg-subtle p-4 sm:col-span-2 sm:grid-cols-2">
          {(
            [
              ["auto_match", "Busca automática"],
              ["opportunity_alerts", "Alertas"],
              ["opportunity_export", "Exportação"],
              ["is_default", "Plano padrão"],
            ] as const
          ).map(([key, label]) => (
            <label key={key} className="flex cursor-pointer items-center gap-2.5 text-sm">
              <Checkbox checked={draft[key]} onCheckedChange={(v) => set({ [key]: v === true })} />
              {label}
            </label>
          ))}
        </div>
      </div>
    </AppDialog>
  )
}

function YesNo({ value }: { value: boolean }) {
  return value ? (
    <span className="grid size-6 place-items-center rounded-full bg-success-soft text-success">
      <CheckIcon className="size-3.5" strokeWidth={3} />
    </span>
  ) : (
    <span className="grid size-6 place-items-center rounded-full bg-muted text-faint">
      <MinusIcon className="size-3.5" />
    </span>
  )
}

const limit = (v: number | null) => (v == null ? "Ilimitado" : v)

/** /admin/planos — plan CRUD, and the users with the plan of each one. */
export function PlansAdmin() {
  const plans = usePlans()
  const [editing, setEditing] = useState<{ plan: Plan | null } | null>(null)
  return (
    <div className="space-y-6">
      <PageHead title="Planos e usuários" description="Limites e preços mudam sem mexer no código.">
        <Button onClick={() => setEditing({ plan: null })}>
          <PlusIcon /> Novo plano
        </Button>
      </PageHead>
      {plans.error ? (
        <LoadError error={plans.error} onRetry={plans.retry} />
      ) : !plans.data ? (
        <Skeleton className="h-64" />
      ) : (
        <>
          <Card>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="border-b border-border bg-subtle text-left text-xs text-muted-foreground">
                  <tr>
                    {["Plano", "Preço", "Empresas", "Busca manual", "Automática", "Alertas", "Exportação", ""].map((h, i) => (
                      <th key={i} className="px-5 py-3 font-medium whitespace-nowrap">
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {plans.data.map((p) => (
                    <tr key={p.id_plan} className="hover:bg-subtle">
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-2">
                          <span className="font-semibold">{p.name}</span>
                          <span className="font-mono text-xs text-muted-foreground">{p.code}</span>
                          {p.is_default && <Badge variant="secondary">Padrão</Badge>}
                        </div>
                      </td>
                      <td className="px-5 py-3.5 whitespace-nowrap">{priceLabel(p)}</td>
                      <td className="num px-5 py-3.5">{limit(p.max_suppliers)}</td>
                      <td className="num px-5 py-3.5 whitespace-nowrap">
                        {p.manual_match_per_week == null && p.manual_match_per_month == null ? "Ilimitada" : `${p.manual_match_per_week ?? "∞"}/sem · ${p.manual_match_per_month ?? "∞"}/mês`}
                      </td>
                      <td className="px-5 py-3.5">
                        <YesNo value={p.auto_match} />
                      </td>
                      <td className="px-5 py-3.5">
                        <YesNo value={p.opportunity_alerts} />
                      </td>
                      <td className="px-5 py-3.5">
                        <YesNo value={p.opportunity_export} />
                      </td>
                      <td className="px-5 py-3.5 text-right">
                        <Button size="sm" variant="ghost" onClick={() => setEditing({ plan: p })}>
                          <PencilIcon /> Editar
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
          <p className="flex items-center gap-2 px-1 text-sm text-muted-foreground">
            <InfoIcon className="size-4 shrink-0" /> Quem não tem plano atribuído fica no plano padrão. Por isso sempre existe um: a API recusa remover ou desmarcar o último.
          </p>
          <UsersAdmin plans={plans.data} />
        </>
      )}
      {editing && <PlanDialog key={editing.plan?.id_plan ?? "new"} plan={editing.plan} open onClose={() => setEditing(null)} />}
    </div>
  )
}
