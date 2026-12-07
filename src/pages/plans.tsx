import { useLoaderData } from "react-router"
import { Faq } from "@/features/landing/faq"
import { FinalCta } from "@/features/landing/final-cta"
import { PlansSection } from "@/features/landing/plans-section"
import { SiteFooter } from "@/features/landing/site-footer"
import { SiteHeader } from "@/features/landing/site-header"
import type { Plan } from "@/types/api"

/** Public plans page (GET /public/plan), with the landing header and footer. */
export default function PlansPage() {
  const plans = useLoaderData<Plan[]>()
  return (
    <div id="topo" className="min-h-dvh overflow-x-clip bg-background">
      <SiteHeader />
      <main className="pt-16">
        <PlansSection plans={plans} />
        <Faq />
        <FinalCta />
      </main>
      <SiteFooter />
    </div>
  )
}
