import { Suspense } from "react"
import { useParams } from "react-router"
import { CompanyPage } from "@/features/companies/company-page"
import { Opportunities } from "@/features/opportunities/opportunities"

export default function OpportunitiesPage() {
  const { id = "" } = useParams()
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
