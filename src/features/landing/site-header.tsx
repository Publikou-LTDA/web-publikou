"use client"

import Link from "next/link"
import { useState } from "react"
import { motion, useSpring } from "motion/react"
import { Logo } from "@/components/brand/logo"
import { Button } from "@/components/ui/button"
import { useWindowScroll } from "@/hooks/use-window-scroll"
import { NAV_LINKS } from "./content"

export function SiteHeader() {
  const [hovered, setHovered] = useState<string | null>(null)
  const { progress } = useWindowScroll()
  const scaleX = useSpring(progress, { stiffness: 220, damping: 40 })

  return (
    <>
      <motion.div style={{ scaleX }} className="fixed inset-x-0 top-0 z-[60] h-[3px] origin-left bg-primary will-change-transform" aria-hidden />
      <header className="fixed inset-x-0 top-3 z-40 px-3">
        <div className="mx-auto grid h-14 max-w-6xl grid-cols-[1fr_auto_1fr] items-center rounded-full border border-border bg-background/95 pr-2 pl-5 shadow-xs">
          <Link href="/" className="justify-self-start" aria-label="Publikou, página inicial">
            <Logo height={22} />
          </Link>
          <nav aria-label="Seções" className="hidden items-center text-sm text-muted-foreground md:flex" onMouseLeave={() => setHovered(null)}>
            {NAV_LINKS.map((link) => (
              <a
                key={link.id}
                href={`#${link.id}`}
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
            <Button asChild variant="ghost" className="hidden sm:inline-flex">
              <Link href="/entrar">Entrar</Link>
            </Button>
            <Button asChild>
              <Link href="/criar-conta">Criar conta</Link>
            </Button>
          </div>
        </div>
      </header>
    </>
  )
}
