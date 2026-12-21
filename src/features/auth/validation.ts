/** Same limits as the backend validators (modules/user and modules/auth DTOs). */
export const LIMITS = { nameMin: 3, nameMax: 255, passwordMin: 8, passwordMax: 72, emailMax: 255, phoneMin: 8, phoneMax: 20 }

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export function checkEmail(email: string) {
  if (!email) return "Digite o seu e-mail."
  if (!EMAIL.test(email) || email.length > LIMITS.emailMax) return "Digite um e-mail válido, como nome@empresa.com.br."
}

/** The name goes in the e-mails, so the backend refuses what is not a name (shared/utils/validators.go). */
const PERSON_NAME = /^\p{L}[\p{L}\p{M} .'’-]*$/u
const DOMAIN = /\p{L}{2,}\.\p{L}{2,}/u

export function checkName(name: string) {
  if (name.length < LIMITS.nameMin) return "Digite o seu nome completo."
  if (name.length > LIMITS.nameMax) return "O nome pode ter até 255 caracteres."
  if (!PERSON_NAME.test(name) || DOMAIN.test(name)) return "Use só letras no nome, sem números nem links."
}

export function checkNewPassword(password: string) {
  if (password.length < LIMITS.passwordMin) return "A senha precisa ter pelo menos 8 caracteres."
  if (password.length > LIMITS.passwordMax) return "A senha pode ter até 72 caracteres."
}

export function checkPhone(digits: string) {
  if (!digits) return
  if (digits.length < 10 || digits.length > 11) return "Digite o telefone com DDD, como (11) 90000-0000."
}

/** 0–4, for the strength meter. */
export function passwordStrength(password: string) {
  return Math.min(4, Number(password.length >= LIMITS.passwordMin) + Number(/[A-Z]/.test(password)) + Number(/\d/.test(password)) + Number(/[^A-Za-z0-9]/.test(password)))
}

export function phoneDigits(value: string) {
  return value.replace(/\D/g, "").slice(0, 11)
}

/** (11) 90000-0000 or (11) 3000-0000 while typing. */
export function formatPhone(value: string) {
  const d = phoneDigits(value)
  if (d.length <= 2) return d.length ? `(${d}` : ""
  if (d.length <= 6) return `(${d.slice(0, 2)}) ${d.slice(2)}`
  if (d.length <= 10) return `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}`
  return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`
}

/** Only same-site paths, to avoid open redirects through `?voltar=`. */
export function safeNext(value: FormDataEntryValue | string | null | undefined) {
  if (typeof value !== "string" || !value.startsWith("/")) return "/"
  // Resolved as the browser does: it drops tabs and line breaks and reads "\\" as "/", so "/\t/site" is another site.
  const site = "http://site.invalid"
  const url = URL.canParse(value, site) ? new URL(value, site) : null
  return url?.origin === site && !url.pathname.startsWith("//") ? url.pathname + url.search + url.hash : "/"
}
