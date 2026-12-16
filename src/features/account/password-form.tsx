import { useState, type FormEvent } from "react"
import { Button } from "@/components/ui/button"
import { useToast } from "@/components/ui/toaster"
import { Panel } from "@/components/app/page"
import { Field, fieldMessageId } from "@/components/form/field"
import { FormAlert } from "@/components/form/form-alert"
import { PasswordInput } from "@/components/form/password-input"
import { PasswordStrength } from "@/components/form/password-strength"
import { apiMessage } from "@/lib/messages"
import { changePasswordAction } from "./actions"

const EMPTY = { current: "", password: "", confirm: "" }
type Name = keyof typeof EMPTY

/** POST /internal/auth/password/change: asks for the current password and ends the sessions of other devices. */
export function PasswordForm({ email }: { email: string }) {
  const toast = useToast()
  const [values, setValues] = useState(EMPTY)
  const [fields, setFields] = useState<Partial<Record<Name, string>>>({})
  const [error, setError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)

  async function submit(e: FormEvent) {
    e.preventDefault()
    setSaving(true)
    setError(null)
    const res = await changePasswordAction(values).catch(() => ({ ok: false as const, code: "network", fields: undefined }))
    setSaving(false)
    setFields(res.ok ? {} : (res.fields ?? {}))
    if (!res.ok) return setError(res.fields ? null : apiMessage(res.code))
    setValues(EMPTY)
    toast({ title: "Senha alterada", description: "Encerramos as sessões abertas em outros dispositivos." })
  }

  const input = (name: Name, autoComplete: string) => ({
    id: `password-${name}`,
    autoComplete,
    maxLength: 72,
    value: values[name],
    onChange: (e: React.ChangeEvent<HTMLInputElement>) => {
      const { value } = e.target
      setValues((v) => ({ ...v, [name]: value }))
      setFields((f) => ({ ...f, [name]: undefined }))
    },
    "aria-invalid": !!fields[name] || undefined,
    "aria-describedby": fields[name] ? fieldMessageId(`password-${name}`) : undefined,
  })

  return (
    <Panel title="Senha" description="Ao trocar, você continua conectado só neste dispositivo.">
      <form onSubmit={submit} noValidate className="grid gap-4">
        {/* Tells password managers which account the new password belongs to. */}
        <input type="text" name="username" autoComplete="username" value={email} readOnly hidden />
        <FormAlert show={!!error} title={error ?? ""} />
        <Field id="password-current" label="Senha atual" error={fields.current}>
          <PasswordInput {...input("current", "current-password")} />
        </Field>
        <Field id="password-password" label="Nova senha" error={fields.password} hint="De 8 a 72 caracteres.">
          <PasswordInput {...input("password", "new-password")} />
          <PasswordStrength password={values.password} />
        </Field>
        <Field id="password-confirm" label="Repita a nova senha" error={fields.confirm}>
          <PasswordInput {...input("confirm", "new-password")} />
        </Field>
        <Button type="submit" className="w-fit" loading={saving} disabled={!values.current || !values.password || !values.confirm}>
          Trocar senha
        </Button>
      </form>
    </Panel>
  )
}
