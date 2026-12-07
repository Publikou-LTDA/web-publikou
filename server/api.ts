import { Hono } from "hono"
import type { ContentfulStatusCode } from "hono/utils/http-status"
import type { GetUserPlanRes, Plan, User } from "@/types/api"
import { API_URL, ApiError, apiFetch } from "./lib/api"
import { backend, visitorIp } from "./lib/backend"
import { getPublicPlans } from "./lib/plans"
import { clearSession, getAccessToken, getUserId } from "./lib/session"

export const api = new Hono()

/**
 * Read-only bridge from the browser to `/internal/*` of publikou-backend-service, which has no CORS.
 * Adds the access token from the httpOnly cookie (renewing it when it expired). Writes go through the actions.
 */
api.get("/internal/:path{.+}", async (c) => {
  const url = new URL(c.req.url)
  const prefix = "/api/internal/"
  if (!url.pathname.startsWith(prefix)) return c.notFound()
  const token = await getAccessToken()
  if (!token) return c.json({ message: "Unauthorized", code: "unauthorized", status: 401, success: false }, 401)

  const ip = visitorIp()
  const res = await fetch(`${API_URL}/internal/${url.pathname.slice(prefix.length)}${url.search}`, {
    headers: { Accept: "application/json", Authorization: `Bearer ${token}`, ...(ip ? { "X-Forwarded-For": ip } : {}) },
  })
  // A revoked session (logout elsewhere, password reset) cannot be renewed.
  if (res.status === 401) clearSession()
  return c.newResponse(res.body, res.status as ContentfulStatusCode, { "Content-Type": res.headers.get("Content-Type") ?? "application/json" })
})

/** The signed-in person and their plan: GET /internal/user/:id and /internal/user/:id/plan. */
api.get("/me", async (c) => {
  const id = getUserId()
  const token = await getAccessToken()
  if (!token || !id) return c.json({ code: "unauthorized" }, 401)
  try {
    const path = `/internal/user/${encodeURIComponent(id)}`
    const [{ user }, plan] = await Promise.all([backend<{ user: User }>(path, { token }), backend<GetUserPlanRes>(`${path}/plan`, { token })])
    return c.json({ user, ...plan })
  } catch (error) {
    // Status 0 means the backend URL is not configured.
    const status = error instanceof ApiError && error.status ? error.status : 502
    if (status === 401) clearSession()
    return c.json({ code: error instanceof ApiError ? error.code : "network" }, status as ContentfulStatusCode)
  }
})

/** GET /public/plan without cache, for the administration (the backend has no CORS). */
api.get("/plans", async (c) => {
  try {
    const { data } = await apiFetch<{ data: Plan[] }>("/public/plan")
    return c.json({ data })
  } catch {
    return c.json({ code: "network" }, 502)
  }
})

/** The plans of the public pages, from the server's cache. */
api.get("/public/plans", async (c) => c.json({ data: await getPublicPlans() }))
