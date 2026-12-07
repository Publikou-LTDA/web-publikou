import { motion } from "motion/react"
import { Outlet, useLocation } from "react-router"
import { EASE_OUT } from "@/components/motion/reveal"
import { AuthShell } from "@/features/auth/auth-shell"

/** Each auth screen fades in inside the shared card when you move between them. */
export function AuthLayout() {
  const { pathname } = useLocation()
  return (
    <AuthShell>
      <motion.div key={pathname} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35, ease: EASE_OUT }}>
        <Outlet />
      </motion.div>
    </AuthShell>
  )
}
