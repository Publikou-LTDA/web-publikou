"use client"

import Link from "next/link"
import { useActionState, useState } from "react"
import { motion } from "motion/react"
import { ArrowRightIcon, CheckIcon } from "lucide-react"
import { Button, buttonVariants } from "@/components/ui/button"
import { Field, fieldMessageId } from "@/components/form/field"
import { FormAlert } from "@/components/form/form-alert"
import { PasswordInput } from "@/components/form/password-input"
import { PasswordStrength } from "@/components/form/password-strength"
import { resetPasswordAction } from "./actions"
import { AuthHeading } from "./auth-shell"
import { ProblemMark, SuccessMark } from "./illustrations"
import { authMessage } from "./messages"
import { useShake } from "./use-shake"

const LINK_PROBLEMS = new Set(["error.password_reset_expired", "error.invalid_password_reset_token"])

/** /redefinir-senha?token=… — POST /public/auth/password/reset, which ends every session of the account. */
export function ResetPasswordForm({ token }: { token: string }) {
  const [password, setPassword] = useState("")
  const [confirm, setConfirm] = useState("")
  const [state, formAction, pending] = useActionState(resetPasswordAction, null)
  const shake = useShake(state && !state.ok ? state : null)

  const code = !token ? "error.invalid_password_reset_token" : state && !state.ok ? state.code : null
  if (code && LINK_PROBLEMS.has(code)) {
    const expired = code === "error.password_reset_expired"
    return (
      <div className="space-y-7 text-center">
        <ProblemMark />
        <AuthHeading
          title={expired ? "Este link expirou" : "Link inválido"}
          description={expired ? "O link para redefinir a senha vale por 1 hora. Peça outro para continuar." : "Ele pode estar incompleto ou já ter sido usado. Cada link troca a senha uma vez só."}
        />
        <div className="grid gap-3">
          <Link href="/esqueci-senha" className={buttonVariants({ size: "xl", className: "w-full" })}>
            Pedir um novo link
          </Link>
          <Link href="/entrar" className="text-sm font-semibold text-primary-ink underline-offset-4 hover:underline">
            Voltar para o login
          </Link>
        </div>
      </div>
    )
  }

  if (state?.ok) {
    return (
      <div className="space-y-7 py-2 text-center">
        <SuccessMark />
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
          <AuthHeading title="Senha alterada!" description="Por segurança, encerramos todas as sessões abertas. Entre com a nova senha." />
        </motion.div>
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}>
          <Link href="/entrar?senha=redefinida" className={buttonVariants({ size: "xl", className: "w-full" })}>
            Entrar <ArrowRightIcon />
          </Link>
        </motion.div>
      </div>
    )
  }

  const fields = state && !state.ok ? (state.fields ?? {}) : {}
  const topError = code && code !== "validation" ? code : null
  const matches = confirm.length > 0 && confirm === password

  return (
    <div className="space-y-7">
      <AuthHeading title="Crie uma nova senha" description="Depois disso, você entra com ela em todos os dispositivos." />
      <motion.form action={formAction} noValidate className="grid gap-5" key={shake.key} animate={shake.animate} transition={shake.transition}>
        <input type="hidden" name="token" value={token} />
        <FormAlert show={!!topError} id={topError ?? undefined} title={authMessage(topError ?? undefined)} />
        <Field id="reset-password" label="Nova senha" error={fields.password} hint="De 8 a 72 caracteres.">
          <PasswordInput
            id="reset-password"
            name="password"
            autoComplete="new-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            maxLength={72}
            autoFocus
            aria-invalid={!!fields.password || undefined}
            aria-describedby={fields.password ? fieldMessageId("reset-password") : undefined}
          />
          <PasswordStrength password={password} />
        </Field>
        <Field
          id="reset-confirm"
          label="Repita a nova senha"
          error={fields.confirm}
          aside={
            matches ? (
              <motion.span initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} className="inline-flex items-center gap-1 text-xs font-medium text-success">
                <CheckIcon className="size-3.5" /> Iguais
              </motion.span>
            ) : null
          }
        >
          <PasswordInput
            id="reset-confirm"
            name="confirm"
            autoComplete="new-password"
            value={confirm}
            onChange={(e) => setConfirm(e.target.value)}
            maxLength={72}
            aria-invalid={!!fields.confirm || undefined}
            aria-describedby={fields.confirm ? fieldMessageId("reset-confirm") : undefined}
          />
        </Field>
        <Button type="submit" size="xl" className="mt-1 w-full" loading={pending}>
          Salvar nova senha
        </Button>
      </motion.form>
    </div>
  )
}
