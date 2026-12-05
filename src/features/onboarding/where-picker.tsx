"use client"

import { useState, type ReactNode } from "react"
import { AnimatePresence, motion } from "motion/react"
import { Building2Icon, MapIcon, MapPinIcon, SearchIcon } from "lucide-react"
import { cn } from "cn"
import { Checkbox } from "@/components/ui/checkbox"
import { Chip, ChoiceChips, ToggleChip } from "@/components/ui/chip"
import { Input } from "@/components/ui/input"
import { Segmented } from "@/components/ui/segmented"
import { Switch } from "@/components/ui/switch"
import { EASE_OUT } from "@/components/motion/reveal"
import { internalGet } from "@/lib/internal"
import { MODALITY_LABEL, properName, STATES } from "@/lib/format"
import type { City, Paginated } from "@/types/api"
import { LIMITS, SYNCED_MODALITIES, type PreferencesForm } from "./form"
import { useDebounced, useRemote } from "@/hooks/use-remote"

type Props = { form: PreferencesForm; update: (patch: Partial<PreferencesForm>) => void }

function Section({ title, help, children }: { title: string; help?: string; children: ReactNode }) {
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

/** Fade instead of a height reveal: a height animation needs overflow hidden, which would clip the city results. The card already animates its height. */
const reveal = { initial: { opacity: 0, y: -6 }, animate: { opacity: 1, y: 0 }, exit: { opacity: 0, y: -6 }, transition: { duration: 0.2, ease: EASE_OUT } }

/** Step 3: where the company delivers (locations) and the filters that exclude opportunities. */
export function WherePicker({ form, update }: Props) {
  const allStates = form.states.length === STATES.length
  return (
    <div className="grid gap-7">
      <Section title="Onde você atende?" help="Quanto mais perto, maior a nota da oportunidade.">
        <Segmented
          label="Onde atende"
          className="flex w-full"
          value={form.where}
          onChange={(where) => update({ where })}
          options={[
            { value: "company", label: "Meu estado", icon: <Building2Icon /> },
            { value: "states", label: "Estados", icon: <MapIcon /> },
            { value: "cities", label: "Cidades", icon: <MapPinIcon /> },
          ]}
        />
        <AnimatePresence initial={false} mode="wait">
          {form.where === "company" && (
            <motion.p key="company" {...reveal} className="text-[13px] text-muted-foreground">
              Buscamos as compras do estado onde a empresa está registrada.
            </motion.p>
          )}
          {form.where === "states" && (
            <motion.div key="states" {...reveal}>
              <div className="flex flex-wrap gap-1.5">
                <button
                  type="button"
                  aria-pressed={allStates}
                  onClick={() => update({ states: allStates ? [] : [...STATES] })}
                  className={cn("press h-8 rounded-full border px-3.5 text-[13px] font-semibold", allStates ? "border-primary bg-primary text-primary-foreground" : "border-border hover:border-primary-line")}
                >
                  Brasil inteiro
                </button>
                {STATES.map((uf) => {
                  const on = form.states.includes(uf)
                  return (
                    <button
                      key={uf}
                      type="button"
                      aria-pressed={on}
                      onClick={() => update({ states: on ? form.states.filter((s) => s !== uf) : [...form.states, uf] })}
                      className={cn("press h-8 min-w-[46px] rounded-full border px-3 text-[13px] font-semibold", on ? "border-primary bg-primary text-primary-foreground" : "border-border hover:border-primary-line")}
                    >
                      {uf}
                    </button>
                  )
                })}
              </div>
              {!form.states.length && <p className="mt-2 text-[13px] text-muted-foreground">Sem nenhum marcado, vale o estado da empresa.</p>}
            </motion.div>
          )}
          {form.where === "cities" && (
            <motion.div key="cities" {...reveal}>
              <CityPicker form={form} update={update} />
            </motion.div>
          )}
        </AnimatePresence>
      </Section>

      <Section title="O que você fornece?">
        <div className="flex flex-wrap gap-6">
          {(
            [
              ["material", "Materiais", "Produtos e equipamentos"],
              ["service", "Serviços", "Manutenção, impressão, frete…"],
            ] as const
          ).map(([key, label, hint]) => (
            <label key={key} className="flex cursor-pointer items-start gap-2.5 text-sm">
              <Checkbox
                checked={form[key]}
                onCheckedChange={(v) => {
                  const other = key === "material" ? form.service : form.material
                  if (v === true || other) update({ [key]: v === true } as Partial<PreferencesForm>)
                }}
                className="mt-0.5"
              />
              <span>
                <span className="block font-medium">{label}</span>
                <span className="block text-muted-foreground">{hint}</span>
              </span>
            </label>
          ))}
        </div>
      </Section>

      <label className="flex cursor-pointer items-center justify-between gap-4 rounded-2xl border border-border px-4 py-3 transition-colors hover:border-primary-line">
        <span className="text-sm">
          <span className="block font-semibold">Só compras exclusivas para ME/EPP</span>
          <span className="block text-[13px] text-muted-foreground">Itens exclusivos ou com cota para pequenos negócios.</span>
        </span>
        <Switch checked={form.meEppOnly} onCheckedChange={(meEppOnly) => update({ meEppOnly })} aria-label="Só compras exclusivas para ME/EPP" />
      </label>

      <div className="grid gap-7 sm:grid-cols-2">
        <Section title="Valor máximo da compra">
          <ChoiceChips
            label="Valor máximo"
            value={form.valueMax}
            onChange={(valueMax) => update({ valueMax })}
            options={[
              ["", "Qualquer"],
              ["50000", "50 mil"],
              ["200000", "200 mil"],
              ["1000000", "1 milhão"],
            ]}
          />
        </Section>
        <Section title="Tempo mínimo para a proposta">
          <ChoiceChips
            label="Prazo mínimo"
            value={form.minDays}
            onChange={(minDays) => update({ minDays })}
            options={[
              ["0", "Qualquer"],
              ["3", "3 dias"],
              ["7", "7 dias"],
              ["15", "15 dias"],
            ]}
          />
        </Section>
      </div>

      <Section title="Tipos de compra preferidos" help="Não tira nada da lista: só aumenta a nota. Pregão é disputa de preço; dispensa é compra direta.">
        <div className="flex flex-wrap gap-2">
          {SYNCED_MODALITIES.map((m) => {
            const on = form.modalities.includes(m)
            return (
              <ToggleChip key={m} on={on} onClick={() => update({ modalities: on ? form.modalities.filter((x) => x !== m) : [...form.modalities, m] })}>
                {MODALITY_LABEL[m]}
              </ToggleChip>
            )
          })}
        </div>
      </Section>
    </div>
  )
}

/** GET /internal/city?q= (2+ letters, accents optional), across every state. */
function CityPicker({ form, update }: Props) {
  const [query, setQuery] = useState("")
  const [focus, setFocus] = useState(false)
  const q = useDebounced(query.trim(), 300)
  const search = useRemote(q.length >= 2 ? `city:${q.toLocaleLowerCase("pt-BR")}` : null, (signal) => internalGet<Paginated<City>>("/city", { q, page_size: 8 }, { signal }))
  const open = focus && query.trim().length >= 2
  const results = search.data?.data ?? []

  function add(city: City) {
    if (!form.cities.some((c) => c.id_city === city.id_city) && form.cities.length < LIMITS.locations) update({ cities: [...form.cities, city] })
    setQuery("")
  }

  return (
    <div className="grid gap-2.5">
      <div className="relative">
        <Input
          icon={<SearchIcon />}
          aria-label="Buscar município"
          placeholder="Buscar município, como Campinas"
          value={query}
          autoComplete="off"
          onChange={(e) => setQuery(e.target.value)}
          onFocus={() => setFocus(true)}
          onBlur={() => setTimeout(() => setFocus(false), 150)}
        />
        <AnimatePresence>
          {open && (
            <motion.div
              role="listbox"
              initial={{ opacity: 0, y: -4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.15 }}
              className="absolute top-[calc(100%+6px)] right-0 left-0 z-30 max-h-72 overflow-y-auto rounded-2xl border border-border bg-popover p-1.5 shadow-lg"
            >
              {search.loading || q !== query.trim() ? (
                <p className="p-3 text-sm text-muted-foreground">Buscando…</p>
              ) : results.length ? (
                results.map((c) => (
                  <button key={c.id_city} type="button" role="option" aria-selected={false} onMouseDown={(e) => e.preventDefault()} onClick={() => add(c)} className="flex w-full items-center justify-between rounded-xl px-2.5 py-2 text-sm hover:bg-primary-soft">
                    {properName(c.name)}
                    <span className="text-xs font-semibold text-muted-foreground">{c.state_code}</span>
                  </button>
                ))
              ) : (
                <p className="p-3 text-sm text-muted-foreground">Nenhum município com esse nome.</p>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
      <div className="flex flex-wrap gap-1.5">
        <AnimatePresence initial={false}>
          {form.states.map((uf) => (
            <Chip key={`uf-${uf}`} kind="Estado" onRemove={() => update({ states: form.states.filter((x) => x !== uf) })}>
              {uf} inteiro
            </Chip>
          ))}
          {form.cities.map((c) => (
            <Chip key={c.id_city} kind="Cidade" onRemove={() => update({ cities: form.cities.filter((x) => x.id_city !== c.id_city) })}>
              {/* The API does not return the name of a city saved earlier. */}
              {c.name ? `${properName(c.name)}/${c.state_code}` : `Município salvo/${c.state_code}`}
            </Chip>
          ))}
        </AnimatePresence>
      </div>
      {!form.cities.length && !form.states.length && <p className="text-[13px] text-muted-foreground">Sem nenhuma cidade, vale o estado da empresa.</p>}
    </div>
  )
}
