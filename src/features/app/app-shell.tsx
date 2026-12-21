import { Link, useLocation, useNavigate } from "react-router"
import { useEffect, useState, type ReactNode } from "react"
import { motion, useReducedMotion, useSpring, useTransform } from "motion/react"
import { CheckIcon, ChevronsUpDownIcon, CircleUserIcon, GlobeIcon, LogOutIcon, MenuIcon, PanelLeftIcon, PlusIcon, SearchIcon, ShieldCheckIcon } from "lucide-react"
import { cn } from "cn"
import { Logo } from "@/components/brand/logo"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Dialog, DialogTitle, SheetContent } from "@/components/ui/dialog"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { Avatar, IconDot, Kbd } from "@/components/app/page"
import { ThemeToggle } from "@/components/app/theme-toggle"
import { logoutAction } from "@/features/auth/actions"
import { useWindowScroll } from "@/hooks/use-window-scroll"
import { COMPANY_SIZE_LABEL } from "@/lib/format"
import { supplierName, useApp } from "./app-provider"
import { CommandMenu } from "./command-menu"
import { useNav, usePageTitle, useView, type NavItem } from "./nav"
import { UsageCard } from "./usage-mini"
import { PAID_PLANS } from "@/lib/launch"

const COLLAPSED_KEY = "pk3-collapsed"
/** Weighted curve that decelerates into place, for the sidebar opening and closing. */
const EASE_PANEL = [0.22, 1, 0.36, 1] as const
/** The active-page pill glides to the new item and settles without bouncing. */
const PILL = { type: "spring", stiffness: 380, damping: 36, mass: 0.8 } as const

function NavLink({ item, collapsed, layoutId, onNavigate, index, mobile }: { item: NavItem; collapsed: boolean; layoutId: string; onNavigate?: () => void; index: number; mobile?: boolean }) {
  const { pathname } = useLocation()
  const on = item.match.test(pathname)
  return (
    // In the mobile drawer the items slide in one after the other as it opens.
    <motion.li initial={mobile ? { opacity: 0, x: -12 } : false} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.4, ease: EASE_PANEL, delay: 0.08 + index * 0.04 }}>
      <Link
        to={item.href}
        onClick={onNavigate}
        title={collapsed ? item.label : undefined}
        aria-current={on ? "page" : undefined}
        className={cn(
          "relative flex h-11 items-center gap-3 rounded-full px-4 text-[14px] transition-colors [&_svg]:size-[18px]",
          on ? "font-semibold text-primary-ink" : "text-muted-foreground hover:bg-accent hover:text-foreground",
          collapsed && "justify-center px-0"
        )}
      >
        {/* ring-inset: an outer ring was clipped by the scrolling nav at the left and right edges. */}
        {on && <motion.span layoutId={layoutId} className="absolute inset-0 rounded-full bg-primary-soft ring-1 ring-primary-line ring-inset" transition={PILL} />}
        <span className={cn("relative", on && "text-primary")}>{item.icon}</span>
        {!collapsed && (
          <motion.span initial={{ opacity: 0, x: -6 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.3, ease: EASE_PANEL, delay: 0.12 }} className="relative flex-1 truncate">
            {item.label}
          </motion.span>
        )}
        {!!item.count && !collapsed && <span className="num relative grid h-5 min-w-5 place-items-center rounded-full bg-sky px-1.5 text-[11px] font-bold text-sky-foreground">{item.count}</span>}
      </Link>
    </motion.li>
  )
}

/** Company switcher (supplier view) or the operations card (admin view). Administrators only have the admin view. */
function ContextHead() {
  const { suppliers, active, setActive, me } = useApp()
  const view = useView()
  const navigate = useNavigate()
  const { pathname } = useLocation()

  function pick(id: string) {
    setActive(id)
    const m = pathname.match(/^\/empresas\/[^/]+(\/.*)?$/)
    if (m && !pathname.startsWith("/empresas/nova")) navigate(`/empresas/${id}${m[1] ?? ""}`)
  }

  return (
    <>
      {view === "admin" ? (
        <div className="flex items-center gap-3 rounded-2xl bg-background p-2.5 shadow-xs ring-1 ring-border">
          <IconDot icon={<ShieldCheckIcon />} tone="bg-primary text-primary-foreground" />
          <div className="min-w-0 leading-tight">
            <p className="truncate text-sm font-semibold">Operação</p>
            <p className="text-xs text-muted-foreground">Publikou · interno</p>
          </div>
        </div>
      ) : !suppliers ? (
        <div className="shimmer h-[58px] rounded-2xl" />
      ) : !active ? (
        <Link to="/empresas/nova" className="flex items-center gap-3 rounded-2xl bg-background p-2.5 text-sm font-semibold shadow-xs ring-1 ring-border hover:bg-subtle">
          <IconDot icon={<PlusIcon />} />
          Cadastrar empresa
        </Link>
      ) : (
        <DropdownMenu>
          <DropdownMenuTrigger title={supplierName(active)} className="flex w-full min-w-0 items-center gap-3 overflow-hidden rounded-2xl bg-background p-2.5 text-left shadow-xs ring-1 ring-border transition-colors outline-none hover:bg-subtle">
            <Avatar name={supplierName(active)} className="size-9 text-xs" />
            <span className="min-w-0 flex-1 leading-tight">
              <span className="block truncate text-sm font-semibold">{supplierName(active)}</span>
              <span className="block truncate text-xs text-muted-foreground">
                {COMPANY_SIZE_LABEL[active.company_size]}
                {PAID_PLANS && me ? ` · plano ${me.plan.name}` : ""}
              </span>
            </span>
            <ChevronsUpDownIcon className="size-4 shrink-0 text-faint" />
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start" className="w-(--radix-dropdown-menu-trigger-width) max-w-[calc(100vw-24px)] min-w-[240px]">
            <DropdownMenuLabel>Suas empresas</DropdownMenuLabel>
            {suppliers.map((s) => (
              <DropdownMenuItem key={s.id_supplier} title={supplierName(s)} onSelect={() => pick(s.id_supplier)}>
                {/* min-w-0: long legal names truncate instead of pushing the menu wider. */}
                <span className="flex min-w-0 flex-1 items-center gap-2">
                  <Avatar name={supplierName(s)} className="size-6 text-[10px]" />
                  <span className="truncate text-foreground">{supplierName(s)}</span>
                </span>
                {s.id_supplier === active.id_supplier && <CheckIcon className="shrink-0 text-primary!" />}
              </DropdownMenuItem>
            ))}
            <DropdownMenuSeparator />
            <DropdownMenuItem onSelect={() => navigate("/empresas")}>
              <PlusIcon /> Adicionar empresa
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      )}
    </>
  )
}

function UserMenu({ collapsed }: { collapsed: boolean }) {
  const { me } = useApp()
  const navigate = useNavigate()
  const name = me?.user.full_name ?? ""
  return (
    <DropdownMenu>
      <DropdownMenuTrigger className={cn("flex w-full items-center gap-2.5 rounded-full p-1.5 pr-3 text-left transition-colors outline-none hover:bg-accent", collapsed && "justify-center pr-1.5")}>
        <Avatar name={name || "?"} className="size-9 text-xs" tone="bg-primary text-primary-foreground" />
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
        <DropdownMenuItem onSelect={() => navigate("/conta")}>
          <CircleUserIcon /> Perfil
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem onSelect={() => navigate("/")}>
          <GlobeIcon /> Ver o site
        </DropdownMenuItem>
        <DropdownMenuItem onSelect={() => logoutAction()}>
          <LogOutIcon /> Sair
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

function SideNav({ collapsed, setCollapsed, mobile, onNavigate }: { collapsed: boolean; setCollapsed?: (v: boolean) => void; mobile?: boolean; onNavigate?: () => void }) {
  const { user, admin } = useNav()
  const view = useView()
  const nav = view === "admin" ? admin : user
  return (
    <div className="flex h-full w-full flex-col gap-1 p-3">
      <div className={cn("flex h-12 items-center gap-2 px-3", collapsed && "justify-center px-0")}>
        {collapsed ? (
          <Logo symbol height={26} />
        ) : (
          <Link to={view === "admin" ? "/admin" : user[0].href} onClick={onNavigate} aria-label="Publikou">
            <Logo height={22} />
          </Link>
        )}
        {!collapsed && !mobile && setCollapsed && (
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
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.3, ease: EASE_PANEL, delay: 0.12 }} className="mt-2 min-w-0 space-y-3 px-1">
          <ContextHead />
        </motion.div>
      )}
      <nav className="mt-4 flex-1 overflow-y-auto" aria-label="Principal">
        <ul className="space-y-1">
          {nav.map((item, i) => (
            <NavLink key={item.label} index={i} mobile={mobile} item={item} collapsed={collapsed} layoutId={mobile ? "nav-m" : "nav-active"} onNavigate={onNavigate} />
          ))}
        </ul>
      </nav>
      {PAID_PLANS && !collapsed && view === "user" && <UsageCard />}
      <div className="relative mt-2">
        <UserMenu collapsed={collapsed} />
      </div>
    </div>
  )
}

/** Signed-in layout of the prototype: sidebar (Ctrl+B), mobile drawer, sticky header with the page title and ⌘K. */
export function AppShell({ children }: { children: ReactNode }) {
  const [collapsed, setCollapsed] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
  const [commandOpen, setCommandOpen] = useState(false)
  const view = useView()
  const reduced = useReducedMotion()
  const title = usePageTitle()
  const { y, progress } = useWindowScroll()
  const bar = useSpring(progress, { stiffness: 260, damping: 40 })
  const titleOpacity = useTransform(y, [60, 140], [0, 1])
  const titleY = useTransform(y, [60, 140], [6, 0])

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
      <motion.aside
        initial={false}
        animate={{ width: collapsed ? 76 : 268 }}
        transition={{ duration: reduced ? 0 : 0.5, ease: EASE_PANEL }}
        className="sticky top-0 hidden h-dvh shrink-0 overflow-hidden md:flex"
        aria-label="Menu"
      >
        {/* Fixed-width content: while the aside grows, the open menu is revealed from the left instead of squeezed. */}
        <div className={cn("h-full shrink-0", collapsed ? "w-[76px]" : "w-[268px]")}>
          <SideNav collapsed={collapsed} setCollapsed={setCollapsed} />
        </div>
      </motion.aside>
      <Dialog open={mobileOpen} onOpenChange={setMobileOpen}>
        <SheetContent side="left" className="w-[86vw] max-w-[300px] bg-side" aria-describedby={undefined}>
          <DialogTitle className="sr-only">Menu</DialogTitle>
          <SideNav collapsed={false} mobile onNavigate={() => setMobileOpen(false)} />
        </SheetContent>
      </Dialog>
      <div className="flex min-w-0 flex-1 flex-col md:py-2.5 md:pr-2.5">
        <div className="flex min-h-full flex-1 flex-col bg-panel md:rounded-[26px] md:border md:border-border md:shadow-sm">
          <header className="sticky top-0 z-20 flex h-16 shrink-0 items-center gap-2 border-b border-border bg-panel px-4 md:rounded-t-[26px] md:px-8">
            <Button variant="ghost" size="icon-sm" className="md:hidden" aria-label="Abrir menu" onClick={() => setMobileOpen(true)}>
              <MenuIcon />
            </Button>
            <motion.span style={{ opacity: titleOpacity, y: titleY }} className="truncate text-sm font-semibold">
              {title}
            </motion.span>
            <motion.div style={{ scaleX: bar }} className="absolute inset-x-0 bottom-0 h-0.5 origin-left bg-primary md:inset-x-6" aria-hidden />
            <div className="ml-auto flex items-center gap-1.5">
              {view === "admin" && (
                <span className="hidden lg:inline-flex">
                  <Badge variant="blue">
                    <ShieldCheckIcon /> Administrador
                  </Badge>
                </span>
              )}
              <button type="button" onClick={() => setCommandOpen(true)} className="press inline-flex h-9 items-center gap-2 rounded-full border border-border bg-raised pr-1.5 pl-3 text-sm text-muted-foreground hover:bg-accent" aria-label="Ir para">
                <SearchIcon className="size-3.5" />
                <span className="hidden sm:inline">Ir para…</span>
                <span className="hidden gap-0.5 sm:flex">
                  <Kbd>⌘</Kbd>
                  <Kbd>K</Kbd>
                </span>
              </button>
              <ThemeToggle className="text-muted-foreground" />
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
