"use client"

import Link from "next/link"
import { useActionState, useState } from "react"
import { AnimatePresence, motion } from "motion/react"
import { ArrowLeftIcon, MailIcon, SendIcon } from "lucide-react"
import { Button, buttonVariants } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Field, fieldMessageId } from "@/components/form/field"
import { FormAlert } from "@/components/form/form-alert"
import { EASE_OUT } from "@/components/motion/reveal"
import { forgotPasswordAction, type ActionResult } from "./actions"
import { AuthHeading } from "./auth-shell"
import { CheckInbox } from "./check-inbox"
import { authMessage } from "./messages"
import { useShake } from "./use-shake"

/** POST /public/auth/password/forgot. The answer never says whether the account exists. */
export function ForgotPasswordFlow({ defaultEmail = "" }: { defaultEmail?: string }) {
  const [email, setEmail] = useState(defaultEmail)
  const [state, formAction, pending] = useActionState(forgotPasswordAction, null)
  // "Usar outro e-mail" goes back to the form until the next answer arrives.
  const [left, setLeft] = useState<ActionResult | null>(null)
  const shake = useShake(state && !state.ok ? state : null)

  const current = state !== left ? state : null
  const sent = !!current?.ok
  const fieldError = current && !current.ok ? current.fields?.email : undefined
  const topError = current && !current.ok && !current.fields ? current.code : null

  function resend() {
    const form = new FormData()
    form.set("email", email)
    return forgotPasswordAction(null, form)
  }

  return (
    <AnimatePresence mode="wait" initial={false}>
      <motion.div key={sent ? "sent" : "form"} initial={{ opacity: 0, x: 40 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -40 }} transition={{ duration: 0.3, ease: EASE_OUT }}>
        {sent ? (
          <CheckInbox title="Confira seu e-mail" email={email} description="Se houver uma conta com este endereço, o link para criar uma nova senha chega em instantes. Ele vale por 1 hora." onResend={resend}>
            <Link href={`/entrar?email=${encodeURIComponent(email)}`} className={buttonVariants({ variant: "outline", size: "lg" })}>
              Voltar para o login
            </Link>
            <Button variant="ghost" size="sm" className="mx-auto" onClick={() => setLeft(state)}>
              <ArrowLeftIcon /> Usar outro e-mail
            </Button>
          </CheckInbox>
        ) : (
          <div className="space-y-7">
            <AuthHeading title="Esqueceu a senha?" description="Digite o e-mail da conta. Enviamos um link para você criar uma nova." />
            <motion.form action={formAction} noValidate className="grid gap-5" key={shake.key} animate={shake.animate} transition={shake.transition}>
              <FormAlert show={!!topError} id={topError ?? undefined} title={authMessage(topError ?? undefined)} />
              <Field id="forgot-email" label="E-mail" error={fieldError}>
                <Input
                  id="forgot-email"
                  name="email"
                  type="email"
                  icon={<MailIcon />}
                  autoComplete="email"
                  placeholder="nome@empresa.com.br"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  autoFocus
                  aria-invalid={!!fieldError || undefined}
                  aria-describedby={fieldError ? fieldMessageId("forgot-email") : undefined}
                />
              </Field>
              <Button type="submit" size="xl" className="w-full" loading={pending}>
                {!pending && <SendIcon />} Enviar link
              </Button>
              <Link href="/entrar" className="text-center text-sm font-semibold text-primary-ink underline-offset-4 hover:underline">
                Lembrei a senha
              </Link>
            </motion.form>
          </div>
        )}
      </motion.div>
    </AnimatePresence>
  )
}
