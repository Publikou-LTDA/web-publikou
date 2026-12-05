"use client"

import { useRef, useState } from "react"
import { motion } from "motion/react"
import { DownloadIcon, FileCheck2Icon, FileUpIcon, UploadIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Segmented } from "@/components/ui/segmented"
import { Switch } from "@/components/ui/switch"
import { useToast } from "@/components/ui/toaster"
import { PageHead, Panel } from "@/components/app/page"
import { FormAlert } from "@/components/form/form-alert"
import { EASE_OUT } from "@/components/motion/reveal"
import { InternalError, internalGet } from "@/lib/internal"
import { apiMessage } from "@/lib/messages"
import type { ExportItem, ImportResult, ItemType } from "@/types/api"
import { importClassificationAction } from "./actions"
import { METHOD_LABEL } from "./classification"
import { integer } from "./common"
import { download, parseCsv, toCsv } from "./csv"

const EXPORT_METHODS = ["none", "wrong", "code", "name", "short_name", "similar", "keyword", "external"] as const
const EXPORT_LABEL: Record<(typeof EXPORT_METHODS)[number], string> = { ...METHOD_LABEL, wrong: "Conferidos como errados" }
const COLUMNS: (keyof ExportItem)[] = ["id_procurement_item", "type", "description", "pncp_catalog_code", "classification_method", "catalog_class_code", "catalog_class_name", "catalog_item_code", "catalog_item_name", "reviewed_wrong", "expected_class_code", "expected_class_name"]
const BATCH = 1000

/** GET /internal/classification/export, following next_after until it is empty, into a CSV. */
function Export() {
  const toast = useToast()
  const [methods, setMethods] = useState<string[]>(["none", "wrong"])
  const [type, setType] = useState<"all" | ItemType>("all")
  const [all, setAll] = useState(false)
  const [progress, setProgress] = useState<number | null>(null)

  async function run() {
    setProgress(0)
    const rows: ExportItem[] = []
    try {
      let after = ""
      do {
        const page = await internalGet<{ data: ExportItem[]; next_after: string }>("/classification/export", { methods: methods.join(","), type: type === "all" ? undefined : type, all: all ? "true" : undefined, after: after || undefined, limit: 5000 })
        rows.push(...page.data)
        setProgress(rows.length)
        after = page.next_after
      } while (after)
      download(`classificacao-${methods.join("-")}-${new Date().toISOString().slice(0, 10)}.csv`, toCsv(COLUMNS, rows.map((r) => COLUMNS.map((c) => r[c]))))
      toast({ title: "Exportação pronta", description: `${integer.format(rows.length)} itens no CSV.` })
    } catch (e) {
      toast({ tone: "error", title: "Não foi possível exportar", description: apiMessage(e instanceof InternalError ? e.code : "network") })
    } finally {
      setProgress(null)
    }
  }

  return (
    <Panel title="Exportar" description="Itens para classificar fora do Publikou. Baixa um CSV com todas as páginas.">
      <div className="grid gap-5">
        <div className="grid gap-2.5 sm:grid-cols-2">
          {EXPORT_METHODS.map((m) => (
            <label key={m} className="flex cursor-pointer items-center gap-2.5 text-sm">
              <Checkbox checked={methods.includes(m)} onCheckedChange={(v) => setMethods((list) => (v ? [...list, m] : list.filter((x) => x !== m)))} />
              {EXPORT_LABEL[m]}
            </label>
          ))}
        </div>
        <div className="flex flex-wrap items-center gap-4">
          <Segmented
            label="Tipo"
            value={type}
            onChange={setType}
            options={[
              { value: "all", label: "Todos" },
              { value: "material", label: "Materiais" },
              { value: "service", label: "Serviços" },
            ]}
          />
          <label className="flex cursor-pointer items-center gap-2 text-sm text-muted-foreground">
            <Switch checked={all} onCheckedChange={setAll} aria-label="Incluir encerradas" /> Incluir encerradas
          </label>
        </div>
        <div className="flex items-center gap-3">
          <Button onClick={run} loading={progress !== null} disabled={!methods.length}>
            {progress === null && <DownloadIcon />} {progress === null ? "Exportar CSV" : `Baixando… ${integer.format(progress)}`}
          </Button>
          {!methods.length && <span className="text-sm text-muted-foreground">Escolha pelo menos um método.</span>}
        </div>
      </div>
    </Panel>
  )
}

type Row = { id_procurement_item: string; catalog_item_code: number | null; catalog_class_code: number | null }
type Outcome = { updated: number; errors: (ImportResult["errors"][number] & { line: number })[] }

/** POST /internal/classification/import in batches of 1000: simulate (dry_run) first, then write. */
function Import() {
  const toast = useToast()
  const input = useRef<HTMLInputElement>(null)
  const [file, setFile] = useState<{ name: string; rows: Row[] } | null>(null)
  const [parseError, setParseError] = useState<string | null>(null)
  const [simulation, setSimulation] = useState<Outcome | null>(null)
  const [running, setRunning] = useState<"dry" | "write" | null>(null)
  const [written, setWritten] = useState<Outcome | null>(null)

  async function pick(f: File) {
    setSimulation(null)
    setWritten(null)
    setParseError(null)
    const rows = parseCsv(await f.text())
    const header = (rows[0] ?? []).map((h) => h.trim().toLowerCase())
    const col = (name: string) => header.indexOf(name)
    if (col("id_procurement_item") < 0 || (col("catalog_item_code") < 0 && col("catalog_class_code") < 0)) {
      setFile(null)
      setParseError("O CSV precisa das colunas id_procurement_item e catalog_item_code ou catalog_class_code.")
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
    <Panel title="Importar" description="CSV com id_procurement_item e catalog_item_code ou catalog_class_code. Até 1000 linhas por envio: arquivos maiores vão em lotes.">
      <div className="grid gap-5">
        <input
          ref={input}
          type="file"
          accept=".csv,text/csv"
          className="hidden"
          onChange={(e) => {
            const f = e.target.files?.[0]
            if (f) void pick(f)
            e.target.value = ""
          }}
        />
        <button type="button" onClick={() => input.current?.click()} className="flex flex-col items-center gap-2 rounded-[20px] border-2 border-dashed border-border px-6 py-8 text-center transition-colors hover:border-primary-line hover:bg-subtle">
          <span className="grid size-11 place-items-center rounded-full bg-primary-soft text-primary">
            <FileUpIcon className="size-5" />
          </span>
          <span className="font-semibold">{file ? file.name : "Escolher arquivo CSV"}</span>
          <span className="text-sm text-muted-foreground">{file ? `${integer.format(file.rows.length)} linhas` : "Separado por vírgula ou ponto e vírgula"}</span>
        </button>
        <FormAlert show={!!parseError} title={parseError ?? ""} />
        {file && (
          <div className="flex flex-wrap gap-2">
            <Button
              variant="outline"
              loading={running === "dry"}
              disabled={!!running}
              onClick={async () => {
                setRunning("dry")
                setWritten(null)
                setSimulation(await send(true))
                setRunning(null)
              }}
            >
              {running !== "dry" && <FileCheck2Icon />} Simular
            </Button>
            <Button
              loading={running === "write"}
              disabled={!!running || !simulation}
              onClick={async () => {
                setRunning("write")
                const res = await send(false)
                setRunning(null)
                if (res) {
                  setWritten(res)
                  toast({ title: "Importação concluída", description: `${integer.format(res.updated)} itens atualizados.` })
                }
              }}
            >
              {running !== "write" && <UploadIcon />} Gravar
            </Button>
            {!simulation && <span className="self-center text-sm text-muted-foreground">Simule antes de gravar.</span>}
          </div>
        )}
        {(written ?? simulation) && (
          <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ ease: EASE_OUT }} className="rounded-2xl border border-border">
            <div className="flex flex-wrap gap-6 border-b border-border bg-subtle px-4 py-3 text-sm">
              <span>
                <span className="text-muted-foreground">{written ? "Atualizados" : "Linhas válidas"} </span>
                <span className="num font-semibold">{integer.format(written ? written.updated : file!.rows.length - simulation!.errors.length)}</span>
              </span>
              <span>
                <span className="text-muted-foreground">Com erro </span>
                <span className="num font-semibold text-destructive">{integer.format((written ?? simulation)!.errors.length)}</span>
              </span>
              {!written && <span className="text-muted-foreground">Simulação: nada foi gravado.</span>}
            </div>
            {(written ?? simulation)!.errors.length > 0 && (
              <div className="max-h-64 overflow-y-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="text-left text-xs text-muted-foreground">
                      <th className="px-4 py-2 font-medium">Linha</th>
                      <th className="px-4 py-2 font-medium">Item</th>
                      <th className="px-4 py-2 font-medium">Erro</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {(written ?? simulation)!.errors.slice(0, 200).map((e) => (
                      <tr key={`${e.line}-${e.code}`}>
                        <td className="num px-4 py-2">{e.line}</td>
                        <td className="px-4 py-2 font-mono text-xs">{e.id_procurement_item || "—"}</td>
                        <td className="px-4 py-2 font-mono text-xs text-destructive">{e.code}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </motion.div>
        )}
      </div>
    </Panel>
  )
}

/** /admin/classificacao-externa */
export function ExternalClassification() {
  return (
    <>
      <PageHead title="Classificação externa" description="Exporte itens sem classe ou conferidos como errados, classifique fora e importe de volta." />
      <div className="grid gap-5 lg:grid-cols-2">
        <Export />
        <Import />
      </div>
    </>
  )
}
