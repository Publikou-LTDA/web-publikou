"use client"

import Link from "next/link"
import { useActionState, useEffect, useState, useTransition } from "react"
import { motion } from "motion/react"
import { ArrowRightIcon, MailIcon, SendIcon } from "lucide-react"
import { Button, buttonVariants } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Field, fieldMessageId } from "@/components/form/field"
import { FormAlert } from "@/components/form/form-alert"
import { PasswordInput } from "@/components/form/password-input"
import { loginAction, resendVerificationAction, type ActionResult } from "./actions"
import { AuthDivider, AuthHeading } from "./auth-shell"
import { authMessage } from "./messages"
import { useCooldown } from "./use-cooldown"
import { useShake } from "./use-shake"

export type LoginNotice = "confirmed" | "password_reset" | "expired"

const NOTICES: Record<LoginNotice, { tone: "success" | "info"; title: string; text: string }> = {
  confirmed: { tone: "success", title: "E-mail confirmado.", text: "Agora é só entrar." },
  password_reset: { tone: "success", title: "Senha alterada.", text: "Por segurança, encerramos as outras sessões. Entre com a nova senha." },
  expired: { tone: "info", title: "Sua sessão expirou.", text: "Entre de novo para continuar." },
}

const NEEDS_CONFIRMATION = new Set(["error.email_not_verified", "error.email_verification_required"])

export function LoginForm({ defaultEmail = "", notice, next = "/" }: { defaultEmail?: string; notice?: LoginNotice; next?: string }) {
  const [email, setEmail] = useState(defaultEmail)
  const [password, setPassword] = useState("")
  const [state, formAction, pending] = useActionState(loginAction, null)
  const [dismissed, setDismissed] = useState<ActionResult | null>(null)
  const shake = useShake(state && !state.ok ? state : null)

  const error = state && !state.ok && state !== dismissed ? state : null
  const fields = error?.fields ?? {}
  const needsConfirmation = !!error && NEEDS_CONFIRMATION.has(error.code)
  const topError = error && error.code !== "validation" && !needsConfirmation ? error.code : null

  // Resend the confirmation link straight from the login, as the backend docs suggest.
  const [resent, setResent] = useState<ActionResult | null>(null)
  const [resending, startResend] = useTransition()
  const cooldown = useCooldown()
  useEffect(() => setResent(null), [state])

  function resend() {
    startResend(async () => {
      const res = await resendVerificationAction(email)
      setResent(res)
      if (res.ok || res.code === "too_many_requests") cooldown.start(60)
    })
  }

  function edit(setter: (v: string) => void) {
    return (e: React.ChangeEvent<HTMLInputElement>) => {
      setter(e.target.value)
      if (state && !state.ok && !NEEDS_CONFIRMATION.has(state.code)) setDismissed(state)
    }
  }

  const info = notice ? NOTICES[notice] : null

  return (
    <div className="space-y-7">
      <AuthHeading title="Bem-vindo de volta" description="Entre para ver as compras que combinam com você." />

      <motion.form action={formAction} noValidate className="grid gap-5" key={shake.key} animate={shake.animate} transition={shake.transition}>
        <input type="hidden" name="next" value={next} />

        <FormAlert show={!!info && !state} tone={info?.tone} title={info?.title}>
          {info?.text}
        </FormAlert>
        <FormAlert show={!!topError} id={topError ?? undefined} title={authMessage(topError ?? undefined)}>
          {topError === "error.invalid_credentials" ? "Confira os dados e tente de novo." : null}
        </FormAlert>
        <FormAlert show={needsConfirmation} tone="info" id={error?.code} title={authMessage(error?.code)}>
          {resent?.ok ? (
            <p>Enviamos um novo link para {email}. Ele vale por 24 horas.</p>
          ) : (
            <p>Abra o link que enviamos para o seu e-mail. Não achou?</p>
          )}
          {resent && !resent.ok && <p className="mt-1 text-destructive">{authMessage(resent.code)}</p>}
          <Button type="button" size="sm" variant="secondary" className="mt-3" onClick={resend} loading={resending} disabled={!cooldown.ready}>
            {!resending && <SendIcon />}
            {cooldown.ready ? "Enviar novo link" : `Enviar de novo em ${cooldown.left}s`}
          </Button>
        </FormAlert>

        <Field id="login-email" label="E-mail" error={fields.email}>
          <Input
            id="login-email"
            name="email"
            type="email"
            icon={<MailIcon />}
            autoComplete="email"
            inputMode="email"
            placeholder="nome@empresa.com.br"
            value={email}
            onChange={edit(setEmail)}
            aria-invalid={!!fields.email || topError === "error.invalid_credentials" || undefined}
            aria-describedby={fields.email ? fieldMessageId("login-email") : undefined}
            autoFocus={!defaultEmail}
          />
        </Field>
        <Field
          id="login-password"
          label="Senha"
          error={fields.password}
          aside={
            <Link href={email ? `/esqueci-senha?email=${encodeURIComponent(email)}` : "/esqueci-senha"} className="text-sm font-medium text-primary-ink underline-offset-4 hover:underline">
              Esqueceu a senha?
            </Link>
          }
        >
          <PasswordInput
            id="login-password"
            name="password"
            autoComplete="current-password"
            value={password}
            onChange={edit(setPassword)}
            maxLength={72}
            aria-invalid={!!fields.password || topError === "error.invalid_credentials" || undefined}
            aria-describedby={fields.password ? fieldMessageId("login-password") : undefined}
            autoFocus={!!defaultEmail}
          />
        </Field>
        <Button type="submit" size="xl" loading={pending} className="mt-1 w-full">
          Entrar {!pending && <ArrowRightIcon />}
        </Button>
      </motion.form>

      <div>
        <AuthDivider>ainda não tem conta?</AuthDivider>
        <Link href="/criar-conta" className={buttonVariants({ variant: "outline", size: "xl", className: "w-full" })}>
          Criar conta grátis
        </Link>
      </div>
    </div>
  )
}
