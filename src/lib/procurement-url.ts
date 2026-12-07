import type { Opportunity } from "@/types/api"

/**
 * Modelo do link da licitação. Configure em VITE_PROCUREMENT_URL; {cnpj}, {ano} e {sequencial} vêm do número de
 * controle do PNCP que a API devolve em `external_id_procurement` (ex.: "08584229000122-1-000013/2023"), e {id} é
 * esse número inteiro. Sem a variável, usa a página do edital no PNCP.
 */
const TEMPLATE = import.meta.env.VITE_PROCUREMENT_URL?.trim() || "https://pncp.gov.br/app/editais/{cnpj}/{ano}/{sequencial}"

/** "CNPJ-1-SEQUENCIAL/ANO", o número de controle do PNCP. */
const CONTROL_NUMBER = /^(\d{14})-\d+-(\d+)\/(\d{4})$/

/**
 * Para onde o botão "Quero participar" leva: a página da licitação montada com VITE_PROCUREMENT_URL;
 * se o número de controle não for reconhecido, o link do sistema de origem que veio da API (`origin_url`).
 */
export function procurementUrl(o: Pick<Opportunity, "external_id_procurement" | "origin_url">): string | null {
  const m = o.external_id_procurement?.trim().match(CONTROL_NUMBER)
  if (m) {
    const [, cnpj, sequencial, ano] = m
    return TEMPLATE.replace(/\{cnpj\}/g, cnpj)
      .replace(/\{ano\}/g, ano)
      .replace(/\{sequencial\}/g, String(Number(sequencial)))
      .replace(/\{id\}/g, encodeURIComponent(o.external_id_procurement.trim()))
  }
  return o.origin_url?.trim() || null
}
