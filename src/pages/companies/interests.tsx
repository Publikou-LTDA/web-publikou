import { Suspense } from "react"
import { useParams } from "react-router"
import { CompanyPage } from "@/features/companies/company-page"
import { CompanyView } from "@/features/companies/company-view"

export default function CompanyInterestsPage() {
  const { id = "" } = useParams()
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
