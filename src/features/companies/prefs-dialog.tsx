import { useNavigate } from "react-router"
import { useCallback, useEffect, useMemo, useState } from "react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { useToast } from "@/components/ui/toaster"
import { ConfirmDialog } from "@/features/admin/confirm"
import { AppDialog, CloseButton, LineTabs, Skeleton } from "@/components/app/page"
import { FormAlert } from "@/components/form/form-alert"
import { supplierName, useApp } from "@/features/app/app-provider"
import { usageKey } from "@/features/app/usage-mini"
import { savePreferencesAction } from "@/features/onboarding/actions"
import { EMPTY_FORM, fromResponse, pickedCount, toRequest, type PreferencesForm } from "@/features/onboarding/form"
import { ProductsPicker } from "@/features/onboarding/products-picker"
import { WherePicker } from "@/features/onboarding/where-picker"
import { invalidate } from "@/hooks/use-remote"
import { apiMessage } from "@/lib/messages"
import type { PreferencesRes, Supplier } from "@/types/api"
import { AdvancedPreferences } from "./advanced-preferences"
import { preferencesKey } from "./data"

/** "Editar interesses": GET → POST (first time) or PUT (replaces everything) .../preferences. */
export function PrefsDialog({ open, onClose, supplier, saved }: { open: boolean; onClose: () => void; supplier: Supplier; saved: PreferencesRes | null | undefined }) {
  const id = supplier.id_supplier
  const navigate = useNavigate()
  const toast = useToast()
  const { me } = useApp()
  const [tab, setTab] = useState<"vende" | "onde">("vende")
  const [form, setForm] = useState<PreferencesForm>(EMPTY_FORM)
  const [baseline, setBaseline] = useState("")
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [leaving, setLeaving] = useState(false)

  useEffect(() => {
    if (!open || saved === undefined) return
    const initial = saved ? fromResponse(saved) : EMPTY_FORM
    setForm(initial)
    setBaseline(JSON.stringify(toRequest(initial)))
    setTab("vende")
    setError(null)
  }, [open, saved])

  const update = useCallback((patch: Partial<PreferencesForm>) => setForm((f) => ({ ...f, ...patch })), [])
  const request = useMemo(() => toRequest(form), [form])
  const dirty = JSON.stringify(request) !== baseline
  const rangeError = request.value_min != null && request.value_max != null && request.value_min > request.value_max ? "O mínimo não pode ser maior que o máximo." : undefined

  // Esc, a click outside, "Cancelar" and the X all pass here: nothing chosen is lost without asking.
  const close = () => (dirty && !saving ? setLeaving(true) : !saving && onClose())
  useEffect(() => {
    if (!open || !dirty) return
    const onLeave = (e: BeforeUnloadEvent) => e.preventDefault()
    window.addEventListener("beforeunload", onLeave)
    return () => window.removeEventListener("beforeunload", onLeave)
  }, [open, dirty])

  async function save() {
    if (rangeError) return setTab("onde")
    setSaving(true)
    setError(null)
    const res = await savePreferencesAction(id, request, saved ? "PUT" : "POST")
    setSaving(false)
    if (!res.ok) return setError(apiMessage(res.code))
    invalidate(preferencesKey(id))
    invalidate(`opps:${id}`)
    invalidate(usageKey(id))
    onClose()
    if (me?.plan.auto_match) toast({ title: "Interesses salvos", description: "Já recalculamos a compatibilidade." })
    else toast({ title: "Interesses salvos", description: "Rode uma busca para ver a nova compatibilidade.", action: { label: "Buscar agora", run: () => navigate(`/empresas/${id}/oportunidades?buscar=1`) } })
  }

  return (
    <>
      <AppDialog open={open} onClose={close} size={tab === "vende" ? "xl" : "lg"} raw label="Editar interesses">
        <div className="flex items-start gap-3 border-b border-border px-6 pt-5 pb-0">
          <div className="flex-1 space-y-3">
            <div>
              <h2 className="font-heading text-xl font-semibold">O que {supplierName(supplier)} vende</h2>
              <p className="text-sm text-muted-foreground">Mude quando quiser; a compatibilidade é recalculada.</p>
            </div>
            <LineTabs
              value={tab}
              onChange={setTab}
              items={[
                { value: "vende", label: "O que vende", count: pickedCount(form) },
                { value: "onde", label: "Onde atende e filtros" },
              ]}
            />
          </div>
          <CloseButton onClose={close} />
        </div>
        <div className="flex-1 overflow-y-auto px-6 py-6">
          {saved === undefined ? (
            <Skeleton className="h-[420px]" />
          ) : tab === "vende" ? (
            <ProductsPicker form={form} update={update} />
          ) : (
            <div className="grid gap-7">
              <WherePicker form={form} update={update} />
              <AdvancedPreferences form={form} update={update} rangeError={rangeError} />
            </div>
          )}
          <div className="mt-4">
            <FormAlert show={!!error} title={error ?? ""} />
          </div>
        </div>
        <div className="flex items-center gap-2 border-t border-border bg-subtle px-6 py-4">
          {dirty ? (
            <Badge variant="warning" dot="bg-warning">
              Alterações não salvas
            </Badge>
          ) : (
            <span className="text-sm text-muted-foreground">Nada alterado</span>
          )}
          <span className="flex-1" />
          <Button variant="ghost" onClick={close}>
            Cancelar
          </Button>
          <Button loading={saving} disabled={!dirty} onClick={save}>
            Salvar
          </Button>
        </div>
      </AppDialog>
      <ConfirmDialog
        open={leaving && open}
        onOpenChange={setLeaving}
        title="Descartar as alterações?"
        description="O que você mudou nos interesses ainda não foi salvo."
        cancelLabel="Continuar editando"
        confirmLabel="Descartar alterações"
        destructive
        onConfirm={() => {
          setLeaving(false)
          onClose()
        }}
      />
    </>
  )
}
