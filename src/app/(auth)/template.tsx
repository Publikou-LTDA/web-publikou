"use client"

import { motion } from "motion/react"
import { EASE_OUT } from "@/components/motion/reveal"

/** Each auth screen fades in inside the shared card when you move between them. */
export default function AuthTemplate({ children }: { children: React.ReactNode }) {
  return (
    <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35, ease: EASE_OUT }}>
      {children}
    </motion.div>
  )
}
