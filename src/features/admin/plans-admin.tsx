"use client"

import { useState } from "react"
import { motion } from "motion/react"
import { PencilIcon, PlusIcon, SearchIcon, StarIcon, Trash2Icon, UserCogIcon } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Switch } from "@/components/ui/switch"
import { useToast } from "@/components/ui/toaster"
import { LoadError, PageHead, Panel, Skeleton } from "@/components/app/page"
import { Field } from "@/components/form/field"
import { FormAlert } from "@/components/form/form-alert"
import { EASE_OUT } from "@/components/motion/reveal"
import { planFeatures } from "@/components/plan/plan-card"
import { invalidate, useRemote } from "@/hooks/use-remote"
import { formatDate } from "@/lib/dates"
import { formatPrice } from "@/lib/format"
import { apiMessage } from "@/lib/messages"
import type { GetUserPlanRes, Plan, PlanCode, PlanInput } from "@/types/api"
import { createPlanAction, deletePlanAction, getUserPlanAction, setUserPlanAction, updatePlanAction } from "./actions"
import { ConfirmDialog } from "./confirm"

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

/** Create (POST /internal/plan) or replace every field (PUT /internal/plan/:id). Empty limits mean unlimited. */
function PlanDialog({ plan, open, onOpenChange }: { plan: Plan | null; open: boolean; onOpenChange: (v: boolean) => void }) {
  const toast = useToast()
  const [draft, setDraft] = useState<Draft>(toDraft(plan ?? undefined))
  const [error, setError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)
  const set = (patch: Partial<Draft>) => setDraft((d) => ({ ...d, ...patch }))
  const nums = (v: string) => v.replace(/[^\d,.]/g, "")

  async function save() {
    if (!draft.name.trim()) return setError("Dê um nome ao plano.")
    setSaving(true)
    setError(null)
    const res = plan ? await updatePlanAction(plan.id_plan, toInput(draft)) : await createPlanAction(toInput(draft))
    setSaving(false)
    if (!res.ok) return setError(apiMessage(res.code))
    toast({ title: plan ? "Plano atualizado" : "Plano criado", description: draft.name })
    invalidate("admin:plans")
    onOpenChange(false)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-xl">
        <DialogTitle>{plan ? `Editar ${plan.name}` : "Novo plano"}</DialogTitle>
        <DialogDescription className="mt-1">Limites em branco são ilimitados. Preço em branco é &quot;sob consulta&quot;.</DialogDescription>
        <div className="mt-6 grid gap-4">
          <FormAlert show={!!error} title={error ?? ""} />
          <div className="grid gap-4 sm:grid-cols-[140px_minmax(0,1fr)]">
            <Field id="plan-code" label="Código">
              <select id="plan-code" value={draft.code} onChange={(e) => set({ code: e.target.value })} className="h-11 rounded-xl border border-input bg-background px-3 text-sm">
                <option value="free">free</option>
                <option value="pro">pro</option>
                <option value="premium">premium</option>
              </select>
            </Field>
            <Field id="plan-name" label="Nome">
              <Input id="plan-name" value={draft.name} maxLength={100} onChange={(e) => set({ name: e.target.value })} />
            </Field>
          </div>
          <Field id="plan-description" label="Descrição" optional>
            <Input id="plan-description" value={draft.description} onChange={(e) => set({ description: e.target.value })} />
          </Field>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field id="plan-price" label="Preço mensal (R$)">
              <Input id="plan-price" inputMode="decimal" placeholder="Sob consulta" value={draft.price} onChange={(e) => set({ price: nums(e.target.value) })} />
            </Field>
            <Field id="plan-suppliers" label="Empresas">
              <Input id="plan-suppliers" inputMode="numeric" placeholder="Ilimitadas" value={draft.max_suppliers} onChange={(e) => set({ max_suppliers: e.target.value.replace(/\D/g, "") })} />
            </Field>
            <Field id="plan-week" label="Buscas manuais por semana">
              <Input id="plan-week" inputMode="numeric" placeholder="Ilimitadas" value={draft.week} onChange={(e) => set({ week: e.target.value.replace(/\D/g, "") })} />
            </Field>
            <Field id="plan-month" label="Buscas manuais por mês">
              <Input id="plan-month" inputMode="numeric" placeholder="Ilimitadas" value={draft.month} onChange={(e) => set({ month: e.target.value.replace(/\D/g, "") })} />
            </Field>
          </div>
          <div className="grid gap-3 rounded-2xl border border-border p-4 sm:grid-cols-2">
            {(
              [
                ["auto_match", "Busca automática diária"],
                ["opportunity_alerts", "Alertas de oportunidades"],
                ["opportunity_export", "Exportação de oportunidades"],
                ["is_default", "Plano padrão (novos usuários)"],
              ] as const
            ).map(([key, label]) => (
              <label key={key} className="flex cursor-pointer items-center justify-between gap-3 text-sm">
                {label}
                <Switch checked={draft[key]} onCheckedChange={(v) => set({ [key]: v })} aria-label={label} />
              </label>
            ))}
          </div>
        </div>
        <div className="mt-6 flex justify-end gap-2">
          <Button variant="ghost" onClick={() => onOpenChange(false)} disabled={saving}>
            Cancelar
          </Button>
          <Button onClick={save} loading={saving}>
            {plan ? "Salvar" : "Criar plano"}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}

/** Change a user's plan: GET then PUT /internal/user/:id/plan. The API has no user search, so it takes the id. */
function UserPlan({ plans }: { plans: Plan[] }) {
  const toast = useToast()
  const [idUser, setIdUser] = useState("")
  const [current, setCurrent] = useState<(GetUserPlanRes & { id: string }) | null>(null)
  const [choice, setChoice] = useState("")
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState<"get" | "put" | null>(null)

  async function lookup(e: React.FormEvent) {
    e.preventDefault()
    if (!idUser.trim()) return
    setBusy("get")
    setError(null)
    const res = await getUserPlanAction(idUser.trim())
    setBusy(null)
    if (!res.ok) {
      setCurrent(null)
      return setError(res.status === 404 ? "Usuário não encontrado." : apiMessage(res.code))
    }
    setCurrent({ ...res.data, id: idUser.trim() })
    setChoice(res.data.plan.id_plan)
  }

  async function change() {
    if (!current) return
    setBusy("put")
    const res = await setUserPlanAction(current.id, choice)
    setBusy(null)
    if (!res.ok) return setError(apiMessage(res.code))
    const plan = plans.find((p) => p.id_plan === choice)
    toast({ title: "Plano trocado", description: plan ? `Agora no ${plan.name}` : undefined })
    setCurrent({ ...current, plan: plan ?? current.plan, user_plan: res.data.user_plan })
  }

  return (
    <Panel title="Plano de um usuário" description="Encerra o plano ativo e começa o novo na hora.">
      <form onSubmit={lookup} className="flex gap-2">
        <Input icon={<UserCogIcon />} placeholder="id do usuário (usr_…)" value={idUser} onChange={(e) => setIdUser(e.target.value)} className="font-mono text-sm" aria-label="Id do usuário" />
        <Button type="submit" variant="outline" loading={busy === "get"}>
          {busy !== "get" && <SearchIcon />} Consultar
        </Button>
      </form>
      <div className="mt-3">
        <FormAlert show={!!error} title={error ?? ""} />
      </div>
      {current && (
        <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ ease: EASE_OUT }} className="mt-4 space-y-4">
          <div className="rounded-2xl bg-subtle p-4 text-sm ring-1 ring-border">
            <p>
              Plano atual: <span className="font-semibold">{current.plan.name}</span>
              {current.user_plan ? ` desde ${formatDate(current.user_plan.started_at)}` : " (padrão)"}
            </p>
            <p className="text-muted-foreground">
              {current.supplier_count} {current.supplier_count === 1 ? "empresa cadastrada" : "empresas cadastradas"}
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <select value={choice} onChange={(e) => setChoice(e.target.value)} className="h-11 flex-1 rounded-xl border border-input bg-background px-3 text-sm" aria-label="Novo plano">
              {plans.map((p) => (
                <option key={p.id_plan} value={p.id_plan}>
                  {p.name}
                </option>
              ))}
            </select>
            <Button onClick={change} loading={busy === "put"} disabled={choice === current.plan.id_plan}>
              Trocar plano
            </Button>
          </div>
        </motion.div>
      )}
    </Panel>
  )
}

/** /admin/planos — plan CRUD and the plan of a user. */
export function PlansAdmin() {
  const toast = useToast()
  const plans = usePlans()
  const [editing, setEditing] = useState<{ plan: Plan | null } | null>(null)
  const [removing, setRemoving] = useState<Plan | null>(null)
  return (
    <>
      <PageHead title="Planos e usuários" description="Os planos ativos e a troca de plano de um usuário.">
        <Button onClick={() => setEditing({ plan: null })}>
          <PlusIcon /> Novo plano
        </Button>
      </PageHead>
      {plans.error ? (
        <LoadError error={plans.error} onRetry={plans.retry} />
      ) : !plans.data ? (
        <Skeleton className="h-64" />
      ) : (
        <div className="grid gap-4 md:grid-cols-3">
          {plans.data.map((p, i) => (
            <motion.section key={p.id_plan} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, ease: EASE_OUT, delay: i * 0.06 }} className="flex flex-col rounded-[22px] border border-border bg-card p-5 shadow-xs">
              <div className="flex items-center gap-2">
                <h2 className="font-heading text-xl font-semibold">{p.name}</h2>
                <code className="rounded bg-muted px-1.5 py-0.5 font-mono text-[11px] text-muted-foreground">{p.code}</code>
                {p.is_default && (
                  <Badge variant="blue">
                    <StarIcon /> Padrão
                  </Badge>
                )}
              </div>
              <p className="num mt-2 font-heading text-2xl font-semibold">{p.price == null ? "Sob consulta" : p.price === 0 ? "Gratuito" : `R$ ${formatPrice(p.price)}`}</p>
              <ul className="mt-4 flex-1 space-y-1.5 text-sm">
                {planFeatures(p).map((f) => (
                  <li key={f.label} className={f.included ? "" : "text-faint line-through"}>
                    {f.label}
                  </li>
                ))}
              </ul>
              <div className="mt-5 flex gap-2">
                <Button size="sm" variant="outline" className="flex-1" onClick={() => setEditing({ plan: p })}>
                  <PencilIcon /> Editar
                </Button>
                <Button size="sm" variant="ghost" aria-label={`Remover ${p.name}`} onClick={() => setRemoving(p)} disabled={p.is_default} title={p.is_default ? "O plano padrão não pode ser removido" : undefined}>
                  <Trash2Icon />
                </Button>
              </div>
            </motion.section>
          ))}
        </div>
      )}
      <div className="mt-6 max-w-2xl">{plans.data && <UserPlan plans={plans.data} />}</div>
      {editing && <PlanDialog key={editing.plan?.id_plan ?? "new"} plan={editing.plan} open onOpenChange={(v) => !v && setEditing(null)} />}
      <ConfirmDialog
        open={!!removing}
        onOpenChange={(v) => !v && setRemoving(null)}
        title={`Remover o plano ${removing?.name ?? ""}?`}
        description="Ele deixa de aparecer para novos usuários. Planos em uso ou o padrão não podem ser removidos."
        confirmLabel="Remover"
        destructive
        onConfirm={async () => {
          if (!removing) return
          const res = await deletePlanAction(removing.id_plan)
          setRemoving(null)
          if (res.ok) {
            toast({ title: "Plano removido" })
            invalidate("admin:plans")
          } else toast({ tone: "error", title: "Não foi possível remover", description: apiMessage(res.code) })
        }}
      />
    </>
  )
}
