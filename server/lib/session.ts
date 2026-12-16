import { getContext } from "hono/context-storage"
import { deleteCookie, getCookie, setCookie } from "hono/cookie"
import type { TokenRes } from "@/types/api"
import { ApiError } from "./api"
import { refreshSession } from "./auth-api"

/**
 * The session lives in cookies set by the app server: the tokens are httpOnly (never reach JavaScript),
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

/** Renew a little early, so a token never expires on its way to the backend. */
const RENEW_BEFORE = 10 * 1000

/** Read from the token itself, by the server's clock: the clock of the person's device may be wrong. */
function expired(token: string) {
  try {
    const { exp } = JSON.parse(Buffer.from(token.split(".")[1], "base64url").toString()) as { exp: number }
    return !(exp * 1000 - RENEW_BEFORE > Date.now())
  } catch {
    return true
  }
}

/**
 * `Secure` only when the page is really served over HTTPS (x-forwarded-proto from the proxy in front).
 * Safari drops Secure cookies on plain http, even on localhost, so a production build tested locally would lose the session.
 */
function cookieBase() {
  const proto = getContext().req.header("x-forwarded-proto")?.split(",")[0]?.trim()
  return { path: "/", sameSite: "Lax" as const, secure: proto === "https" }
}

export function firstName(fullName: string) {
  return fullName.trim().split(/\s+/)[0] ?? ""
}

export function saveSession(tokens: TokenRes) {
  const c = getContext()
  const base = cookieBase()
  setCookie(c, SESSION_COOKIE.access, tokens.token, { ...base, httpOnly: true, maxAge: SESSION_MAX_AGE })
  setCookie(c, SESSION_COOKIE.refresh, tokens.refresh_token, { ...base, httpOnly: true, maxAge: SESSION_MAX_AGE })
  setCookie(c, SESSION_COOKIE.user, tokens.id_user, { ...base, httpOnly: true, maxAge: SESSION_MAX_AGE })
  saveName(tokens.full_name)
}

/** The first name shown in the header. setCookie encodes the value itself; the page decodes once. */
export function saveName(fullName: string) {
  setCookie(getContext(), SESSION_COOKIE.name, firstName(fullName), { ...cookieBase(), httpOnly: false, maxAge: SESSION_MAX_AGE })
}

export function clearSession() {
  const c = getContext()
  for (const name of Object.values(SESSION_COOKIE)) deleteCookie(c, name, { path: "/" })
}

/** Whether a session cookie exists. The backend decides whether it is still valid. */
export function hasSession() {
  return getCookie(getContext(), SESSION_COOKIE.refresh) !== undefined
}

/**
 * Refresh tokens are single use, so concurrent callers share one refresh. Other processes (Vercel) and requests that left
 * with the old cookie refresh again with the same token: the backend accepts that for JWT_REFRESH_REUSE_WINDOW.
 */
const inFlight = new Map<string, Promise<TokenRes | null>>()

/**
 * A valid access token, refreshing it when it has expired. Returns `null` when there is no session (or it can no longer be renewed).
 */
export async function getAccessToken(): Promise<string | null> {
  const c = getContext()
  const access = getCookie(c, SESSION_COOKIE.access)
  if (access && !expired(access)) return access

  const refresh = getCookie(c, SESSION_COOKIE.refresh)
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
    clearSession()
    return null
  }
  saveSession(tokens)
  return tokens.token
}

/** Id of the signed-in user (from the login answer), or `null`. */
export function getUserId(): string | null {
  return getCookie(getContext(), SESSION_COOKIE.user) ?? null
}
