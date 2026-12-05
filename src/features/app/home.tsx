"use client"

import { useRouter } from "next/navigation"
import { useEffect } from "react"
import { LoadError, Skeleton } from "@/components/app/page"
import { useApp } from "./app-provider"

/** Where a signed-in person starts: no company → register one; one → its opportunities; more → the list. */
export function Home() {
  const router = useRouter()
  const { suppliers, active, error, retry } = useApp()
  useEffect(() => {
    if (!suppliers) return
    if (suppliers.length === 0) router.replace("/empresas/nova")
    else if (suppliers.length === 1 || active) router.replace(`/empresas/${(active ?? suppliers[0]).id_supplier}/oportunidades`)
    else router.replace("/empresas")
  }, [suppliers, active, router])
  if (error) return <LoadError error={error} onRetry={retry} />
  return (
    <div className="space-y-4">
      <Skeleton className="h-10 w-64" />
      <Skeleton className="h-48" />
    </div>
  )
}
