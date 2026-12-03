import type { Plan } from "@/types/api"

/** Base URL of publikou-backend-service, e.g. https://api.publikou.com.br */
export const API_URL = process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "") ?? ""

export class ApiError extends Error {
  constructor(
    message: string,
    readonly status: number,
    readonly code?: string
  ) {
    super(message)
  }
}

type FetchOptions = RequestInit & { revalidate?: number }

export async function apiFetch<T>(path: string, { revalidate, ...init }: FetchOptions = {}): Promise<T> {
  if (!API_URL) throw new ApiError("NEXT_PUBLIC_API_URL não está configurada", 0)
  const res = await fetch(`${API_URL}${path}`, {
    ...init,
    headers: { Accept: "application/json", ...init.headers },
    next: revalidate != null ? { revalidate } : undefined,
  })
  if (!res.ok) {
    const body = await res.json().catch(() => null)
    throw new ApiError(body?.message ?? res.statusText, res.status, body?.code)
  }
  return res.json() as Promise<T>
}

/** GET /public/plan — active plans, cheapest first, `price = null` last. */
export async function getPublicPlans(): Promise<Plan[]> {
  const { data } = await apiFetch<{ data: Plan[] }>("/public/plan", { revalidate: 3600 })
  return data
}
