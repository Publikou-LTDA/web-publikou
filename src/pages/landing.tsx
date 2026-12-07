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

export const revalidate = 3600

export default function LandingPage() {
  return (
    <div id="topo" className="min-h-dvh overflow-x-clip bg-background">
      <SiteHeader />
      <main>
        <Hero />
        <ProductShowcase />
        <Stats />
        <HowItWorks />
        <Compatibility />
        <PlansSection />
        <Faq />
        <FinalCta />
      </main>
      <SiteFooter />
    </div>
  )
}
