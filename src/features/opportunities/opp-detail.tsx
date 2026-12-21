import { useEffect, useState } from "react"
import { CheckIcon, ExternalLinkIcon, HeartIcon, LightbulbIcon, ShieldCheckIcon, Undo2Icon } from "lucide-react"
import { cn } from "cn"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { AppDialog, Bar, CloseButton, DeadlineBadge, LineTabs, StatusBadge } from "@/components/app/page"
import { CompatRing } from "@/components/opportunity/compat-ring"
import { formatDeadline, formatFullDeadline } from "@/lib/dates"
import { BENEFIT_LABEL, catalogName, compatibilityAdvice, compatibilityLabel, formatMoney, MODALITY_LABEL, scoreToPercent } from "@/lib/format"
import type { Modality, Opportunity } from "@/types/api"
import { benefitsOf, closedLabel, daysOf, objectOf, percentOf, reasonsOf, showsStatus, splitReasons } from "./utils"
import { OriginLink } from "./origin-link"
import { formatControlNumber, originUrl, procurementUrl } from "@/lib/procurement-url"

/** Plain-language help for the modalities synced today. */
const MOD_HELP: Partial<Record<Modality, string>> = {
  procurement_exemption: "Dispensa é uma compra direta, sem pregão, para valores menores. O órgão escolhe entre as propostas recebidas no prazo.",
  electronic_reverse_auction: "Pregão eletrônico é uma disputa on-line de preços: vence o menor lance que atende ao edital.",
  in_person_reverse_auction: "Pregão presencial é a disputa de preços feita no local, em sessão pública.",
}

/** Longer than this, the object starts folded in the header. */
const LONG_OBJECT = 180

const quantity = new Intl.NumberFormat("pt-BR", { maximumFractionDigits: 2 })

/** The prototype's opportunity dialog (data from the list or GET /internal/opportunity/:id). */
export function OppDetail({
  o,
  open,
  onOpenChange,
  onStatus,
  onParticipate,
  busy,
}: {
  o: Opportunity | null
  open: boolean
  onOpenChange: (v: boolean) => void
  onStatus: (status: "interested" | "discarded" | null) => void
  onParticipate: () => void
  busy?: boolean
}) {
  const [tab, setTab] = useState<"resumo" | "itens">("resumo")
  const [unfolded, setUnfolded] = useState(false)
  const [last, setLast] = useState<Opportunity | null>(o)
  useEffect(() => {
    if (o) setLast(o)
  }, [o])
  useEffect(() => {
    if (!o) return
    setTab("resumo")
    setUnfolded(false)
  }, [o?.id_opportunity_match]) // eslint-disable-line react-hooks/exhaustive-deps
  const shown = o ?? last
  if (!shown) return null
  const pct = percentOf(shown)
  const days = daysOf(shown)
  const closed = closedLabel(shown)
  const pncpUrl = procurementUrl(shown)
  const object = objectOf(shown)
  const close = () => onOpenChange(false)

  return (
    <AppDialog open={open} onClose={close} size="lg" raw label="Detalhe da oportunidade">
      <div className="flex items-start gap-4 border-b border-border px-5 py-4 sm:px-6 sm:py-5">
        <div className="min-w-0 flex-1 space-y-2">
          <div className="flex flex-wrap gap-1.5">
            {showsStatus(shown) && <StatusBadge status={shown.status} />}
            {closed && closed !== "Encerrada" ? <Badge variant="destructive">{closed}</Badge> : <DeadlineBadge days={days} closesAt={shown.proposal_closes_at} />}
            {benefitsOf(shown).map((b) => (
              <Badge key={b} variant="blue">
                <ShieldCheckIcon /> {b}
              </Badge>
            ))}
          </div>
          <h2 className={cn("font-heading text-xl leading-snug font-semibold", !unfolded && "line-clamp-3", unfolded && "max-h-[36dvh] overflow-y-auto")}>{object}</h2>
          {object.length > LONG_OBJECT && (
            <button type="button" aria-expanded={unfolded} onClick={() => setUnfolded((v) => !v)} className="text-sm font-semibold text-primary-ink underline-offset-4 hover:underline">
              {unfolded ? "Mostrar menos" : "Ler o texto completo"}
            </button>
          )}
          <p className="text-sm text-muted-foreground">
            {shown.buyer_name} · {shown.buyer_unit_name}
          </p>
        </div>
        <CloseButton onClose={close} />
      </div>

      <div className="flex-1 space-y-5 overflow-y-auto bg-canvas px-4 py-5 sm:px-6">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)]">
          <div className="flex items-center gap-4 rounded-2xl border border-border bg-card p-4">
            <CompatRing percent={pct} size={72} />
            <div>
              <p className="font-heading text-lg font-semibold">{compatibilityLabel(pct)}</p>
              <p className="text-sm text-muted-foreground">{compatibilityAdvice(pct)}</p>
            </div>
          </div>
          <div className="rounded-2xl border border-border bg-card p-4 text-sm">
            <p className="mb-3 font-semibold">Por que combina</p>
            <ul className="space-y-2">
              {reasonsOf(shown).map((reason) => (
                <li key={reason} className="flex items-center gap-3">
                  <span className="grid size-7 shrink-0 place-items-center rounded-full bg-success-soft text-success">
                    <CheckIcon className="size-3.5" strokeWidth={3} />
                  </span>
                  {reason}
                </li>
              ))}
            </ul>
            <p className="mt-3 text-xs text-muted-foreground">A nota mede o quanto a compra combina com o que você vende. Não é a chance de ganhar.</p>
          </div>
        </div>

        <LineTabs
          value={tab}
          onChange={setTab}
          items={[
            { value: "resumo", label: "Resumo" },
            { value: "itens", label: "Itens compatíveis", count: shown.items.length },
          ]}
        />

        {tab === "resumo" ? (
          <div className="overflow-hidden rounded-2xl border border-border bg-card">
            <dl className="grid grid-cols-1 sm:grid-cols-2">
              {(
                [
                  ["Valor estimado", formatMoney(shown.estimated_value)],
                  ["Modalidade", MODALITY_LABEL[shown.modality]],
                  ["Local", `${shown.city_name}/${shown.state_code}`],
                  ["Prazo da proposta", closed ?? formatFullDeadline(shown.proposal_closes_at)],
                  ["Órgão", shown.buyer_name],
                  ["Nº de controle PNCP", formatControlNumber(shown.external_id_procurement)],
                ] as const
              ).map(([k, v], i) => (
                <div key={k} className={cn("border-b border-border px-5 py-3", i % 2 === 0 && "sm:border-r")}>
                  <dt className="text-xs text-muted-foreground">{k}</dt>
                  <dd className={cn("num mt-0.5 font-semibold", k.includes("PNCP") && "font-mono text-xs")}>{v}</dd>
                  {k === "Prazo da proposta" && !closed && <dd className="mt-0.5 text-xs text-muted-foreground">{days > 1 ? `Em ${days} dias, no horário de Brasília` : "Horário de Brasília"}</dd>}
                </div>
              ))}
            </dl>
            {MOD_HELP[shown.modality] && (
              <div className="flex gap-3 bg-primary-soft px-5 py-3 text-sm text-primary-ink">
                <LightbulbIcon className="mt-0.5 size-4 shrink-0" />
                <p>{MOD_HELP[shown.modality]}</p>
              </div>
            )}
            {pncpUrl && !closed && (
              <div className="border-t border-border px-5 py-4 text-sm">
                <p className="font-semibold">Como participar</p>
                <ol className="mt-2 list-decimal space-y-1.5 pl-5 text-muted-foreground marker:font-semibold marker:text-foreground">
                  <li>
                    Leia o edital na página da compra no PNCP. O botão <span className="font-medium text-foreground">Quero participar</span> abre essa página.
                  </li>
                  <li>
                    Envie a proposta no sistema ou no local que o edital indicar{originUrl(shown) && <>, no botão <span className="font-medium text-foreground">Ver proposta original</span></>}. O Publikou não envia por você.
                  </li>
                  <li>Faça isso antes do prazo: {formatDeadline(shown.proposal_closes_at, days)}.</li>
                </ol>
              </div>
            )}
          </div>
        ) : (
          <div className="overflow-x-auto rounded-2xl border border-border bg-card">
            <table className="w-full text-sm">
              <thead className="bg-subtle text-left text-xs text-muted-foreground">
                <tr>
                  <th className="px-4 py-2.5 font-medium">Item</th>
                  <th className="px-4 py-2.5 text-right font-medium">Qtd.</th>
                  <th className="px-4 py-2.5 text-right font-medium">Valor</th>
                  <th className="px-4 py-2.5 text-right font-medium">Compatível</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {shown.items.map((item) => {
                  const ip = scoreToPercent(item.score)
                  const benefit = item.benefit_type && item.benefit_type !== "no_benefit" && item.benefit_type !== "not_applicable" ? BENEFIT_LABEL[item.benefit_type] : null
                  return (
                    <tr key={item.id_procurement_item}>
                      <td className="min-w-[220px] px-4 py-3">
                        <p className="font-semibold">{item.description ? catalogName(item.description) : "Item sem descrição"}</p>
                        <p className="text-xs text-muted-foreground">
                          {splitReasons(item.reason).join(" · ")}
                          {benefit ? ` · ${benefit}` : ""}
                        </p>
                        {item.status !== "pending" && (
                          <Badge variant={item.status === "cancelled" ? "destructive" : "secondary"} className="mt-1.5">
                            {item.status === "cancelled" ? "Item cancelado" : "Item encerrado"}
                          </Badge>
                        )}
                      </td>
                      <td className="num px-4 py-3 text-right whitespace-nowrap">{item.quantity != null ? `${quantity.format(item.quantity)} ${item.unit_of_measurement ?? ""}` : "—"}</td>
                      <td className="num px-4 py-3 text-right whitespace-nowrap">{formatMoney(item.total_value)}</td>
                      <td className="px-4 py-3">
                        <div className="ml-auto w-16 space-y-1 text-right">
                          <span className="num text-xs font-semibold">{ip}%</span>
                          <Bar value={ip / 100} className="h-1.5" />
                        </div>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <div className="flex flex-wrap gap-2 border-t border-border bg-subtle px-4 py-3 sm:px-6 sm:py-4">
        {shown.status === "discarded" ? (
          <Button variant="outline" size="lg" onClick={() => onStatus(null)} disabled={busy}>
            <Undo2Icon /> Desfazer descarte
          </Button>
        ) : (
          <Button
            variant="outline"
            size="lg"
            disabled={busy}
            onClick={() => {
              onStatus("discarded")
              close()
            }}
          >
            Não é pra mim
          </Button>
        )}
        <OriginLink o={shown} size="lg" />
        {pncpUrl ? (
          <Button size="lg" className="flex-1" onClick={onParticipate} disabled={busy}>
            {closed ? "Ver no PNCP" : "Quero participar"} <ExternalLinkIcon />
          </Button>
        ) : (
          <Button size="lg" className="flex-1" onClick={() => onStatus("interested")} disabled={busy || shown.status === "interested"}>
            <HeartIcon /> Me interessa
          </Button>
        )}
      </div>
    </AppDialog>
  )
}
