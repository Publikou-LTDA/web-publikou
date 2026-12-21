import { Link, useLocation } from "react-router"
import { useState } from "react"
import { motion, useSpring } from "motion/react"
import { ThemeToggle } from "@/components/app/theme-toggle"
import { Logo } from "@/components/brand/logo"
import { useWindowScroll } from "@/hooks/use-window-scroll"
import { NAV_LINKS } from "./content"
import { HeaderAccount } from "./header-account"

export function SiteHeader() {
  const [hovered, setHovered] = useState<string | null>(null)
  const { pathname } = useLocation()
  const { progress } = useWindowScroll()
  const scaleX = useSpring(progress, { stiffness: 220, damping: 40 })

  return (
    <>
      <motion.div style={{ scaleX }} className="fixed inset-x-0 top-0 z-[60] h-[3px] origin-left bg-primary" aria-hidden />
      <header className="fixed inset-x-0 top-3 z-40 px-3">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-1 rounded-full border border-border bg-background pr-2 pl-3.5 shadow-xs sm:pl-5 md:grid md:grid-cols-[1fr_auto_1fr]">
          <Link to="/" className="shrink-0 justify-self-start max-[359px]:[&_img]:max-h-[18px]" aria-label="Publikou, página inicial">
            <Logo height={22} />
          </Link>
          <nav aria-label="Seções" className="hidden items-center text-sm text-muted-foreground md:flex" onMouseLeave={() => setHovered(null)}>
            {NAV_LINKS.map((link) => (
              <a
                key={link.id}
                href={pathname === "/" ? `#${link.id}` : `/#${link.id}`}
                onMouseEnter={() => setHovered(link.id)}
                className="relative rounded-full px-4 py-2 transition-colors hover:text-foreground"
              >
                {hovered === link.id && (
                  <motion.span layoutId="nav-hover" className="absolute inset-0 rounded-full bg-muted" transition={{ type: "spring", stiffness: 500, damping: 38 }} />
                )}
                <span className="relative">{link.label}</span>
              </a>
            ))}
          </nav>
          <div className="col-start-3 flex items-center gap-1 justify-self-end">
            {/* On phones the bar has no room for it: it is in the footer. */}
            <ThemeToggle className="hidden text-muted-foreground sm:inline-flex" />
            <HeaderAccount />
          </div>
        </div>
      </header>
    </>
  )
}
