"use client"

import { useRouter } from "next/navigation"
import { useEffect, useState } from "react"
import { AnimatePresence, motion } from "motion/react"
import { CircleCheckIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Field } from "@/components/form/field"
import { AppDialog, KV } from "@/components/app/page"
import { useApp } from "@/features/app/app-provider"
import { createSupplierAction } from "@/features/onboarding/actions"
import { formatCnpj, isValidCnpj, normalizeCnpj } from "@/features/onboarding/cnpj"
import { onboardingMessage } from "@/features/onboarding/messages"
import { COMPANY_SIZE_LABEL, properName } from "@/lib/format"
import type { Supplier } from "@/types/api"

/** "Adicionar empresa": POST /internal/supplier looks the CNPJ up at the Receita and registers it in one step. */
export function NewCompanyDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const router = useRouter()
  const { refresh, setActive } = useApp()
  const [value, setValue] = useState("")
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [result, setResult] = useState<Supplier | null>(null)

  useEffect(() => {
    if (open) {
      setValue("")
      setError(null)
      setResult(null)
    }
  }, [open])

  async function look() {
    if (!isValidCnpj(value)) {
      setError(normalizeCnpj(value).length !== 14 ? "O CNPJ tem 14 caracteres." : "Este CNPJ não é válido. Confira os números.")
      return
    }
    setBusy(true)
    const res = await createSupplierAction(normalizeCnpj(value))
    setBusy(false)
    if (!res.ok) return setError(onboardingMessage(res.code))
    setResult(res.supplier)
    refresh()
  }

  function open_(s: Supplier) {
    setActive(s.id_supplier)
    onClose()
    router.push(`/empresas/${s.id_supplier}?editar=1`)
  }

  return (
    <AppDialog
      open={open}
      onClose={onClose}
      title="Adicionar empresa"
      description="Digite o CNPJ. Buscamos razão social e porte na Receita."
      footer={
        <>
          <Button variant="outline" onClick={onClose}>
            {result ? "Fechar" : "Cancelar"}
          </Button>
          {result ? (
            <Button onClick={() => open_(result)}>Dizer o que vende</Button>
          ) : (
            <Button loading={busy} onClick={look}>
              {busy ? "Consultando…" : "Consultar CNPJ"}
            </Button>
          )}
        </>
      }
    >
      <div className="grid gap-4">
        <Field id="new-company" label="CNPJ" error={error ?? undefined} hint="Aceita CNPJ com letras. Atendemos MEI, ME e EPP.">
          <Input
            id="new-company"
            className="font-mono"
            value={value}
            disabled={!!result}
            aria-invalid={!!error || undefined}
            placeholder="00.000.000/0000-00"
            onChange={(e) => {
              setValue(formatCnpj(e.target.value))
              setError(null)
            }}
          />
        </Field>
        <AnimatePresence>
          {result && (
            <motion.div key="r" initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} className="overflow-hidden">
              <div className="overflow-hidden rounded-xl border border-border">
                <div className="flex items-center gap-2 border-b border-border bg-success-soft px-4 py-2 text-sm font-semibold text-success">
                  <CircleCheckIcon className="size-4" /> Encontramos a empresa na Receita
                </div>
                <div className="grid grid-cols-2 gap-3 p-4 text-sm">
                  <KV k="Nome fantasia" v={result.trade_name ?? "—"} />
                  <KV k="Porte" v={COMPANY_SIZE_LABEL[result.company_size]} />
                  <KV className="col-span-2" k="Razão social" v={properName(result.legal_name)} />
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </AppDialog>
  )
}
