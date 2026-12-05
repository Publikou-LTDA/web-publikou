import "server-only"
import { headers } from "next/headers"
import { apiFetch } from "@/lib/api"

/**
 * Request to publikou-backend-service from the Next server. The backend rate-limits by IP and reads it
 * from X-Forwarded-For, so the visitor's address is passed along instead of the server's.
 */
export async function backend<T>(path: string, init: { method?: "GET" | "POST" | "PUT" | "PATCH" | "DELETE"; json?: unknown; token?: string } = {}) {
  const h = await headers()
  const ip = h.get("x-forwarded-for") ?? h.get("x-real-ip")
  return apiFetch<T>(path, {
    method: init.method ?? "GET",
    json: init.json,
    headers: {
      ...(ip ? { "X-Forwarded-For": ip } : {}),
      ...(init.token ? { Authorization: `Bearer ${init.token}` } : {}),
    },
  })
}
