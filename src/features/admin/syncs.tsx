"use client"

import { useCallback, useState } from "react"
import { RotateCwIcon, SquareIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Segmented } from "@/components/ui/segmented"
import { useToast } from "@/components/ui/toaster"
import { Empty, LoadError, PageHead, Panel, Skeleton } from "@/components/app/page"
import { invalidate, useRemote } from "@/hooks/use-remote"
import { formatDateTime, formatDuration } from "@/lib/dates"
import { MODALITY_LABEL } from "@/lib/format"
import { internalGet } from "@/lib/internal"
import { apiMessage } from "@/lib/messages"
import type { Paginated, RunStatus, Sync } from "@/types/api"
import { retrySyncAction, stopSyncAction } from "./actions"
import { integer, RunStatusBadge, usePolling } from "./common"

const PAGE_SIZE = 20
type Filter = "all" | RunStatus

export function useSyncs(status: Filter, page: number, size = PAGE_SIZE) {
  return useRemote(`admin:syncs:${status}:${page}:${size}`, (signal) => internalGet<Paginated<Sync>>("/sync", { status: status === "all" ? undefined : status, page, page_size: size }, { signal }))
}

/** Table rows shared with the overview. */
export function SyncTable({ syncs, compact }: { syncs: Sync[]; compact?: boolean }) {
  const toast = useToast()
  const [stopping, setStopping] = useState<Set<string>>(new Set())
  const [busy, setBusy] = useState<string | null>(null)

  async function act(sync: Sync, kind: "stop" | "retry") {
    setBusy(sync.id_sync)
    const res = kind === "stop" ? await stopSyncAction(sync.id_sync) : await retrySyncAction(sync.id_sync)
    setBusy(null)
    if (!res.ok) return toast({ tone: "error", title: "Não foi possível", description: apiMessage(res.code) })
    if (kind === "stop") {
      setStopping((s) => new Set(s).add(sync.id_sync))
      toast({ title: "Parando", description: "Para ao fim da página que está sendo lida." })
    } else toast({ title: "Retomada", description: "Continua do ponto em que parou, em segundo plano." })
    invalidate("admin:syncs")
  }

  return (
    <div className="-mx-5 overflow-x-auto">
      <table className="w-full min-w-[820px] text-sm">
        <thead>
          <tr className="border-b border-border text-left text-xs text-muted-foreground">
            <th className="px-5 py-2.5 font-medium">Tipo</th>
            <th className="px-3 py-2.5 font-medium">Modalidade</th>
            {!compact && <th className="px-3 py-2.5 font-medium">Janela</th>}
            <th className="px-3 py-2.5 font-medium">Status</th>
            <th className="px-3 py-2.5 text-right font-medium">Página</th>
            <th className="px-3 py-2.5 text-right font-medium">Contratações</th>
            <th className="px-3 py-2.5 font-medium">Início</th>
            <th className="px-3 py-2.5 font-medium">Duração</th>
            <th className="px-5 py-2.5" />
          </tr>
        </thead>
        <tbody className="divide-y divide-border">
          {syncs.map((s) => (
            <tr key={s.id_sync} className="transition-colors hover:bg-subtle">
              <td className="px-5 py-3 font-medium">{s.type === "insert" ? "Novas" : s.type === "update" ? "Alteradas" : "—"}</td>
              <td className="px-3 py-3">{s.modality ? MODALITY_LABEL[s.modality] : "Todas"}</td>
              {!compact && (
                <td className="px-3 py-3 text-xs text-muted-foreground">
                  {formatDateTime(s.window_start)} – {formatDateTime(s.window_end)}
                </td>
              )}
              <td className="px-3 py-3">
                <RunStatusBadge status={s.status} stopping={stopping.has(s.id_sync)} />
              </td>
              <td className="num px-3 py-3 text-right">{s.cursor ?? "—"}</td>
              <td className="num px-3 py-3 text-right">{s.procurement_count != null ? integer.format(s.procurement_count) : "—"}</td>
              <td className="px-3 py-3 text-xs whitespace-nowrap text-muted-foreground">{formatDateTime(s.started_at)}</td>
              <td className="num px-3 py-3 whitespace-nowrap">{formatDuration(s.started_at, s.finished_at)}</td>
              <td className="px-5 py-3 text-right">
                {s.status === "running" ? (
                  <Button size="sm" variant="outline" onClick={() => act(s, "stop")} loading={busy === s.id_sync} disabled={stopping.has(s.id_sync)}>
                    {busy !== s.id_sync && <SquareIcon />} Parar
                  </Button>
                ) : s.status === "failed" || s.status === "stopped" ? (
                  <Button size="sm" variant="outline" onClick={() => act(s, "retry")} loading={busy === s.id_sync}>
                    {busy !== s.id_sync && <RotateCwIcon />} Tentar de novo
                  </Button>
                ) : null}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

/** /admin/sincronizacoes — GET /internal/sync (filter by status), stop and retry; polls every 5 s while one runs. */
export function Syncs() {
  const [filter, setFilter] = useState<Filter>("all")
  const [page, setPage] = useState(1)
  const syncs = useSyncs(filter, page)
  const running = !!syncs.data?.data.some((s) => s.status === "running")
  usePolling(running, useCallback(() => invalidate("admin:syncs"), []))
  const pages = syncs.data ? Math.max(1, Math.ceil(syncs.data.total / PAGE_SIZE)) : 1

  return (
    <>
      <PageHead title="Sincronizações" description="Leitura das contratações do PNCP, por modalidade e janela de datas." />
      <div className="mb-4 max-w-full overflow-x-auto">
        <Segmented
          label="Status"
          value={filter}
          onChange={(v) => {
            setFilter(v)
            setPage(1)
          }}
          options={[
            { value: "all", label: "Todas" },
            { value: "running", label: "Rodando" },
            { value: "success", label: "Concluídas" },
            { value: "failed", label: "Falharam" },
            { value: "stopped", label: "Paradas" },
          ]}
        />
      </div>
      {syncs.error ? (
        <LoadError error={syncs.error} onRetry={syncs.retry} />
      ) : !syncs.data ? (
        <Skeleton className="h-80" />
      ) : syncs.data.data.length === 0 ? (
        <Empty icon={<RotateCwIcon />} title="Nenhuma sincronização">
          Nada com esse status.
        </Empty>
      ) : (
        <Panel
          title={`${integer.format(syncs.data.total)} sincronizações`}
          description={running ? "Atualiza a cada 5 segundos enquanto alguma roda." : undefined}
          footer={
            pages > 1 && (
              <div className="flex w-full items-center justify-between text-sm">
                <Button size="sm" variant="ghost" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>
                  Anterior
                </Button>
                <span className="text-muted-foreground">
                  Página {page} de {pages}
                </span>
                <Button size="sm" variant="ghost" disabled={page >= pages} onClick={() => setPage((p) => p + 1)}>
                  Próxima
                </Button>
              </div>
            )
          }
          bodyClassName="py-0"
        >
          <SyncTable syncs={syncs.data.data} />
        </Panel>
      )}
    </>
  )
}
