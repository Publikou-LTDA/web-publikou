import type { BenefitType, Modality } from "@/types/api"

const BRL = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL", maximumFractionDigits: 0 })

/** `null` = orçamento sigiloso ou não informado. */
export function formatMoney(value: number | null): string {
  return value == null ? "Sigiloso" : BRL.format(value)
}

export function formatPrice(price: number): string {
  return price.toFixed(2).replace(".", ",")
}

/** The match score runs from about 0.6 to 1.4; 1.2 and above reads as 100%. */
export function scoreToPercent(score: number): number {
  return Math.round((Math.max(0, Math.min(score, 1.2)) / 1.2) * 100)
}

export function compatibilityLabel(percent: number): string {
  if (percent >= 85) return "Muito compatível"
  if (percent >= 65) return "Compatível"
  return "Pouco compatível"
}

export function deadlineLabel(daysLeft: number): string {
  if (daysLeft < 0) return "Encerrada"
  if (daysLeft === 0) return "Encerra hoje"
  if (daysLeft === 1) return "Encerra amanhã"
  return `Encerra em ${daysLeft} dias`
}

export const MODALITY_LABEL: Partial<Record<Modality, string>> = {
  electronic_auction: "Pregão eletrônico",
  in_person_auction: "Pregão presencial",
  procurement_exemption: "Dispensa",
  sole_source_procurement: "Inexigibilidade",
  electronic_competitive_bidding: "Concorrência eletrônica",
  in_person_competitive_bidding: "Concorrência presencial",
}

export const BENEFIT_LABEL: Partial<Record<BenefitType, string>> = {
  exclusive_participation_for_me_epp: "Exclusivo ME/EPP",
  reserved_quota_for_me_epp: "Cota ME/EPP",
  subcontracting_me_epp: "Subcontratação ME/EPP",
}
