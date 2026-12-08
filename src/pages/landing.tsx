import { useLoaderData } from "react-router"
import { Compatibility } from "@/features/landing/compatibility"
import { Faq } from "@/features/landing/faq"
import { FinalCta } from "@/features/landing/final-cta"
import { Hero } from "@/features/landing/hero"
import { HowItWorks } from "@/features/landing/how-it-works"
import { PlansSection } from "@/features/landing/plans-section"
import { ProductShowcase } from "@/features/landing/product-showcase"
import { SiteFooter } from "@/features/landing/site-footer"
import { SiteHeader } from "@/features/landing/site-header"
import { Stats } from "@/features/landing/stats"
import { Tagline } from "@/features/landing/tagline"
import type { Plan } from "@/types/api"
import { PAID_PLANS } from "@/lib/launch"

export default function LandingPage() {
  const plans = useLoaderData<Plan[]>()
  return (
    <div id="topo" className="min-h-dvh overflow-x-clip bg-background">
      <a href="#conteudo" className="sr-only rounded-full bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[60]">
        Pular para o conteúdo
      </a>
      <SiteHeader />
      <main id="conteudo">
        <Hero />
        <ProductShowcase />
        <Stats />
        <HowItWorks />
        <Compatibility />
        <Tagline />
        {/* Planos pagos ainda não lançados (src/lib/launch.ts). */}
        {PAID_PLANS && <PlansSection plans={plans} />}
        <Faq />
        <FinalCta />
      </main>
      <SiteFooter />
    </div>
  )
}
