import { Link } from "react-router"
import { useCallback, useState, type ReactNode } from "react"
import { motion } from "motion/react"
import { ActivityIcon, ArrowRightIcon, BadgeCheckIcon, CalendarXIcon, CloudDownloadIcon, DatabaseIcon, LayersIcon, MoonIcon, PlayIcon, RefreshCwIcon, TargetIcon, Trash2Icon, TriangleAlertIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import { useToast } from "@/components/ui/toaster"
import { Bar, Card, CardHead, Dot, IconDot, LoadError, PageHead, Pill, Skeleton, Stat } from "@/components/app/page"
import { EASE_OUT } from "@/components/motion/reveal"
import { invalidate } from "@/hooks/use-remote"
import { formatShortDateTime } from "@/lib/dates"
import { apiMessage } from "@/lib/messages"
import type { JobName } from "@/types/api"
import { runJobAction } from "./actions"
import { useClassificationStats, useRuns } from "./classification"
import { integer, RunStatusBadge, usePolling } from "./common"
import { ConfirmDialog } from "./confirm"
import { syncModality, syncTypeLabel, syncWindow, useSyncs } from "./syncs"

const JOBS: { job: JobName; text: string; icon: ReactNode; danger?: boolean }[] = [
  { job: "nightly", text: "Faz tudo o que está abaixo, em sequência. Roda sozinha todo dia à 1h.", icon: <MoonIcon />, danger: true },
  { job: "sync-insert", text: "Baixa do PNCP as contratações novas com proposta em aberto.", icon: <CloudDownloadIcon /> },
  { job: "sync-update", text: "Atualiza as contratações que mudaram desde a última vez.", icon: <RefreshCwIcon /> },
  { job: "close-expired", text: "Encerra as contratações com o prazo de proposta vencido.", icon: <CalendarXIcon /> },
  { job: "classify-pending", text: "Classifica no catálogo os itens que ainda não têm classe.", icon: <LayersIcon /> },
  { job: "match-automatic", text: "Roda o match das empresas em planos com busca automática e avisa por e-mail.", icon: <TargetIcon /> },
  { job: "purge-procurements", text: "Apaga contratações encerradas, canceladas ou suspensas que não casaram com ninguém.", icon: <Trash2Icon />, danger: true },
]

/** /admin — overview of syncs, classification and the jobs (POST /internal/job/:job/run, 202). */
export function AdminHome() {
  const toast = useToast()
  const [confirm, setConfirm] = useState<(typeof JOBS)[number] | null>(null)
  const syncs = useSyncs("all", 1, 6)
  const runs = useRuns(1, 4)
  const stats = useClassificationStats()
  const syncRunning = syncs.data?.data.filter((s) => s.status === "running") ?? []
  const runRunning = runs.data?.data.filter((r) => r.status === "running") ?? []
  const runningCount = syncRunning.length + runRunning.length
  usePolling(
    runningCount > 0,
    useCallback(() => {
      invalidate("admin:syncs")
      invalidate("admin:runs")
    }, [])
  )

  // A job is "Rodando" while a sync of its kind or a classification run is in progress.
  const jobRunning = (job: JobName) =>
    job === "sync-insert" ? syncRunning.some((s) => s.type === "insert") : job === "sync-update" ? syncRunning.some((s) => s.type === "update") : job === "classify-pending" ? runRunning.length > 0 : false

  const types = stats.data?.types ?? []
  const total = types.reduce((a, t) => a + t.total, 0)
  const covered = types.reduce((a, t) => a + t.covered * t.total, 0)
  const reviewed = types.reduce((a, t) => a + t.reviewed, 0)
  const correct = types.reduce((a, t) => a + t.correct, 0)
  const attention = (syncs.data?.data.filter((s) => s.status === "failed" || s.status === "stopped").length ?? 0) + (runs.data?.data.filter((r) => r.status === "failed").length ?? 0)
  const online = !syncs.error && !runs.error && !stats.error
  const loading = !syncs.data || !runs.data || !stats.data

  return (
    <div className="space-y-6">
      <PageHead
        title="Visão geral"
        description="Sincronização com o PNCP, classificação no catálogo e rotinas."
        pills={
          <>
            <Pill lead={<Dot className={online ? "ml-2 bg-success" : "ml-2 bg-destructive"} pulse={online} />}>{online ? "API online" : "API sem resposta"}</Pill>
            <Pill lead={<IconDot icon={<ActivityIcon />} className="size-6 [&_svg]:size-3.5" />}>
              {runningCount === 0 ? "Nenhuma rotina rodando" : runningCount === 1 ? "1 rotina rodando agora" : `${runningCount} rotinas rodando agora`}
            </Pill>
          </>
        }
      />
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat icon={<DatabaseIcon />} label="Contratações sincronizadas" value={loading ? "…" : integer.format(syncs.data!.data.reduce((a, s) => a + (s.procurement_count ?? 0), 0))} foot={`nas últimas ${syncs.data?.data.length ?? 6} sincronizações`} />
        <Stat icon={<LayersIcon />} tone="bg-sky-soft text-sky-ink" label="Cobertura da classificação" value={loading ? "…" : `${total ? Math.round((covered / total) * 100) : 0}%`} foot={`${integer.format(total)} itens`} />
        <Stat icon={<BadgeCheckIcon />} tone="bg-success-soft text-success" label="Precisão conferida" value={loading ? "…" : `${reviewed ? Math.round((correct / reviewed) * 100) : 0}%`} foot={`em ${integer.format(reviewed)} itens conferidos`} />
        <Stat icon={<TriangleAlertIcon />} tone="bg-warning-soft text-warning" label="Precisam de atenção" value={loading ? "…" : attention} foot="falhas e paradas para retomar" />
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <Card className="lg:col-span-7">
          <CardHead
            band
            title="Últimas sincronizações"
            action={
              <Button asChild size="sm" variant="ghost">
                <Link to="/admin/sincronizacoes">
                  Ver todas <ArrowRightIcon />
                </Link>
              </Button>
            }
          />
          {syncs.error ? (
            <LoadError error={syncs.error} onRetry={syncs.retry} />
          ) : !syncs.data ? (
            <Skeleton className="m-5 h-48" />
          ) : syncs.data.data.length === 0 ? (
            <p className="px-5 py-8 text-center text-sm text-muted-foreground">Nenhuma sincronização ainda.</p>
          ) : (
            <ul className="divide-y divide-border">
              {syncs.data.data.slice(0, 5).map((s) => (
                <li key={s.id_sync} className="flex items-center gap-3 px-5 py-3">
                  <IconDot icon={s.type === "insert" ? <CloudDownloadIcon /> : <RefreshCwIcon />} tone={s.status === "failed" ? "bg-destructive-soft text-destructive" : "bg-primary-soft text-primary"} />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold">
                      {syncTypeLabel(s)} · {syncModality(s)}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {syncWindow(s)} · {integer.format(s.procurement_count ?? 0)} contratações
                    </p>
                  </div>
                  <RunStatusBadge status={s.status} />
                </li>
              ))}
            </ul>
          )}
        </Card>
        <Card className="lg:col-span-5">
          <CardHead
            band
            title="Execuções da classificação"
            action={
              <Button asChild size="sm" variant="ghost">
                <Link to="/admin/classificacao">
                  Abrir <ArrowRightIcon />
                </Link>
              </Button>
            }
          />
          {runs.error ? (
            <LoadError error={runs.error} onRetry={runs.retry} />
          ) : !runs.data ? (
            <Skeleton className="m-5 h-48" />
          ) : runs.data.data.length === 0 ? (
            <p className="px-5 py-8 text-center text-sm text-muted-foreground">Nenhuma execução ainda.</p>
          ) : (
            <ul className="divide-y divide-border">
              {runs.data.data.map((r) => (
                <li key={r.id_classification_run} className="space-y-2 px-5 py-3.5">
                  <div className="flex items-center justify-between gap-3">
                    <span className="font-mono text-xs text-muted-foreground">
                      {r.id_classification_run.slice(0, 8)} · {formatShortDateTime(r.started_at)}
                    </span>
                    <RunStatusBadge status={r.status} />
                  </div>
                  <Bar value={r.item_count ? r.classified_count / r.item_count : 0} tone={r.status === "failed" ? "bg-destructive" : "bg-primary"} />
                  <p className="num text-xs text-muted-foreground">
                    {integer.format(r.classified_count)} de {integer.format(r.item_count)} itens classificados
                  </p>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>

      <h2 className="font-heading text-lg font-semibold">Rotinas</h2>
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
        {JOBS.map((j, i) => {
          const run = jobRunning(j.job)
          return (
            <motion.div key={j.job} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05, duration: 0.35, ease: EASE_OUT }}>
              <Card className="flex h-full flex-col">
                <div className="flex flex-1 items-start gap-3 p-5">
                  <IconDot icon={j.icon} className="size-10" tone={j.danger ? "bg-destructive-soft text-destructive" : "bg-primary-soft text-primary"} />
                  <div className="min-w-0 flex-1">
                    <p className="font-mono text-sm font-semibold">{j.job}</p>
                    <p className="mt-0.5 text-sm text-muted-foreground">{j.text}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2 border-t border-border bg-subtle px-5 py-2.5 text-xs">
                  <Dot className={run ? "bg-primary" : "bg-success"} pulse={run} />
                  <span className="font-medium">{run ? "Rodando" : "Pronta"}</span>
                  <span className="flex-1" />
                  <Button size="sm" variant={j.danger ? "outline" : "secondary"} disabled={run} onClick={() => setConfirm(j)}>
                    <PlayIcon /> Rodar agora
                  </Button>
                </div>
              </Card>
            </motion.div>
          )
        })}
      </div>

      <ConfirmDialog
        open={!!confirm}
        onOpenChange={(v) => !v && setConfirm(null)}
        title={confirm ? `Rodar ${confirm.job}?` : ""}
        description={confirm ? `${confirm.text}${confirm.danger ? " Não dá para desfazer." : " Roda em segundo plano; acompanhe nas listas."}` : ""}
        confirmLabel={confirm?.job === "purge-procurements" ? "Apagar encerradas" : "Rodar agora"}
        destructive={confirm?.danger}
        onConfirm={async () => {
          if (!confirm) return
          const res = await runJobAction(confirm.job)
          setConfirm(null)
          if (res.ok) {
            toast({ title: `${confirm.job} iniciado`, description: "Rodando em segundo plano." })
            setTimeout(() => {
              invalidate("admin:syncs")
              invalidate("admin:runs")
            }, 600)
          } else toast({ tone: "error", title: "Não foi possível rodar", description: apiMessage(res.code) })
        }}
      />
    </div>
  )
}
