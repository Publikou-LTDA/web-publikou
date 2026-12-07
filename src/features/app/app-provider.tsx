import { useParams } from "react-router"
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react"
import { invalidate, useRemote } from "@/hooks/use-remote"
import { internalGetAll } from "@/lib/internal"
import { properName } from "@/lib/format"
import type { GetUserPlanRes, Supplier, User } from "@/types/api"

export type Me = GetUserPlanRes & { user: User }

type AppState = {
  me: Me | undefined
  suppliers: Supplier[] | undefined
  /** The company in focus: from the URL (/empresas/:id/…) or the last one used. */
  active: Supplier | undefined
  setActive: (id: string) => void
  isAdmin: boolean
  error: unknown
  retry: () => void
  /** Reload the person, the plan and the companies (e.g. after registering one). */
  refresh: () => void
}

const AppContext = createContext<AppState | null>(null)

/** Administrators only see the administration area (and their profile), never the supplier one. */
export const ADMIN_PAGES = /^\/(?:admin(?:\/|$)|conta$)/
const ACTIVE_KEY = "pk-active-supplier"

export async function fetchMe(): Promise<Me> {
  const res = await fetch("/api/me", { headers: { Accept: "application/json" } })
  if (res.status === 401) {
    window.location.assign(`/entrar?sessao=expirada&voltar=${encodeURIComponent(window.location.pathname)}`)
    throw new Error("unauthorized")
  }
  if (!res.ok) throw new Error(`me ${res.status}`)
  return res.json()
}

export function AppProvider({ children }: { children: ReactNode }) {
  const params = useParams<{ id?: string }>()
  const me = useRemote("me", fetchMe)
  const suppliers = useRemote("suppliers", (signal) => internalGetAll<Supplier>("/supplier", {}, { signal }))
  const [stored, setStored] = useState<string | null>(null)

  useEffect(() => {
    try {
      setStored(localStorage.getItem(ACTIVE_KEY))
    } catch {}
  }, [])

  const setActive = useCallback((id: string) => {
    setStored(id)
    try {
      localStorage.setItem(ACTIVE_KEY, id)
    } catch {}
  }, [])

  // The company in the URL becomes the remembered one.
  useEffect(() => {
    if (params.id && suppliers.data?.some((s) => s.id_supplier === params.id)) setActive(params.id)
  }, [params.id, suppliers.data, setActive])

  const value = useMemo<AppState>(() => {
    const list = suppliers.data
    const wanted = params.id ?? stored
    const active = list?.find((s) => s.id_supplier === wanted) ?? list?.[0]
    return {
      me: me.data,
      suppliers: list,
      active,
      setActive,
      isAdmin: me.data?.user.type === "adm",
      error: me.error ?? suppliers.error,
      retry: () => {
        me.retry()
        suppliers.retry()
      },
      refresh: () => {
        invalidate("me")
        invalidate("suppliers")
      },
    }
  }, [me, suppliers, params.id, stored, setActive])

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>
}

export function useApp() {
  const ctx = useContext(AppContext)
  if (!ctx) throw new Error("useApp outside AppProvider")
  return ctx
}

export function initials(name: string) {
  const parts = name.trim().split(/\s+/)
  return ((parts[0]?.[0] ?? "") + (parts.length > 1 ? (parts.at(-1)?.[0] ?? "") : "")).toUpperCase()
}

export function supplierName(s: Supplier) {
  return s.trade_name?.trim() || properName(s.legal_name)
}
