"use client"

import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { useEffect, useState, type ReactNode } from "react"
import { motion } from "motion/react"
import {
  ChevronsUpDownIcon,
  CircleUserIcon,
  CheckIcon,
  CreditCardIcon,
  GlobeIcon,
  LogOutIcon,
  MenuIcon,
  PanelLeftIcon,
  PlusIcon,
  SearchIcon,
  ShieldCheckIcon,
} from "lucide-react"
import { cn } from "cn"
import { Logo } from "@/components/brand/logo"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Dialog, DialogTitle, SheetContent } from "@/components/ui/dialog"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { logoutAction } from "@/features/auth/actions"
import { useWindowScroll } from "@/hooks/use-window-scroll"
import { COMPANY_SIZE_LABEL } from "@/lib/format"
import { CommandMenu } from "./command-menu"
import { useNav, type NavItem } from "./nav"
import { initials, supplierName, useApp } from "./app-provider"
import { UsageMini } from "./usage-mini"

const COLLAPSED_KEY = "pk-sidebar-collapsed"

function NavLink({ item, collapsed, layoutId, onNavigate }: { item: NavItem; collapsed: boolean; layoutId: string; onNavigate?: () => void }) {
  const pathname = usePathname()
  const on = item.match.test(pathname)
  return (
    <li>
      <Link
        href={item.href}
        onClick={onNavigate}
        title={collapsed ? item.label : undefined}
        aria-current={on ? "page" : undefined}
        className={cn(
          "relative flex h-11 items-center gap-3 rounded-full px-4 text-[14px] transition-colors focus-visible:ring-3 focus-visible:ring-ring/40 focus-visible:outline-none [&_svg]:size-[18px]",
          on ? "font-semibold text-foreground" : "text-muted-foreground hover:bg-accent hover:text-foreground",
          collapsed && "justify-center px-0"
        )}
      >
        {on && <motion.span layoutId={layoutId} className="absolute inset-0 rounded-full bg-background shadow-sm ring-1 ring-border" transition={{ type: "spring", stiffness: 500, damping: 40 }} />}
        <span className={cn("relative", on && "text-primary")}>{item.icon}</span>
        {!collapsed && <span className="relative flex-1 truncate">{item.label}</span>}
      </Link>
    </li>
  )
}

function CompanySwitcher() {
  const { suppliers, active, setActive, me } = useApp()
  const router = useRouter()
  const pathname = usePathname()
  if (!suppliers) return <div className="shimmer h-[58px] rounded-2xl" />
  if (!active)
    return (
      <Link href="/empresas/nova" className="flex items-center gap-3 rounded-2xl border border-dashed border-primary-line bg-background p-2.5 text-sm font-semibold text-primary-ink hover:bg-primary-soft">
        <span className="grid size-9 place-items-center rounded-full bg-primary-soft text-primary">
          <PlusIcon className="size-4" />
        </span>
        Cadastrar empresa
      </Link>
    )

  function pick(id: string) {
    setActive(id)
    const m = pathname.match(/^\/empresas\/[^/]+(\/.*)?$/)
    if (m && !pathname.startsWith("/empresas/nova")) router.push(`/empresas/${id}${m[1] ?? ""}`)
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger className="flex w-full items-center gap-3 rounded-2xl bg-background p-2.5 text-left shadow-xs ring-1 ring-border transition-colors outline-none hover:bg-subtle focus-visible:ring-3 focus-visible:ring-ring/40">
        <span className="grid size-9 shrink-0 place-items-center rounded-full bg-primary-soft text-xs font-semibold text-primary-ink">{initials(supplierName(active))}</span>
        <span className="min-w-0 flex-1 leading-tight">
          <span className="block truncate text-sm font-semibold">{supplierName(active)}</span>
          <span className="block truncate text-xs text-muted-foreground">
            {COMPANY_SIZE_LABEL[active.company_size]}
            {me ? ` · plano ${me.plan.name}` : ""}
          </span>
        </span>
        <ChevronsUpDownIcon className="size-4 shrink-0 text-faint" />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="w-(--radix-dropdown-menu-trigger-width) min-w-[240px]">
        <DropdownMenuLabel>Suas empresas</DropdownMenuLabel>
        {suppliers.map((s) => (
          <DropdownMenuItem key={s.id_supplier} onSelect={() => pick(s.id_supplier)}>
            <span className="grid size-6 shrink-0 place-items-center rounded-full bg-muted text-[10px] font-semibold text-foreground">{initials(supplierName(s))}</span>
            <span className="min-w-0 flex-1 truncate">{supplierName(s)}</span>
            {s.id_supplier === active.id_supplier && <CheckIcon className="text-primary!" />}
          </DropdownMenuItem>
        ))}
        <DropdownMenuSeparator />
        <DropdownMenuItem onSelect={() => router.push("/empresas/nova")}>
          <PlusIcon /> Adicionar empresa
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

function UserMenu({ collapsed }: { collapsed: boolean }) {
  const { me } = useApp()
  const router = useRouter()
  const name = me?.user.full_name ?? ""
  return (
    <DropdownMenu>
      <DropdownMenuTrigger className={cn("flex w-full items-center gap-2.5 rounded-full p-1.5 pr-3 text-left transition-colors outline-none hover:bg-accent focus-visible:ring-3 focus-visible:ring-ring/40", collapsed && "justify-center pr-1.5")}>
        <span className="grid size-9 shrink-0 place-items-center rounded-full bg-primary text-xs font-semibold text-primary-foreground">{name ? initials(name) : ""}</span>
        {!collapsed && (
          <>
            <span className="min-w-0 flex-1 leading-tight">
              <span className="block truncate text-sm font-semibold">{name || "…"}</span>
              <span className="block truncate text-xs text-muted-foreground">{me?.user.email}</span>
            </span>
            <ChevronsUpDownIcon className="size-4 text-faint" />
          </>
        )}
      </DropdownMenuTrigger>
      <DropdownMenuContent side="top" align="start" className="w-64">
        <DropdownMenuItem onSelect={() => router.push("/conta")}>
          <CircleUserIcon /> Perfil
        </DropdownMenuItem>
        <DropdownMenuItem onSelect={() => router.push("/plano")}>
          <CreditCardIcon /> Meu plano
        </DropdownMenuItem>
        <DropdownMenuItem onSelect={() => router.push("/")}>
          <GlobeIcon /> Ver o site
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem onSelect={() => logoutAction()}>
          <LogOutIcon /> Sair
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

function SideNav({ collapsed, setCollapsed, mobile, onNavigate }: { collapsed: boolean; setCollapsed?: (v: boolean) => void; mobile?: boolean; onNavigate?: () => void }) {
  const { user, admin } = useNav()
  const layoutId = mobile ? "nav-mobile" : "nav-active"
  return (
    <div className="flex h-full w-full flex-col gap-1 p-3">
      <div className={cn("flex h-12 items-center gap-2 px-3", collapsed && "justify-center px-0")}>
        <Link href={user[0].href} aria-label="Publikou" onClick={onNavigate}>
          {collapsed ? <Logo symbol height={26} /> : <Logo height={22} />}
        </Link>
        {!collapsed && setCollapsed && (
          <Button variant="ghost" size="icon-sm" className="ml-auto text-muted-foreground" aria-label="Recolher menu" title="Recolher menu (Ctrl+B)" onClick={() => setCollapsed(true)}>
            <PanelLeftIcon />
          </Button>
        )}
      </div>
      {collapsed ? (
        <Button variant="ghost" size="icon-sm" className="mx-auto mb-1 text-muted-foreground" aria-label="Abrir menu" onClick={() => setCollapsed?.(false)}>
          <PanelLeftIcon />
        </Button>
      ) : (
        <div className="mt-2 px-1">
          <CompanySwitcher />
        </div>
      )}
      <nav className="mt-4 flex-1 overflow-y-auto" aria-label="Principal">
        <ul className="space-y-1">
          {user.map((item) => (
            <NavLink key={item.href + item.label} item={item} collapsed={collapsed} layoutId={layoutId} onNavigate={onNavigate} />
          ))}
        </ul>
        {admin.length > 0 && (
          <>
            {!collapsed ? (
              <p className="mt-6 mb-2 flex items-center gap-1.5 px-4 text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                <ShieldCheckIcon className="size-3.5" /> Administração
              </p>
            ) : (
              <div className="mx-3 my-4 h-px bg-border" />
            )}
            <ul className="space-y-1">
              {admin.map((item) => (
                <NavLink key={item.href} item={item} collapsed={collapsed} layoutId={layoutId} onNavigate={onNavigate} />
              ))}
            </ul>
          </>
        )}
      </nav>
      {!collapsed && <UsageMini />}
      <div className="mt-2">
        <UserMenu collapsed={collapsed} />
      </div>
    </div>
  )
}

/** Signed-in layout: sidebar (collapsible, Ctrl+B), mobile drawer, sticky header with ⌘K and the page. */
export function AppShell({ children }: { children: ReactNode }) {
  const [collapsed, setCollapsed] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
  const [commandOpen, setCommandOpen] = useState(false)
  const { isAdmin } = useApp()
  const { progress } = useWindowScroll()

  useEffect(() => {
    try {
      setCollapsed(localStorage.getItem(COLLAPSED_KEY) === "1")
    } catch {}
  }, [])
  useEffect(() => {
    try {
      localStorage.setItem(COLLAPSED_KEY, collapsed ? "1" : "0")
    } catch {}
  }, [collapsed])
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (!(e.metaKey || e.ctrlKey)) return
      const key = e.key.toLowerCase()
      if (key === "k") {
        e.preventDefault()
        setCommandOpen((v) => !v)
      } else if (key === "b") {
        e.preventDefault()
        setCollapsed((v) => !v)
      }
    }
    document.addEventListener("keydown", onKey)
    return () => document.removeEventListener("keydown", onKey)
  }, [])

  return (
    <div className="flex min-h-dvh bg-side">
      <aside className={cn("sticky top-0 hidden h-dvh shrink-0 transition-[width] duration-300 ease-[var(--ease-out-expo)] md:flex", collapsed ? "w-[76px]" : "w-[268px]")} aria-label="Menu">
        <SideNav collapsed={collapsed} setCollapsed={setCollapsed} />
      </aside>
      <Dialog open={mobileOpen} onOpenChange={setMobileOpen}>
        <SheetContent side="left" className="w-[min(86vw,300px)] bg-side" aria-describedby={undefined}>
          <DialogTitle className="sr-only">Menu</DialogTitle>
          <SideNav collapsed={false} mobile onNavigate={() => setMobileOpen(false)} />
        </SheetContent>
      </Dialog>
      <div className="flex min-w-0 flex-1 flex-col md:py-2.5 md:pr-2.5">
        <div className="flex flex-1 flex-col bg-panel md:rounded-[26px] md:border md:border-border md:shadow-sm">
          <header className="sticky top-0 z-20 flex h-16 shrink-0 items-center gap-2 border-b border-border bg-panel/90 px-4 backdrop-blur-sm md:rounded-t-[26px] md:px-8">
            <Button variant="ghost" size="icon-sm" className="md:hidden" aria-label="Abrir menu" onClick={() => setMobileOpen(true)}>
              <MenuIcon />
            </Button>
            <Link href="/" className="md:hidden" aria-label="Publikou">
              <Logo height={20} />
            </Link>
            <motion.div style={{ scaleX: progress }} className="absolute inset-x-0 bottom-0 h-0.5 origin-left bg-primary md:inset-x-6" aria-hidden />
            <div className="ml-auto flex items-center gap-2">
              {isAdmin && (
                <span className="hidden lg:inline-flex">
                  <Badge variant="blue">
                    <ShieldCheckIcon /> Administrador
                  </Badge>
                </span>
              )}
              <button
                type="button"
                onClick={() => setCommandOpen(true)}
                className="press inline-flex h-9 items-center gap-2 rounded-full border border-border bg-subtle pr-1.5 pl-3 text-sm text-muted-foreground hover:bg-accent"
                aria-label="Ir para"
              >
                <SearchIcon className="size-3.5" />
                <span className="hidden sm:inline">Ir para…</span>
                <kbd className="hidden h-5 items-center rounded border border-border bg-background px-1.5 font-mono text-[11px] sm:inline-flex">⌘K</kbd>
              </button>
            </div>
          </header>
          <main className="flex-1 px-4 py-7 md:px-10 md:py-10">
            <div className="mx-auto max-w-[1080px]">{children}</div>
          </main>
        </div>
      </div>
      <CommandMenu open={commandOpen} onOpenChange={setCommandOpen} />
    </div>
  )
}
