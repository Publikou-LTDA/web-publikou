import { Outlet } from "react-router"
import { AdminOnly } from "@/features/admin/common"

export function AdminLayout() {
  return (
    <AdminOnly>
      <Outlet />
    </AdminOnly>
  )
}
