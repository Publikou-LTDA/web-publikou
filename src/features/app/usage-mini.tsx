"use client"

import Link from "next/link"
import { ClockIcon, ZapIcon } from "lucide-react"
import { cn } from "cn"
import { Badge } from "@/components/ui/badge"
import { useRemote } from "@/hooks/use-remote"
import { internalGet } from "@/lib/internal"
import { formatDayMonth, relativeTime } from "@/lib/dates"
import type { MatchUsage } from "@/types/api"
import { useApp } from "./app-provider"

export const usageKey = (idSupplier: string) => `usage:${idSupplier}`

export function useUsage(idSupplier: string | undefined) {
  return useRemote(idSupplier ? usageKey(idSupplier) : null, (signal) => internalGet<{ usage: MatchUsage }>(`/supplier/${idSupplier}/match/usage`, {}, { signal }).then((r) => r.usage))
}

function Bar({ used, limit }: { used: number; limit: number }) {
  return (
    <span className="mt-1.5 block h-1.5 overflow-hidden rounded-full bg-muted">
      <span className={cn("block h-full origin-left rounded-full transition-transform duration-500", used >= limit ? "bg-warning" : "bg-primary")} style={{ transform: `scaleX(${Math.min(1, used / limit)})` }} />
    </span>
  )
}

/** Sidebar card: how much of the manual search is left this week/month (GET .../match/usage). */
export function UsageMini() {
  const { active } = useApp()
  const usage = useUsage(active?.id_supplier)
  const u = usage.data
  if (!active || !u) return null
  const exhausted = !u.auto_match && !u.manual.available
  return (
    <Link href={`/empresas/${active.id_supplier}/oportunidades`} className="block overflow-hidden rounded-[20px] border border-border bg-background shadow-xs transition-colors hover:border-primary-line">
      <span className="flex items-center gap-2 border-b border-border bg-subtle px-4 py-2.5">
        <span className="flex-1 text-sm font-semibold">Uso da busca</span>
        {u.auto_match ? (
          <Badge variant="blue">
            <ZapIcon /> Automática
          </Badge>
        ) : (
          <Badge variant="secondary">Manual</Badge>
        )}
      </span>
      <span className="block space-y-3 px-4 py-3.5 text-[13px]">
        {u.auto_match ? (
          <>
            <span className="flex items-center gap-2">
              <span className="relative flex size-2">
                <span className="absolute inset-0 animate-ping rounded-full bg-success opacity-60" />
                <span className="relative size-2 rounded-full bg-success" />
              </span>
              Roda sozinha todo dia
            </span>
            <span className="block text-muted-foreground">Última: {u.last_run_at ? relativeTime(u.last_run_at) : "ainda não rodou"}</span>
          </>
        ) : (
          <>
            {u.manual.week_limit != null && (
              <span className="block">
                <span className="flex justify-between">
                  <span className="text-muted-foreground">Nesta semana</span>
                  <span className="num font-semibold">
                    {u.manual.week_used} de {u.manual.week_limit}
                  </span>
                </span>
                <Bar used={u.manual.week_used} limit={u.manual.week_limit} />
              </span>
            )}
            {u.manual.month_limit != null && (
              <span className="block">
                <span className="flex justify-between">
                  <span className="text-muted-foreground">Neste mês</span>
                  <span className="num font-semibold">
                    {u.manual.month_used} de {u.manual.month_limit}
                  </span>
                </span>
                <Bar used={u.manual.month_used} limit={u.manual.month_limit} />
              </span>
            )}
            {u.manual.week_limit == null && u.manual.month_limit == null && <span className="block text-muted-foreground">Buscas manuais ilimitadas</span>}
          </>
        )}
      </span>
      {exhausted && u.manual.next_at && (
        <span className="flex items-center gap-2 border-t border-warning-line bg-warning-soft px-4 py-2.5 text-xs font-medium text-warning">
          <ClockIcon className="size-3.5" /> Renova em {formatDayMonth(u.manual.next_at)}
        </span>
      )}
    </Link>
  )
}
