import { motion } from "motion/react"
import { Outlet, useLocation } from "react-router"
import { EASE_OUT } from "@/components/motion/reveal"
import { AdminOnly } from "@/features/admin/common"

/** The admin pages share the /admin section, so AppLayout does not animate between them: each page fades in here, lighter than a section change. */
export function AdminLayout() {
  const page = useLocation().pathname.split("/")[2] ?? ""
  return (
    <AdminOnly>
      <motion.div key={page} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.25, ease: EASE_OUT }}>
        <Outlet />
      </motion.div>
    </AdminOnly>
  )
}
