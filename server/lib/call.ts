import "server-only"
import { ApiError } from "@/lib/api"
import { backend } from "@/lib/backend"
import { getAccessToken } from "@/lib/session"

export type Result<T> = { ok: true; data: T } | { ok: false; code: string; status?: number }

/**
 * Authenticated call to `/internal/*` from a server action: renews the access token when needed and turns
 * errors into `{ ok: false, code }`, so the page can show the backend's reason.
 */
export async function call<T>(path: string, init: { method?: "GET" | "POST" | "PUT" | "PATCH" | "DELETE"; json?: unknown } = {}): Promise<Result<T>> {
  const token = await getAccessToken()
  if (!token) return { ok: false, code: "unauthorized", status: 401 }
  try {
    const data = await backend<T>(path, { method: init.method as "GET", json: init.json, token })
    return { ok: true, data }
  } catch (error) {
    if (error instanceof ApiError) return { ok: false, code: error.code ?? (error.status === 429 ? "too_many_requests" : `http_${error.status}`), status: error.status }
    return { ok: false, code: "network" }
  }
}
