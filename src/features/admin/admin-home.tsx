"use client"

import Link from "next/link"
import { useCallback, useState, type ReactNode } from "react"
import { motion } from "motion/react"
import { ArrowRightIcon, CloudDownloadIcon, PlayIcon, RefreshCwIcon, SparklesIcon, TagsIcon, Trash2Icon } from "lucide-react"
import { Button } from "@/components/ui/button"
import { useToast } from "@/components/ui/toaster"
import { LoadError, PageHead, Panel, Skeleton } from "@/components/app/page"
import { EASE_OUT } from "@/components/motion/reveal"
import { invalidate } from "@/hooks/use-remote"
import { apiMessage } from "@/lib/messages"
import type { JobName } from "@/types/api"
import { runJobAction } from "./actions"
import { RunsTable, useRuns } from "./classification"
import { usePolling } from "./common"
import { ConfirmDialog } from "./confirm"
import { SyncTable, useSyncs } from "./syncs"

const JOBS: { job: JobName; title: string; text: string; icon: ReactNode }[] = [
  { job: "sync-insert", title: "Buscar contratações novas", text: "Lê no PNCP as contratações abertas publicadas desde a última leitura.", icon: <CloudDownloadIcon /> },
  { job: "sync-update", title: "Atualizar as alteradas", text: "Relê as contratações que mudaram no PNCP (prazos, itens, cancelamentos).", icon: <RefreshCwIcon /> },
  { job: "classify-pending", title: "Classificar itens", text: "Coloca no catálogo os itens que ainda não têm classe.", icon: <TagsIcon /> },
  { job: "match-automatic", title: "Match automático", text: "Roda a busca diária das empresas dos planos pagos.", icon: <SparklesIcon /> },
  { job: "purge-procurements", title: "Limpar encerradas", text: "Apaga contratações encerradas que não tiveram match.", icon: <Trash2Icon /> },
]

/** /admin — run the jobs (POST /internal/job/:job/run, 202) and follow syncs and classification runs. */
export function AdminHome() {
  const toast = useToast()
  const [confirm, setConfirm] = useState<(typeof JOBS)[number] | null>(null)
  const syncs = useSyncs("all", 1, 5)
  const runs = useRuns(1, 5)
  const running = !!syncs.data?.data.some((s) => s.status === "running") || !!runs.data?.data.some((r) => r.status === "running")
  usePolling(
    running,
    useCallback(() => {
      invalidate("admin:syncs")
      invalidate("admin:runs")
    }, [])
  )

  return (
    <>
      <PageHead title="Visão geral" description="Rotinas do Publikou. Rodam sozinhas nos horários programados; aqui dá para disparar na hora." />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {JOBS.map((j, i) => (
          <motion.div key={j.job} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, ease: EASE_OUT, delay: i * 0.05 }} className="flex flex-col rounded-[22px] border border-border bg-card p-5 shadow-xs">
            <span className="grid size-10 place-items-center rounded-full bg-primary-soft text-primary [&_svg]:size-[18px]">{j.icon}</span>
            <h2 className="mt-4 font-heading text-lg font-semibold">{j.title}</h2>
            <p className="mt-1 flex-1 text-sm text-muted-foreground">{j.text}</p>
            <div className="mt-4 flex items-center justify-between gap-2">
              <code className="rounded-md bg-muted px-2 py-1 font-mono text-[11px] text-muted-foreground">{j.job}</code>
              <Button size="sm" variant="outline" onClick={() => setConfirm(j)}>
                <PlayIcon /> Rodar agora
              </Button>
            </div>
          </motion.div>
        ))}
      </div>

      <div className="mt-8 grid gap-5">
        <Panel
          title="Sincronizações recentes"
          action={
            <Link href="/admin/sincronizacoes" className="inline-flex items-center gap-1 text-sm font-semibold text-primary-ink hover:underline">
              Ver todas <ArrowRightIcon className="size-4" />
            </Link>
          }
          bodyClassName="py-0"
        >
          {syncs.error ? <LoadError error={syncs.error} onRetry={syncs.retry} /> : !syncs.data ? <Skeleton className="my-4 h-40" /> : <SyncTable syncs={syncs.data.data} compact />}
        </Panel>
        <Panel
          title="Classificações recentes"
          action={
            <Link href="/admin/classificacao" className="inline-flex items-center gap-1 text-sm font-semibold text-primary-ink hover:underline">
              Ver todas <ArrowRightIcon className="size-4" />
            </Link>
          }
          bodyClassName="py-0"
        >
          {runs.error ? <LoadError error={runs.error} onRetry={runs.retry} /> : !runs.data ? <Skeleton className="my-4 h-32" /> : <RunsTable runs={runs.data.data} />}
        </Panel>
      </div>

      <ConfirmDialog
        open={!!confirm}
        onOpenChange={(v) => !v && setConfirm(null)}
        title={confirm ? `Rodar "${confirm.title}"?` : ""}
        description={
          <>
            {confirm?.text} Roda em segundo plano: acompanhe pelas listas abaixo.
          </>
        }
        confirmLabel="Rodar agora"
        onConfirm={async () => {
          if (!confirm) return
          const res = await runJobAction(confirm.job)
          setConfirm(null)
          if (res.ok) {
            toast({ title: "Rotina iniciada", description: confirm.title })
            setTimeout(() => {
              invalidate("admin:syncs")
              invalidate("admin:runs")
            }, 600)
          } else toast({ tone: "error", title: "Não foi possível rodar", description: apiMessage(res.code) })
        }}
      />
    </>
  )
}
