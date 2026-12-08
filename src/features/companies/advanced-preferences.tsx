import { useState, type ReactNode } from "react"
import { AnimatePresence, motion } from "motion/react"
import { ChevronDownIcon } from "lucide-react"
import { cn } from "cn"
import { ChoiceChips, ToggleChip } from "@/components/ui/chip"
import { Input } from "@/components/ui/input"
import { Field } from "@/components/form/field"
import { EASE_OUT } from "@/components/motion/reveal"
import { DISPUTE_MODE_LABEL, JUDGMENT_CRITERION_LABEL, MODALITY_LABEL } from "@/lib/format"
import type { DisputeMode, JudgmentCriterion, Modality } from "@/types/api"
import { SYNCED_MODALITIES, type PreferencesForm } from "@/features/onboarding/form"

const ALL_MODALITIES = Object.keys(MODALITY_LABEL) as Modality[]
const OTHER_MODALITIES = ALL_MODALITIES.filter((m) => !SYNCED_MODALITIES.includes(m))
const TRI: ["" | "true" | "false", string][] = [
  ["", "Indiferente"],
  ["true", "Prefiro"],
  ["false", "Evito"],
]

function toggle<T>(list: T[], value: T) {
  return list.includes(value) ? list.filter((x) => x !== value) : [...list, value]
}

function Group({ title, help, children }: { title: string; help?: string; children: ReactNode }) {
  return (
    <section className="grid gap-3">
      <div>
        <p className="text-sm font-semibold">{title}</p>
        {help && <p className="text-[13px] text-muted-foreground">{help}</p>}
      </div>
      {children}
    </section>
  )
}

/** The rest of PreferencesReq: exact value range and deadline, and the hiring preferences that only add to the score. */
export function AdvancedPreferences({ form, update, rangeError }: { form: PreferencesForm; update: (patch: Partial<PreferencesForm>) => void; rangeError?: string }) {
  const [open, setOpen] = useState(false)
  const [moreModalities, setMoreModalities] = useState(form.modalities.some((m) => !SYNCED_MODALITIES.includes(m)))
  const digits = (v: string) => v.replace(/[^\d]/g, "")
  return (
    <div className="overflow-hidden rounded-[22px] border border-border bg-card">
      <button type="button" onClick={() => setOpen((v) => !v)} aria-expanded={open} className="flex w-full items-center justify-between gap-3 bg-subtle px-5 py-4 text-left">
        <span>
          <span className="block font-heading text-base font-semibold">Avançado</span>
          <span className="block text-[13px] text-muted-foreground">Faixa de valor exata, prazo e preferências de contratação.</span>
        </span>
        <ChevronDownIcon className={cn("size-5 shrink-0 text-muted-foreground transition-transform duration-300", open && "rotate-180")} />
      </button>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.3, ease: EASE_OUT }} className="overflow-hidden">
            <div className="grid gap-7 border-t border-border p-5">
              <Group title="Faixa de valor da compra" help="Tira da lista as compras fora da faixa. Em branco, sem limite.">
                <div className="grid grid-cols-1 items-start gap-4 sm:grid-cols-3">
                  <Field id="value-min" label="Mínimo (R$)" error={rangeError}>
                    <Input id="value-min" inputMode="numeric" placeholder="Sem mínimo" value={form.valueMin} onChange={(e) => update({ valueMin: digits(e.target.value) })} aria-invalid={!!rangeError || undefined} />
                  </Field>
                  <Field id="value-max" label="Máximo (R$)">
                    <Input id="value-max" inputMode="numeric" placeholder="Sem máximo" value={form.valueMax} onChange={(e) => update({ valueMax: digits(e.target.value) })} aria-invalid={!!rangeError || undefined} />
                  </Field>
                  <Field id="min-days" label="Prazo mínimo (dias)" hint="De 0 a 60.">
                    <Input id="min-days" inputMode="numeric" value={form.minDays} onChange={(e) => update({ minDays: String(Math.min(60, Number(digits(e.target.value) || 0))) })} />
                  </Field>
                </div>
              </Group>

              <Group title="Modalidades preferidas" help="Só aumentam a nota; não tiram nada da lista.">
                <div className="flex flex-wrap gap-2">
                  {(moreModalities ? ALL_MODALITIES : SYNCED_MODALITIES).map((m) => (
                    <ToggleChip key={m} on={form.modalities.includes(m)} onClick={() => update({ modalities: toggle(form.modalities, m) })}>
                      {MODALITY_LABEL[m]}
                    </ToggleChip>
                  ))}
                  {!moreModalities && (
                    <button type="button" onClick={() => setMoreModalities(true)} className="h-8 rounded-full px-3 text-[13px] font-semibold text-primary-ink hover:underline">
                      Mais {OTHER_MODALITIES.length}
                    </button>
                  )}
                </div>
              </Group>

              <Group title="Modo de disputa">
                <div className="flex flex-wrap gap-2">
                  {(Object.keys(DISPUTE_MODE_LABEL) as DisputeMode[]).map((d) => (
                    <ToggleChip key={d} on={form.disputeModes.includes(d)} onClick={() => update({ disputeModes: toggle(form.disputeModes, d) })}>
                      {DISPUTE_MODE_LABEL[d]}
                    </ToggleChip>
                  ))}
                </div>
              </Group>

              <Group title="Critério de julgamento">
                <div className="flex flex-wrap gap-2">
                  {(Object.keys(JUDGMENT_CRITERION_LABEL) as JudgmentCriterion[]).map((j) => (
                    <ToggleChip key={j} on={form.judgmentCriteria.includes(j)} onClick={() => update({ judgmentCriteria: toggle(form.judgmentCriteria, j) })}>
                      {JUDGMENT_CRITERION_LABEL[j]}
                    </ToggleChip>
                  ))}
                </div>
              </Group>

              <div className="grid grid-cols-1 gap-7 md:grid-cols-3">
                <Group title="Registro de preços">
                  <ChoiceChips label="Registro de preços" value={form.priceRegistration} onChange={(priceRegistration) => update({ priceRegistration })} options={TRI} />
                </Group>
                <Group title="Margem de preferência normal">
                  <ChoiceChips label="Margem normal" value={form.normalMargin} onChange={(normalMargin) => update({ normalMargin })} options={TRI} />
                </Group>
                <Group title="Margem de preferência adicional">
                  <ChoiceChips label="Margem adicional" value={form.additionalMargin} onChange={(additionalMargin) => update({ additionalMargin })} options={TRI} />
                </Group>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
