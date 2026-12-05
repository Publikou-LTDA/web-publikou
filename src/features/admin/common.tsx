"use client"

import { useEffect, type ReactNode } from "react"
import { CircleCheckIcon, CircleSlashIcon, CircleXIcon, LoaderCircleIcon, ShieldOffIcon } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Empty, Skeleton } from "@/components/app/page"
import { useApp } from "@/features/app/app-provider"
import type { RunStatus } from "@/types/api"

export const RUN_STATUS_LABEL: Record<RunStatus, string> = { running: "Rodando", success: "Concluída", failed: "Falhou", stopped: "Parada" }

export function RunStatusBadge({ status, stopping }: { status: RunStatus; stopping?: boolean }) {
  if (stopping && status === "running")
    return (
      <Badge variant="warning">
        <LoaderCircleIcon className="animate-spin" /> Parando…
      </Badge>
    )
  if (status === "running")
    return (
      <Badge variant="blue">
        <LoaderCircleIcon className="animate-spin" /> Rodando
      </Badge>
    )
  if (status === "success")
    return (
      <Badge variant="success">
        <CircleCheckIcon /> Concluída
      </Badge>
    )
  if (status === "failed")
    return (
      <Badge variant="destructive">
        <CircleXIcon /> Falhou
      </Badge>
    )
  return (
    <Badge variant="secondary">
      <CircleSlashIcon /> Parada
    </Badge>
  )
}

/** Calls `fn` every `ms` while `active` (the docs ask for at least 5 s, and only while something runs). */
export function usePolling(active: boolean, fn: () => void, ms = 5000) {
  useEffect(() => {
    if (!active) return
    const t = setInterval(fn, ms)
    return () => clearInterval(t)
  }, [active, fn, ms])
}

/** Administration pages only for user.type = adm (the backend also answers 403). */
export function AdminOnly({ children }: { children: ReactNode }) {
  const { me } = useApp()
  if (!me) return <Skeleton className="h-64" />
  if (me.user.type !== "adm")
    return (
      <Empty icon={<ShieldOffIcon />} title="Sem acesso">
        Esta área é só para administradores do Publikou.
      </Empty>
    )
  return <>{children}</>
}

export const integer = new Intl.NumberFormat("pt-BR")
export const percent = (v: number | null | undefined) => (v == null ? "—" : `${Math.round(v * 1000) / 10}%`.replace(".", ","))
