"use client"

import { useCallback, useEffect, useState } from "react"
import { AnimatePresence, motion } from "motion/react"
import { CheckIcon, ChevronRightIcon, ListChecksIcon, SearchIcon, XIcon } from "lucide-react"
import { cn } from "cn"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Segmented } from "@/components/ui/segmented"
import { Switch } from "@/components/ui/switch"
import { useToast } from "@/components/ui/toaster"
import { Empty, LoadError, PageHead, Skeleton } from "@/components/app/page"
import { EASE_OUT } from "@/components/motion/reveal"
import { useDebounced, useRemote } from "@/hooks/use-remote"
import { catalogName } from "@/lib/format"
import { internalGet } from "@/lib/internal"
import { apiMessage } from "@/lib/messages"
import type { CatalogItemRow, ClassificationMethod, ClassificationSample, ItemType, Paginated } from "@/types/api"
import { reviewAction } from "./actions"
import { METHOD_LABEL } from "./classification"

type TypeFilter = "all" | ItemType
const METHODS: ("all" | ClassificationMethod)[] = ["all", "code", "name", "short_name", "similar", "keyword", "external"]

/** Pick the expected class by searching the catalog (each item carries its class). */
function ExpectedClass({ value, onChange, type }: { value: { id: string; name: string } | null; onChange: (v: { id: string; name: string } | null) => void; type: ItemType }) {
  const [query, setQuery] = useState("")
  const q = useDebounced(query.trim(), 300)
  const res = useRemote(q.length >= 2 ? `review:class:${type}:${q}` : null, (signal) => internalGet<Paginated<CatalogItemRow>>("/catalog/item", { name: q, type, page_size: 8 }, { signal }))
  const classes = [...new Map((res.data?.data ?? []).map((i) => [i.id_catalog_class, i])).values()]
  if (value)
    return (
      <div className="flex items-center gap-2 rounded-xl border border-primary-line bg-primary-soft px-3 py-2 text-sm">
        <span className="flex-1 font-medium text-primary-ink">{catalogName(value.name)}</span>
        <button type="button" onClick={() => onChange(null)} className="text-primary-ink hover:underline">
          Trocar
        </button>
      </div>
    )
  return (
    <div className="relative">
      <Input icon={<SearchIcon />} placeholder="Busque um item para achar a classe certa" value={query} onChange={(e) => setQuery(e.target.value)} aria-label="Classe esperada" />
      {q.length >= 2 && (
        <div className="absolute top-[calc(100%+6px)] right-0 left-0 z-20 max-h-64 overflow-y-auto rounded-2xl border border-border bg-popover p-1.5 shadow-lg">
          {res.loading ? (
            <p className="p-3 text-sm text-muted-foreground">Buscando…</p>
          ) : classes.length ? (
            classes.map((c) => (
              <button key={c.id_catalog_class} type="button" onClick={() => onChange({ id: c.id_catalog_class, name: c.class_name })} className="block w-full rounded-xl px-2.5 py-2 text-left text-sm hover:bg-accent">
                <span className="block font-semibold">{catalogName(c.class_name)}</span>
                <span className="block text-xs text-muted-foreground">
                  {catalogName(c.group_name)} · ex.: {catalogName(c.name)}
                </span>
              </button>
            ))
          ) : (
            <p className="p-3 text-sm text-muted-foreground">Nada encontrado.</p>
          )}
        </div>
      )}
    </div>
  )
}

/** /admin/conferencia — GET .../classification/sample, POST .../classification/review, one item at a time. */
export function Review() {
  const toast = useToast()
  const [type, setType] = useState<TypeFilter>("all")
  const [method, setMethod] = useState<"all" | ClassificationMethod>("all")
  const [unreviewed, setUnreviewed] = useState(true)
  const [round, setRound] = useState(0)
  const sample = useRemote(`review:sample:${type}:${method}:${unreviewed}:${round}`, (signal) =>
    internalGet<{ items: ClassificationSample[] }>("/classification/sample", { type: type === "all" ? undefined : type, method: method === "all" ? undefined : method, unreviewed: unreviewed ? "true" : undefined, limit: 20 }, { signal })
  )
  const [index, setIndex] = useState(0)
  const [wrong, setWrong] = useState(false)
  const [expected, setExpected] = useState<{ id: string; name: string } | null>(null)
  const [note, setNote] = useState("")
  const [saving, setSaving] = useState(false)
  const [done, setDone] = useState({ correct: 0, wrong: 0 })

  useEffect(() => {
    setIndex(0)
    setDone({ correct: 0, wrong: 0 })
  }, [sample.data])

  const items = sample.data?.items ?? []
  const item = items[index]

  const next = useCallback(() => {
    setIndex((i) => i + 1)
    setWrong(false)
    setExpected(null)
    setNote("")
  }, [])

  const submit = useCallback(
    async (correct: boolean) => {
      if (!item || saving) return
      setSaving(true)
      const res = await reviewAction({ id_procurement_item: item.id_procurement_item, correct, id_catalog_class_expected: correct ? null : (expected?.id ?? null), note: correct ? null : note.trim() || null })
      setSaving(false)
      if (!res.ok) return toast({ tone: "error", title: "Não foi possível salvar", description: apiMessage(res.code) })
      setDone((d) => (correct ? { ...d, correct: d.correct + 1 } : { ...d, wrong: d.wrong + 1 }))
      next()
    },
    [item, saving, expected, note, toast, next]
  )

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement || e.metaKey || e.ctrlKey) return
      const k = e.key.toLowerCase()
      if (k === "c") void submit(true)
      else if (k === "e") setWrong(true)
      else if (k === "arrowright" || k === "p") next()
    }
    document.addEventListener("keydown", onKey)
    return () => document.removeEventListener("keydown", onKey)
  }, [submit, next])

  return (
    <>
      <PageHead title="Conferência" description="Confira, item por item, se a classe atribuída está certa. Atalhos: C certo, E errado, → pular." />
      <div className="mb-5 flex flex-wrap items-center gap-3">
        <Segmented
          label="Tipo"
          value={type}
          onChange={setType}
          options={[
            { value: "all", label: "Todos" },
            { value: "material", label: "Materiais" },
            { value: "service", label: "Serviços" },
          ]}
        />
        <select aria-label="Método" value={method} onChange={(e) => setMethod(e.target.value as typeof method)} className="h-11 rounded-full border border-input bg-background px-4 text-sm">
          {METHODS.map((m) => (
            <option key={m} value={m}>
              {m === "all" ? "Todos os métodos" : METHOD_LABEL[m]}
            </option>
          ))}
        </select>
        <label className="flex cursor-pointer items-center gap-2 text-sm text-muted-foreground">
          <Switch checked={unreviewed} onCheckedChange={setUnreviewed} aria-label="Só não conferidos" /> Só não conferidos
        </label>
      </div>

      {sample.error ? (
        <LoadError error={sample.error} onRetry={sample.retry} />
      ) : !sample.data ? (
        <Skeleton className="h-80" />
      ) : !item ? (
        <Empty
          icon={<ListChecksIcon />}
          title={items.length ? "Amostra concluída" : "Nada para conferir"}
          action={
            <Button onClick={() => setRound((r) => r + 1)}>
              <ListChecksIcon /> Sortear outra amostra
            </Button>
          }
        >
          {items.length ? `${done.correct} certos e ${done.wrong} errados nesta rodada.` : "Nenhum item com esses filtros."}
        </Empty>
      ) : (
        <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_260px]">
          <AnimatePresence mode="wait">
            <motion.section key={item.id_procurement_item} initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -24 }} transition={{ duration: 0.25, ease: EASE_OUT }} className="overflow-hidden rounded-[26px] border border-border bg-card shadow-xs">
              <div className="border-b border-border p-6">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge variant="secondary">{item.type === "material" ? "Material" : "Serviço"}</Badge>
                  {item.classification_method && <Badge variant="blue">{METHOD_LABEL[item.classification_method]}</Badge>}
                  {item.correct != null && <Badge variant={item.correct ? "success" : "destructive"}>Conferido como {item.correct ? "certo" : "errado"}</Badge>}
                  <span className="ml-auto text-xs text-muted-foreground">
                    {index + 1} de {items.length}
                  </span>
                </div>
                <p className="mt-4 text-xs font-medium text-muted-foreground">Descrição na contratação</p>
                <p className="mt-1 font-heading text-xl leading-snug font-semibold">{item.description ?? "Sem descrição"}</p>
              </div>
              <div className="bg-subtle p-6">
                <p className="text-xs font-medium text-muted-foreground">Classe atribuída</p>
                {item.catalog_class_name ? (
                  <p className="mt-1 flex flex-wrap items-center gap-1.5 text-sm">
                    <span className="text-muted-foreground">{catalogName(item.catalog_group_name ?? "")}</span>
                    <ChevronRightIcon className="size-3.5 text-faint" />
                    <span className="font-semibold">{catalogName(item.catalog_class_name)}</span>
                    {item.catalog_item_name && (
                      <>
                        <ChevronRightIcon className="size-3.5 text-faint" />
                        <span>{catalogName(item.catalog_item_name)}</span>
                      </>
                    )}
                  </p>
                ) : (
                  <p className="mt-1 text-sm text-muted-foreground">Sem classe</p>
                )}
              </div>
              <AnimatePresence initial={false}>
                {wrong && (
                  <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.25, ease: EASE_OUT }}>
                    <div className="grid gap-4 border-t border-border p-6">
                      <div>
                        <p className="mb-2 text-sm font-semibold">Qual seria a classe certa? (opcional)</p>
                        <ExpectedClass value={expected} onChange={setExpected} type={item.type} />
                      </div>
                      <div>
                        <p className="mb-2 text-sm font-semibold">Observação (opcional)</p>
                        <textarea value={note} onChange={(e) => setNote(e.target.value.slice(0, 500))} rows={2} className="w-full rounded-xl border border-input bg-background px-3.5 py-2.5 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/25" placeholder="Ex.: é serviço de instalação, não o produto" />
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
              <div className="flex flex-wrap items-center gap-2 border-t border-border p-4">
                <Button variant="ghost" onClick={next} disabled={saving}>
                  Pular <kbd className="ml-1 rounded border border-border px-1 font-mono text-[10px]">→</kbd>
                </Button>
                <span className="flex-1" />
                {wrong ? (
                  <>
                    <Button variant="ghost" onClick={() => setWrong(false)} disabled={saving}>
                      Cancelar
                    </Button>
                    <Button variant="destructive" onClick={() => submit(false)} loading={saving}>
                      {!saving && <XIcon />} Salvar como errado
                    </Button>
                  </>
                ) : (
                  <>
                    <Button variant="outline" onClick={() => setWrong(true)} disabled={saving}>
                      <XIcon /> Errado <kbd className="ml-1 rounded border border-border px-1 font-mono text-[10px]">E</kbd>
                    </Button>
                    <Button onClick={() => submit(true)} loading={saving}>
                      {!saving && <CheckIcon />} Certo <kbd className="ml-1 rounded border border-white/30 px-1 font-mono text-[10px]">C</kbd>
                    </Button>
                  </>
                )}
              </div>
            </motion.section>
          </AnimatePresence>
          <aside className="space-y-3">
            <div className="rounded-[22px] border border-border bg-card p-5">
              <p className="text-sm font-semibold">Nesta rodada</p>
              <div className="mt-3 h-2 overflow-hidden rounded-full bg-muted">
                <motion.div className="h-full origin-left rounded-full bg-primary" animate={{ scaleX: items.length ? index / items.length : 0 }} transition={{ duration: 0.4, ease: EASE_OUT }} />
              </div>
              <div className="mt-4 grid grid-cols-2 gap-2 text-center">
                <div className={cn("rounded-2xl bg-success-soft py-3 text-success")}>
                  <p className="num font-heading text-2xl font-semibold">{done.correct}</p>
                  <p className="text-xs">certos</p>
                </div>
                <div className="rounded-2xl bg-destructive-soft py-3 text-destructive">
                  <p className="num font-heading text-2xl font-semibold">{done.wrong}</p>
                  <p className="text-xs">errados</p>
                </div>
              </div>
            </div>
            <Button variant="outline" className="w-full" onClick={() => setRound((r) => r + 1)}>
              Sortear outra amostra
            </Button>
          </aside>
        </div>
      )}
    </>
  )
}
