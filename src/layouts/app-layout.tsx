import { motion } from "motion/react"
import { Outlet, useLocation } from "react-router"
import { EASE_OUT } from "@/components/motion/reveal"
import { Toaster } from "@/components/ui/toaster"
import { AdminGuard } from "@/features/app/admin-guard"
import { AppProvider } from "@/features/app/app-provider"
import { AppShell } from "@/features/app/app-shell"

/** Signed-in area. Moving to another section (/empresas, /plano, /admin…) makes the page rise and unblur. */
export function AppLayout() {
  const section = useLocation().pathname.split("/")[1]
  return (
    <AppProvider>
      <Toaster>
        <AppShell>
          <motion.div key={section} initial={{ opacity: 0, y: 18, filter: "blur(6px)" }} animate={{ opacity: 1, y: 0, filter: "blur(0px)" }} transition={{ duration: 0.4, ease: EASE_OUT }}>
            <AdminGuard>
              <Outlet />
            </AdminGuard>
          </motion.div>
        </AppShell>
      </Toaster>
    </AppProvider>
  )
}
