import { Link } from "react-router"
import { useRef, type CSSProperties } from "react"
import { motion, useScroll } from "motion/react"
import { useParallax } from "@/components/motion/use-parallax"
import { ArrowRightIcon, SparklesIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Floaters } from "@/components/decor/floaters"
import { Rings } from "@/components/decor/rings"
import { EASE_OUT } from "@/components/motion/reveal"
import { PAID_PLANS } from "@/lib/launch"
import { useMediaQuery } from "@/hooks/use-media-query"

const rise = (delay: number) => ({
  initial: { opacity: 0, y: 18 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.7, ease: EASE_OUT, delay },
})

export function Hero() {
  const ref = useRef<HTMLElement>(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] })
  // Background layers drift at different depths; the copy sinks a little and fades as the hero leaves.
  const ringsY = useParallax(scrollYProgress, [0, 1], [0, -200])
  const blobY = useParallax(scrollYProgress, [0, 1], [0, 160])
  const dotY = useParallax(scrollYProgress, [0, 1], [0, -110])
  const textY = useParallax(scrollYProgress, [0, 1], [0, 140])
  const textOpacity = useParallax(scrollYProgress, [0, 0.6], [1, 0])
  // Phones get the same parallax from CSS scroll timelines (smooth on iOS); see `parallax-phone` in index.css.
  const desktop = useMediaQuery("(min-width: 768px)")
  const phone = (y: number) => ({ "--parallax-y": `${y}px` }) as CSSProperties

  return (
    <section ref={ref} className="relative overflow-hidden pt-36 pb-10 sm:pt-44">
      <motion.div style={desktop ? { y: ringsY } : phone(-200)} className="parallax-phone absolute -top-24 -left-40 size-[620px] opacity-80">
        <Rings className="inset-0 size-full" width={1.5} />
      </motion.div>
      <motion.div style={desktop ? { y: blobY } : phone(160)} className="parallax-phone absolute top-24 -right-28 size-[340px] rounded-full bg-primary-soft" aria-hidden />
      <motion.div style={desktop ? { y: dotY } : phone(-100)} className="parallax-phone absolute top-28 right-[18%] size-20 rounded-full bg-sky-soft ring-1 ring-sky-line" aria-hidden />
      <Floaters
        className="hidden sm:block"
        items={[
          { shape: "square", className: "left-[9%] top-[44%] size-14", motion: "spin", duration: 22, y: blobY },
          { shape: "squareFill", className: "right-[10%] top-[62%] size-11", tone: "sky", motion: "sway", y: ringsY },
          { shape: "dots", className: "left-[4%] top-[68%] size-24", motion: "bob", y: dotY },
          { shape: "plus", className: "right-[28%] top-[20%] size-6", tone: "mid", motion: "spin", duration: 10 },
          { shape: "zigzag", className: "left-[26%] top-[16%] h-5 w-16", tone: "mid", motion: "drift" },
          { shape: "circleFill", className: "left-[17%] top-[28%] size-4", tone: "blue", motion: "pulse" },
          { shape: "square", className: "right-[6%] top-[30%] size-7", tone: "mid", motion: "spin", duration: 12 },
        ]}
      />
      <motion.div style={desktop ? { y: textY, opacity: textOpacity } : phone(140)} className="parallax-phone-fade relative mx-auto max-w-4xl px-4 text-center">
        <motion.span {...rise(0)} className="inline-flex items-center gap-2 rounded-full bg-primary-soft px-4 py-1.5 text-[13px] font-medium text-primary-ink">
          <SparklesIcon className="size-3.5" />
          {PAID_PLANS ? "Busca automática todo dia no plano Pro" : "Compras públicas para MEI, ME e EPP"}
        </motion.span>
        <motion.h1 {...rise(0.06)} className="mt-7 font-heading text-[44px] leading-[1.02] font-bold tracking-tight sm:text-[64px] lg:text-[76px]">
          As compras do governo que <span className="text-primary">combinam com você</span>.
        </motion.h1>
        <motion.p {...rise(0.14)} className="mx-auto mt-6 max-w-2xl text-lg text-muted-foreground sm:text-xl">
          O Publikou lê o Portal Nacional de Contratações Públicas todo dia e mostra só o que serve para a sua empresa, com uma nota e o motivo.
        </motion.p>
        <motion.div {...rise(0.22)} className="mt-9 flex flex-wrap justify-center gap-3">
          <Button asChild size="xl">
            <Link to="/criar-conta">
              Começar grátis <ArrowRightIcon />
            </Link>
          </Button>
          <Button asChild size="xl" variant="outline">
            <a href="#como-funciona">Como funciona</a>
          </Button>
        </motion.div>
        <motion.p {...rise(0.3)} className="mt-6 text-sm text-muted-foreground">
          Para MEI, ME e EPP · sem cartão de crédito
        </motion.p>
      </motion.div>
    </section>
  )
}
