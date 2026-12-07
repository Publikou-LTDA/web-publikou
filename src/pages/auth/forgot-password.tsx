import { useSearchParams } from "react-router"
import { ForgotPasswordFlow } from "@/features/auth/forgot-password-flow"

export default function ForgotPasswordPage() {
  const [params] = useSearchParams()
  return <ForgotPasswordFlow defaultEmail={params.get("email") ?? undefined} />
}
