"use client"

import { useCallback, useState } from "react"
import { motion } from "motion/react"
import { RotateCwIcon, SquareIcon } from "lucide-react"
import { cn } from "cn"
import { Button } from "@/components/ui/button"
import { Switch } from "@/components/ui/switch"
import { useToast } from "@/components/ui/toaster"
import { LoadError, PageHead, Panel, Skeleton } from "@/components/app/page"
import { EASE_OUT } from "@/components/motion/reveal"
import { invalidate, useRemote } from "@/hooks/use-remote"
import { formatDateTime, formatDuration } from "@/lib/dates"
import { internalGet } from "@/lib/internal"
import { apiMessage } from "@/lib/messages"
import type { ClassificationRun, MethodStats, Paginated, TypeStats } from "@/types/api"
import { retryClassificationAction, stopClassificationAction } from "./actions"
import { integer, percent, RunStatusBadge, usePolling } from "./common"

export const METHOD_LABEL: Record<MethodStats["method"], string> = {
  code: "Código do catálogo",
  name: "Nome padronizado",
  short_name: "Nome curto",
  similar: "Semelhança",
  keyword: "Palavra-chave",
  external: "Externa",
  none: "Sem classe",
}

const METHOD_COLOR: Record<MethodStats["method"], string> = {
  code: "bg-[#0073c1]",
  name: "bg-[#38b4f5]",
  short_name: "bg-[#4aa8ec]",
  similar: "bg-[#8cc8f5]",
  keyword: "bg-[#16a34a]",
  external: "bg-[#a78bfa]",
  none: "bg-muted",
}

export function useRuns(page: number, size = 20) {
  return useRemote(`admin:runs:${page}:${size}`, (signal) => internalGet<Paginated<ClassificationRun>>("/classification/run", { page, page_size: size }, { signal }))
}

export function RunsTable({ runs }: { runs: ClassificationRun[] }) {
  const toast = useToast()
  const [busy, setBusy] = useState<string | null>(null)
  async function act(run: ClassificationRun, kind: "stop" | "retry") {
    setBusy(run.id_classification_run)
    const res = kind === "stop" ? await stopClassificationAction(run.id_classification_run) : await retryClassificationAction(run.id_classification_run)
    setBusy(null)
    if (!res.ok) return toast({ tone: "error", title: "Não foi possível", description: apiMessage(res.code) })
    toast({ title: kind === "stop" ? "Classificação parada" : "Classificação retomada" })
    invalidate("admin:runs")
  }
  return (
    <div className="-mx-5 overflow-x-auto">
      <table className="w-full min-w-[720px] text-sm">
        <thead>
          <tr className="border-b border-border text-left text-xs text-muted-foreground">
            <th className="px-5 py-2.5 font-medium">Status</th>
            <th className="px-3 py-2.5 text-right font-medium">Itens lidos</th>
            <th className="px-3 py-2.5 text-right font-medium">Classificados</th>
            <th className="px-3 py-2.5 font-medium">Progresso</th>
            <th className="px-3 py-2.5 font-medium">Início</th>
            <th className="px-3 py-2.5 font-medium">Duração</th>
            <th className="px-5 py-2.5" />
          </tr>
        </thead>
        <tbody className="divide-y divide-border">
          {runs.map((r) => {
            const share = r.item_count ? r.classified_count / r.item_count : 0
            return (
              <tr key={r.id_classification_run} className="hover:bg-subtle">
                <td className="px-5 py-3">
                  <RunStatusBadge status={r.status} />
                </td>
                <td className="num px-3 py-3 text-right">{integer.format(r.item_count)}</td>
                <td className="num px-3 py-3 text-right">{integer.format(r.classified_count)}</td>
                <td className="px-3 py-3">
                  <span className="flex items-center gap-2">
                    <span className="h-1.5 w-24 overflow-hidden rounded-full bg-muted">
                      <span className="block h-full origin-left rounded-full bg-primary" style={{ transform: `scaleX(${share})` }} />
                    </span>
                    <span className="num text-xs text-muted-foreground">{percent(share)}</span>
                  </span>
                </td>
                <td className="px-3 py-3 text-xs whitespace-nowrap text-muted-foreground">{formatDateTime(r.started_at)}</td>
                <td className="num px-3 py-3">{formatDuration(r.started_at, r.finished_at)}</td>
                <td className="px-5 py-3 text-right">
                  {r.status === "running" ? (
                    <Button size="sm" variant="outline" onClick={() => act(r, "stop")} loading={busy === r.id_classification_run}>
                      {busy !== r.id_classification_run && <SquareIcon />} Parar
                    </Button>
                  ) : r.status === "failed" || r.status === "stopped" ? (
                    <Button size="sm" variant="outline" onClick={() => act(r, "retry")} loading={busy === r.id_classification_run}>
                      {busy !== r.id_classification_run && <RotateCwIcon />} Tentar de novo
                    </Button>
                  ) : null}
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}

function TypeCard({ stats, index }: { stats: TypeStats; index: number }) {
  const methods = [...stats.methods].sort((a, b) => (a.method === "none" ? 1 : b.method === "none" ? -1 : b.count - a.count))
  return (
    <motion.section initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, ease: EASE_OUT, delay: index * 0.08 }} className="overflow-hidden rounded-[22px] border border-border bg-card shadow-xs">
      <header className="flex items-center justify-between border-b border-border bg-subtle px-5 py-3.5">
        <h2 className="font-heading text-base font-semibold">{stats.type === "material" ? "Materiais (CATMAT)" : "Serviços (CATSER)"}</h2>
        <span className="num text-sm text-muted-foreground">{integer.format(stats.total)} itens</span>
      </header>
      <div className="grid grid-cols-3 divide-x divide-border border-b border-border">
        {(
          [
            ["Cobertura", percent(stats.covered), "itens com classe"],
            ["Precisão", percent(stats.precision), `${stats.correct} de ${stats.reviewed} conferidos`],
            ["Conferidos", integer.format(stats.reviewed), "na amostra"],
          ] as const
        ).map(([label, value, foot]) => (
          <div key={label} className="px-5 py-4">
            <p className="text-xs text-muted-foreground">{label}</p>
            <p className="num mt-1 font-heading text-2xl font-semibold">{value}</p>
            <p className="text-[11px] text-muted-foreground">{foot}</p>
          </div>
        ))}
      </div>
      <div className="p-5">
        <div className="flex h-3 overflow-hidden rounded-full bg-muted" role="img" aria-label="Distribuição por método">
          {methods.map((m) => (
            <motion.span key={m.method} title={`${METHOD_LABEL[m.method]}: ${percent(m.share)}`} className={cn("h-full", METHOD_COLOR[m.method])} initial={{ width: 0 }} animate={{ width: `${m.share * 100}%` }} transition={{ duration: 0.8, ease: EASE_OUT }} />
          ))}
        </div>
        <table className="mt-4 w-full text-sm">
          <thead>
            <tr className="text-left text-xs text-muted-foreground">
              <th className="py-1.5 font-medium">Método</th>
              <th className="py-1.5 text-right font-medium">Itens</th>
              <th className="py-1.5 text-right font-medium">Parcela</th>
              <th className="py-1.5 text-right font-medium">Precisão</th>
            </tr>
          </thead>
          <tbody>
            {methods.map((m) => (
              <tr key={m.method} className="border-t border-border">
                <td className="py-2">
                  <span className="flex items-center gap-2">
                    <span className={cn("size-2.5 rounded-full", METHOD_COLOR[m.method])} />
                    {METHOD_LABEL[m.method]}
                  </span>
                </td>
                <td className="num py-2 text-right">{integer.format(m.count)}</td>
                <td className="num py-2 text-right">{percent(m.share)}</td>
                <td className="num py-2 text-right" title={m.reviewed ? `${m.correct} de ${m.reviewed}` : "Sem conferência"}>
                  {percent(m.precision)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </motion.section>
  )
}

/** /admin/classificacao — runs (stop, retry) and quality per type (GET /internal/classification/stats, ?all=). */
export function Classification() {
  const [all, setAll] = useState(false)
  const runs = useRuns(1)
  const stats = useRemote(`admin:stats:${all}`, (signal) => internalGet<{ types: TypeStats[] }>("/classification/stats", { all: all ? "true" : undefined }, { signal }))
  const running = !!runs.data?.data.some((r) => r.status === "running")
  usePolling(running, useCallback(() => invalidate("admin:runs"), []))
  return (
    <>
      <PageHead title="Classificação" description="Como os itens das contratações entram no catálogo CATMAT/CATSER, e com que precisão.">
        <label className="flex cursor-pointer items-center gap-2 text-sm text-muted-foreground">
          <Switch checked={all} onCheckedChange={setAll} aria-label="Incluir encerradas" /> Incluir encerradas
        </label>
      </PageHead>
      {stats.error ? (
        <LoadError error={stats.error} onRetry={stats.retry} />
      ) : !stats.data ? (
        <div className="grid gap-5 lg:grid-cols-2">
          <Skeleton className="h-96" />
          <Skeleton className="h-96" />
        </div>
      ) : (
        <div className="grid gap-5 lg:grid-cols-2">
          {stats.data.types.map((t, i) => (
            <TypeCard key={t.type} stats={t} index={i} />
          ))}
        </div>
      )}
      <Panel title="Execuções" description={running ? "Atualiza a cada 5 segundos enquanto alguma roda." : undefined} className="mt-6" bodyClassName="py-0">
        {runs.error ? <LoadError error={runs.error} onRetry={runs.retry} /> : !runs.data ? <Skeleton className="my-4 h-40" /> : <RunsTable runs={runs.data.data} />}
      </Panel>
    </>
  )
}
