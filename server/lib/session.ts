import "server-only"
import { cookies, headers } from "next/headers"
import { ApiError } from "@/lib/api"
import { refreshSession } from "@/features/auth/api"
import type { TokenRes } from "@/types/api"

/**
 * The session lives in cookies set by the Next server: the tokens are httpOnly (never reach JavaScript),
 * and only the first name is readable by the page, to greet the person in the header.
 */
export const SESSION_COOKIE = {
  access: "pk_at",
  refresh: "pk_rt",
  name: "pk_name",
  user: "pk_uid",
} as const

/** The backend session lasts 30 days from login, without renewal. */
const SESSION_MAX_AGE = 60 * 60 * 24 * 30

/**
 * `Secure` only when the page is really served over HTTPS (x-forwarded-proto from Next or the proxy in front).
 * Safari drops Secure cookies on plain http, even on localhost, so a production build tested locally would lose the session.
 */
async function cookieBase() {
  const proto = (await headers()).get("x-forwarded-proto")?.split(",")[0]?.trim()
  return { path: "/", sameSite: "lax" as const, secure: proto === "https" }
}

export function firstName(fullName: string) {
  return fullName.trim().split(/\s+/)[0] ?? ""
}

export async function saveSession(tokens: TokenRes) {
  const jar = await cookies()
  const base = await cookieBase()
  jar.set(SESSION_COOKIE.access, tokens.token, { ...base, httpOnly: true, expires: new Date(tokens.expires_at) })
  jar.set(SESSION_COOKIE.refresh, tokens.refresh_token, { ...base, httpOnly: true, maxAge: SESSION_MAX_AGE })
  jar.set(SESSION_COOKIE.user, tokens.id_user, { ...base, httpOnly: true, maxAge: SESSION_MAX_AGE })
  // Next encodes cookie values itself; the page decodes once.
  jar.set(SESSION_COOKIE.name, firstName(tokens.full_name), { ...base, httpOnly: false, maxAge: SESSION_MAX_AGE })
}

export async function clearSession() {
  const jar = await cookies()
  for (const name of Object.values(SESSION_COOKIE)) jar.delete(name)
}

/** Refresh tokens are single use: two refreshes with the same token revoke the session, so concurrent callers share one. */
const inFlight = new Map<string, Promise<TokenRes | null>>()

/**
 * A valid access token, refreshing it when it has expired. Only call it from server actions and route handlers,
 * where cookies can be written. Returns `null` when there is no session (or it can no longer be renewed).
 */
export async function getAccessToken(): Promise<string | null> {
  const jar = await cookies()
  const access = jar.get(SESSION_COOKIE.access)?.value
  if (access) return access

  const refresh = jar.get(SESSION_COOKIE.refresh)?.value
  if (!refresh) return null

  let pending = inFlight.get(refresh)
  if (!pending) {
    pending = refreshSession(refresh)
      .catch((error: unknown) => {
        if (error instanceof ApiError && error.status === 401) return null
        throw error
      })
      .finally(() => inFlight.delete(refresh))
    inFlight.set(refresh, pending)
  }

  const tokens = await pending
  if (!tokens) {
    await clearSession()
    return null
  }
  await saveSession(tokens)
  return tokens.token
}

/** Id of the signed-in user (from the login answer), or `null`. */
export async function getUserId(): Promise<string | null> {
  return (await cookies()).get(SESSION_COOKIE.user)?.value ?? null
}
