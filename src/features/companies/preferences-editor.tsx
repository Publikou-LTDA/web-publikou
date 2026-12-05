"use client"

import Link from "next/link"
import { useRouter } from "next/navigation"
import { useCallback, useEffect, useMemo, useState, useTransition } from "react"
import { AnimatePresence, motion } from "motion/react"
import { SaveIcon, Undo2Icon } from "lucide-react"
import { Button, buttonVariants } from "@/components/ui/button"
import { LoadError, Panel, Skeleton } from "@/components/app/page"
import { useToast } from "@/components/ui/toaster"
import { useApp } from "@/features/app/app-provider"
import { usageKey } from "@/features/app/usage-mini"
import { savePreferencesAction } from "@/features/onboarding/actions"
import { EMPTY_FORM, fromResponse, pickedCount, toRequest, type PreferencesForm } from "@/features/onboarding/form"
import { ProductsPicker } from "@/features/onboarding/products-picker"
import { WherePicker } from "@/features/onboarding/where-picker"
import { invalidate } from "@/hooks/use-remote"
import { apiMessage } from "@/lib/messages"
import type { Supplier } from "@/types/api"
import { AdvancedPreferences } from "./advanced-preferences"
import { preferencesKey, usePreferences } from "./data"

/** /empresas/:id/o-que-eu-vendo — GET, then POST (first time) or PUT (replaces everything) .../preferences. */
export function PreferencesEditor({ supplier }: { supplier: Supplier }) {
  const id = supplier.id_supplier
  const router = useRouter()
  const toast = useToast()
  const { me } = useApp()
  const prefs = usePreferences(id)
  const [form, setForm] = useState<PreferencesForm | null>(null)
  const [baseline, setBaseline] = useState("")
  const [saving, startSaving] = useTransition()
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (prefs.data === undefined || form) return
    const initial = prefs.data ? fromResponse(prefs.data) : EMPTY_FORM
    setForm(initial)
    setBaseline(JSON.stringify(toRequest(initial)))
  }, [prefs.data, form])

  const update = useCallback((patch: Partial<PreferencesForm>) => setForm((f) => (f ? { ...f, ...patch } : f)), [])
  const request = useMemo(() => (form ? toRequest(form) : null), [form])
  const dirty = !!request && JSON.stringify(request) !== baseline
  const rangeError = request && request.value_min != null && request.value_max != null && request.value_min > request.value_max ? "O mínimo não pode ser maior que o máximo." : undefined

  useEffect(() => {
    if (!dirty) return
    const warn = (e: BeforeUnloadEvent) => e.preventDefault()
    window.addEventListener("beforeunload", warn)
    return () => window.removeEventListener("beforeunload", warn)
  }, [dirty])

  if (prefs.error) return <LoadError error={prefs.error} onRetry={prefs.retry} />
  if (!form || !request)
    return (
      <div className="space-y-5">
        <Skeleton className="h-[480px]" />
        <Skeleton className="h-64" />
      </div>
    )

  function save() {
    if (!request || rangeError) return
    setError(null)
    startSaving(async () => {
      const method = prefs.data ? "PUT" : "POST"
      const res = await savePreferencesAction(id, request, method)
      if (!res.ok) {
        setError(apiMessage(res.code))
        return
      }
      setBaseline(JSON.stringify(request))
      invalidate(preferencesKey(id))
      invalidate(`opps:${id}`)
      invalidate(usageKey(id))
      if (me?.plan.auto_match) toast({ title: "Salvo", description: "A busca automática já rodou com as novas escolhas." })
      else toast({ title: "Salvo", description: "Rode uma busca para ver as compras que combinam.", action: { label: "Buscar agora", run: () => router.push(`/empresas/${id}/oportunidades?buscar=1`) } })
    })
  }

  return (
    <div className="space-y-5 pb-24">
      <Panel title="Produtos e serviços" description="Item do catálogo vale mais que categoria; categoria vale mais que palavra-chave.">
        <ProductsPicker form={form} update={update} />
      </Panel>
      <Panel title="Onde e como você atende" description="Locais e filtros tiram da lista o que não serve.">
        <WherePicker form={form} update={update} />
      </Panel>
      <AdvancedPreferences form={form} update={update} rangeError={rangeError} />

      <AnimatePresence>
        {(dirty || error) && (
          <motion.div
            initial={{ y: 80, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 80, opacity: 0 }}
            transition={{ type: "spring", stiffness: 380, damping: 32 }}
            className="fixed inset-x-4 bottom-4 z-30 mx-auto flex max-w-2xl flex-wrap items-center gap-3 rounded-[22px] border border-border bg-popover p-3 pl-5 shadow-lg md:left-[calc(268px+16px)]"
            role="region"
            aria-label="Alterações"
          >
            <div className="min-w-0 flex-1 text-sm">
              <p className="font-semibold">{error ? "Não foi possível salvar" : "Alterações não salvas"}</p>
              <p className={error ? "text-destructive" : "text-muted-foreground"}>{error ?? (pickedCount(form) ? "Salve para a busca usar as novas escolhas." : "Sem itens, categorias ou palavras, a busca não encontra nada.")}</p>
            </div>
            <Button
              variant="ghost"
              onClick={() => {
                const initial = prefs.data ? fromResponse(prefs.data) : EMPTY_FORM
                setForm(initial)
                setError(null)
              }}
              disabled={saving}
            >
              <Undo2Icon /> Descartar
            </Button>
            <Button onClick={save} loading={saving} disabled={!!rangeError}>
              {!saving && <SaveIcon />} Salvar
            </Button>
          </motion.div>
        )}
      </AnimatePresence>
      {!dirty && !prefs.data && (
        <p className="text-center text-sm text-muted-foreground">
          Primeira vez aqui? Faça as escolhas e salve. Ou use o{" "}
          <Link href="/empresas/nova" className={buttonVariants({ variant: "link", className: "h-auto" })}>
            cadastro guiado
          </Link>
          .
        </p>
      )}
    </div>
  )
}
