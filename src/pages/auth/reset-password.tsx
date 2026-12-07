import type { Metadata } from "next"
import { ResetPasswordForm } from "@/features/auth/reset-password-form"

export const metadata: Metadata = { title: "Redefinir senha", robots: { index: false } }

/** Target of PASSWORD_RESET_URL in publikou-backend-service. */
export default async function ResetPasswordPage({ searchParams }: { searchParams: Promise<{ token?: string }> }) {
  const { token = "" } = await searchParams
  return <ResetPasswordForm token={token} />
}
