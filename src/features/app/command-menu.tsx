"use client"

import { useRouter } from "next/navigation"
import { useMemo, useState } from "react"
import { Building2Icon, SearchIcon } from "lucide-react"
import { cn } from "cn"
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog"
import { supplierName, useApp } from "./app-provider"
import { Kbd } from "@/components/app/page"
import { useNav, useView } from "./nav"

/** ⌘K: jump to a page or a company. */
export function CommandMenu({ open, onOpenChange }: { open: boolean; onOpenChange: (v: boolean) => void }) {
  const router = useRouter()
  const { suppliers } = useApp()
  const { user, admin } = useNav()
  const view = useView()
  const [query, setQuery] = useState("")
  const [active, setActive] = useState(0)

  const items = useMemo(() => {
    const all = [
      ...(view === "admin" ? admin : user).map((i) => ({ group: "Páginas", label: i.label, icon: i.icon, href: i.href })),
      ...(view === "admin" ? [] : (suppliers ?? []).map((s) => ({ group: "Empresas", label: supplierName(s), icon: <Building2Icon />, href: `/empresas/${s.id_supplier}` }))),
    ]
    const q = query.trim().toLocaleLowerCase("pt-BR")
    return q ? all.filter((i) => i.label.toLocaleLowerCase("pt-BR").includes(q)) : all
  }, [user, admin, suppliers, query, view])

  function go(href: string) {
    onOpenChange(false)
    setQuery("")
    router.push(href)
  }

  let lastGroup = ""
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent hideClose className="top-[14vh] max-w-lg translate-y-0 rounded-2xl p-0 data-[state=open]:animate-[fade-in_120ms_ease-out]" aria-describedby={undefined}>
        <DialogTitle className="sr-only">Ir para</DialogTitle>
        <div className="flex items-center gap-2 border-b border-border px-4">
          <SearchIcon className="size-4 text-faint" />
          <input
            autoFocus
            value={query}
            onChange={(e) => {
              setQuery(e.target.value)
              setActive(0)
            }}
            onKeyDown={(e) => {
              if (e.key === "ArrowDown") {
                e.preventDefault()
                setActive((a) => Math.min(items.length - 1, a + 1))
              } else if (e.key === "ArrowUp") {
                e.preventDefault()
                setActive((a) => Math.max(0, a - 1))
              } else if (e.key === "Enter" && items[active]) go(items[active].href)
            }}
            placeholder="Ir para uma página ou empresa…"
            aria-label="Ir para"
            className="h-12 flex-1 bg-transparent text-sm outline-none placeholder:text-faint"
          />
          <Kbd>esc</Kbd>
        </div>
        <div className="max-h-80 overflow-y-auto p-1.5" role="listbox">
          {items.length ? (
            items.map((item, i) => {
              const header = item.group !== lastGroup ? item.group : null
              lastGroup = item.group
              return (
                <div key={item.group + item.href + item.label}>
                  {header && <p className="px-2.5 pt-2 pb-1 text-xs font-medium text-muted-foreground">{header}</p>}
                  <button
                    type="button"
                    role="option"
                    aria-selected={i === active}
                    onMouseEnter={() => setActive(i)}
                    onClick={() => go(item.href)}
                    className={cn("flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-sm [&_svg]:size-4", i === active && "bg-primary-soft text-primary-ink")}
                  >
                    {item.icon}
                    <span className="truncate">{item.label}</span>
                  </button>
                </div>
              )
            })
          ) : (
            <p className="py-8 text-center text-sm text-muted-foreground">Nada encontrado.</p>
          )}
        </div>
        <div className="flex gap-4 border-t border-border bg-subtle px-4 py-2 text-xs text-muted-foreground">
          <span className="flex items-center gap-1">
            <Kbd>↑</Kbd>
            <Kbd>↓</Kbd> navegar
          </span>
          <span className="flex items-center gap-1">
            <Kbd>↵</Kbd> abrir
          </span>
          <span className="ml-auto flex items-center gap-1">
            <Kbd>⌘</Kbd>
            <Kbd>B</Kbd> menu
          </span>
        </div>
      </DialogContent>
    </Dialog>
  )
}
