"use client"

import { ClockIcon } from "lucide-react"
import { cn } from "cn"
import { Badge } from "@/components/ui/badge"
import { Bar, Dot } from "@/components/app/page"
import { useRemote } from "@/hooks/use-remote"
import { internalGet } from "@/lib/internal"
import { formatDayMonth, relativeTime } from "@/lib/dates"
import type { MatchUsage } from "@/types/api"
import { useApp } from "./app-provider"

export const usageKey = (idSupplier: string) => `usage:${idSupplier}`

export function useUsage(idSupplier: string | undefined) {
  return useRemote(idSupplier ? usageKey(idSupplier) : null, (signal) => internalGet<{ usage: MatchUsage }>(`/supplier/${idSupplier}/match/usage`, {}, { signal }).then((r) => r.usage))
}

/** "Uso da busca" card of the prototype (GET .../match/usage of the active company). */
export function UsageCard({ className, idSupplier }: { className?: string; idSupplier?: string }) {
  const { active } = useApp()
  const usage = useUsage(idSupplier ?? active?.id_supplier)
  const u = usage.data
  if (!u) return null
  const exhausted = !u.auto_match && !u.manual.available
  return (
    <div className={cn("overflow-hidden rounded-[20px] border border-border bg-background shadow-xs", className)}>
      <div className="flex items-center gap-2 border-b border-border bg-subtle px-4 py-2.5">
        <p className="flex-1 text-sm font-semibold">Uso da busca</p>
        {u.auto_match ? (
          <Badge variant="blue" dot="bg-primary">
            Automática
          </Badge>
        ) : (
          <Badge variant="outline">Manual</Badge>
        )}
      </div>
      <div className="space-y-3 px-4 py-3.5 text-[13px]">
        {u.auto_match ? (
          <>
            <p className="flex items-center gap-2">
              <Dot className="bg-success" pulse />
              Roda sozinha todo dia
            </p>
            <p className="text-muted-foreground">Última: {u.last_run_at ? relativeTime(u.last_run_at) : "—"}</p>
          </>
        ) : (
          <>
            {(
              [
                ["Nesta semana", u.manual.week_used, u.manual.week_limit],
                ["Neste mês", u.manual.month_used, u.manual.month_limit],
              ] as const
            ).map(([label, used, limit]) => (
              <div key={label}>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">{label}</span>
                  <span className="num font-semibold">{limit == null ? `${used} (sem limite)` : `${used} de ${limit}`}</span>
                </div>
                {limit != null && (
                  <div className="mt-1.5">
                    <Bar value={used / limit} />
                  </div>
                )}
              </div>
            ))}
          </>
        )}
      </div>
      {exhausted && u.manual.next_at && (
        <div className="flex items-center gap-2 border-t border-warning-line bg-warning-soft px-4 py-2.5 text-xs font-medium text-warning">
          <ClockIcon className="size-3.5" /> Renova {formatDayMonth(u.manual.next_at)}.
        </div>
      )}
    </div>
  )
}

/** Kept for older imports. */
export const UsageMini = UsageCard
