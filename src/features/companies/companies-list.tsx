"use client"

import Link from "next/link"
import { motion } from "motion/react"
import { ArrowRightIcon, Building2Icon, CheckIcon, PackageIcon, PlusIcon, SparklesIcon, TargetIcon } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { buttonVariants } from "@/components/ui/button"
import { Empty, LoadError, PageHead, Skeleton } from "@/components/app/page"
import { EASE_OUT } from "@/components/motion/reveal"
import { initials, supplierName, useApp } from "@/features/app/app-provider"
import { formatDate } from "@/lib/dates"
import { COMPANY_SIZE_LABEL, formatTaxId } from "@/lib/format"
import type { Supplier } from "@/types/api"
import { usePreferences } from "./data"

function CompanyCard({ supplier, index }: { supplier: Supplier; index: number }) {
  const prefs = usePreferences(supplier.id_supplier)
  const configured = prefs.data !== undefined ? prefs.data !== null : undefined
  const base = `/empresas/${supplier.id_supplier}`
  return (
    <motion.article
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: EASE_OUT, delay: Math.min(index, 6) * 0.06 }}
      className="group flex flex-col overflow-hidden rounded-[26px] border border-border bg-card shadow-xs transition-[border-color,box-shadow,transform] duration-200 hover:-translate-y-0.5 hover:border-primary-line hover:shadow-lg"
    >
      <Link href={base} className="flex items-center gap-4 p-5">
        <span className="grid size-12 shrink-0 place-items-center rounded-full bg-primary-soft font-heading font-semibold text-primary-ink">{initials(supplierName(supplier))}</span>
        <span className="min-w-0 flex-1">
          <span className="block truncate font-heading text-lg font-semibold group-hover:text-primary-ink">{supplierName(supplier)}</span>
          <span className="block truncate font-mono text-xs text-muted-foreground">{formatTaxId(supplier.tax_id)}</span>
        </span>
        <Badge variant="blue">{COMPANY_SIZE_LABEL[supplier.company_size]}</Badge>
      </Link>
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-border bg-subtle px-5 py-3 text-[13px]">
        {configured === undefined ? (
          <Skeleton className="h-4 w-32" />
        ) : configured ? (
          <span className="inline-flex items-center gap-1.5 font-medium text-success">
            <CheckIcon className="size-3.5" strokeWidth={3} /> O que vende configurado
          </span>
        ) : (
          <span className="inline-flex items-center gap-1.5 font-medium text-warning">
            <PackageIcon className="size-3.5" /> Falta dizer o que vende
          </span>
        )}
        <span className="text-muted-foreground">Cadastrada em {formatDate(supplier.created_at)}</span>
      </div>
      <div className="mt-auto flex flex-wrap gap-2 border-t border-border p-3">
        <Link href={`${base}/oportunidades`} className={buttonVariants({ size: "sm", className: "flex-1" })}>
          <TargetIcon /> Oportunidades
        </Link>
        <Link href={`${base}/o-que-eu-vendo`} className={buttonVariants({ size: "sm", variant: "outline", className: "flex-1" })}>
          <PackageIcon /> O que vende
        </Link>
      </div>
    </motion.article>
  )
}

/** /empresas — GET /internal/supplier and the plan limit (supplier_count / max_suppliers). */
export function CompaniesList() {
  const { suppliers, me, error, retry } = useApp()
  if (error) return <LoadError error={error} onRetry={retry} />
  const max = me?.plan.max_suppliers ?? null
  const count = suppliers?.length ?? 0
  const atLimit = max != null && count >= max
  return (
    <>
      <PageHead title="Empresas" description="Cada empresa tem o que vende e as próprias oportunidades.">
        {me && (
          <span className="rounded-full border border-border bg-background px-3 py-1.5 text-sm">
            <span className="num font-semibold">{count}</span>
            <span className="text-muted-foreground">{max != null ? ` de ${max} no plano ${me.plan.name}` : ` no plano ${me.plan.name}`}</span>
          </span>
        )}
        {atLimit ? (
          <Link href="/plano" className={buttonVariants({ variant: "secondary" })}>
            <SparklesIcon /> Mais empresas em outro plano
          </Link>
        ) : (
          <Link href="/empresas/nova" className={buttonVariants()}>
            <PlusIcon /> Nova empresa
          </Link>
        )}
      </PageHead>
      {!suppliers ? (
        <div className="grid gap-4 md:grid-cols-2">
          <Skeleton className="h-56" />
          <Skeleton className="h-56" />
        </div>
      ) : suppliers.length === 0 ? (
        <Empty
          icon={<Building2Icon />}
          title="Nenhuma empresa ainda"
          action={
            <Link href="/empresas/nova" className={buttonVariants()}>
              Cadastrar pelo CNPJ <ArrowRightIcon />
            </Link>
          }
        >
          Cadastre a empresa pelo CNPJ e diga o que ela vende para ver as compras que combinam.
        </Empty>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {suppliers.map((s, i) => (
            <CompanyCard key={s.id_supplier} supplier={s} index={i} />
          ))}
        </div>
      )}
    </>
  )
}
