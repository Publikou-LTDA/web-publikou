"use client"

import { useState, useTransition } from "react"
import { AnimatePresence, motion } from "motion/react"
import { ArrowRightIcon, Building2Icon, CircleCheckIcon, SearchIcon } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Field, fieldMessageId } from "@/components/form/field"
import { EASE_OUT } from "@/components/motion/reveal"
import { useShake } from "@/features/auth/use-shake"
import { COMPANY_SIZE_LABEL, formatTaxId, properName } from "@/lib/format"
import type { Supplier } from "@/types/api"
import { createSupplierAction } from "./actions"
import { formatCnpj, isValidCnpj, normalizeCnpj } from "./cnpj"
import { onboardingMessage } from "./messages"

/** Step 1: CNPJ → POST /internal/supplier, which looks the company up at the Receita and registers it. */
export function StepCompany({ supplier, onCreated, onNext }: { supplier: Supplier | null; onCreated: (s: Supplier) => void; onNext: () => void }) {
  const [cnpj, setCnpj] = useState("")
  const [error, setError] = useState<string | null>(null)
  const [pending, startTransition] = useTransition()
  const shake = useShake(error)

  function submit(e: React.FormEvent) {
    e.preventDefault()
    if (!isValidCnpj(cnpj)) {
      setError(normalizeCnpj(cnpj).length < 14 ? "O CNPJ tem 14 caracteres. Confira se digitou tudo." : "Este CNPJ não é válido. Confira os números.")
      return
    }
    setError(null)
    startTransition(async () => {
      const res = await createSupplierAction(normalizeCnpj(cnpj))
      if (res.ok) onCreated(res.supplier)
      else setError(onboardingMessage(res.code))
    })
  }

  if (supplier) return <CompanyFound supplier={supplier} onNext={onNext} />

  return (
    <div className="grid gap-5">
      <motion.form onSubmit={submit} noValidate className="grid gap-4" key={shake.key} animate={shake.animate} transition={shake.transition}>
        <Field id="company-cnpj" label="CNPJ" error={error ?? undefined} hint="Aceita CNPJ com letras. Atendemos MEI, ME e EPP.">
          <Input
            id="company-cnpj"
            icon={<Building2Icon />}
            className="font-mono tracking-wide"
            placeholder="00.000.000/0000-00"
            autoComplete="off"
            autoFocus
            value={cnpj}
            onChange={(e) => {
              setCnpj(formatCnpj(e.target.value))
              setError(null)
            }}
            aria-invalid={!!error || undefined}
            aria-describedby={fieldMessageId("company-cnpj")}
            disabled={pending}
          />
        </Field>
        <Button type="submit" size="xl" className="w-full" loading={pending}>
          {pending ? "Consultando a Receita…" : "Consultar CNPJ"}
        </Button>
      </motion.form>
      <AnimatePresence>
        {pending && (
          <motion.div
            key="scan"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, height: 0 }}
            className="relative overflow-hidden rounded-[20px] bg-subtle p-5 ring-1 ring-border"
            aria-hidden
          >
            <motion.div className="absolute inset-y-0 w-1/3 bg-primary-soft" animate={{ x: ["-100%", "300%"] }} transition={{ duration: 1.1, repeat: Infinity, ease: "easeInOut" }} />
            <div className="relative flex items-center gap-4">
              <motion.span animate={{ rotate: [0, 12, -12, 0] }} transition={{ duration: 1, repeat: Infinity }} className="grid size-11 place-items-center rounded-full bg-primary-soft text-primary">
                <SearchIcon className="size-5" />
              </motion.span>
              <div className="space-y-2">
                <div className="h-3 w-44 rounded-full bg-muted" />
                <div className="h-3 w-28 rounded-full bg-muted" />
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

function CompanyFound({ supplier, onNext }: { supplier: Supplier; onNext: () => void }) {
  const name = supplier.trade_name || properName(supplier.legal_name)
  return (
    <div className="grid gap-5">
      <motion.div initial={{ opacity: 0, scale: 0.94, y: 10 }} animate={{ opacity: 1, scale: 1, y: 0 }} transition={{ type: "spring", stiffness: 300, damping: 22 }} className="overflow-hidden rounded-[22px] ring-1 ring-border">
        <div className="flex items-center gap-3 bg-success-soft px-5 py-3 text-sm font-semibold text-success">
          <motion.span initial={{ scale: 0 }} animate={{ scale: [0, 1.3, 1] }} transition={{ delay: 0.15, duration: 0.4 }}>
            <CircleCheckIcon className="size-5" />
          </motion.span>
          Empresa cadastrada com os dados da Receita
        </div>
        <div className="flex items-center gap-3 bg-card p-4">
          <span className="grid size-11 shrink-0 place-items-center rounded-full bg-primary font-heading text-sm font-semibold text-primary-foreground">{name.slice(0, 2).toUpperCase()}</span>
          <div className="min-w-0 flex-1">
            <p className="truncate font-heading text-lg font-semibold">{name}</p>
            <p className="truncate text-sm text-muted-foreground">{properName(supplier.legal_name)}</p>
            <p className="font-mono text-xs text-muted-foreground">{formatTaxId(supplier.tax_id)}</p>
          </div>
          <Badge variant="blue">{COMPANY_SIZE_LABEL[supplier.company_size]}</Badge>
        </div>
      </motion.div>
      <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2, ease: EASE_OUT }} className="flex justify-end">
        <Button size="lg" onClick={onNext}>
          Continuar <ArrowRightIcon />
        </Button>
      </motion.div>
    </div>
  )
}
