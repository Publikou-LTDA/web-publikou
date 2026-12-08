import { useRef, useState } from "react"
import { AnimatePresence, motion, useInView, useMotionValueEvent, useReducedMotion, useScroll, useSpring } from "motion/react"
import { Building2Icon, CheckCircle2Icon, PackageIcon, SearchIcon, TargetIcon } from "lucide-react"
import { cn } from "cn"
import { Floaters } from "@/components/decor/floaters"
import { Rings } from "@/components/decor/rings"
import { IlluBuilding, IlluSearch, IlluTarget } from "@/components/illustrations"
import { EASE_OUT } from "@/components/motion/reveal"
import { RollingNumber } from "@/components/motion/rolling-number"
import { useParallax } from "@/components/motion/use-parallax"
import { CompatRing } from "@/components/opportunity/compat-ring"
import { NewBadge } from "@/components/opportunity/badges"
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

function Intro() {
  return (
    <>
      <p className="text-sm font-semibold tracking-[0.14em] text-primary uppercase">Como funciona</p>
      <h2 className="mt-3 font-heading text-[34px] leading-[1.08] font-semibold tracking-tight sm:text-5xl">Três passos. Depois, é só abrir.</h2>
    </>
  )
}

/** Phones and tablets: the three steps one under the other, no scroll-driven sticky screen (it does not fit short viewports). */
function StepCard({ index }: { index: number }) {
  const ref = useRef<HTMLLIElement>(null)
  // The illustrations animate SVG on the main thread, so they only exist near the screen.
  const inView = useInView(ref, { margin: "200px" })
  const Illustration = ILLUSTRATIONS[index]
  const { title, text } = STEPS[index]
  return (
    <motion.li
      ref={ref}
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.45, ease: EASE_OUT }}
      className="overflow-hidden rounded-[26px] border border-border bg-background p-5 shadow-xs sm:p-7"
    >
      <div className="flex items-start gap-3">
        <span className="mt-0.5 grid size-6 shrink-0 place-items-center rounded-full bg-primary text-xs font-bold text-primary-foreground">{index + 1}</span>
        <div className="min-w-0">
          <p className="font-heading text-xl font-semibold">{title}</p>
          <p className="mt-1 text-muted-foreground">{text}</p>
        </div>
      </div>
      <div className="mt-5 flex justify-center rounded-[22px] bg-primary-soft py-3">
        {inView ? <Illustration className="h-24 w-40 sm:h-36 sm:w-56" /> : <span className="block h-24 w-40 sm:h-36 sm:w-56" />}
      </div>
      <div className="mt-5">
        <StepVisual step={index} ring={84} />
      </div>
    </motion.li>
  )
}

/** Desktop: sticky storytelling, the section is three screens tall and the active step follows the scroll. */
function StickySteps() {
  const ref = useRef<HTMLDivElement>(null)
  const [step, setStep] = useState(0)
  // Direction of the last change: the next screen comes from below when going forward, from above when going back.
  const [dir, setDir] = useState(1)
  const reduced = useReducedMotion()
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] })
  // The illustrations animate SVG on the main thread, so they only exist while the section is on screen.
  const inView = useInView(ref, { margin: "200px" })
  useMotionValueEvent(scrollYProgress, "change", (v) => {
    const next = Math.max(0, Math.min(2, Math.floor(v * 3)))
    if (next !== step) {
      setDir(next > step ? 1 : -1)
      setStep(next)
    }
  })
  // Depth behind the card: rings drift slower than the floaters, both against the scroll.
  const ringsY = useParallax(scrollYProgress, [0, 1], [60, -60], 0)
  const floatY = useParallax(scrollYProgress, [0, 1], [110, -110], 0)
  const cardY = useParallax(scrollYProgress, [0, 1], [16, -16], 0)
  // The progress line follows with a little weight; with reduced motion it tracks the scroll exactly.
  const fillSmooth = useSpring(scrollYProgress, { stiffness: 140, damping: 28, mass: 0.5 })
  const fill = reduced ? scrollYProgress : fillSmooth

  /** Scrolls to the middle of a step's stretch of the section, so clicking a step shows it. */
  const goTo = (i: number) => {
    const el = ref.current
    if (!el) return
    const top = el.getBoundingClientRect().top + window.scrollY
    const run = el.offsetHeight - window.innerHeight
    window.scrollTo({ top: top + run * ((i + 0.5) / 3), behavior: reduced ? "auto" : "smooth" })
  }
  const Icon = ICONS[step]
  const Illustration = ILLUSTRATIONS[step]

  return (
    <div ref={ref} className="relative hidden h-[300vh] lg:block">
      <div className="sticky top-0 flex h-screen items-center">
        <div className="mx-auto grid w-full max-w-6xl grid-cols-2 items-center gap-10 px-4">
          <div>
            <Intro />
            <ol className="relative mt-10 pl-8">
              <span className="absolute top-2 bottom-2 left-[11px] w-0.5 rounded-full bg-border" aria-hidden>
                <motion.span style={{ scaleY: fill }} className="block h-full w-full origin-top rounded-full bg-primary" />
              </span>
              {STEPS.map((s, i) => (
                <motion.li key={s.title} animate={{ opacity: step === i ? 1 : 0.35 }} transition={{ duration: 0.3 }} className="relative pb-7 last:pb-0 hover:opacity-80">
                  <button
                    type="button"
                    onClick={() => goTo(i)}
                    aria-current={step === i ? "step" : undefined}
                    className="block w-full rounded-xl text-left outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-4 focus-visible:ring-offset-background"
                  >
                    <span
                      className={cn(
                        "absolute top-0.5 -left-8 grid size-6 place-items-center rounded-full text-xs font-bold transition-[background-color,color,transform] duration-300",
                        step >= i ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground",
                        step === i && "scale-110"
                      )}
                    >
                      {i + 1}
                    </span>
                    <span className="block font-heading text-xl font-semibold">{s.title}</span>
                    <span className="mt-1 block text-muted-foreground">{s.text}</span>
                  </button>
                </motion.li>
              ))}
            </ol>
          </div>
          <div className="relative">
            <motion.div style={{ y: ringsY }} className="absolute -top-16 -right-10 size-[420px]" aria-hidden>
              <Rings className="inset-0 size-full" />
            </motion.div>
            <Floaters
              items={[
                { shape: "squareFill", className: "-left-6 top-10 size-12", tone: "sky", motion: "sway", y: floatY },
                { shape: "square", className: "-right-4 bottom-12 size-14", motion: "spin", duration: 18 },
                { shape: "dots", className: "-left-10 bottom-0 size-20", motion: "bob", y: floatY },
              ]}
            />
            <motion.div style={{ y: cardY }} className="relative overflow-hidden rounded-[30px] border border-border bg-background p-9 shadow-lg">
              <div className="mb-6 flex items-center gap-3">
                <span className="grid size-11 place-items-center rounded-full bg-primary-soft text-primary">
                  <Icon className="size-5" />
                </span>
                <p className="text-sm font-semibold text-muted-foreground">
                  Passo <RollingNumber value={step + 1} /> de 3
                </p>
              </div>
              <AnimatePresence mode="wait" custom={dir}>
                <motion.div
                  key={step}
                  custom={dir}
                  variants={{ enter: (d: number) => ({ opacity: 0, y: d * 24 }), center: { opacity: 1, y: 0 }, exit: (d: number) => ({ opacity: 0, y: d * -24 }) }}
                  initial="enter"
                  animate="center"
                  exit="exit"
                  transition={{ duration: 0.3, ease: EASE_OUT }}
                  className="space-y-5"
                >
                  <div className="-mx-2 flex justify-center rounded-[22px] bg-primary-soft py-3">
                    {inView ? <Illustration className="h-36 w-56" /> : <span className="block h-36 w-56" />}
                  </div>
                  <StepVisual step={step} />
                </motion.div>
              </AnimatePresence>
            </motion.div>
          </div>
        </div>
      </div>
    </div>
  )
}

export function HowItWorks() {
  return (
    <section id="como-funciona" className="relative scroll-mt-16 lg:scroll-mt-0">
      <div className="relative mx-auto max-w-2xl px-4 py-20 sm:py-24 lg:hidden">
        <Intro />
        <ol className="mt-8 space-y-5">
          {STEPS.map((s, i) => (
            <StepCard key={s.title} index={i} />
          ))}
        </ol>
      </div>
      <StickySteps />
    </section>
  )
}
