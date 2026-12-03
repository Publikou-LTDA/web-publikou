import { Floaters } from "@/components/decor/floaters"
import { Reveal } from "@/components/motion/reveal"
import { PlanCard } from "@/components/plan/plan-card"
import { getPublicPlans } from "@/lib/api"
import type { Plan } from "@/types/api"
import { FALLBACK_PLANS } from "./content"

async function loadPlans(): Promise<Plan[]> {
  try {
    const plans = await getPublicPlans()
    return plans.length ? plans : FALLBACK_PLANS
  } catch {
    return FALLBACK_PLANS
  }
}

export async function PlansSection() {
  const plans = await loadPlans()
  return (
    <section id="planos" className="relative scroll-mt-20 overflow-hidden bg-background">
      <Floaters
        className="hidden md:block"
        items={[
          { shape: "square", className: "left-[5%] top-24 size-12", motion: "spin", duration: 24 },
          { shape: "dots", className: "right-[4%] top-20 size-24", motion: "bob" },
          { shape: "zigzag", className: "left-[12%] bottom-24 h-5 w-16", tone: "mid", motion: "drift" },
          { shape: "circleFill", className: "right-[12%] bottom-28 size-4", tone: "blue", motion: "pulse" },
        ]}
      />
      <div className="relative mx-auto max-w-6xl px-4 py-24 lg:py-32">
        <Reveal className="mx-auto max-w-2xl text-center">
          <p className="text-sm font-semibold tracking-[0.14em] text-primary uppercase">Planos</p>
          <h2 className="mt-3 font-heading text-[34px] leading-[1.08] font-semibold tracking-tight sm:text-5xl">Comece grátis. Cresça quando quiser.</h2>
          <p className="mt-4 text-lg text-muted-foreground">A mesma qualidade em todos: muda quantas empresas você acompanha e se a busca roda sozinha.</p>
        </Reveal>
        <div className="mt-14 grid items-stretch gap-5 md:grid-cols-3">
          {plans.map((plan, i) => (
            <Reveal key={plan.id_plan} delay={i * 0.08} className="h-full">
              <PlanCard plan={plan} highlighted={plan.code === "pro"} />
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}
