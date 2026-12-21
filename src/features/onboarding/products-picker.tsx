import { useRef, useState } from "react"
import { AnimatePresence, motion } from "motion/react"
import { ChevronDownIcon, ChevronRightIcon, LayersIcon, PackageIcon, PlusIcon, RotateCwIcon, SearchIcon, WrenchIcon } from "lucide-react"
import { cn } from "cn"
import { Button } from "@/components/ui/button"
import { Chip, ToggleChip } from "@/components/ui/chip"
import { Input } from "@/components/ui/input"
import { Segmented } from "@/components/ui/segmented"
import { EASE_OUT } from "@/components/motion/reveal"
import { internalGet, internalGetAll } from "@/lib/internal"
import { catalogName } from "@/lib/format"
import type { CatalogClass, CatalogGroup, CatalogItemRow, ItemType, Paginated } from "@/types/api"
import { LIMITS, pickedCount, type PreferencesForm } from "./form"
import { useDebounced, useRemote } from "@/hooks/use-remote"

type Props = { form: PreferencesForm; update: (patch: Partial<PreferencesForm>) => void }
type PickClass = { id: string; name: string; type: ItemType; group?: string }
type PickItem = { id: string; name: string; type: ItemType; className: string; group?: string }

const TYPE_LABEL: Record<ItemType, string> = { material: "Produto", service: "Serviço" }

function without<T>(record: Record<string, T>, id: string) {
  const next = { ...record }
  delete next[id]
  return next
}

/** Step 2: catalog classes and items (CATMAT/CATSER) and free keywords. */
export function ProductsPicker({ form, update }: Props) {
  const [type, setType] = useState<ItemType>("material")
  const [group, setGroup] = useState<string | null>(null)
  const columns = useRef<HTMLDivElement>(null)

  function pickGroup(id: string) {
    setGroup(id)
    // On phones the columns sit side by side: go to the categories. On wide screens there is nothing to scroll.
    const next = columns.current?.children[1] as HTMLElement | undefined
    if (next) columns.current?.scrollTo({ left: next.offsetLeft - columns.current.offsetLeft })
  }

  function toggleClass(c: PickClass) {
    if (form.classes[c.id]) update({ classes: without(form.classes, c.id) })
    else if (Object.keys(form.classes).length < LIMITS.classes) update({ classes: { ...form.classes, [c.id]: { name: c.name, type: c.type, group: c.group } } })
  }
  function toggleItem(i: PickItem) {
    if (form.items[i.id]) update({ items: without(form.items, i.id) })
    else if (Object.keys(form.items).length < LIMITS.items) update({ items: { ...form.items, [i.id]: { name: i.name, type: i.type, className: i.className, group: i.group } } })
  }
  function addKeyword(raw: string) {
    const term = raw.trim().toLocaleLowerCase("pt-BR")
    if (term.length < LIMITS.keywordMin || term.length > LIMITS.keywordMax || form.keywords.includes(term) || form.keywords.length >= LIMITS.keywords) return false
    update({ keywords: [...form.keywords, term] })
    return true
  }

  return (
    <div className="grid gap-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <Segmented
          label="Tipo"
          value={type}
          onChange={(v) => {
            setType(v)
            setGroup(null)
          }}
          options={[
            { value: "material", label: "Produtos", icon: <PackageIcon /> },
            { value: "service", label: "Serviços", icon: <WrenchIcon /> },
          ]}
        />
        <CatalogSearch type={type} form={form} onItem={toggleItem} onClass={toggleClass} onKeyword={addKeyword} />
      </div>
      <div ref={columns} className="-mx-1 flex snap-x motion-safe:scroll-smooth snap-mandatory gap-3 overflow-x-auto px-1 pb-1 sm:mx-0 sm:grid sm:h-[420px] sm:grid-cols-[220px_minmax(0,1fr)_260px] sm:overflow-visible sm:px-0 sm:pb-0">
        <Groups type={type} current={group} onPick={pickGroup} form={form} />
        <Classes type={type} groupId={group} form={form} onClass={toggleClass} onItem={toggleItem} />
        <Picked form={form} update={update} onKeyword={addKeyword} />
      </div>
    </div>
  )
}

const column = "flex h-[420px] w-[84%] shrink-0 snap-start flex-col overflow-hidden rounded-2xl border border-border sm:h-auto sm:w-auto"

function ColumnTitle({ children }: { children: React.ReactNode }) {
  return <p className="flex items-center gap-2 border-b border-border bg-subtle px-3.5 py-2.5 text-xs font-semibold text-muted-foreground">{children}</p>
}

function LoadError({ onRetry }: { onRetry: () => void }) {
  return (
    <div className="grid h-full place-items-center p-4 text-center text-sm text-muted-foreground">
      <div className="space-y-3">
        <p>Não conseguimos carregar o catálogo.</p>
        <Button size="sm" variant="outline" onClick={onRetry}>
          <RotateCwIcon /> Tentar de novo
        </Button>
      </div>
    </div>
  )
}

function Skeleton({ rows = 8 }: { rows?: number }) {
  return (
    <div className="space-y-2 p-3" aria-hidden>
      {Array.from({ length: rows }, (_, i) => (
        <div key={i} className="h-8 animate-pulse rounded-xl bg-muted" style={{ animationDelay: `${i * 60}ms`, width: `${70 + ((i * 37) % 30)}%` }} />
      ))}
    </div>
  )
}

/** GET /internal/catalog/group?type= (every page). */
function Groups({ type, current, onPick, form }: { type: ItemType; current: string | null; onPick: (id: string) => void; form: PreferencesForm }) {
  const groups = useRemote(`groups:${type}`, (signal) => internalGetAll<CatalogGroup>("/catalog/group", { type }, { signal }))
  const pickedGroups = new Set([...Object.values(form.classes), ...Object.values(form.items)].map((c) => c.group).filter(Boolean))
  return (
    <div className={column}>
      <ColumnTitle>1. Escolha a área</ColumnTitle>
      <div className="flex-1 overflow-y-auto p-1.5">
        {groups.error ? (
          <LoadError onRetry={groups.retry} />
        ) : !groups.data ? (
          <Skeleton />
        ) : (
          groups.data.map((g) => {
            const on = current === g.id_catalog_group
            const has = pickedGroups.has(g.id_catalog_group)
            return (
              <button
                key={g.id_catalog_group}
                type="button"
                onClick={() => onPick(g.id_catalog_group)}
                className={cn("relative flex w-full items-center gap-2.5 rounded-xl px-2.5 py-2 text-left text-[13px] font-medium transition-colors", on ? "text-primary-ink" : "hover:bg-accent")}
              >
                {on && <motion.span layoutId="group-on" className="absolute inset-0 rounded-xl bg-primary-soft ring-1 ring-primary-line" transition={{ type: "spring", stiffness: 500, damping: 40 }} />}
                <span className="relative min-w-0 flex-1 leading-tight">{catalogName(g.name)}</span>
                {has ? <span className="relative size-2 shrink-0 rounded-full bg-primary" aria-label="Com escolhas" /> : <ChevronRightIcon className="relative size-3.5 shrink-0 text-faint" />}
              </button>
            )
          })
        )}
      </div>
    </div>
  )
}

/** GET /internal/catalog/group/:id/class (every page), with the items of a class on demand. */
function Classes({ type, groupId, form, onClass, onItem }: { type: ItemType; groupId: string | null; form: PreferencesForm; onClass: (c: PickClass) => void; onItem: (i: PickItem) => void }) {
  const classes = useRemote(groupId ? `classes:${groupId}` : null, (signal) => internalGetAll<CatalogClass>(`/catalog/group/${groupId}/class`, {}, { signal }))
  const [open, setOpen] = useState<string | null>(null)
  return (
    <div className={column}>
      <ColumnTitle>2. Marque o que você {type === "material" ? "vende" : "faz"}</ColumnTitle>
      <div className="flex-1 overflow-y-auto">
        {!groupId ? (
          <div className="grid h-full place-items-center p-6 text-center text-sm text-faint">
            <span>
              <LayersIcon className="mx-auto mb-2 size-6" />
              Escolha uma área para ver as categorias.
            </span>
          </div>
        ) : classes.error ? (
          <LoadError onRetry={classes.retry} />
        ) : !classes.data ? (
          <Skeleton rows={6} />
        ) : (
          <AnimatePresence mode="wait" initial={false}>
            <motion.div key={groupId} initial={{ opacity: 0, x: 16 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -10 }} transition={{ duration: 0.2, ease: EASE_OUT }} className="divide-y divide-border">
              {classes.data.map((c) => {
                const whole = !!form.classes[c.id_catalog_class]
                const expanded = open === c.id_catalog_class
                return (
                  <div key={c.id_catalog_class} className="px-3.5 py-3">
                    <div className="flex items-center justify-between gap-3">
                      <button type="button" onClick={() => setOpen(expanded ? null : c.id_catalog_class)} className="flex min-w-0 items-center gap-1.5 text-left text-sm font-semibold" aria-expanded={expanded}>
                        <ChevronDownIcon className={cn("size-4 shrink-0 text-faint transition-transform", !expanded && "-rotate-90")} />
                        <span className="min-w-0">{catalogName(c.name)}</span>
                      </button>
                      <button
                        type="button"
                        aria-pressed={whole}
                        onClick={() => onClass({ id: c.id_catalog_class, name: c.name, type: c.type, group: c.id_catalog_group })}
                        className={cn("press inline-flex h-7 shrink-0 items-center gap-1 rounded-full px-2.5 text-xs font-semibold", whole ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground hover:text-foreground")}
                      >
                        {whole ? "Categoria inteira" : "Quero tudo"}
                      </button>
                    </div>
                    <AnimatePresence initial={false}>
                      {expanded && (
                        <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.25, ease: EASE_OUT }} className="overflow-hidden">
                          <ClassItems classId={c.id_catalog_class} className={c.name} whole={whole} form={form} onItem={onItem} />
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                )
              })}
            </motion.div>
          </AnimatePresence>
        )}
      </div>
    </div>
  )
}

/** GET /internal/catalog/item?id_catalog_class= — 50 at a time. */
function ClassItems({ classId, className, whole, form, onItem }: { classId: string; className: string; whole: boolean; form: PreferencesForm; onItem: (i: PickItem) => void }) {
  const [pages, setPages] = useState(1)
  const first = useRemote(`items:${classId}:1`, (signal) => internalGet<Paginated<CatalogItemRow>>("/catalog/item", { id_catalog_class: classId, page: 1, page_size: 50 }, { signal }))
  const more = useRemote(pages > 1 ? `items:${classId}:all` : null, (signal) => internalGetAll<CatalogItemRow>("/catalog/item", { id_catalog_class: classId }, { signal }))
  const items = more.data ?? first.data?.data
  if (first.error) return <p className="pt-2 text-xs text-destructive">Não conseguimos carregar os itens.</p>
  if (!items) return <div className="mt-2 h-7 w-2/3 animate-pulse rounded-full bg-muted" />
  return (
    <div className="mt-2 flex flex-wrap gap-1.5">
      {items.map((i) => (
        <ToggleChip key={i.id_catalog_item} on={whole || !!form.items[i.id_catalog_item]} disabled={whole} onClick={() => onItem({ id: i.id_catalog_item, name: i.name, type: i.type, className, group: i.id_catalog_group })} className="h-7 text-xs">
          {catalogName(i.name)}
        </ToggleChip>
      ))}
      {!more.data && first.data && first.data.total > first.data.data.length && (
        <Button size="sm" variant="ghost" className="h-7" loading={more.loading} onClick={() => setPages(2)}>
          Ver todos ({first.data.total})
        </Button>
      )}
    </div>
  )
}

/** GET /internal/catalog/item?name= with debounce; no result → offer it as a keyword. */
function CatalogSearch({ type, form, onItem, onClass, onKeyword }: { type: ItemType; form: PreferencesForm; onItem: (i: PickItem) => void; onClass: (c: PickClass) => void; onKeyword: (t: string) => boolean }) {
  const [query, setQuery] = useState("")
  const [focus, setFocus] = useState(false)
  const [active, setActive] = useState(0)
  const q = useDebounced(query.trim(), 300)
  const search = useRemote(q.length >= 2 ? `search:${type}:${q.toLocaleLowerCase("pt-BR")}` : null, (signal) => internalGet<Paginated<CatalogItemRow>>("/catalog/item", { name: q, type, page_size: 8 }, { signal }))
  const results = search.data?.data ?? []
  const open = focus && query.trim().length >= 2

  function pick(i: CatalogItemRow) {
    onItem({ id: i.id_catalog_item, name: i.name, type: i.type, className: i.class_name, group: i.id_catalog_group })
  }

  return (
    <div className="relative flex-1">
      <Input
        icon={<SearchIcon />}
        role="combobox"
        aria-expanded={open}
        aria-controls="catalog-results"
        aria-label="Buscar no catálogo"
        placeholder={type === "material" ? "Busque um produto: cadeira, papel A4, toner…" : "Busque um serviço: pintura, impressão, frete…"}
        value={query}
        autoComplete="off"
        onChange={(e) => {
          setQuery(e.target.value)
          setActive(0)
        }}
        onFocus={() => setFocus(true)}
        onBlur={() => setTimeout(() => setFocus(false), 150)}
        onKeyDown={(e) => {
          if (!results.length) return
          if (e.key === "ArrowDown") {
            e.preventDefault()
            setActive((a) => (a + 1) % results.length)
          } else if (e.key === "ArrowUp") {
            e.preventDefault()
            setActive((a) => (a - 1 + results.length) % results.length)
          } else if (e.key === "Enter") {
            e.preventDefault()
            pick(results[active])
          }
        }}
      />
      <AnimatePresence>
        {open && (
          <motion.div
            id="catalog-results"
            role="listbox"
            initial={{ opacity: 0, y: -4, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -4, scale: 0.98 }}
            transition={{ duration: 0.15 }}
            className="absolute top-[calc(100%+6px)] right-0 left-0 z-30 max-h-80 overflow-y-auto rounded-2xl border border-border bg-popover p-1.5 shadow-lg"
          >
            {search.loading || q !== query.trim() ? (
              <p className="p-3 text-sm text-muted-foreground">Buscando…</p>
            ) : results.length ? (
              results.map((i, idx) => (
                <div key={i.id_catalog_item} role="option" aria-selected={idx === active} onMouseEnter={() => setActive(idx)} className={cn("flex flex-wrap items-center gap-x-3 gap-y-2 rounded-xl px-2.5 py-2 text-sm sm:flex-nowrap", idx === active && "bg-primary-soft")}>
                  <span className="grid size-8 shrink-0 place-items-center rounded-full bg-primary-soft text-primary">{i.type === "service" ? <WrenchIcon className="size-3.5" /> : <PackageIcon className="size-3.5" />}</span>
                  <button type="button" onMouseDown={(e) => e.preventDefault()} onClick={() => pick(i)} className="min-w-0 basis-[calc(100%-2.75rem)] text-left sm:flex-1 sm:basis-0">
                    <span className="block truncate font-semibold">{catalogName(i.name)}</span>
                    <span className="block truncate text-xs text-muted-foreground">
                      {TYPE_LABEL[i.type]} · {catalogName(i.group_name)} › {catalogName(i.class_name)}
                    </span>
                  </button>
                  <ToggleChip on={!!form.items[i.id_catalog_item]} onClick={() => pick(i)} className="ml-11 h-7 text-xs sm:ml-0">
                    Item
                  </ToggleChip>
                  <ToggleChip on={!!form.classes[i.id_catalog_class]} onClick={() => onClass({ id: i.id_catalog_class, name: i.class_name, type: i.type, group: i.id_catalog_group })} className="h-7 text-xs">
                    Categoria
                  </ToggleChip>
                </div>
              ))
            ) : (
              <div className="flex flex-wrap items-center gap-2 p-2">
                <span className="flex-1 text-sm text-muted-foreground">Não está no catálogo.</span>
                <Button
                  size="sm"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => {
                    if (onKeyword(query)) setQuery("")
                  }}
                >
                  <PlusIcon /> Usar como palavra-chave
                </Button>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

/** Everything picked, removable, plus the keyword input. */
function Picked({ form, update, onKeyword }: { form: PreferencesForm; update: (patch: Partial<PreferencesForm>) => void; onKeyword: (t: string) => boolean }) {
  const [term, setTerm] = useState("")
  const total = pickedCount(form)
  return (
    <div className={cn(column, "bg-subtle")}>
      <ColumnTitle>
        3. Sua lista
        <motion.span key={total} initial={{ scale: 1.4 }} animate={{ scale: 1 }} className={cn("num ml-auto grid h-5 min-w-5 place-items-center rounded-full px-1.5 text-[11px] font-bold", total ? "bg-primary text-primary-foreground" : "bg-muted")}>
          {total}
        </motion.span>
      </ColumnTitle>
      <div className="flex-1 overflow-y-auto p-3">
        {total ? (
          <div className="flex flex-wrap gap-1.5">
            <AnimatePresence initial={false}>
              {Object.entries(form.items).map(([id, i]) => (
                <Chip key={`i${id}`} kind={TYPE_LABEL[i.type]} onRemove={() => update({ items: without(form.items, id) })}>
                  {catalogName(i.name)}
                </Chip>
              ))}
              {Object.entries(form.classes).map(([id, c]) => (
                <Chip key={`c${id}`} kind="Categoria" onRemove={() => update({ classes: without(form.classes, id) })}>
                  {catalogName(c.name)}
                </Chip>
              ))}
              {form.keywords.map((k) => (
                <Chip key={`k${k}`} kind="Palavra-chave" onRemove={() => update({ keywords: form.keywords.filter((x) => x !== k) })}>
                  {k}
                </Chip>
              ))}
            </AnimatePresence>
          </div>
        ) : (
          <div className="grid h-full place-items-center px-3 text-center text-sm text-faint">
            <span>
              Busque ou toque nos itens ao lado.
              <br />
              Pode misturar produtos e serviços.
            </span>
          </div>
        )}
      </div>
      <form
        className="flex gap-1.5 border-t border-border bg-background p-2.5"
        onSubmit={(e) => {
          e.preventDefault()
          if (onKeyword(term)) setTerm("")
        }}
      >
        <Input aria-label="Palavra-chave" placeholder="Outra palavra-chave" value={term} onChange={(e) => setTerm(e.target.value)} maxLength={LIMITS.keywordMax} className="h-9 text-base sm:text-[13px]" />
        <Button type="submit" size="icon-sm" className="size-9 shrink-0" aria-label="Adicionar palavra-chave">
          <PlusIcon />
        </Button>
      </form>
    </div>
  )
}
