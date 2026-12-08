import { Navigate, useLocation } from "react-router"
import type { ReactNode } from "react"
import { ADMIN_PAGES, useApp } from "./app-provider"

/** Administrators only use the administration area: any supplier page sends them to /admin. */
export function AdminGuard({ children }: { children: ReactNode }) {
  const { isAdmin } = useApp()
  const { pathname } = useLocation()
  if (isAdmin && !ADMIN_PAGES.test(pathname)) return <Navigate to="/admin" replace />
  return <>{children}</>
}
