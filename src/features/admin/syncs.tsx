import { useCallback, useState, type ReactNode } from "react"
import { CloudDownloadIcon, RefreshCwIcon, RotateCwIcon, SquareIcon } from "lucide-react"
import { cn } from "cn"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Segmented } from "@/components/ui/segmented"
import { useToast } from "@/components/ui/toaster"
import { Card, CardFoot, Dot, Empty, LoadError, PageHead, Pill, Skeleton } from "@/components/app/page"
import { invalidate, useRemote } from "@/hooks/use-remote"
import { formatShortDateTime, formatShortDay } from "@/lib/dates"
import { MODALITY_LABEL } from "@/lib/format"
import { internalGet } from "@/lib/internal"
import { apiMessage } from "@/lib/messages"
import type { Paginated, RunStatus, Sync } from "@/types/api"
import { retrySyncAction, runJobAction, stopSyncAction } from "./actions"
import { integer, RunStatusBadge, usePolling } from "./common"
import { ConfirmDialog } from "./confirm"

const PAGE_SIZE = 20
type Filter = "all" | RunStatus

export function useSyncs(status: Filter, page: number, size = PAGE_SIZE) {
  return useRemote(`admin:syncs:${status}:${page}:${size}`, (signal) => internalGet<Paginated<Sync>>("/sync", { status: status === "all" ? undefined : status, page, page_size: size }, { signal }))
}

export const syncTypeLabel = (s: Sync) => (s.type === "insert" ? "Novas" : s.type === "update" ? "Alteradas" : "—")
export const syncModality = (s: Sync) => (s.modality ? MODALITY_LABEL[s.modality] : "Todas")
export const syncWindow = (s: Sync) => `${formatShortDay(s.window_start)} → ${formatShortDay(s.window_end)}`

const SYNC_JOBS: { job: "sync-insert" | "sync-update"; type: Sync["type"]; label: string; text: string; icon: ReactNode }[] = [
  { job: "sync-insert", type: "insert", label: "Baixar novas", text: "Baixa do PNCP as contratações novas com proposta em aberto.", icon: <CloudDownloadIcon /> },
  { job: "sync-update", type: "update", label: "Atualizar alteradas", text: "Atualiza as contratações que mudaram desde a última vez.", icon: <RefreshCwIcon /> },
]

const HEAD = ["Sincronização", "Tipo", "Modalidade", "Janela", "Status", "Cursor", "Contratações", "Início", "Fim", ""]

function SyncTable({ syncs }: { syncs: Sync[] }) {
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
      toast({ title: "Parando a sincronização", description: "Para ao fim da página corrente." })
    } else toast({ title: "Sincronização retomada", description: "Continua do cursor, em segundo plano." })
    invalidate("admin:syncs")
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead className="border-b border-border bg-subtle text-left text-xs text-muted-foreground">
          <tr>
            {HEAD.map((h, i) => (
              <th key={i} className={cn("px-4 py-3 font-medium whitespace-nowrap", h === "Contratações" && "text-right")}>
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-border">
          {syncs.map((s) => (
            <tr key={s.id_sync} className="transition-colors hover:bg-subtle">
              <td className="px-4 py-3 font-mono text-xs whitespace-nowrap" title={s.id_sync}>
                {s.id_sync.slice(0, 8)}
              </td>
              <td className="px-4 py-3">
                <Badge variant={s.type === "insert" ? "blue" : "secondary"}>{syncTypeLabel(s)}</Badge>
              </td>
              <td className="px-4 py-3 whitespace-nowrap">{syncModality(s)}</td>
              <td className="num px-4 py-3 whitespace-nowrap text-muted-foreground">{syncWindow(s)}</td>
              <td className="px-4 py-3">
                <RunStatusBadge status={s.status} stopping={stopping.has(s.id_sync)} />
              </td>
              <td className="px-4 py-3 font-mono text-xs whitespace-nowrap text-muted-foreground">{s.cursor ?? "—"}</td>
              <td className="num px-4 py-3 text-right font-semibold">{s.procurement_count != null ? integer.format(s.procurement_count) : "—"}</td>
              <td className="num px-4 py-3 whitespace-nowrap text-muted-foreground">{formatShortDateTime(s.started_at)}</td>
              <td className="px-4 py-3 whitespace-nowrap text-muted-foreground">{s.finished_at ? formatShortDateTime(s.finished_at) : "—"}</td>
              <td className="px-4 py-3 text-right">
                {s.status === "running" ? (
                  <Button size="sm" variant="ghost" onClick={() => act(s, "stop")} loading={busy === s.id_sync} disabled={stopping.has(s.id_sync)}>
                    {busy !== s.id_sync && <SquareIcon />} Parar
                  </Button>
                ) : s.status === "failed" || s.status === "stopped" ? (
                  <Button size="sm" variant="ghost" onClick={() => act(s, "retry")} loading={busy === s.id_sync}>
                    {busy !== s.id_sync && <RotateCwIcon />} Retomar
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

/** /admin/sincronizacoes — GET /internal/sync (status is the only filter), run by hand, stop and retry; polls every 5 s while one runs. */
export function Syncs() {
  const toast = useToast()
  const [filter, setFilter] = useState<Filter>("all")
  const [page, setPage] = useState(1)
  const [confirm, setConfirm] = useState<(typeof SYNC_JOBS)[number] | null>(null)
  const syncs = useSyncs(filter, page)
  // Running syncs are read apart from the filter, so the buttons and the polling see them on any tab.
  const active = useSyncs("running", 1)
  const runningSyncs = active.data?.data ?? []
  const running = runningSyncs.length > 0
  usePolling(running, useCallback(() => invalidate("admin:syncs"), []))
  const pages = syncs.data ? Math.max(1, Math.ceil(syncs.data.total / PAGE_SIZE)) : 1

  return (
    <div className="space-y-5">
      <PageHead
        title="Sincronizações"
        description="Importação das contratações do PNCP. A lista atualiza a cada 5 s enquanto houver uma em andamento."
        pills={running && <Pill lead={<Dot className="ml-2 bg-primary" pulse />}>Atualizando</Pill>}
      >
        {SYNC_JOBS.map((j) => {
          const busy = runningSyncs.some((s) => s.type === j.type)
          return (
            <Button key={j.job} variant="secondary" disabled={!active.data || busy} onClick={() => setConfirm(j)} title={busy ? "Já existe uma em andamento" : j.text}>
              {j.icon} {busy ? "Rodando…" : j.label}
            </Button>
          )
        })}
      </PageHead>
      <div className="no-scrollbar -mx-4 overflow-x-auto px-4">
        <Segmented
          label="Status"
          value={filter}
          onChange={(v) => {
            setFilter(v)
            setPage(1)
          }}
          options={[
            { value: "all", label: "Todas" },
            { value: "running", label: "Em andamento" },
            { value: "failed", label: "Falhou" },
            { value: "stopped", label: "Parada" },
            { value: "success", label: "Concluída" },
          ]}
        />
      </div>
      {syncs.error ? (
        <LoadError error={syncs.error} onRetry={syncs.retry} />
      ) : !syncs.data ? (
        <Skeleton className="h-80" />
      ) : (
        <Card>
          <SyncTable syncs={syncs.data.data} />
          {syncs.data.data.length === 0 && (
            <div className="p-5">
              <Empty title="Nenhuma com esse status">Escolha outro status.</Empty>
            </div>
          )}
          <CardFoot>
            <span className="text-xs text-muted-foreground">
              {syncs.data.data.length} de {integer.format(syncs.data.total)} · mais recentes primeiro
            </span>
            <span className="flex-1" />
            {pages > 1 && (
              <>
                <Button size="sm" variant="ghost" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>
                  Anterior
                </Button>
                <span className="num text-xs text-muted-foreground">
                  {page} / {pages}
                </span>
                <Button size="sm" variant="ghost" disabled={page >= pages} onClick={() => setPage((p) => p + 1)}>
                  Próxima
                </Button>
              </>
            )}
          </CardFoot>
        </Card>
      )}

      <ConfirmDialog
        open={!!confirm}
        onOpenChange={(v) => !v && setConfirm(null)}
        title={confirm ? `${confirm.label} agora?` : ""}
        description={confirm ? `${confirm.text} Roda em segundo plano; a nova sincronização aparece nesta lista.` : ""}
        confirmLabel="Rodar agora"
        onConfirm={async () => {
          if (!confirm) return
          const res = await runJobAction(confirm.job)
          setConfirm(null)
          if (!res.ok) return toast({ tone: "error", title: "Não foi possível rodar", description: apiMessage(res.code) })
          toast({ title: "Sincronização iniciada", description: "Rodando em segundo plano." })
          setTimeout(() => invalidate("admin:syncs"), 600)
        }}
      />
    </div>
  )
}
