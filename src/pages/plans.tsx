import type { Metadata } from "next"
import { Faq } from "@/features/landing/faq"
import { FinalCta } from "@/features/landing/final-cta"
import { PlansSection } from "@/features/landing/plans-section"
import { SiteFooter } from "@/features/landing/site-footer"
import { SiteHeader } from "@/features/landing/site-header"

export const metadata: Metadata = { title: "Planos", description: "Comece grátis. Os planos pagos acompanham mais empresas e buscam sozinhos todo dia." }
export const revalidate = 3600

/** Public plans page (GET /public/plan), with the landing header and footer. */
export default function PlansPage() {
  return (
    <div id="topo" className="min-h-dvh overflow-x-clip bg-background">
      <SiteHeader />
      <main className="pt-16">
        <PlansSection />
        <Faq />
        <FinalCta />
      </main>
      <SiteFooter />
    </div>
  )
}
