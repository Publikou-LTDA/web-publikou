"use client"

import type { ReactNode } from "react"
import { LoadError, Skeleton } from "@/components/app/page"
import { useApp } from "@/features/app/app-provider"
import type { Supplier } from "@/types/api"
import { CompanyHeader } from "./company-header"
import { useSupplier } from "./data"

/** Loads the company of the URL (GET /internal/supplier/:id: 403 for someone else's, 404 if it does not exist). */
export function CompanyPage({ id, children, actions }: { id: string; children: (supplier: Supplier) => ReactNode; actions?: (supplier: Supplier) => ReactNode }) {
  const { suppliers } = useApp()
  const fromList = suppliers?.find((s) => s.id_supplier === id)
  const fetched = useSupplier(id)
  const supplier = fromList ?? fetched.data
  if (!supplier && fetched.error) return <LoadError error={fetched.error} onRetry={fetched.retry} />
  if (!supplier)
    return (
      <div className="space-y-6">
        <div className="flex items-center gap-4">
          <Skeleton className="size-14 rounded-full" />
          <Skeleton className="h-9 w-72" />
        </div>
        <Skeleton className="h-10 w-96" />
        <Skeleton className="h-72" />
      </div>
    )
  return (
    <>
      <CompanyHeader supplier={supplier}>{actions?.(supplier)}</CompanyHeader>
      {children(supplier)}
    </>
  )
}
