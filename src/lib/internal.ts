"use client"

import type { ApiErrorBody } from "@/types/api"

export class InternalError extends Error {
  constructor(
    readonly status: number,
    readonly code?: string
  ) {
    super(code ?? `HTTP ${status}`)
  }
}

/**
 * GET on an `/internal/*` route of the backend, through the Next bridge (`/api/internal/*`).
 * A 401 means the session ended: the person goes back to the login and returns here afterwards.
 */
export async function internalGet<T>(path: string, query?: Record<string, string | number | undefined | null>, init?: { signal?: AbortSignal }): Promise<T> {
  const qs = new URLSearchParams()
  for (const [key, value] of Object.entries(query ?? {})) if (value !== undefined && value !== null && value !== "") qs.set(key, String(value))
  const res = await fetch(`/api/internal${path}${qs.size ? `?${qs}` : ""}`, { signal: init?.signal, headers: { Accept: "application/json" } })
  if (res.status === 401) {
    const back = window.location.pathname + window.location.search
    window.location.assign(`/entrar?sessao=expirada&voltar=${encodeURIComponent(back)}`)
    throw new InternalError(401, "unauthorized")
  }
  if (!res.ok) {
    const body = (await res.json().catch(() => null)) as ApiErrorBody | null
    throw new InternalError(res.status, body?.code)
  }
  return res.json() as Promise<T>
}

/** Every page of a paginated list (page_size is capped at 50 by the backend). */
export async function internalGetAll<T>(path: string, query?: Record<string, string | number | undefined>, init?: { signal?: AbortSignal }): Promise<T[]> {
  const out: T[] = []
  for (let page = 1; ; page++) {
    const res = await internalGet<{ data: T[]; total: number }>(path, { ...query, page, page_size: 50 }, init)
    out.push(...res.data)
    if (out.length >= res.total || res.data.length === 0) return out
  }
}
