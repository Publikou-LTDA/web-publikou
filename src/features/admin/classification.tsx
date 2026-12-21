import { useCallback, useState } from "react"
import { PackageIcon, RotateCwIcon, SquareIcon, WrenchIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Segmented } from "@/components/ui/segmented"
import { Switch } from "@/components/ui/switch"
import { useToast } from "@/components/ui/toaster"
import { Bar, Card, CardFoot, CardHead, IconDot, LoadError, PageHead, Skeleton } from "@/components/app/page"
import { invalidate, useRemote } from "@/hooks/use-remote"
import { formatShortDateTime } from "@/lib/dates"
import { internalGet } from "@/lib/internal"
import { apiMessage } from "@/lib/messages"
import type { ClassificationRun, ItemType, MethodStats, Paginated, TypeStats } from "@/types/api"
import { retryClassificationAction, stopClassificationAction } from "./actions"
import { integer, RunStatusBadge, usePolling } from "./common"

export const METHOD_LABEL: Record<MethodStats["method"], string> = {
  code: "Código do catálogo",
  name: "Nome do catálogo",
  short_name: "Nome curto (provável)",
  similar: "Itens parecidos (provável)",
  keyword: "Palavra-chave (provável)",
  external: "Importada",
  none: "Sem classe",
}

/** The "provável" methods, the ones that most need review. */
export const PROBABLE = new Set<MethodStats["method"]>(["short_name", "similar", "keyword"])
const METHOD_ORDER: MethodStats["method"][] = ["code", "name", "short_name", "similar", "keyword", "external", "none"]

export function useRuns(page: number, size = 20) {
  return useRemote(`admin:runs:${page}:${size}`, (signal) => internalGet<Paginated<ClassificationRun>>("/classification/run", { page, page_size: size }, { signal }))
}

export function useClassificationStats(all = false) {
  return useRemote(`admin:stats:${all}`, (signal) => internalGet<{ types: TypeStats[] }>("/classification/stats", { all: all ? "true" : undefined }, { signal }))
}

const pct = (v: number | null | undefined) => (v == null ? 0 : Math.round(v * 100))
const runShare = (r: ClassificationRun) => (r.item_count ? r.classified_count / r.item_count : 0)

function RunsTable({ runs }: { runs: ClassificationRun[] }) {
  const toast = useToast()
  const [busy, setBusy] = useState<string | null>(null)
  async function act(run: ClassificationRun, kind: "stop" | "retry") {
    setBusy(run.id_classification_run)
    const res = kind === "stop" ? await stopClassificationAction(run.id_classification_run) : await retryClassificationAction(run.id_classification_run)
    setBusy(null)
    if (!res.ok) return toast({ tone: "error", title: "Não foi possível", description: apiMessage(res.code) })
    toast({ title: kind === "stop" ? "Execução parada" : "Execução retomada" })
    invalidate("admin:runs")
  }
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead className="text-left text-xs text-muted-foreground">
          <tr className="border-b border-border">
            {["Execução", "Status", "Progresso", "Início", ""].map((h, i) => (
              <th key={i} className="px-4 py-3 font-medium whitespace-nowrap">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-border">
          {runs.map((r) => (
            <tr key={r.id_classification_run} className="hover:bg-subtle">
              <td className="px-4 py-3">
                <p className="font-mono text-xs" title={r.id_classification_run}>
                  {r.id_classification_run.slice(0, 8)}
                </p>
                <p className="font-mono text-[11px] text-muted-foreground">cursor {r.cursor ?? "—"}</p>
              </td>
              <td className="px-4 py-3">
                <RunStatusBadge status={r.status} />
              </td>
              <td className="min-w-[160px] px-4 py-3">
                <Bar value={runShare(r)} tone={r.status === "failed" ? "bg-destructive" : "bg-primary"} />
                <p className="num mt-1 text-xs text-muted-foreground">
                  {integer.format(r.classified_count)} / {integer.format(r.item_count)}
                </p>
              </td>
              <td className="num px-4 py-3 whitespace-nowrap text-muted-foreground">{formatShortDateTime(r.started_at)}</td>
              <td className="px-4 py-3 text-right">
                {r.status === "running" ? (
                  <Button size="sm" variant="ghost" onClick={() => act(r, "stop")} loading={busy === r.id_classification_run}>
                    {busy !== r.id_classification_run && <SquareIcon />} Parar
                  </Button>
                ) : r.status === "failed" || r.status === "stopped" ? (
                  <Button size="sm" variant="ghost" onClick={() => act(r, "retry")} loading={busy === r.id_classification_run}>
                    {busy !== r.id_classification_run && <RotateCwIcon />} Retomar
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

function TypeCard({ stats }: { stats: TypeStats }) {
  const material = stats.type === "material"
  return (
    <Card>
      <CardHead band title={material ? "Materiais" : "Serviços"} description={`${integer.format(stats.total)} itens`} action={<IconDot icon={material ? <PackageIcon /> : <WrenchIcon />} className="size-8 [&_svg]:size-3.5" />} />
      <div className="grid grid-cols-1 gap-5 p-5 sm:grid-cols-2">
        {(
          [
            ["Cobertura", pct(stats.covered), "com classe no catálogo", "bg-primary"],
            ["Precisão", pct(stats.precision), `${integer.format(stats.reviewed)} conferidos`, "bg-success"],
          ] as const
        ).map(([label, value, foot, tone]) => (
          <div key={label} className="space-y-2">
            <div className="flex items-baseline justify-between">
              <span className="text-sm text-muted-foreground">{label}</span>
              <span className="num font-heading text-3xl font-semibold">{value}%</span>
            </div>
            <Bar value={value / 100} tone={tone} />
            <p className="text-xs text-muted-foreground">{foot}</p>
          </div>
        ))}
      </div>
    </Card>
  )
}

function MethodsCard({ types }: { types: TypeStats[] }) {
  const [type, setType] = useState<ItemType>("material")
  const stats = types.find((t) => t.type === type) ?? types[0]
  const methods = METHOD_ORDER.map((m) => stats?.methods.find((x) => x.method === m)).filter((m): m is MethodStats => !!m)
  const max = Math.max(0.01, ...methods.map((m) => m.share))
  return (
    <Card className="lg:col-span-5">
      <CardHead
        band
        title="Itens por método"
        action={
          <Segmented
            label="Tipo"
            value={type}
            onChange={setType}
            options={[
              { value: "material", label: "Material" },
              { value: "service", label: "Serviço" },
            ]}
          />
        }
      />
      <div className="space-y-3.5 p-5">
        {methods.map((m) => (
          <div key={m.method} className="space-y-1.5 text-sm">
            <div className="flex justify-between">
              <span className="text-muted-foreground">{METHOD_LABEL[m.method]}</span>
              <span className="num font-semibold">{pct(m.share)}%</span>
            </div>
            <Bar value={m.share / max} tone={PROBABLE.has(m.method) ? "bg-warning" : m.method === "none" ? "bg-faint" : "bg-primary"} />
          </div>
        ))}
      </div>
      <CardFoot>
        <span className="flex items-center gap-1.5 text-xs text-muted-foreground">
          <span className="size-2 rounded-full bg-warning" />
          Amarelo: métodos &quot;provável&quot;, os que mais pedem conferência.
        </span>
      </CardFoot>
    </Card>
  )
}

/** /admin/classificacao — quality per type (GET /internal/classification/stats, ?all=) and the runs (stop, retry). */
export function Classification() {
  const [all, setAll] = useState(false)
  const runs = useRuns(1)
  const stats = useClassificationStats(all)
  const running = !!runs.data?.data.some((r) => r.status === "running")
  usePolling(running, useCallback(() => invalidate("admin:runs"), []))
  return (
    <div className="space-y-6">
      <PageHead title="Classificação" description="Quanto do PNCP já está no catálogo e com que precisão.">
        <label className="flex cursor-pointer items-center gap-2 text-sm text-muted-foreground">
          <Switch checked={all} onCheckedChange={setAll} aria-label="Incluir encerradas" /> Incluir encerradas
        </label>
      </PageHead>
      {stats.error ? (
        <LoadError error={stats.error} onRetry={stats.retry} />
      ) : !stats.data ? (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          <Skeleton className="h-48" />
          <Skeleton className="h-48" />
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          {stats.data.types.map((t) => (
            <TypeCard key={t.type} stats={t} />
          ))}
        </div>
      )}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        {stats.data ? <MethodsCard types={stats.data.types} /> : <Skeleton className="h-96 lg:col-span-5" />}
        <Card className="lg:col-span-7">
          <CardHead band title="Execuções" description="Rodadas da classificação dos itens pendentes." />
          {runs.error ? <LoadError error={runs.error} onRetry={runs.retry} /> : !runs.data ? <Skeleton className="m-5 h-40" /> : <RunsTable runs={runs.data.data} />}
        </Card>
      </div>
    </div>
  )
}
