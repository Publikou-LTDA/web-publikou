import { useNavigate } from "react-router"
import { useEffect } from "react"
import { LoadError, Skeleton } from "@/components/app/page"
import { useApp } from "./app-provider"

/** Where a signed-in person starts: administrators → /admin; no company → register one; one → its opportunities; more → the list. */
export function Home() {
  const navigate = useNavigate()
  const { me, isAdmin, suppliers, active, error, retry } = useApp()
  useEffect(() => {
    if (!me || !suppliers) return
    if (isAdmin) return void navigate("/admin", { replace: true })
    if (suppliers.length === 0) navigate("/empresas/nova", { replace: true })
    else if (suppliers.length === 1 || active) navigate(`/empresas/${(active ?? suppliers[0]).id_supplier}/oportunidades`, { replace: true })
    else navigate("/empresas", { replace: true })
  }, [me, isAdmin, suppliers, active, navigate])
  if (error) return <LoadError error={error} onRetry={retry} />
  return (
    <div className="space-y-4">
      <Skeleton className="h-10 w-64" />
      <Skeleton className="h-48" />
    </div>
  )
}
