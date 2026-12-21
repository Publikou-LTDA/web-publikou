import type { BenefitType, DisputeMode, JudgmentCriterion, Modality } from "@/types/api"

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

/** What to do with each band. The score measures the fit with the preferences, not the chance of winning. */
export function compatibilityAdvice(percent: number): string {
  if (percent >= 85) return "Combina bem com o que você vende. Vale ler o edital."
  if (percent >= 65) return "Combina em parte. Confira os itens antes de decidir."
  return "Combina pouco. Veja se algum item serve para você."
}

export function deadlineLabel(daysLeft: number): string {
  if (daysLeft < 0) return "Encerrada"
  if (daysLeft === 0) return "Encerra hoje"
  if (daysLeft === 1) return "Encerra amanhã"
  return `Encerra em ${daysLeft} dias`
}

/** PNCP names (comments on EnumModality in the backend). Only the reverse auctions and the exemption are synced today. */
export const MODALITY_LABEL: Record<Modality, string> = {
  electronic_reverse_auction: "Pregão eletrônico",
  in_person_reverse_auction: "Pregão presencial",
  procurement_exemption: "Dispensa",
  electronic_competitive_bidding: "Concorrência eletrônica",
  in_person_competitive_bidding: "Concorrência presencial",
  electronic_auction: "Leilão eletrônico",
  in_person_auction: "Leilão presencial",
  competitive_dialogue: "Diálogo competitivo",
  contest: "Concurso",
  sole_source_procurement: "Inexigibilidade",
  expression_of_interest: "Manifestação de interesse",
  pre_qualification: "Pré-qualificação",
  accreditation: "Credenciamento",
}

export const BENEFIT_LABEL: Record<BenefitType, string> = {
  exclusive_participation_for_me_epp: "Exclusivo ME/EPP",
  reserved_quota_for_me_epp: "Cota reservada ME/EPP",
  subcontracting_me_epp: "Subcontratação ME/EPP",
  no_benefit: "Sem benefício",
  not_applicable: "Não se aplica",
}

const LOWER_WORDS = new Set(["a", "as", "o", "os", "e", "de", "da", "das", "do", "dos", "em", "na", "nas", "no", "nos", "para", "por", "com", "ou"])

/** Government catalog names come in capitals: "PAPEL A4 SULFITE" → "Papel A4 sulfite" (words with digits stay as they are). */
export function catalogName(name: string): string {
  return name
    .trim()
    .split(/\s+/)
    .map((word, i) => {
      if (/\d/.test(word)) return word
      const lower = word.toLocaleLowerCase("pt-BR")
      return i === 0 ? lower.charAt(0).toLocaleUpperCase("pt-BR") + lower.slice(1) : lower
    })
    .join(" ")
}

/** "Campinas", "SÃO PAULO" → "São Paulo". */
export function properName(name: string): string {
  return name
    .toLocaleLowerCase("pt-BR")
    .split(/\s+/)
    .map((word, i) => (i > 0 && LOWER_WORDS.has(word) ? word : word.charAt(0).toLocaleUpperCase("pt-BR") + word.slice(1)))
    .join(" ")
}

export const COMPANY_SIZE_LABEL = { mei: "MEI", me: "ME", epp: "EPP" } as const

/** 00.000.000/0000-00 (also with letters). */
export function formatTaxId(taxId: string): string {
  const v = taxId.toUpperCase().replace(/[^0-9A-Z]/g, "")
  return v.length === 14 ? `${v.slice(0, 2)}.${v.slice(2, 5)}.${v.slice(5, 8)}/${v.slice(8, 12)}-${v.slice(12)}` : taxId
}

export const STATES = ["AC", "AL", "AM", "AP", "BA", "CE", "DF", "ES", "GO", "MA", "MG", "MS", "MT", "PA", "PB", "PE", "PI", "PR", "RJ", "RN", "RO", "RR", "RS", "SC", "SE", "SP", "TO"] as const

export const DISPUTE_MODE_LABEL: Record<DisputeMode, string> = {
  open: "Aberto",
  closed: "Fechado",
  open_closed: "Aberto-fechado",
  closed_open: "Fechado-aberto",
  procurement_exemption_with_dispute: "Dispensa com disputa",
  not_applicable: "Não se aplica",
}

export const JUDGMENT_CRITERION_LABEL: Record<JudgmentCriterion, string> = {
  lowest_price: "Menor preço",
  highest_discount: "Maior desconto",
  best_technique_or_artistic_content: "Melhor técnica ou conteúdo artístico",
  technique_and_price: "Técnica e preço",
  highest_bid: "Maior lance",
  highest_economic_return: "Maior retorno econômico",
  not_applicable: "Não se aplica",
  best_technique: "Melhor técnica",
  artistic_content: "Conteúdo artístico",
}
