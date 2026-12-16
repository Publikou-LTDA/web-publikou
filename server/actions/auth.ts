import { ApiError } from "../lib/api"
import { backend } from "../lib/backend"
import { clearSession, getAccessToken, saveSession } from "../lib/session"
import type { Paginated, Supplier, User } from "@/types/api"
import * as api from "../lib/auth-api"
import { redirect } from "../lib/redirect"
import { checkEmail, checkName, checkNewPassword, checkPhone, phoneDigits, safeNext } from "@/features/auth/validation"

export type FieldErrors = Partial<Record<"name" | "email" | "phone" | "password" | "confirm", string>>

export type ActionResult =
  | { ok: true; email?: string }
  | { ok: false; code: string; fields?: FieldErrors }

function failure(error: unknown): ActionResult {
  if (error instanceof ApiError) return { ok: false, code: error.code ?? (error.status === 429 ? "too_many_requests" : `http_${error.status}`) }
  return { ok: false, code: "network" }
}

const text = (form: FormData, key: string) => String(form.get(key) ?? "").trim()

/** POST /public/auth/login, then the session cookies, then back to where the person was going. */
export async function loginAction(_prev: ActionResult | null, form: FormData): Promise<ActionResult> {
  const email = text(form, "email")
  const password = String(form.get("password") ?? "")
  const fields: FieldErrors = { email: checkEmail(email), password: password ? undefined : "Digite a sua senha." }
  if (fields.email || fields.password) return { ok: false, code: "validation", fields }

  let tokens
  try {
    tokens = await api.login(email, password)
    saveSession(tokens)
  } catch (error) {
    return failure(error)
  }

  // Administrators only use the administration area: they start there (or on their profile).
  let next = safeNext(form.get("next"))
  const me = await backend<{ user: User }>(`/internal/user/${encodeURIComponent(tokens.id_user)}`, { token: tokens.token }).catch(() => null)
  if (me?.user.type === "adm") redirect(/^\/(?:admin(?:\/|$)|conta$)/.test(next) ? next : "/admin")

  // The page to go back to may be a company of another account, left open when the session ended.
  const company = next.match(/^\/empresas\/([^/?#]+)/)?.[1]
  if (company && company !== "nova") {
    const denied = await backend(`/internal/supplier/${company}`, { token: tokens.token }).then(
      () => false,
      (error: unknown) => error instanceof ApiError && [400, 403, 404].includes(error.status)
    )
    if (denied) next = "/"
  }

  // Where to start (GET /internal/supplier, as the backend docs suggest): no company → register one;
  // one → its opportunities; more → the list.
  if (next === "/") {
    const suppliers = await backend<Paginated<Supplier>>("/internal/supplier?page=1&page_size=2", { token: tokens.token }).catch(() => null)
    if (suppliers?.total === 0) redirect("/empresas/nova")
    if (suppliers?.total === 1) redirect(`/empresas/${suppliers.data[0].id_supplier}/oportunidades`)
    redirect("/inicio")
  }
  redirect(next)
}

/** POST /public/user. The backend e-mails the confirmation link; login only works after it. */
export async function signupAction(_prev: ActionResult | null, form: FormData): Promise<ActionResult> {
  const name = text(form, "name").replace(/\s+/g, " ")
  const email = text(form, "email")
  const phone = phoneDigits(text(form, "phone"))
  const password = String(form.get("password") ?? "")
  const fields: FieldErrors = { name: checkName(name), email: checkEmail(email), phone: checkPhone(phone), password: checkNewPassword(password) }
  if (Object.values(fields).some(Boolean)) return { ok: false, code: "validation", fields }

  try {
    await api.createUser({ full_name: name, email, password, phone: phone || null })
    return { ok: true, email }
  } catch (error) {
    const result = failure(error)
    if (!result.ok && result.code === "error.email_already_in_use") return { ...result, fields: { email: "Já existe uma conta com este e-mail." } }
    return result
  }
}

/** POST /public/auth/email/resend */
export async function resendVerificationAction(email: string): Promise<ActionResult> {
  if (checkEmail(email.trim())) return { ok: false, code: "validation", fields: { email: checkEmail(email.trim()) } }
  try {
    await api.resendVerification(email.trim())
    return { ok: true, email: email.trim() }
  } catch (error) {
    return failure(error)
  }
}

/** POST /public/auth/email/verify */
export async function verifyEmailAction(token: string): Promise<ActionResult> {
  if (!token) return { ok: false, code: "error.invalid_email_verification_token" }
  try {
    await api.verifyEmail(token)
    return { ok: true }
  } catch (error) {
    return failure(error)
  }
}

/** POST /public/auth/password/forgot — the answer is the same whether the account exists or not. */
export async function forgotPasswordAction(_prev: ActionResult | null, form: FormData): Promise<ActionResult> {
  const email = text(form, "email")
  const invalid = checkEmail(email)
  if (invalid) return { ok: false, code: "validation", fields: { email: invalid } }
  try {
    await api.forgotPassword(email)
    return { ok: true, email }
  } catch (error) {
    return failure(error)
  }
}

/** POST /public/auth/password/reset — every session of the account ends, so the person signs in again. */
export async function resetPasswordAction(_prev: ActionResult | null, form: FormData): Promise<ActionResult> {
  const token = text(form, "token")
  const password = String(form.get("password") ?? "")
  const confirm = String(form.get("confirm") ?? "")
  const fields: FieldErrors = {
    password: checkNewPassword(password),
    confirm: confirm !== password ? "As senhas não são iguais." : undefined,
  }
  if (fields.password || fields.confirm) return { ok: false, code: "validation", fields }

  try {
    await api.resetPassword(token, password)
  } catch (error) {
    return failure(error)
  }
  clearSession()
  return { ok: true }
}

/** POST /internal/auth/logout, then the cookies go away even if the backend could not be reached. */
export async function logoutAction() {
  try {
    const token = await getAccessToken()
    if (token) await api.logout(token)
  } catch {
    // The session is cleared locally anyway.
  }
  clearSession()
  redirect("/")
}
