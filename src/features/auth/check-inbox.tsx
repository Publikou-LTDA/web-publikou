"use client"

import { useState, useTransition, type ReactNode } from "react"
import { motion } from "motion/react"
import { RotateCwIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import { FormAlert } from "@/components/form/form-alert"
import type { ActionResult } from "./actions"
import { MailIllustration } from "./illustrations"
import { authMessage } from "./messages"
import { useCooldown } from "./use-cooldown"

type CheckInboxProps = {
  title: string
  email: string
  /** What the link does and how long it lasts. */
  description: ReactNode
  /** Sends the e-mail again; the backend accepts one per minute per address. */
  onResend: () => Promise<ActionResult>
  children?: ReactNode
}

/** "We sent you a link" with resend (and a countdown that matches the backend limit). */
export function CheckInbox({ title, email, description, onResend, children }: CheckInboxProps) {
  const cooldown = useCooldown(60)
  const [pending, startTransition] = useTransition()
  const [result, setResult] = useState<ActionResult | null>(null)

  function resend() {
    startTransition(async () => {
      const res = await onResend()
      setResult(res)
      if (res.ok || res.code === "too_many_requests") cooldown.start(60)
    })
  }

  return (
    <div className="space-y-6 text-center">
      <div className="flex justify-center">
        <MailIllustration />
      </div>
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="space-y-2">
        <h1 className="font-heading text-[28px] leading-tight font-semibold tracking-tight">{title}</h1>
        <p className="text-muted-foreground">
          Enviamos para <span className="font-semibold break-all text-foreground">{email}</span>. {description}
        </p>
      </motion.div>
      <div className="text-left">
        <FormAlert show={!!result} id={result ? (result.ok ? "sent" : result.code) : undefined} tone={result?.ok ? "success" : "error"} title={result?.ok ? "Enviamos um novo link." : authMessage(result && !result.ok ? result.code : undefined)}>
          {result?.ok ? "Pode levar alguns minutos. Confira também a caixa de spam." : null}
        </FormAlert>
      </div>
      <div className="grid gap-3">
        <Button variant="secondary" size="lg" onClick={resend} loading={pending} disabled={!cooldown.ready}>
          {!pending && <RotateCwIcon />}
          {cooldown.ready ? "Reenviar o link" : `Reenviar em ${cooldown.left}s`}
        </Button>
        {children}
      </div>
      <p className="text-xs text-muted-foreground">Não chegou? Confira a caixa de spam e as promoções.</p>
    </div>
  )
}
