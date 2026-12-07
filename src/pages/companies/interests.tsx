"use client"

import { Suspense, use } from "react"
import { CompanyPage } from "@/features/companies/company-page"
import { CompanyView } from "@/features/companies/company-view"

export default function CompanyInterestsPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params)
  return (
    <CompanyPage id={id}>
      {(supplier) => (
        <Suspense>
          <CompanyView supplier={supplier} tab="interesses" />
        </Suspense>
      )}
    </CompanyPage>
  )
}
