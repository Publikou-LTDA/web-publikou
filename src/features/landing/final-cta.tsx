import { Link } from "react-router"
import { useRef, type CSSProperties } from "react"
import { motion, useScroll } from "motion/react"
import { useParallax } from "@/components/motion/use-parallax"
import { ArrowRightIcon, CheckIcon, SparklesIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Floaters } from "@/components/decor/floaters"
import { Rings } from "@/components/decor/rings"
import { Reveal } from "@/components/motion/reveal"
import { CompatRing } from "@/components/opportunity/compat-ring"
import { DeadlineBadge, NewBadge } from "@/components/opportunity/badges"
import { formatMoney, MODALITY_LABEL } from "@/lib/format"
import { useMediaQuery } from "@/hooks/use-media-query"
import { DEMO_OPPORTUNITIES } from "./content"

/** Closing call to action with a fan of opportunity cards that opens as you scroll. */
export function FinalCta() {
  const ref = useRef<HTMLElement>(null)
  const pass = useScroll({ target: ref, offset: ["start end", "end start"] })
  const fan = useScroll({ target: ref, offset: ["start end", "center center"] })
  const ringsA = useParallax(pass.scrollYProgress, [0, 1], [-100, 100], 0)
  const ringsB = useParallax(pass.scrollYProgress, [0, 1], [90, -90], 0)
  // With reduced motion the fan rests already open (the last value).
  const cards = [
    { o: DEMO_OPPORTUNITIES[2], rotate: useParallax(fan.scrollYProgress, [0, 1], [-4, -16], -16), x: useParallax(fan.scrollYProgress, [0, 1], [-20, -110], -110), y: useParallax(fan.scrollYProgress, [0, 1], [60, 30], 30) },
    { o: DEMO_OPPORTUNITIES[1], rotate: useParallax(fan.scrollYProgress, [0, 1], [4, 15], 15), x: useParallax(fan.scrollYProgress, [0, 1], [20, 110], 110), y: useParallax(fan.scrollYProgress, [0, 1], [60, 44], 44) },
    { o: DEMO_OPPORTUNITIES[0], rotate: undefined, x: undefined, y: useParallax(fan.scrollYProgress, [0, 1], [120, 0], 0) },
  ]
  // Phones: a narrower fan that stays inside the panel, driven by CSS (`cta-move-phone` in index.css), smooth on iOS.
  const desktop = useMediaQuery("(min-width: 768px)")
  const vars = (v: Record<string, string>) => v as CSSProperties
  const phoneFan = [
    vars({ "--x0": "-8px", "--x1": "-8vw", "--y0": "50px", "--y1": "26px", "--r0": "-3deg", "--r1": "-8deg", "--range": "cover 0% cover 50%" }),
    vars({ "--x0": "8px", "--x1": "8vw", "--y0": "50px", "--y1": "38px", "--r0": "3deg", "--r1": "8deg", "--range": "cover 0% cover 50%" }),
    vars({ "--y0": "90px", "--y1": "0px", "--range": "cover 0% cover 50%" }),
  ]

  return (
    <section ref={ref} className="cta-timeline px-4 py-20">
      <div className="relative mx-auto grid max-w-6xl grid-cols-1 items-center gap-12 overflow-hidden rounded-[40px] bg-primary px-7 py-14 text-primary-foreground sm:px-14 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)] lg:py-20">
        <motion.div style={desktop ? { y: ringsA } : vars({ "--y0": "-90px", "--y1": "90px" })} className="cta-move-phone absolute -top-48 -left-48 size-[560px]">
          <Rings className="inset-0 size-full" color="rgba(255,255,255,.14)" width={1.5} />
        </motion.div>
        <motion.div style={desktop ? { y: ringsB } : vars({ "--y0": "80px", "--y1": "-80px" })} className="cta-move-phone absolute -right-40 -bottom-56 size-[520px]">
          <Rings className="inset-0 size-full" color="rgba(255,255,255,.12)" />
        </motion.div>
        <Floaters
          items={[
            { shape: "square", className: "left-[46%] top-10 size-10", tone: "white", motion: "spin", duration: 14, y: desktop ? ringsA : undefined },
            { shape: "squareFill", className: "right-[6%] top-10 size-8", tone: "whiteFill", motion: "sway" },
            { shape: "plus", className: "left-[40%] bottom-12 size-5", tone: "white", motion: "spin", duration: 9 },
            { shape: "dots", className: "right-[40%] bottom-6 size-16", tone: "white", motion: "bob", y: desktop ? ringsB : undefined },
          ]}
        />
        <Reveal className="relative space-y-6">
          <span className="inline-flex items-center gap-2 rounded-full bg-white/15 px-4 py-1.5 text-[13px] font-medium">
            <SparklesIcon className="size-3.5" /> Grátis para começar
          </span>
          <h2 className="font-heading text-[36px] leading-[1.05] font-semibold tracking-tight sm:text-[52px]">Sua próxima venda pode ter sido publicada hoje.</h2>
          <p className="max-w-md text-lg text-primary-foreground/80">Cadastre a empresa em 3 minutos. A gente lê o PNCP todo dia e mostra o que combina com você.</p>
          <div className="flex flex-wrap gap-3">
            <Button asChild size="xl" variant="white">
              <Link to="/criar-conta">
                Criar conta grátis <ArrowRightIcon />
              </Link>
            </Button>
            <Button asChild size="xl" variant="glass">
              <Link to="/entrar">Já tenho conta</Link>
            </Button>
          </div>
          <ul className="flex flex-wrap gap-x-6 gap-y-2 text-sm text-primary-foreground/80">
            {["Sem cartão de crédito", "Para MEI, ME e EPP", "CNPJ com letras aceito"].map((t) => (
              <li key={t} className="flex items-center gap-2">
                <span className="grid size-5 place-items-center rounded-full bg-white/20">
                  <CheckIcon className="size-3" strokeWidth={3} />
                </span>
                {t}
              </li>
            ))}
          </ul>
        </Reveal>
        <div className="relative mx-auto h-[230px] w-full max-w-[420px] sm:h-[260px] md:h-[340px]" aria-hidden>
          {cards.map(({ o, rotate, x, y }, i) => {
            const badges = (
              <>
                {i === 2 && <NewBadge />}
                <DeadlineBadge daysLeft={o.daysLeft} />
              </>
            )
            return (
              <motion.div
                key={o.id}
                style={desktop ? { rotate, x, y } : phoneFan[i]}
                className="cta-move-phone absolute top-6 left-1/2 -ml-[105px] w-[210px] rounded-[26px] bg-white p-3.5 text-[#0b1220] shadow-lg sm:-ml-[135px] sm:w-[270px] sm:p-4"
              >
                {/* Phones: the card is too narrow for the ring and the deadline side by side, so the badges get their own row. */}
                <div className="mb-2.5 flex flex-wrap items-center gap-1.5 sm:hidden">{badges}</div>
                <div className="flex items-center gap-3">
                  <CompatRing percent={o.percent} size={desktop ? 50 : 44} />
                  <div className="min-w-0 flex-1">
                    <div className="mb-1.5 hidden flex-wrap items-center gap-1.5 sm:flex">{badges}</div>
                    <p className="truncate text-sm font-semibold">{o.object}</p>
                    <p className="truncate text-xs text-[#5b6678]">{o.buyer}</p>
                  </div>
                </div>
                <div className="mt-3 flex items-center justify-between gap-2 rounded-2xl bg-[#f4f5f7] px-3 py-2 text-xs">
                  <span className="min-w-0 truncate text-[#5b6678]">{MODALITY_LABEL[o.modality]}</span>
                  <span className="num shrink-0 font-semibold">{formatMoney(o.value)}</span>
                </div>
              </motion.div>
            )
          })}
        </div>
      </div>
    </section>
  )
}
