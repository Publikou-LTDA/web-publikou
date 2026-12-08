import { useRef } from "react"
import { motion, useInView, useMotionTemplate, useReducedMotion, useScroll, useSpring, useTransform, type MotionValue } from "motion/react"
import { Building2Icon, CheckCircle2Icon, PackageIcon, SearchIcon, TargetIcon } from "lucide-react"
import { cn } from "cn"
import { Rings } from "@/components/decor/rings"
import { IlluBuilding, IlluSearch, IlluTarget } from "@/components/illustrations"
import { Reveal } from "@/components/motion/reveal"
import { CompatRing } from "@/components/opportunity/compat-ring"
import { NewBadge } from "@/components/opportunity/badges"
import { useMediaQuery } from "@/hooks/use-media-query"
import { STEPS } from "./content"

const ICONS = [Building2Icon, PackageIcon, TargetIcon]
const ILLUSTRATIONS = [IlluBuilding, IlluSearch, IlluTarget]

function StepVisual({ step, ring = 110 }: { step: number; ring?: number }) {
  if (step === 0) {
    return (
      <div className="space-y-4">
        <p className="text-sm font-semibold">CNPJ</p>
        <div className="flex h-12 items-center rounded-xl border-2 border-primary px-4 font-mono text-lg">12.ABC.345/01DE-35</div>
        <div className="rounded-2xl bg-success-soft p-4">
          <p className="flex items-center gap-2 text-sm font-semibold text-success">
            <CheckCircle2Icon className="size-4" /> Encontramos na Receita
          </p>
          <p className="mt-2 font-heading text-xl font-semibold">Escritório Total</p>
          <p className="text-sm text-muted-foreground">Microempresa (ME)</p>
        </div>
      </div>
    )
  }
  if (step === 1) {
    const picks = ["Cadeira escolar empilhável", "Mobiliário de escritório", "Papel sulfite A4", "SP inteiro", "Campinas/SP"]
    return (
      <div className="space-y-4">
        <div className="flex h-12 items-center gap-2 rounded-xl border border-border px-4 text-muted-foreground">
          <SearchIcon className="size-4" /> cadeira
        </div>
        <div className="flex flex-wrap gap-2">
          {picks.map((p, i) => (
            <motion.span
              key={p}
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: i * 0.07 }}
              className={cn("rounded-full px-3.5 py-1.5 text-sm font-medium", i < 3 ? "bg-primary-soft text-primary-ink" : "bg-sky-soft text-sky-ink")}
            >
              {p}
            </motion.span>
          ))}
        </div>
      </div>
    )
  }
  return (
    <div className="flex items-center gap-5">
      <CompatRing percent={94} size={ring} />
      <div className="space-y-2">
        <NewBadge />
        <p className="font-heading text-xl leading-snug font-semibold">Cadeiras para as escolas municipais</p>
        <p className="text-sm text-muted-foreground">Prefeitura de Campinas · R$ 48.320</p>
      </div>
    </div>
  )
}

function Intro({ className }: { className?: string }) {
  return (
    <Reveal className={className}>
      <p className="text-sm font-semibold tracking-[0.14em] text-primary uppercase">Como funciona</p>
      <h2 className="mt-3 font-heading text-[34px] leading-[1.08] font-semibold tracking-tight text-balance sm:text-5xl">Três passos. Depois, é só abrir.</h2>
    </Reveal>
  )
}

/** One step as a panel: big number, title and text on one side, the illustration and the product preview on the other. */
function StepPanel({ index, compact = false }: { index: number; compact?: boolean }) {
  const ref = useRef<HTMLDivElement>(null)
  // The illustrations animate SVG on the main thread, so they only exist near the screen.
  const inView = useInView(ref, { margin: "200px" })
  const Icon = ICONS[index]
  const Illustration = ILLUSTRATIONS[index]
  const { title, text } = STEPS[index]
  return (
    <div
      ref={ref}
      className={cn(
        "relative grid h-full overflow-hidden rounded-[32px] border border-border bg-background shadow-lg",
        compact ? "gap-5 p-5 sm:p-8" : "grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] items-center gap-10 p-12"
      )}
    >
      <Rings className="-top-24 -left-24 size-[360px] opacity-60" />
      <div className="relative">
        <div className="flex items-center gap-3">
          <span className="grid size-11 place-items-center rounded-full bg-primary-soft text-primary">
            <Icon className="size-5" />
          </span>
          <span className="text-sm font-semibold text-muted-foreground">Passo {index + 1} de 3</span>
        </div>
        <p aria-hidden className={cn("num font-heading leading-none font-semibold tracking-tight text-primary/25", compact ? "mt-4" : "mt-6", compact ? "text-5xl" : "text-[120px]")}>
          0{index + 1}
        </p>
        <h3 className={cn("mt-4 font-heading font-semibold tracking-tight", compact ? "text-2xl" : "text-4xl")}>{title}</h3>
        <p className={cn("mt-3 max-w-md text-muted-foreground", !compact && "text-lg")}>{text}</p>
      </div>
      <div className="relative space-y-5">
        {/* Phones: no illustration, so each panel fits the screen and the stack works. */}
        <div className={cn("justify-center rounded-[22px] bg-primary-soft py-3", compact ? "hidden" : "flex")}>
          {inView ? <Illustration className="h-28 w-44 sm:h-36 sm:w-56" /> : <span className="block h-28 w-44 sm:h-36 sm:w-56" />}
        </div>
        <div className="rounded-[22px] border border-border p-5">
          <StepVisual step={index} ring={compact ? 84 : 100} />
        </div>
      </div>
    </div>
  )
}

const PANEL_VW = 62
const GAP_VW = 4
const TRAVEL = (PANEL_VW + GAP_VW) * (STEPS.length - 1)

/** A panel in the horizontal track: full size and opacity when centered, smaller and dimmed on either side. */
function TrackPanel({ index, progress }: { index: number; progress: MotionValue<number> }) {
  const at = index / (STEPS.length - 1)
  const range = [at - 0.5, at, at + 0.5]
  const scale = useTransform(progress, range, [0.86, 1, 0.86])
  const opacity = useTransform(progress, range, [0.35, 1, 0.35])
  return (
    <motion.li style={{ scale, opacity, width: `${PANEL_VW}vw` }} className="h-[min(560px,72vh)] shrink-0">
      <StepPanel index={index} />
    </motion.li>
  )
}

/**
 * Desktop: the section pins for three screens and the steps slide in sideways as you scroll down, one panel at a time.
 * The scroll is mapped through a spring, so the track decelerates into place instead of sticking to the wheel.
 */
function HorizontalSteps() {
  const ref = useRef<HTMLDivElement>(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] })
  // A short hold at both ends: the first panel waits before moving and the last one rests before the page goes on.
  const track = useTransform(scrollYProgress, [0.08, 0.92], [0, 1], { clamp: true })
  const smooth = useSpring(track, { stiffness: 120, damping: 26, mass: 0.6 })
  const x = useMotionTemplate`${useTransform(smooth, [0, 1], [0, -TRAVEL])}vw`
  const ringsY = useTransform(smooth, [0, 1], [80, -80])

  return (
    <div ref={ref} className="relative h-[320vh]">
      <div className="sticky top-0 flex h-screen flex-col justify-center gap-10 overflow-hidden">
        <motion.div style={{ y: ringsY }} className="pointer-events-none absolute top-1/2 left-1/2 size-[900px] -translate-1/2" aria-hidden>
          <Rings className="inset-0 size-full opacity-50" />
        </motion.div>
        <div className="relative mx-auto flex w-full max-w-6xl items-end justify-between gap-10 px-4">
          <Intro />
          <ol className="flex shrink-0 items-center gap-3 pb-2" aria-label="Progresso">
            {STEPS.map((s, i) => (
              <StepDot key={s.title} index={i} progress={smooth} />
            ))}
          </ol>
        </div>
        <motion.ol style={{ x, paddingInline: `${(100 - PANEL_VW) / 2}vw`, gap: `${GAP_VW}vw` }} className="relative flex w-max items-center">
          {STEPS.map((s, i) => (
            <TrackPanel key={s.title} index={i} progress={smooth} />
          ))}
        </motion.ol>
      </div>
    </div>
  )
}

/** Progress marker for one step: the bar fills while its panel is coming to the center. */
function StepDot({ index, progress }: { index: number; progress: MotionValue<number> }) {
  const at = index / (STEPS.length - 1)
  const fill = useTransform(progress, index === 0 ? [0, 0.01] : [at - 0.5, at], [0, 1])
  return (
    <li className="flex items-center gap-3">
      <span className="text-sm font-semibold text-muted-foreground">{index + 1}</span>
      <span className="h-1 w-14 overflow-hidden rounded-full bg-border">
        <motion.span style={{ scaleX: fill }} className="block h-full origin-left rounded-full bg-primary" />
      </span>
    </li>
  )
}

/**
 * Phones, tablets and reduced motion: the panels stack as you scroll. Each one pins a little lower than the one before
 * (plain CSS sticky, smooth on iOS), so the next step slides up over the previous one like a deck.
 */
function StackedSteps() {
  return (
    <div className="relative mx-auto max-w-2xl px-4 py-20 sm:py-24">
      <Intro />
      <ol className="mt-8 space-y-6">
        {STEPS.map((s, i) => (
          <li key={s.title} className="sticky" style={{ top: `${72 + i * 20}px` }}>
            <StepPanel index={i} compact />
          </li>
        ))}
      </ol>
    </div>
  )
}

export function HowItWorks() {
  const desktop = useMediaQuery("(min-width: 1024px)")
  const reduced = useReducedMotion()
  return (
    <section id="como-funciona" className="relative scroll-mt-16 lg:scroll-mt-0">
      {desktop && !reduced ? <HorizontalSteps /> : <StackedSteps />}
    </section>
  )
}
