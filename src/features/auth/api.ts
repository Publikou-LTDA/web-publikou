import "server-only"
import { headers } from "next/headers"
import { apiFetch } from "@/lib/api"
import type { SuccessRes, TokenRes } from "@/types/api"

/**
 * The backend rate-limits by IP and reads it from X-Forwarded-For. These calls run on the Next server,
 * so the visitor's address is passed along instead of the server's.
 */
async function clientHeaders(): Promise<HeadersInit> {
  const h = await headers()
  const ip = h.get("x-forwarded-for") ?? h.get("x-real-ip")
  return ip ? { "X-Forwarded-For": ip } : {}
}

async function post<T>(path: string, json: unknown, init: { token?: string } = {}) {
  return apiFetch<T>(path, {
    method: "POST",
    json,
    headers: { ...(await clientHeaders()), ...(init.token ? { Authorization: `Bearer ${init.token}` } : {}) },
  })
}

/** POST /public/auth/login */
export const login = (email: string, password: string) => post<TokenRes>("/public/auth/login", { email, password })

/** POST /public/auth/refresh — single use: returns a new pair and invalidates the old refresh token. */
export const refreshSession = (refreshToken: string) => post<TokenRes>("/public/auth/refresh", { refresh_token: refreshToken })

/** POST /internal/auth/logout — revokes the session of this access token. */
export const logout = (token: string) => post<SuccessRes>("/internal/auth/logout", {}, { token })

/** POST /public/user — creates the account and sends the confirmation link. */
export const createUser = (data: { full_name: string; email: string; password: string; phone: string | null }) =>
  post<{ user: { id_user: string; email: string; full_name: string } }>("/public/user", data)

/** POST /public/auth/email/verify */
export const verifyEmail = (token: string) => post<SuccessRes>("/public/auth/email/verify", { token })

/** POST /public/auth/email/resend — 200 even for unknown or confirmed e-mails; 1 per minute per e-mail. */
export const resendVerification = (email: string) => post<SuccessRes>("/public/auth/email/resend", { email })

/** POST /public/auth/password/forgot — 200 even for unknown e-mails; 1 per minute per e-mail. */
export const forgotPassword = (email: string) => post<SuccessRes>("/public/auth/password/forgot", { email })

/** POST /public/auth/password/reset — revokes every session of the user. */
export const resetPassword = (token: string, password: string) => post<SuccessRes>("/public/auth/password/reset", { token, password })
