"use client"

import type { ReactNode } from "react"
import { motion } from "motion/react"
import { Building2Icon, MapPinIcon, PackageIcon, SlidersHorizontalIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import { EASE_OUT } from "@/components/motion/reveal"
import { catalogName, COMPANY_SIZE_LABEL, formatTaxId, MODALITY_LABEL, properName, STATES } from "@/lib/format"
import type { Supplier } from "@/types/api"
import { pickedCount, type PreferencesForm } from "./form"

function Row({ icon, label, title, detail, onEdit, index }: { icon: ReactNode; label: string; title: ReactNode; detail?: ReactNode; onEdit?: () => void; index: number }) {
  return (
    <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.08 * index, duration: 0.35, ease: EASE_OUT }} className="flex items-center gap-3 rounded-2xl bg-subtle p-3 ring-1 ring-border">
      <span className="grid size-9 shrink-0 place-items-center rounded-full bg-primary-soft text-primary [&_svg]:size-4">{icon}</span>
      <div className="min-w-0 flex-1">
        <p className="text-xs text-muted-foreground">{label}</p>
        <p className="truncate font-semibold">{title}</p>
        {detail && <p className="truncate text-xs text-muted-foreground">{detail}</p>}
      </div>
      {onEdit && (
        <Button size="sm" variant="ghost" onClick={onEdit}>
          Alterar
        </Button>
      )}
    </motion.div>
  )
}

const VALUE_LABEL: Record<string, string> = { "": "Qualquer valor", "50000": "Até R$ 50 mil", "200000": "Até R$ 200 mil", "1000000": "Até R$ 1 milhão" }

/** Step 4: everything at a glance, each block editable. */
export function Review({ supplier, form, goTo }: { supplier: Supplier; form: PreferencesForm; goTo: (step: number) => void }) {
  const picks = [...Object.values(form.items).map((i) => i.name), ...Object.values(form.classes).map((c) => c.name)].map(catalogName).concat(form.keywords)
  const where =
    form.where === "states" && form.states.length
      ? form.states.length === STATES.length
        ? "Brasil inteiro"
        : form.states.join(", ")
      : form.where === "cities" && form.cities.length
        ? form.cities.map((c) => `${properName(c.name)}/${c.state_code}`).join(", ")
        : "O estado da empresa"
  const kinds = [form.material && "materiais", form.service && "serviços"].filter(Boolean).join(" e ")
  const filters = [VALUE_LABEL[form.valueMax], Number(form.minDays) ? `pelo menos ${form.minDays} dias para a proposta` : null, form.meEppOnly ? "só exclusivas ME/EPP" : null].filter(Boolean).join(" · ")
  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-2.5">
      <Row index={0} icon={<Building2Icon />} label="Empresa" title={supplier.trade_name || properName(supplier.legal_name)} detail={`${COMPANY_SIZE_LABEL[supplier.company_size]} · ${formatTaxId(supplier.tax_id)}`} />
      <Row index={1} icon={<PackageIcon />} label="O que vende" title={`${pickedCount(form)} escolhas`} detail={picks.slice(0, 4).join(", ")} onEdit={() => goTo(1)} />
      <Row index={2} icon={<MapPinIcon />} label="Onde atende" title={where} detail={kinds ? `Recebe ${kinds}` : undefined} onEdit={() => goTo(2)} />
      <Row index={3} icon={<SlidersHorizontalIcon />} label="Filtros" title={filters} detail={form.modalities.length ? `Prefere ${form.modalities.map((m) => MODALITY_LABEL[m]).join(", ")}` : undefined} onEdit={() => goTo(2)} />
    </div>
  )
}
