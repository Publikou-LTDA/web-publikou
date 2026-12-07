import { getConnInfo } from "@hono/node-server/conninfo"
import { getContext } from "hono/context-storage"
import { apiFetch } from "./api"

/** Address of the visitor: from the proxy in front, or the connection itself. */
export function visitorIp() {
  const c = getContext()
  return c.req.header("x-forwarded-for") ?? c.req.header("x-real-ip") ?? getConnInfo(c).remote.address
}

/**
 * Request to publikou-backend-service from the app server. The backend rate-limits by IP and reads it
 * from X-Forwarded-For, so the visitor's address is passed along instead of the server's.
 */
export async function backend<T>(path: string, init: { method?: "GET" | "POST" | "PUT" | "PATCH" | "DELETE"; json?: unknown; token?: string } = {}) {
  const ip = visitorIp()
  return apiFetch<T>(path, {
    method: init.method ?? "GET",
    json: init.json,
    headers: {
      ...(ip ? { "X-Forwarded-For": ip } : {}),
      ...(init.token ? { Authorization: `Bearer ${init.token}` } : {}),
    },
  })
}
