import { backend } from "./backend"
import type { SuccessRes, TokenRes } from "@/types/api"

const post = <T>(path: string, json: unknown, token?: string) => backend<T>(path, { method: "POST", json, token })

/** POST /public/auth/login */
export const login = (email: string, password: string) => post<TokenRes>("/public/auth/login", { email, password })

/** POST /public/auth/refresh — single use: returns a new pair and invalidates the old refresh token. */
export const refreshSession = (refreshToken: string) => post<TokenRes>("/public/auth/refresh", { refresh_token: refreshToken })

/** POST /internal/auth/logout — revokes the session of this access token. */
export const logout = (token: string) => post<SuccessRes>("/internal/auth/logout", {}, token)

/** POST /public/user — creates the account and sends the confirmation link. Also 201 when the e-mail already has an account, and its owner is told by e-mail. */
export const createUser = (data: { full_name: string; email: string; password: string; phone: string | null }) =>
  post<SuccessRes>("/public/user", data)

/** POST /public/auth/email/verify */
export const verifyEmail = (token: string) => post<SuccessRes>("/public/auth/email/verify", { token })

/** POST /public/auth/email/resend — 200 even for unknown or confirmed e-mails; 1 per minute per e-mail. */
export const resendVerification = (email: string) => post<SuccessRes>("/public/auth/email/resend", { email })

/** POST /public/auth/password/forgot — 200 even for unknown e-mails; 1 per minute per e-mail. */
export const forgotPassword = (email: string) => post<SuccessRes>("/public/auth/password/forgot", { email })

/** POST /public/auth/password/reset — revokes every session of the user. */
export const resetPassword = (token: string, password: string) => post<SuccessRes>("/public/auth/password/reset", { token, password })
