import { useSearchParams } from "react-router"
import { LoginForm, type LoginNotice } from "@/features/auth/login-form"
import { safeNext } from "@/features/auth/validation"

export default function LoginPage() {
  const [params] = useSearchParams()
  const notice: LoginNotice | undefined = params.get("confirmado") ? "confirmed" : params.get("senha") === "redefinida" ? "password_reset" : params.get("sessao") === "expirada" ? "expired" : undefined
  return <LoginForm defaultEmail={params.get("email") ?? undefined} notice={notice} next={safeNext(params.get("voltar"))} />
}
