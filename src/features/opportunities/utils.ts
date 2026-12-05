import { daysUntil } from "@/lib/dates"
import { BENEFIT_LABEL, scoreToPercent } from "@/lib/format"
import type { BenefitType, Opportunity } from "@/types/api"

export type Tab = "all" | "interested" | "discarded"

/** Query of GET .../opportunity for a tab: default hides discarded and closed. */
export function tabQuery(tab: Tab, closed: boolean) {
  return { ...(tab === "all" ? {} : { status: tab }), ...(closed ? { closed: "true" } : {}) }
}

export const percentOf = (o: Opportunity) => scoreToPercent(o.score)
export const daysOf = (o: Opportunity) => daysUntil(o.proposal_closes_at)

/** First sentence of each item reason ("Item do catálogo que você escolheu: cadeira escolar."), without repeats. */
export function reasonsOf(o: Opportunity) {
  const out: string[] = []
  for (const item of o.items) {
    for (const part of item.reason.split(/\.\s+/)) {
      const text = part.replace(/\.$/, "").trim()
      if (text && !out.includes(text)) out.push(text)
    }
  }
  return out
}

const REAL_BENEFITS: BenefitType[] = ["exclusive_participation_for_me_epp", "reserved_quota_for_me_epp", "subcontracting_me_epp"]

/** ME/EPP benefits present in the matched items. */
export function benefitsOf(o: Opportunity) {
  return [...new Set(o.items.map((i) => i.benefit_type).filter((b): b is BenefitType => !!b && REAL_BENEFITS.includes(b)))].map((b) => BENEFIT_LABEL[b])
}

export function dueText(days: number) {
  if (days < 0) return "Encerrada"
  if (days === 0) return "Encerra hoje"
  if (days === 1) return "Encerra amanhã"
  return `Encerra em ${days} dias`
}

export function plural(n: number, one: string, many: string) {
  return `${n} ${n === 1 ? one : many}`
}
