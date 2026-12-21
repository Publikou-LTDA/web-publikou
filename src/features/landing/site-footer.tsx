import { Link, useLocation } from "react-router"
import { useRef } from "react"
import { motion, useScroll } from "motion/react"
import { useParallax } from "@/components/motion/use-parallax"
import { ArrowUpIcon } from "lucide-react"
import { cn } from "cn"
import { ThemeToggle } from "@/components/app/theme-toggle"
import { Logo } from "@/components/brand/logo"
import { buttonVariants } from "@/components/ui/button"
import { Floaters } from "@/components/decor/floaters"
import { NAV_LINKS } from "./content"

const COLUMNS = [
  { title: "Produto", links: NAV_LINKS.map((l) => ({ label: l.label, href: `#${l.id}` })) },
  { title: "Conta", links: [{ label: "Entrar", href: "/entrar" }, { label: "Criar conta grátis", href: "/criar-conta" }] },
  { title: "De onde vem", links: [{ label: "Portal Nacional de Contratações Públicas" }, { label: "Catálogo de compras do governo" }, { label: "Atualizado todo dia" }] },
  { title: "Legal", links: [{ label: "Termos de Uso", href: "/termos" }, { label: "Política de Privacidade", href: "/privacidade" }] },
] as const

export function SiteFooter() {
  const ref = useRef<HTMLElement>(null)
  const { pathname } = useLocation()
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end end"] })
  const wordY = useParallax(scrollYProgress, [0, 1], [140, 0], 0)
  const wordOpacity = useParallax(scrollYProgress, [0, 1], [0, 1], 1)

  return (
    <footer ref={ref} className="relative overflow-hidden border-t border-border bg-raised">
      <Floaters
        className="hidden md:block"
        items={[
          { shape: "square", className: "right-[8%] top-10 size-10", motion: "spin", duration: 18 },
          { shape: "dots", className: "right-[1%] top-48 size-16", motion: "bob" },
          { shape: "plus", className: "left-[40%] top-12 size-4", tone: "mid", motion: "sway" },
        ]}
      />
      <div className="relative mx-auto grid grid-cols-1 max-w-6xl gap-10 px-4 py-16 sm:grid-cols-2 lg:grid-cols-[minmax(0,1.5fr)_repeat(4,minmax(0,1fr))]">
        <div className="space-y-5">
          <Logo height={24} />
          <p className="max-w-xs text-muted-foreground">As compras públicas que combinam com a sua empresa, todo dia, em português claro.</p>
        </div>
        {COLUMNS.map((col) => (
          <div key={col.title}>
            <p className="text-sm font-semibold">{col.title}</p>
            <ul className="mt-4 space-y-3 text-sm text-muted-foreground">
              {col.links.map((l) => (
                <li key={l.label}>
                  {"href" in l && l.href ? (
                    l.href.startsWith("#") ? (
                      <a href={pathname === "/" ? l.href : `/${l.href}`} className="transition-colors hover:text-primary">{l.label}</a>
                    ) : (
                      <Link to={l.href} className="transition-colors hover:text-primary">{l.label}</Link>
                    )
                  ) : (
                    l.label
                  )}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="relative mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 border-t border-border px-4 py-6 text-sm text-muted-foreground">
        <span>© {new Date().getFullYear()} Publikou</span>
        <ThemeToggle className="ml-auto" />
        <a href="#topo" className={cn(buttonVariants({ variant: "ghost", size: "sm" }), "font-normal text-muted-foreground hover:text-foreground")}>
          Voltar ao topo <ArrowUpIcon className="size-3.5 group-hover/button:-translate-y-0.5" />
        </a>
      </div>
      <motion.p
        aria-hidden
        style={{ y: wordY, opacity: wordOpacity, color: "var(--decor)", fontSize: "clamp(84px, 21vw, 300px)" }}
        className="pointer-events-none text-center font-heading leading-[0.78] font-bold tracking-tighter select-none"
      >
        publikou
      </motion.p>
    </footer>
  )
}
