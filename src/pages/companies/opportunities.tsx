"use client"

import { Suspense, use } from "react"
import { CompanyPage } from "@/features/companies/company-page"
import { Opportunities } from "@/features/opportunities/opportunities"

export default function OpportunitiesPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params)
  return (
    <CompanyPage id={id}>
      {(supplier) => (
        <Suspense>
          <Opportunities supplier={supplier} />
        </Suspense>
      )}
    </CompanyPage>
  )
}
