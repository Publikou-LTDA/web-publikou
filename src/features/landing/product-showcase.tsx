import { useRef } from "react"
import { motion, useScroll } from "motion/react"
import { useParallax } from "@/components/motion/use-parallax"
import { Building2Icon, CircleUserIcon, CreditCardIcon, TargetIcon } from "lucide-react"
import { cn } from "cn"
import { Logo } from "@/components/brand/logo"
import { CompatRing } from "@/components/opportunity/compat-ring"
import { DeadlineBadge, NewBadge } from "@/components/opportunity/badges"
import { formatMoney } from "@/lib/format"
import { DEMO_OPPORTUNITIES } from "./content"
import { PAID_PLANS } from "@/lib/launch"
import { useMediaQuery } from "@/hooks/use-media-query"

const NAV = [
  { icon: TargetIcon, label: "Oportunidades", count: 5 },
  { icon: Building2Icon, label: "Empresas" },
  ...(PAID_PLANS ? [{ icon: CreditCardIcon, label: "Meu plano" }] : []),
  { icon: CircleUserIcon, label: "Perfil" },
]

/** A static preview of the logged-in system, used as the hero's product shot. */
function AppPreview() {
  return (
    <div className="flex overflow-hidden rounded-[22px] bg-canvas text-left">
      <div className="hidden w-[200px] shrink-0 flex-col gap-1 p-4 md:flex">
        <Logo height={18} className="mb-5 px-2" />
        {NAV.map(({ icon: Icon, label, count }, i) => (
          <div
            key={label}
            className={cn(
              "flex items-center gap-2.5 rounded-full px-3 py-2 text-[13px]",
              i === 0 ? "bg-background font-semibold shadow-xs ring-1 ring-border" : "text-muted-foreground"
            )}
          >
            <Icon className={cn("size-4", i === 0 && "text-primary")} />
            <span className="flex-1">{label}</span>
            {count && <span className="grid h-5 min-w-5 place-items-center rounded-full bg-sky px-1 text-[11px] font-bold text-sky-foreground">{count}</span>}
          </div>
        ))}
      </div>
      <div className="m-2 min-w-0 flex-1 rounded-[18px] bg-background p-4 shadow-xs ring-1 ring-border sm:p-5 md:ml-0">
        <p className="text-xs font-semibold text-primary">Escritório Total</p>
        <p className="font-heading text-2xl font-semibold">Oportunidades</p>
        <div className="mt-4 space-y-3">
          {DEMO_OPPORTUNITIES.map((o) => (
            <div key={o.id} className="flex items-center gap-3 rounded-2xl border border-border p-3 sm:gap-4 sm:p-3.5">
              <CompatRing percent={o.percent} size={46} />
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                  <NewBadge />
                  <DeadlineBadge daysLeft={o.daysLeft} />
                </div>
                <p className="mt-1.5 truncate text-sm font-semibold">{o.object}</p>
                <p className="truncate text-xs text-muted-foreground">{o.buyer}</p>
              </div>
              <span className="num hidden text-sm font-semibold sm:block">{formatMoney(o.value)}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

export function ProductShowcase() {
  const ref = useRef<HTMLDivElement>(null)
  const enter = useScroll({ target: ref, offset: ["start end", "start 25%"] })
  const pass = useScroll({ target: ref, offset: ["start end", "end start"] })
  const rotateX = useParallax(enter.scrollYProgress, [0, 1], [32, 0], 0)
  const scale = useParallax(enter.scrollYProgress, [0, 1], [0.82, 1], 1)
  const chipA = useParallax(pass.scrollYProgress, [0, 1], [120, -160], 0)
  const chipB = useParallax(pass.scrollYProgress, [0, 1], [160, -120], 0)
  const chipC = useParallax(pass.scrollYProgress, [0, 1], [60, -220], 0)
  // On phones the tilt comes from a CSS view timeline instead (`showcase-tilt-phone` in index.css), smooth on iOS.
  const desktop = useMediaQuery("(min-width: 768px)")

  return (
    <section className="showcase-timeline relative mx-auto max-w-6xl px-4 pb-24" style={{ perspective: 1400 }} aria-label="Prévia do sistema">
      <motion.div ref={ref} style={desktop ? { rotateX, scale, transformOrigin: "center top" } : undefined} className="showcase-tilt-phone relative rounded-[30px] border border-border bg-background p-2 shadow-lg">
        <AppPreview />
      </motion.div>
      <motion.div style={{ y: chipA }} className="absolute top-[18%] -left-2 hidden items-center gap-3 rounded-3xl border border-border bg-background p-3 pr-5 shadow-lg md:flex lg:-left-10">
        <CompatRing percent={94} size={52} />
        <div>
          <p className="text-sm font-semibold">Muito compatível</p>
          <p className="text-xs text-muted-foreground">Exclusiva para ME/EPP</p>
        </div>
      </motion.div>
      <motion.div style={{ y: chipB }} className="absolute top-[6%] -right-2 hidden items-center gap-3 rounded-3xl border border-border bg-background p-3 pr-5 shadow-lg md:flex lg:-right-8">
        <Logo symbol height={30} />
        <div>
          <p className="text-sm font-semibold">3 novas compras para você</p>
          <p className="text-xs text-muted-foreground">hoje às 06:12</p>
        </div>
      </motion.div>
      <motion.div style={{ y: chipC }} className="absolute right-[8%] bottom-[10%] hidden rounded-full bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground shadow-lg md:block">
        R$ 48.320 · encerra em 2 dias
      </motion.div>
    </section>
  )
}
