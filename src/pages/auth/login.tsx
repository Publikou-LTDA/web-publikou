import type { Metadata } from "next"
import { LoginForm, type LoginNotice } from "@/features/auth/login-form"
import { safeNext } from "@/features/auth/validation"

export const metadata: Metadata = { title: "Entrar" }

type Params = { email?: string; voltar?: string; confirmado?: string; senha?: string; sessao?: string }

export default async function LoginPage({ searchParams }: { searchParams: Promise<Params> }) {
  const params = await searchParams
  const notice: LoginNotice | undefined = params.confirmado ? "confirmed" : params.senha === "redefinida" ? "password_reset" : params.sessao === "expirada" ? "expired" : undefined
  return <LoginForm defaultEmail={params.email} notice={notice} next={safeNext(params.voltar)} />
}
