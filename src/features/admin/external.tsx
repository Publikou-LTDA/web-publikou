import { useState } from "react"
import { AnimatePresence, motion } from "motion/react"
import { CircleAlertIcon, CircleCheckIcon, DownloadIcon, FileUpIcon, UploadIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Segmented } from "@/components/ui/segmented"
import { useToast } from "@/components/ui/toaster"
import { Card, CardFoot, CardHead, IconDot, PageHead } from "@/components/app/page"
import { EASE_OUT } from "@/components/motion/reveal"
import { InternalError, internalGet } from "@/lib/internal"
import { apiMessage } from "@/lib/messages"
import type { ExportItem, ImportResult, ItemType } from "@/types/api"
import { importClassificationAction } from "./actions"
import { METHOD_LABEL } from "./classification"
import { integer } from "./common"
import { download, parseCsv, toCsv } from "./csv"

const EXPORT_METHODS = ["none", "keyword", "similar", "short_name"] as const
const COLUMNS: (keyof ExportItem)[] = ["id_procurement_item", "type", "description", "pncp_catalog_code", "classification_method", "catalog_class_code", "catalog_class_name", "catalog_item_code", "catalog_item_name", "reviewed_wrong", "expected_class_code", "expected_class_name"]
const BATCH = 1000

/** GET /internal/classification/export, following next_after until it is empty, into a CSV. */
function Export() {
  const toast = useToast()
  const [methods, setMethods] = useState<string[]>(["none", "keyword"])
  const [type, setType] = useState<ItemType>("material")
  const [progress, setProgress] = useState<number | null>(null)

  async function run() {
    setProgress(0)
    const rows: ExportItem[] = []
    try {
      let after = ""
      do {
        const page = await internalGet<{ data: ExportItem[]; next_after: string }>("/classification/export", { methods: methods.join(","), type, after: after || undefined, limit: 5000 })
        rows.push(...page.data)
        setProgress(rows.length)
        after = page.next_after
      } while (after)
      download(`classificacao-${type}-${new Date().toISOString().slice(0, 10)}.csv`, toCsv(COLUMNS, rows.map((r) => COLUMNS.map((c) => r[c]))))
      toast({ title: "Exportação pronta", description: `${integer.format(rows.length)} linhas no CSV.` })
    } catch (e) {
      toast({ tone: "error", title: "Não foi possível exportar", description: apiMessage(e instanceof InternalError ? e.code : "network") })
    } finally {
      setProgress(null)
    }
  }

  return (
    <Card className="flex flex-col">
      <CardHead band title="1. Exportar CSV" description="Percorre as páginas até acabar." action={<IconDot icon={<DownloadIcon />} className="size-8 [&_svg]:size-3.5" />} />
      <div className="grid flex-1 content-start gap-5 p-5">
        <div>
          <p className="mb-2 text-sm font-semibold">Tipo</p>
          <Segmented
            label="Tipo"
            value={type}
            onChange={setType}
            options={[
              { value: "material", label: "Material" },
              { value: "service", label: "Serviço" },
            ]}
          />
        </div>
        <div>
          <p className="mb-3 text-sm font-semibold">Métodos</p>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {EXPORT_METHODS.map((m) => (
              <label key={m} className="flex cursor-pointer items-center gap-2.5 text-sm">
                <Checkbox checked={methods.includes(m)} onCheckedChange={(v) => setMethods((list) => (v ? [...list, m] : list.filter((x) => x !== m)))} />
                {METHOD_LABEL[m]}
              </label>
            ))}
          </div>
        </div>
      </div>
      <CardFoot>
        <span className="text-xs text-muted-foreground">
          {methods.length} método(s) · {type === "material" ? "materiais" : "serviços"}
        </span>
        <span className="flex-1" />
        <Button onClick={run} loading={progress !== null} disabled={!methods.length}>
          {progress === null && <DownloadIcon />} {progress === null ? "Exportar" : `Baixando… ${integer.format(progress)}`}
        </Button>
      </CardFoot>
    </Card>
  )
}

type Row = { id_procurement_item: string; catalog_item_code: number | null; catalog_class_code: number | null }
type Outcome = { updated: number; errors: (ImportResult["errors"][number] & { line: number })[] }

/** POST /internal/classification/import in batches of 1000: test (dry_run) first, then write. */
function Import() {
  const toast = useToast()
  const [file, setFile] = useState<{ name: string; rows: Row[] } | null>(null)
  const [dry, setDry] = useState<Outcome | null>(null)
  const [running, setRunning] = useState<"dry" | "write" | null>(null)

  async function pick(f: File) {
    setDry(null)
    const rows = parseCsv(await f.text())
    const header = (rows[0] ?? []).map((h) => h.trim().toLowerCase())
    const col = (name: string) => header.indexOf(name)
    if (col("id_procurement_item") < 0 || (col("catalog_item_code") < 0 && col("catalog_class_code") < 0)) {
      setFile(null)
      toast({ tone: "error", title: "CSV sem as colunas esperadas", description: "Precisa de id_procurement_item e catalog_class_code (ou catalog_item_code)." })
      return
    }
    const num = (v: string | undefined) => (v && v.trim() !== "" ? Number(v) : null)
    setFile({
      name: f.name,
      rows: rows.slice(1).map((r) => ({ id_procurement_item: (r[col("id_procurement_item")] ?? "").trim(), catalog_item_code: num(r[col("catalog_item_code")]), catalog_class_code: num(r[col("catalog_class_code")]) })),
    })
  }

  async function send(dryRun: boolean): Promise<Outcome | null> {
    if (!file) return null
    const out: Outcome = { updated: 0, errors: [] }
    for (let start = 0; start < file.rows.length; start += BATCH) {
      const res = await importClassificationAction(file.rows.slice(start, start + BATCH), dryRun)
      if (!res.ok) {
        toast({ tone: "error", title: "Não foi possível importar", description: apiMessage(res.code) })
        return null
      }
      out.updated += res.data.updated
      out.errors.push(...res.data.errors.map((e) => ({ ...e, line: start + e.index + 2 })))
    }
    return out
  }

  return (
    <Card className="flex flex-col">
      <CardHead band title="2. Importar CSV" description="Até 1.000 linhas por envio; teste antes de gravar." action={<IconDot icon={<UploadIcon />} className="size-8 [&_svg]:size-3.5" tone="bg-sky-soft text-sky-ink" />} />
      <div className="flex-1 p-5">
        <label className="flex cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-border bg-subtle px-6 py-8 text-center transition-colors hover:bg-accent">
          <IconDot icon={<FileUpIcon />} className="size-11 border border-border [&_svg]:size-5" tone="bg-card text-primary" />
          <span className="text-sm font-semibold">{file ? file.name : "Escolha um arquivo .csv"}</span>
          <span className="font-mono text-xs text-muted-foreground">{file ? `${integer.format(file.rows.length)} linhas` : "id_procurement_item, catalog_class_code"}</span>
          <input
            type="file"
            accept=".csv,text/csv"
            className="sr-only"
            onChange={(e) => {
              const f = e.target.files?.[0]
              if (f) void pick(f)
              e.target.value = ""
            }}
          />
        </label>
        <AnimatePresence>
          {dry && file && (
            <motion.div key="d" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ ease: EASE_OUT }} className="mt-4 overflow-hidden rounded-xl border border-border text-sm">
              {dry.errors.length ? (
                <div className="flex items-center gap-2 border-b border-warning-line bg-warning-soft px-4 py-2 font-medium text-warning">
                  <CircleAlertIcon className="size-4" /> Teste: {integer.format(dry.errors.length)} erros em {integer.format(file.rows.length)} linhas
                </div>
              ) : (
                <div className="flex items-center gap-2 bg-success-soft px-4 py-2 font-medium text-success">
                  <CircleCheckIcon className="size-4" /> Teste: nenhuma linha com erro em {integer.format(file.rows.length)}
                </div>
              )}
              {dry.errors.length > 0 && (
                <div className="max-h-64 overflow-y-auto">
                  <table className="w-full">
                    <tbody className="divide-y divide-border">
                      {dry.errors.slice(0, 200).map((e) => (
                        <tr key={`${e.line}-${e.code}`}>
                          <td className="px-4 py-2 font-mono text-xs">linha {e.line}</td>
                          <td className="px-4 py-2 font-mono text-xs text-destructive">{e.code}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
      <CardFoot>
        <span className="flex-1" />
        <Button
          variant="outline"
          loading={running === "dry"}
          disabled={!file || !!running}
          onClick={async () => {
            setRunning("dry")
            setDry(await send(true))
            setRunning(null)
          }}
        >
          Testar (dry-run)
        </Button>
        <Button
          loading={running === "write"}
          disabled={!dry || !!running}
          onClick={async () => {
            setRunning("write")
            const res = await send(false)
            setRunning(null)
            if (res) {
              toast({ title: "Importação gravada", description: `${integer.format(res.updated)} itens classificados; ${integer.format(res.errors.length)} linhas ignoradas.` })
              setDry(null)
              setFile(null)
            }
          }}
        >
          Gravar
        </Button>
      </CardFoot>
    </Card>
  )
}

/** /admin/classificacao-externa */
export function ExternalClassification() {
  return (
    <div className="space-y-6">
      <PageHead title="Classificação externa" description="Exporte itens para classificar fora do sistema e importe o resultado de volta." />
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <Export />
        <Import />
      </div>
    </div>
  )
}
