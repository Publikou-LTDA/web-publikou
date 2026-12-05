"use client"

import { useRemote } from "@/hooks/use-remote"
import { InternalError, internalGet } from "@/lib/internal"
import type { Paginated, Opportunity, PreferencesRes, Supplier } from "@/types/api"

export const supplierKey = (id: string) => `supplier:${id}`
export const preferencesKey = (id: string) => `prefs:${id}`

/** GET /internal/supplier/:id */
export function useSupplier(id: string) {
  return useRemote(supplierKey(id), (signal) => internalGet<{ supplier: Supplier }>(`/supplier/${id}`, {}, { signal }).then((r) => r.supplier))
}

/** GET /internal/supplier/:id/preferences; `null` when the company has none yet (404). */
export function usePreferences(id: string | undefined) {
  return useRemote(id ? preferencesKey(id) : null, (signal) =>
    internalGet<PreferencesRes>(`/supplier/${id}/preferences`, {}, { signal }).catch((e) => {
      if (e instanceof InternalError && e.status === 404) return null
      throw e
    })
  )
}

/** First opportunities of a company (default filter: everything but discarded and closed). */
export function useTopOpportunities(id: string, size = 3) {
  return useRemote(`opps:${id}:top${size}`, (signal) => internalGet<Paginated<Opportunity>>(`/supplier/${id}/opportunity`, { page: 1, page_size: size }, { signal }))
}
