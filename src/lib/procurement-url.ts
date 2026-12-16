import type { Opportunity } from "@/types/api"

/**
 * Modelo do link da contratação no PNCP. Configure em VITE_PROCUREMENT_URL: {cnpj}, {ano} e {sequencial} vêm do número
 * de controle do PNCP, e {id} é esse número com a pontuação oficial. Sem a variável, usa a página do edital no PNCP.
 */
const TEMPLATE = import.meta.env.VITE_PROCUREMENT_URL?.trim() || "https://pncp.gov.br/app/editais/{cnpj}/{ano}/{sequencial}"

/**
 * Número de controle do PNCP: CNPJ (14, pode ter letras), tipo (1), sequencial e ano (4). A API devolve sem pontuação
 * ("0858422900012210000132023"); a forma oficial é "08584229000122-1-000013/2023". As duas são aceitas.
 */
const CONTROL_NUMBER = /^([0-9A-Z]{12}\d{2})-?(\d)-?(\d+)\/?(\d{4})$/

function parseControlNumber(id: string | null | undefined) {
  const m = id?.trim().toUpperCase().match(CONTROL_NUMBER)
  return m && { cnpj: m[1], type: m[2], sequencial: m[3], ano: m[4] }
}

/** Com a pontuação oficial, só para exibir. Um número não reconhecido volta como veio. */
export function formatControlNumber(id: string) {
  const n = parseControlNumber(id)
  return n ? `${n.cnpj}-${n.type}-${n.sequencial}/${n.ano}` : id
}

/** Botão "Quero participar": a página da contratação no PNCP, ou `null` se o número de controle não for reconhecido. */
export function procurementUrl(o: Pick<Opportunity, "external_id_procurement">): string | null {
  const n = parseControlNumber(o.external_id_procurement)
  if (!n) return null
  const values: Record<string, string> = {
    cnpj: n.cnpj,
    ano: n.ano,
    sequencial: String(Number(n.sequencial)),
    id: encodeURIComponent(formatControlNumber(o.external_id_procurement)),
  }
  return TEMPLATE.replace(/\{(cnpj|ano|sequencial|id)\}/g, (_, key: string) => values[key])
}

/** Botão "Ver proposta original": o `origin_url` informado pelo órgão, só se for um endereço da web. Às vezes vem sem "https://". */
export function originUrl(o: Pick<Opportunity, "origin_url">): string | null {
  const raw = o.origin_url?.trim()
  if (!raw) return null
  const url = /^[a-z][a-z0-9+.-]*:(?!\d)/i.test(raw) ? raw : `https://${raw.replace(/^\/+/, "")}`
  if (!URL.canParse(url)) return null
  const { protocol, hostname, href } = new URL(url)
  return /^https?:$/.test(protocol) && hostname.includes(".") ? href : null
}
