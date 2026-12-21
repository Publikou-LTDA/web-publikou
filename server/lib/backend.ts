import { getConnInfo } from "@hono/node-server/conninfo"
import { getContext } from "hono/context-storage"
import { apiFetch } from "./api"

/** Address of the visitor: the last one in X-Forwarded-For, written by the proxy in front (the others come from the client), or the connection itself. */
function visitorIp() {
  const c = getContext()
  return c.req.header("x-forwarded-for")?.split(",").at(-1)?.trim() || c.req.header("x-real-ip") || getConnInfo(c).remote.address
}

/**
 * The backend rate-limits by IP. It only believes the visitor's address from who knows the secret
 * (PROXY_SECRET there); without it, every visitor shares the limit of this server's address.
 */
export function visitorHeaders(): Record<string, string> {
  const ip = visitorIp()
  const secret = process.env.API_PROXY_SECRET
  return ip && secret ? { "X-Visitor-IP": ip, "X-Proxy-Secret": secret } : {}
}

/** Request to publikou-backend-service from the app server. */
export async function backend<T>(path: string, init: { method?: "GET" | "POST" | "PUT" | "PATCH" | "DELETE"; json?: unknown; token?: string } = {}) {
  return apiFetch<T>(path, {
    method: init.method ?? "GET",
    json: init.json,
    headers: {
      ...visitorHeaders(),
      ...(init.token ? { Authorization: `Bearer ${init.token}` } : {}),
    },
  })
}
