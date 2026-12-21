import { daysUntil } from "@/lib/dates"
import { BENEFIT_LABEL, catalogName, scoreToPercent } from "@/lib/format"
import type { BenefitType, Opportunity } from "@/types/api"

export type Tab = "all" | "interested" | "discarded"

/** Query of GET .../opportunity for a tab: default hides discarded and closed. */
export function tabQuery(tab: Tab, closed: boolean) {
  return { ...(tab === "all" ? {} : { status: tab }), ...(closed ? { closed: "true" } : {}) }
}

export const percentOf = (o: Opportunity) => scoreToPercent(o.score)
/** Days until the deadline; negative when it passed or when the procurement no longer takes proposals. */
export const daysOf = (o: Opportunity) => ((o.procurement_status ?? "pending") === "pending" ? daysUntil(o.proposal_closes_at) : -1)

/** "Cancelada", "Suspensa" or "Encerrada"; `null` while the procurement takes proposals. */
export function closedLabel(o: Opportunity) {
  if (o.procurement_status === "cancelled") return "Cancelada"
  if (o.procurement_status === "suspended") return "Suspensa"
  return daysOf(o) < 0 ? "Encerrada" : null
}

/**
 * The backend joins the reasons of an item with ";" ("Item do catálogo escolhido: CADEIRA; exclusivo para ME/EPP; na sua cidade").
 * One entry per reason, starting with a capital letter and with the catalog name out of capitals.
 */
export function splitReasons(reason: string) {
  return reason
    .split(";")
    .map((part) => part.trim().replace(/\.$/, ""))
    .filter(Boolean)
    .map((part) => {
      const text = part.charAt(0).toLocaleUpperCase("pt-BR") + part.slice(1)
      const at = text.indexOf(": ")
      const name = text.slice(at + 2)
      return at > 0 && name === name.toLocaleUpperCase("pt-BR") ? `${text.slice(0, at)}: ${catalogName(name)}` : text
    })
}

/** Every reason of the matched items, without repeats. */
export function reasonsOf(o: Opportunity) {
  return [...new Set(o.items.flatMap((item) => splitReasons(item.reason)))]
}

/** What is being bought, without the name of the portal that some systems put first ("[LICITANET] - Aquisição de…"). */
export function objectOf(o: Opportunity) {
  const text = o.procurement_object ?? o.description
  return text.replace(/^\s*\[[^\]]*\]\s*[-–:]?\s*/, "").trim() || text
}

type Loaded = { items: Opportunity[]; total: number }

/**
 * The loaded list after an answer. The opportunity leaves when the tab no longer shows it and comes back to its place
 * (highest score first, like the backend) when the answer is undone or could not be saved.
 */
export function withStatus<L extends Loaded>(list: L, o: Opportunity, status: Opportunity["status"], visible: boolean): L {
  const same = (x: Opportunity) => x.id_opportunity_match === o.id_opportunity_match
  const present = list.items.some(same)
  if (!visible) return present ? { ...list, items: list.items.filter((x) => !same(x)), total: list.total - 1 } : list
  if (present) return { ...list, items: list.items.map((x) => (same(x) ? { ...x, status } : x)) }
  const at = list.items.findIndex((x) => x.score < o.score || (x.score === o.score && x.proposal_closes_at > o.proposal_closes_at))
  const items = [...list.items]
  items.splice(at < 0 ? items.length : at, 0, { ...o, status })
  return { ...list, items, total: list.total + 1 }
}

const REAL_BENEFITS: BenefitType[] = ["exclusive_participation_for_me_epp", "reserved_quota_for_me_epp", "subcontracting_me_epp"]

/** ME/EPP benefits present in the matched items. */
export function benefitsOf(o: Opportunity) {
  return [...new Set(o.items.map((i) => i.benefit_type).filter((b): b is BenefitType => !!b && REAL_BENEFITS.includes(b)))].map((b) => BENEFIT_LABEL[b])
}

/** "Nova" and "Avisada por e-mail" ask for an answer, so they leave once the procurement closes. */
export const showsStatus = (o: Opportunity) => !closedLabel(o) || o.status === "interested" || o.status === "discarded"

export function plural(n: number, one: string, many: string) {
  return `${n} ${n === 1 ? one : many}`
}
