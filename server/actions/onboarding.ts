import { ApiError } from "../lib/api"
import { backend } from "../lib/backend"
import { call } from "../lib/call"
import { getAccessToken } from "../lib/session"
import type { PreferencesReq, SuccessRes, Supplier } from "@/types/api"

export type SupplierResult = { ok: true; supplier: Supplier } | { ok: false; code: string }
export type SaveResult = { ok: true } | { ok: false; code: string }

function failure(error: unknown) {
  if (error instanceof ApiError) return { ok: false as const, code: error.code ?? (error.status === 429 ? "too_many_requests" : `http_${error.status}`) }
  return { ok: false as const, code: "network" }
}

/** POST /internal/supplier — looks the CNPJ up at the Receita (BrasilAPI) and registers the company. */
export async function createSupplierAction(taxId: string): Promise<SupplierResult> {
  const token = await getAccessToken()
  if (!token) return { ok: false, code: "unauthorized" }
  try {
    const { supplier } = await backend<{ supplier: Supplier }>("/internal/supplier", { method: "POST", json: { tax_id: taxId }, token })
    return { ok: true, supplier }
  } catch (error) {
    return failure(error)
  }
}

/** POST (first time) or PUT (replace) /internal/supplier/:id/preferences. */
export async function savePreferencesAction(idSupplier: string, preferences: PreferencesReq, method: "POST" | "PUT" = "POST"): Promise<SaveResult> {
  const token = await getAccessToken()
  if (!token) return { ok: false, code: "unauthorized" }
  try {
    await backend(`/internal/supplier/${encodeURIComponent(idSupplier)}/preferences`, { method, json: preferences, token })
    return { ok: true }
  } catch (error) {
    return failure(error)
  }
}

/** DELETE /internal/supplier/:id — the company leaves the account, with its preferences and opportunities. */
export async function deleteSupplierAction(idSupplier: string) {
  return call<SuccessRes>(`/internal/supplier/${encodeURIComponent(idSupplier)}`, { method: "DELETE" })
}
