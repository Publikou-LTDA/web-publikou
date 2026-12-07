import { useSearchParams } from "react-router"
import { ResetPasswordForm } from "@/features/auth/reset-password-form"

/** Target of PASSWORD_RESET_URL in publikou-backend-service. */
export default function ResetPasswordPage() {
  const [params] = useSearchParams()
  return <ResetPasswordForm token={params.get("token") ?? ""} />
}
