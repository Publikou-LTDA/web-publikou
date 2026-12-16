import { call } from "../lib/call"
import { getUserId, saveName } from "../lib/session"
import type { SuccessRes, User } from "@/types/api"
import { checkName, checkNewPassword, checkPhone, phoneDigits } from "@/features/auth/validation"

type Fields<Name extends string> = Partial<Record<Name, string>>
export type AccountResult<Name extends string> = { ok: true } | { ok: false; code: string; fields?: Fields<Name> }

/** PUT /internal/user/:id — name and phone; an empty phone removes it. The e-mail does not change. */
export async function updateProfileAction(input: { name: string; phone: string }): Promise<AccountResult<"name" | "phone">> {
  const name = String(input.name ?? "").trim().replace(/\s+/g, " ")
  const phone = phoneDigits(String(input.phone ?? ""))
  const fields = { name: checkName(name), phone: checkPhone(phone) }
  if (fields.name || fields.phone) return { ok: false, code: "validation", fields }

  const id = getUserId()
  if (!id) return { ok: false, code: "unauthorized" }
  const res = await call<{ user: User }>(`/internal/user/${encodeURIComponent(id)}`, { method: "PUT", json: { full_name: name, phone: phone || null } })
  if (!res.ok) return res
  saveName(res.data.user.full_name)
  return { ok: true }
}

/** POST /internal/auth/password/change — the other sessions of the account end; this one goes on. */
export async function changePasswordAction(input: { current: string; password: string; confirm: string }): Promise<AccountResult<"current" | "password" | "confirm">> {
  const current = String(input.current ?? "")
  const password = String(input.password ?? "")
  const fields = {
    current: current ? undefined : "Digite a sua senha atual.",
    password: checkNewPassword(password),
    confirm: input.confirm !== password ? "As senhas não são iguais." : undefined,
  }
  if (fields.current || fields.password || fields.confirm) return { ok: false, code: "validation", fields }

  const res = await call<SuccessRes>("/internal/auth/password/change", { method: "POST", json: { current_password: current, new_password: password } })
  if (res.ok) return { ok: true }
  if (res.code === "error.invalid_current_password") return { ...res, fields: { current: "A senha atual está incorreta." } }
  return res
}
