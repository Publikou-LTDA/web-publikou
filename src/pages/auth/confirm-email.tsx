import type { Metadata } from "next"
import { ConfirmEmail } from "@/features/auth/confirm-email"

export const metadata: Metadata = { title: "Confirmar e-mail", robots: { index: false } }

/** Target of EMAIL_VERIFICATION_URL in publikou-backend-service. */
export default async function ConfirmEmailPage({ searchParams }: { searchParams: Promise<{ token?: string }> }) {
  const { token = "" } = await searchParams
  return <ConfirmEmail token={token} />
}
