import { useCallback, useEffect, useState } from "react"
import { AnimatePresence, motion } from "motion/react"
import { CheckIcon, ListChecksIcon, SearchIcon, XIcon } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Segmented } from "@/components/ui/segmented"
import { useToast } from "@/components/ui/toaster"
import { Bar, Card, CardHead, Empty, Kbd, KV, LoadError, PageHead, Skeleton } from "@/components/app/page"
import { EASE_OUT } from "@/components/motion/reveal"
import { CompatRing } from "@/components/opportunity/compat-ring"
import { useDebounced, useRemote } from "@/hooks/use-remote"
import { catalogName } from "@/lib/format"
import { internalGet } from "@/lib/internal"
import { apiMessage } from "@/lib/messages"
import type { CatalogItemRow, ClassificationSample, ItemType, Paginated } from "@/types/api"
import { reviewAction } from "./actions"
import { METHOD_LABEL, PROBABLE, useClassificationStats } from "./classification"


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

/** /admin/conferencia — GET .../classification/sample (not reviewed yet), POST .../classification/review, one item at a time. */
export function Review() {
  const toast = useToast()
  const [type, setType] = useState<ItemType>("material")
  const [round, setRound] = useState(0)
  const sample = useRemote(`review:sample:${type}:${round}`, (signal) => internalGet<{ items: ClassificationSample[] }>("/classification/sample", { type, unreviewed: "true", limit: 50 }, { signal }))
  const stats = useClassificationStats()
  const [index, setIndex] = useState(0)
  const [wrong, setWrong] = useState(false)
  const [expected, setExpected] = useState<{ id: string; name: string } | null>(null)
  const [saving, setSaving] = useState(false)
  const [done, setDone] = useState({ correct: 0, wrong: 0 })

  useEffect(() => {
    setIndex(0)
    setDone({ correct: 0, wrong: 0 })
  }, [sample.data])

  const items = sample.data?.items ?? []
  const item = items[index]
  const total = done.correct + done.wrong

  const submit = useCallback(
    async (correct: boolean) => {
      if (!item || saving) return
      setSaving(true)
      const res = await reviewAction({ id_procurement_item: item.id_procurement_item, correct, id_catalog_class_expected: correct ? null : (expected?.id ?? null) })
      setSaving(false)
      if (!res.ok) return toast({ tone: "error", title: "Não foi possível salvar", description: apiMessage(res.code) })
      setDone((d) => (correct ? { ...d, correct: d.correct + 1 } : { ...d, wrong: d.wrong + 1 }))
      toast({ title: correct ? "Marcado como certo" : "Marcado como errado", description: !correct && expected ? `Classe esperada: ${catalogName(expected.name)}` : undefined })
      setIndex((i) => i + 1)
      setWrong(false)
      setExpected(null)
    },
    [item, saving, expected, toast]
  )

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLSelectElement || e.target instanceof HTMLTextAreaElement || e.metaKey || e.ctrlKey) return
      const k = e.key.toLowerCase()
      if (k === "c" && !wrong) void submit(true)
      else if (k === "e") setWrong(true)
    }
    document.addEventListener("keydown", onKey)
    return () => document.removeEventListener("keydown", onKey)
  }, [submit, wrong])

  return (
    <div className="space-y-6">
      <PageHead title="Conferência" description="Confira a classe atribuída, item por item. Atalhos: C certo, E errado.">
        <Segmented
          label="Tipo"
          value={type}
          onChange={(v) => {
            setType(v)
            setWrong(false)
            setExpected(null)
          }}
          options={[
            { value: "material", label: "Material" },
            { value: "service", label: "Serviço" },
          ]}
        />
      </PageHead>
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <div className="lg:col-span-8">
          {sample.error ? (
            <LoadError error={sample.error} onRetry={sample.retry} />
          ) : !sample.data ? (
            <Skeleton className="h-96" />
          ) : !item ? (
            <Card className="p-5">
              <Empty
                title={items.length ? "Amostra concluída" : "Nada para conferir"}
                action={
                  <Button onClick={() => setRound((r) => r + 1)}>
                    <ListChecksIcon /> Sortear outra amostra
                  </Button>
                }
              >
                {items.length ? `${done.correct} certos e ${done.wrong} errados nesta sessão.` : "Todos os itens deste tipo já foram conferidos."}
              </Empty>
            </Card>
          ) : (
            <Card className="shadow-md">
              <AnimatePresence mode="wait">
                <motion.div key={type + item.id_procurement_item} initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -24 }} transition={{ duration: 0.22, ease: EASE_OUT }}>
                  <div className="flex items-center justify-between gap-3 border-b border-border bg-subtle px-5 py-3 text-xs text-muted-foreground">
                    <span>
                      Item {index + 1} da amostra · {type === "material" ? "Material" : "Serviço"} · não conferidos
                    </span>
                    {item.classification_method && <Badge variant={PROBABLE.has(item.classification_method) ? "warning" : "blue"}>{METHOD_LABEL[item.classification_method]}</Badge>}
                  </div>
                  <div className="space-y-5 p-6">
                    <div>
                      <p className="text-xs text-muted-foreground">Descrição no PNCP</p>
                      <p className="mt-1 font-heading text-xl leading-snug font-semibold">{item.description ?? "Sem descrição"}</p>
                    </div>
                    <div className="grid grid-cols-1 gap-3 rounded-xl border border-border bg-subtle p-4 text-sm sm:grid-cols-3">
                      <KV k="Item do catálogo" v={item.catalog_item_name ? catalogName(item.catalog_item_name) : "—"} />
                      <KV k="Classe atribuída" v={item.catalog_class_name ? catalogName(item.catalog_class_name) : "—"} />
                      <KV k="Grupo" v={item.catalog_group_name ? catalogName(item.catalog_group_name) : "—"} />
                    </div>
                    <AnimatePresence>
                      {wrong && (
                        <motion.div key="w" initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} className="overflow-hidden">
                          <p className="mb-2 text-sm font-semibold">
                            Classe esperada <span className="font-normal text-muted-foreground">(opcional)</span>
                          </p>
                          <ExpectedClass value={expected} onChange={setExpected} type={item.type} />
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                  <div className="flex gap-2 border-t border-border px-5 py-4">
                    {wrong ? (
                      <>
                        <Button variant="ghost" onClick={() => setWrong(false)} disabled={saving}>
                          Voltar
                        </Button>
                        <span className="flex-1" />
                        <Button variant="destructive" onClick={() => submit(false)} loading={saving}>
                          Confirmar errado
                        </Button>
                      </>
                    ) : (
                      <>
                        <Button variant="outline" size="lg" className="flex-1" onClick={() => setWrong(true)} disabled={saving}>
                          <XIcon /> Errado <Kbd>E</Kbd>
                        </Button>
                        <Button size="lg" className="flex-1" onClick={() => submit(true)} loading={saving}>
                          {!saving && <CheckIcon />} Certo <span className="ml-1 rounded border border-white/30 px-1 font-mono text-[11px] opacity-80">C</span>
                        </Button>
                      </>
                    )}
                  </div>
                </motion.div>
              </AnimatePresence>
            </Card>
          )}
        </div>
        <div className="flex flex-col gap-4 lg:col-span-4">
          <Card>
            <div className="flex items-center gap-4 p-5">
              <CompatRing percent={items.length ? Math.round((total / items.length) * 100) : 0} size={66} />
              <div>
                <p className="text-sm text-muted-foreground">Nesta sessão</p>
                <p className="num font-heading text-2xl font-semibold">
                  {total} de {items.length}
                </p>
              </div>
            </div>
            <div className="grid grid-cols-2 border-t border-border bg-subtle text-sm">
              <div className="border-r border-border px-5 py-3">
                <p className="text-xs text-muted-foreground">Certos</p>
                <p className="num font-semibold text-success">{done.correct}</p>
              </div>
              <div className="px-5 py-3">
                <p className="text-xs text-muted-foreground">Errados</p>
                <p className="num font-semibold text-destructive">{done.wrong}</p>
              </div>
            </div>
          </Card>
          <Card>
            <CardHead band title="Precisão geral" description="Tudo o que já foi conferido" />
            <div className="space-y-3 p-5">
              {!stats.data ? (
                <Skeleton className="h-16" />
              ) : (
                stats.data.types.map((t) => {
                  const v = t.precision == null ? 0 : Math.round(t.precision * 100)
                  return (
                    <div key={t.type} className="space-y-1.5 text-sm">
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">{t.type === "material" ? "Materiais" : "Serviços"}</span>
                        <span className="num font-semibold">{t.precision == null ? "—" : `${v}%`}</span>
                      </div>
                      <Bar value={v / 100} tone="bg-success" />
                    </div>
                  )
                })
              )}
            </div>
          </Card>
          <Card className="flex-1">
            <CardHead band title="Atalhos" />
            <ul className="space-y-2.5 p-5 text-sm">
              {(
                [
                  ["C", "Marcar como certo"],
                  ["E", "Marcar como errado"],
                  ["Esc", "Fechar janelas"],
                ] as const
              ).map(([k, label]) => (
                <li key={k} className="flex items-center justify-between">
                  <span className="text-muted-foreground">{label}</span>
                  <Kbd>{k}</Kbd>
                </li>
              ))}
            </ul>
          </Card>
        </div>
      </div>
    </div>
  )
}
