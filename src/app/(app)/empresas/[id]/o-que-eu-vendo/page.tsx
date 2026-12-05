"use client"

import { use } from "react"
import { CompanyPage } from "@/features/companies/company-page"
import { PreferencesEditor } from "@/features/companies/preferences-editor"

export default function PreferencesPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params)
  return <CompanyPage id={id}>{(supplier) => <PreferencesEditor supplier={supplier} />}</CompanyPage>
}
