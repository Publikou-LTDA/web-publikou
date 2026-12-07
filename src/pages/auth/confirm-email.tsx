import { useSearchParams } from "react-router"
import { ConfirmEmail } from "@/features/auth/confirm-email"

/** Target of EMAIL_VERIFICATION_URL in publikou-backend-service. */
export default function ConfirmEmailPage() {
  const [params] = useSearchParams()
  return <ConfirmEmail token={params.get("token") ?? ""} />
}
