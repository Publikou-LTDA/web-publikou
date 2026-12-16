import { useState, type FormEvent } from "react"
import { MailIcon, PhoneIcon, UserIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { useToast } from "@/components/ui/toaster"
import { Panel } from "@/components/app/page"
import { Field, fieldMessageId } from "@/components/form/field"
import { FormAlert } from "@/components/form/form-alert"
import { useApp } from "@/features/app/app-provider"
import { formatPhone } from "@/features/auth/validation"
import { apiMessage } from "@/lib/messages"
import type { User } from "@/types/api"
import { updateProfileAction } from "./actions"

/** Name and phone (PUT /internal/user/:id). The e-mail is the login and cannot be changed. */
export function ProfileForm({ user }: { user: User }) {
  const { refresh } = useApp()
  const toast = useToast()
  const saved = { name: user.full_name, phone: formatPhone(user.phone ?? "") }
  const [values, setValues] = useState(saved)
  const [fields, setFields] = useState<{ name?: string; phone?: string }>({})
  const [error, setError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)
  const dirty = values.name !== saved.name || values.phone !== saved.phone

  function set(patch: Partial<typeof values>) {
    setValues((v) => ({ ...v, ...patch }))
    setFields((f) => ({ ...f, ...Object.fromEntries(Object.keys(patch).map((k) => [k, undefined])) }))
  }

  async function submit(e: FormEvent) {
    e.preventDefault()
    setSaving(true)
    setError(null)
    const res = await updateProfileAction(values).catch(() => ({ ok: false as const, code: "network", fields: undefined }))
    setSaving(false)
    setFields(res.ok ? {} : (res.fields ?? {}))
    if (!res.ok) return setError(res.fields ? null : apiMessage(res.code))
    setValues((v) => ({ ...v, name: v.name.trim().replace(/\s+/g, " ") }))
    toast({ title: "Perfil atualizado" })
    refresh()
  }

  return (
    <Panel title="Dados pessoais" description="Como a gente chama você e fala com você.">
      <form onSubmit={submit} noValidate className="grid gap-4">
        <FormAlert show={!!error} title={error ?? ""} />
        <Field id="profile-name" label="Nome completo" error={fields.name}>
          <Input
            id="profile-name"
            icon={<UserIcon />}
            autoComplete="name"
            maxLength={255}
            value={values.name}
            onChange={(e) => set({ name: e.target.value })}
            aria-invalid={!!fields.name || undefined}
            aria-describedby={fields.name ? fieldMessageId("profile-name") : undefined}
          />
        </Field>
        <Field id="profile-phone" label="Telefone" optional error={fields.phone}>
          <Input
            id="profile-phone"
            type="tel"
            inputMode="tel"
            icon={<PhoneIcon />}
            autoComplete="tel-national"
            placeholder="(11) 90000-0000"
            value={values.phone}
            onChange={(e) => set({ phone: formatPhone(e.target.value) })}
            aria-invalid={!!fields.phone || undefined}
            aria-describedby={fields.phone ? fieldMessageId("profile-phone") : undefined}
          />
        </Field>
        <Field id="profile-email" label="E-mail" hint="É o seu login e não pode ser alterado.">
          <Input id="profile-email" icon={<MailIcon />} value={user.email} disabled aria-describedby={fieldMessageId("profile-email")} />
        </Field>
        <Button type="submit" className="w-fit" loading={saving} disabled={!dirty}>
          Salvar
        </Button>
      </form>
    </Panel>
  )
}
