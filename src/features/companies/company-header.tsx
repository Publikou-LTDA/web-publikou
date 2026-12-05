"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import type { ReactNode } from "react"
import { motion } from "motion/react"
import { cn } from "cn"
import { Badge } from "@/components/ui/badge"
import { initials, supplierName } from "@/features/app/app-provider"
import { COMPANY_SIZE_LABEL, formatTaxId } from "@/lib/format"
import type { Supplier } from "@/types/api"

const TABS = [
  { suffix: "", label: "Visão geral" },
  { suffix: "/oportunidades", label: "Oportunidades" },
  { suffix: "/o-que-eu-vendo", label: "O que vende" },
]

/** Company name, CNPJ and size, with the tabs of its pages. */
export function CompanyHeader({ supplier, children }: { supplier: Supplier; children?: ReactNode }) {
  const pathname = usePathname()
  const base = `/empresas/${supplier.id_supplier}`
  return (
    <div className="mb-8 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex min-w-0 items-center gap-4">
          <span className="grid size-14 shrink-0 place-items-center rounded-full bg-primary-soft font-heading text-lg font-semibold text-primary-ink">{initials(supplierName(supplier))}</span>
          <div className="min-w-0">
            <h1 className="truncate font-heading text-[28px] leading-tight font-semibold tracking-tight sm:text-[32px]">{supplierName(supplier)}</h1>
            <p className="mt-1 flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
              <Badge variant="blue">{COMPANY_SIZE_LABEL[supplier.company_size]}</Badge>
              <span className="font-mono text-xs">{formatTaxId(supplier.tax_id)}</span>
            </p>
          </div>
        </div>
        {children}
      </div>
      <nav aria-label="Páginas da empresa" className="-mx-1 flex gap-1 overflow-x-auto px-1 pb-1">
        {TABS.map((tab) => {
          const href = base + tab.suffix
          const on = pathname === href
          return (
            <Link key={tab.suffix} href={href} aria-current={on ? "page" : undefined} className={cn("relative rounded-full px-4 py-2 text-sm font-medium whitespace-nowrap transition-colors", on ? "text-foreground" : "text-muted-foreground hover:text-foreground")}>
              {on && <motion.span layoutId="company-tab" className="absolute inset-0 rounded-full bg-background shadow-xs ring-1 ring-border" transition={{ type: "spring", stiffness: 500, damping: 40 }} />}
              <span className="relative">{tab.label}</span>
            </Link>
          )
        })}
      </nav>
    </div>
  )
}
