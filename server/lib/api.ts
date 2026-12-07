/** Base URL of publikou-backend-service, e.g. https://api.publikou.com.br */
export const API_URL = import.meta.env.VITE_API_URL?.replace(/\/$/, "") ?? ""

export class ApiError extends Error {
  constructor(
    message: string,
    readonly status: number,
    readonly code?: string
  ) {
    super(message)
  }
}

type FetchOptions = Omit<RequestInit, "body"> & {
  /** Sent as JSON. */
  json?: unknown
}

export async function apiFetch<T>(path: string, { json, ...init }: FetchOptions = {}): Promise<T> {
  if (!API_URL) throw new ApiError("VITE_API_URL não está configurada", 0)
  const res = await fetch(`${API_URL}${path}`, {
    ...init,
    body: json !== undefined ? JSON.stringify(json) : undefined,
    headers: {
      Accept: "application/json",
      ...(json !== undefined ? { "Content-Type": "application/json" } : {}),
      ...init.headers,
    },
  })
  if (!res.ok) {
    const body = await res.json().catch(() => null)
    throw new ApiError(body?.message ?? res.statusText, res.status, body?.code)
  }
  return res.json() as Promise<T>
}
