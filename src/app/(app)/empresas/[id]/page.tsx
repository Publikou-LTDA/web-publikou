"use client"

import { use } from "react"
import { CompanyOverview } from "@/features/companies/company-overview"
import { CompanyPage } from "@/features/companies/company-page"

export default function CompanyOverviewPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params)
  return <CompanyPage id={id}>{(supplier) => <CompanyOverview supplier={supplier} />}</CompanyPage>
}
