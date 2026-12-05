"use client"

import Link from "next/link"
import type { ReactNode } from "react"
import { motion } from "motion/react"
import { ArrowRightIcon, BadgeCheckIcon, CalendarIcon, LogOutIcon, MailIcon, PhoneIcon, ShieldCheckIcon, UserIcon } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Button, buttonVariants } from "@/components/ui/button"
import { LoadError, PageHead, Panel, Skeleton } from "@/components/app/page"
import { EASE_OUT } from "@/components/motion/reveal"
import { logoutAction } from "@/features/auth/actions"
import { initials, useApp } from "@/features/app/app-provider"
import { formatDate, formatDateTime, relativeTime } from "@/lib/dates"
import { formatPhone } from "@/features/auth/validation"

function Row({ icon, label, children }: { icon: ReactNode; label: string; children: ReactNode }) {
  return (
    <div className="flex items-center gap-3 py-3.5">
      <span className="grid size-9 shrink-0 place-items-center rounded-full bg-primary-soft text-primary [&_svg]:size-4">{icon}</span>
      <div className="min-w-0 flex-1">
        <p className="text-xs text-muted-foreground">{label}</p>
        <div className="truncate font-medium">{children}</div>
      </div>
    </div>
  )
}

/** /conta — GET /internal/user/:id and the plan. The API has no profile edit yet, so this page only reads. */
export function Account() {
  const { me, error, retry } = useApp()
  if (error) return <LoadError error={error} onRetry={retry} />
  if (!me)
    return (
      <div className="space-y-4">
        <Skeleton className="h-10 w-48" />
        <Skeleton className="h-64" />
      </div>
    )
  const { user, plan, supplier_count } = me
  return (
    <>
      <PageHead title="Perfil" description="Os dados da sua conta no Publikou." />
      <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_320px]">
        <Panel title="Sua conta" bodyClassName="py-1">
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, ease: EASE_OUT }} className="flex items-center gap-4 border-b border-border py-5">
            <span className="grid size-16 shrink-0 place-items-center rounded-full bg-primary font-heading text-xl font-semibold text-primary-foreground">{initials(user.full_name)}</span>
            <div className="min-w-0">
              <p className="truncate font-heading text-2xl font-semibold">{user.full_name}</p>
              <div className="mt-1 flex flex-wrap gap-1.5">
                <Badge variant="blue">Plano {plan.name}</Badge>
                {user.type === "adm" && (
                  <Badge variant="secondary">
                    <ShieldCheckIcon /> Administrador
                  </Badge>
                )}
              </div>
            </div>
          </motion.div>
          <div className="divide-y divide-border">
            <Row icon={<MailIcon />} label="E-mail">
              <span className="flex items-center gap-2">
                {user.email}
                {user.email_verified_at && (
                  <span className="inline-flex items-center gap-1 text-xs font-medium text-success">
                    <BadgeCheckIcon className="size-3.5" /> confirmado
                  </span>
                )}
              </span>
            </Row>
            <Row icon={<PhoneIcon />} label="Celular">
              {user.phone ? formatPhone(user.phone) : <span className="text-muted-foreground">Não informado</span>}
            </Row>
            <Row icon={<CalendarIcon />} label="Conta criada em">
              {formatDate(user.created_at)}
            </Row>
            <Row icon={<UserIcon />} label="Último acesso">
              {user.last_login_at ? (
                <span title={formatDateTime(user.last_login_at)}>{relativeTime(user.last_login_at)}</span>
              ) : (
                "—"
              )}
            </Row>
          </div>
        </Panel>
        <div className="space-y-5">
          <Panel title="Plano">
            <p className="font-heading text-2xl font-semibold">{plan.name}</p>
            <p className="mt-1 text-sm text-muted-foreground">
              {supplier_count} {supplier_count === 1 ? "empresa" : "empresas"}
              {plan.max_suppliers != null ? ` de ${plan.max_suppliers}` : " (sem limite)"}
            </p>
            <Link href="/plano" className={buttonVariants({ variant: "outline", size: "sm", className: "mt-4" })}>
              Ver meu plano <ArrowRightIcon />
            </Link>
          </Panel>
          <Panel title="Sessão" description="Sair encerra a sessão só neste dispositivo.">
            <Button variant="outline" onClick={() => logoutAction()}>
              <LogOutIcon /> Sair
            </Button>
          </Panel>
        </div>
      </div>
    </>
  )
}
