import type { Metadata } from "next"
import { Onboarding } from "@/features/onboarding/onboarding"

export const metadata: Metadata = { title: "Cadastrar empresa", robots: { index: false } }

export default function NewCompanyPage() {
  return <Onboarding />
}
