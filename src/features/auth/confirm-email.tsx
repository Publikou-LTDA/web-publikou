"use client"

import Link from "next/link"
import { useEffect, useRef, useState, useTransition } from "react"
import { motion } from "motion/react"
import { ArrowRightIcon, MailIcon, SendIcon } from "lucide-react"
import { Button, buttonVariants } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Field, fieldMessageId } from "@/components/form/field"
import { FormAlert } from "@/components/form/form-alert"
import { resendVerificationAction, verifyEmailAction, type ActionResult } from "./actions"
import { AuthHeading } from "./auth-shell"
import { CheckingMark, ProblemMark, SuccessMark } from "./illustrations"
import { authMessage } from "./messages"
import { useCooldown } from "./use-cooldown"

/** The link carries the e-mail in its JWT payload; reading it (no verification needed) pre-fills the forms. */
function emailFromToken(token: string) {
  try {
    const payload = token.split(".")[1]
    const json = JSON.parse(atob(payload.replace(/-/g, "+").replace(/_/g, "/")))
    return typeof json.email === "string" ? json.email : ""
  } catch {
    return ""
  }
}

/** /confirmar-email?token=… — the link from the confirmation e-mail. */
export function ConfirmEmail({ token }: { token: string }) {
  const [result, setResult] = useState<ActionResult | null>(token ? null : { ok: false, code: "error.invalid_email_verification_token" })
  const started = useRef(false)
  const email = token ? emailFromToken(token) : ""

  useEffect(() => {
    if (!token || started.current) return
    started.current = true
    verifyEmailAction(token).then(setResult)
  }, [token])

  if (!result) {
    return (
      <div className="space-y-6 py-4 text-center">
        <CheckingMark />
        <AuthHeading title="Confirmando seu e-mail…" description="Só um instante." />
      </div>
    )
  }

  if (result.ok) {
    return (
      <div className="space-y-7 py-2 text-center">
        <SuccessMark />
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
          <AuthHeading title="E-mail confirmado!" description="Sua conta está ativa. Entre para continuar." />
        </motion.div>
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}>
          <Link href={`/entrar?confirmado=1${email ? `&email=${encodeURIComponent(email)}` : ""}`} className={buttonVariants({ size: "xl", className: "w-full" })}>
            Entrar <ArrowRightIcon />
          </Link>
        </motion.div>
      </div>
    )
  }

  return <ResendConfirmation code={result.code} defaultEmail={email} />
}

/** Expired or invalid link: ask for a new one (POST /public/auth/email/resend). */
function ResendConfirmation({ code, defaultEmail }: { code: string; defaultEmail: string }) {
  const [email, setEmail] = useState(defaultEmail)
  const [sent, setSent] = useState<ActionResult | null>(null)
  const [pending, startTransition] = useTransition()
  const cooldown = useCooldown()
  const expired = code === "error.email_verification_expired"
  const fieldError = sent && !sent.ok ? sent.fields?.email : undefined

  function submit(e: React.FormEvent) {
    e.preventDefault()
    startTransition(async () => {
      const res = await resendVerificationAction(email)
      setSent(res)
      if (res.ok || res.code === "too_many_requests") cooldown.start(60)
    })
  }

  return (
    <div className="space-y-7">
      <div className="space-y-5 text-center">
        <ProblemMark />
        <AuthHeading
          title={expired ? "Este link expirou" : "Link inválido"}
          description={expired ? "O link de confirmação vale por 24 horas. Peça outro e use o mais recente." : "Ele pode estar incompleto. Peça um novo link para confirmar o seu e-mail."}
        />
      </div>
      <form onSubmit={submit} noValidate className="grid gap-5">
        <FormAlert show={!!sent && (sent.ok || !sent.fields)} id={sent ? (sent.ok ? "ok" : sent.code) : undefined} tone={sent?.ok ? "success" : "error"} title={sent?.ok ? `Enviamos um novo link para ${email}.` : authMessage(sent && !sent.ok ? sent.code : undefined)}>
          {sent?.ok ? "Ele vale por 24 horas. Confira também a caixa de spam." : null}
        </FormAlert>
        <Field id="resend-email" label="E-mail da conta" error={fieldError}>
          <Input
            id="resend-email"
            type="email"
            icon={<MailIcon />}
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            aria-invalid={!!fieldError || undefined}
            aria-describedby={fieldError ? fieldMessageId("resend-email") : undefined}
          />
        </Field>
        <Button type="submit" size="xl" className="w-full" loading={pending} disabled={!cooldown.ready}>
          {!pending && <SendIcon />}
          {cooldown.ready ? "Enviar novo link" : `Enviar de novo em ${cooldown.left}s`}
        </Button>
        <Link href="/entrar" className="text-center text-sm font-semibold text-primary-ink underline-offset-4 hover:underline">
          Voltar para o login
        </Link>
      </form>
    </div>
  )
}
