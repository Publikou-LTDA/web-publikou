import { Navigate } from "react-router"
import { fetchMe } from "@/features/app/app-provider"
import { Onboarding } from "@/features/onboarding/onboarding"
import { useRemote } from "@/hooks/use-remote"

export default function NewCompanyPage() {
  // Administrators only use the administration area; they do not register companies.
  const me = useRemote("me", fetchMe)
  if (me.data?.user.type === "adm") return <Navigate to="/admin" replace />
  return <Onboarding />
}
