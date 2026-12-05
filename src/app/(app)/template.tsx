"use client"

import { motion } from "motion/react"
import { EASE_OUT } from "@/components/motion/reveal"

/** Page change inside the app: rise and unblur. */
export default function AppTemplate({ children }: { children: React.ReactNode }) {
  return (
    <motion.div initial={{ opacity: 0, y: 18, filter: "blur(6px)" }} animate={{ opacity: 1, y: 0, filter: "blur(0px)" }} transition={{ duration: 0.4, ease: EASE_OUT }}>
      {children}
    </motion.div>
  )
}
