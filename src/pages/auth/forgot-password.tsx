import type { Metadata } from "next"
import { ForgotPasswordFlow } from "@/features/auth/forgot-password-flow"

export const metadata: Metadata = { title: "Esqueci a senha" }

export default async function ForgotPasswordPage({ searchParams }: { searchParams: Promise<{ email?: string }> }) {
  const { email } = await searchParams
  return <ForgotPasswordFlow defaultEmail={email} />
}
