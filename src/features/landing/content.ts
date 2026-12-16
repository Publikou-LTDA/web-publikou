import type { BenefitType, Modality, Plan } from "@/types/api"
import { PAID_PLANS } from "@/lib/launch"

/** Illustrative opportunities for the product preview on the landing page (not live data). */
export type DemoOpportunity = {
  id: string
  object: string
  buyer: string
  city: string
  state: string
  modality: Modality
  value: number | null
  daysLeft: number
  percent: number
  benefit?: BenefitType
}

export const DEMO_OPPORTUNITIES: DemoOpportunity[] = [
  { id: "o1", object: "Aquisição de cadeiras e mesas para as escolas municipais de ensino fundamental", buyer: "Prefeitura Municipal de Campinas", city: "Campinas", state: "SP", modality: "electronic_reverse_auction", value: 48320, daysLeft: 2, percent: 94, benefit: "exclusive_participation_for_me_epp" },
  { id: "o2", object: "Compra direta de papel sulfite A4 para a Câmara Municipal", buyer: "Câmara Municipal de Sumaré", city: "Sumaré", state: "SP", modality: "procurement_exemption", value: 7980, daysLeft: 0, percent: 88, benefit: "exclusive_participation_for_me_epp" },
  { id: "o3", object: "Registro de preços para fornecimento de material de expediente", buyer: "Prefeitura Municipal de Valinhos", city: "Valinhos", state: "SP", modality: "electronic_reverse_auction", value: 126500, daysLeft: 9, percent: 82, benefit: "reserved_quota_for_me_epp" },
]

export const NAV_LINKS = [
  { id: "como-funciona", label: "Como funciona" },
  { id: "compatibilidade", label: "Compatibilidade" },
  // Planos pagos ainda não lançados (src/lib/launch.ts): a seção sai da página e do menu.
  ...(PAID_PLANS ? [{ id: "planos", label: "Planos" } as const] : []),
  { id: "duvidas", label: "Dúvidas" },
] as const

export const STATS = [
  { value: "+1 milhão", label: "de compras públicas no PNCP em 2025" },
  { value: "R$ 80 mil", label: "é o teto das compras só para ME e EPP" },
  { value: "3 dias úteis", label: "é o mínimo que uma dispensa fica aberta" },
]

export const STEPS = [
  { title: "Cadastre a empresa", text: "Digite o CNPJ. A gente busca a razão social e o porte na Receita Federal." },
  { title: "Diga o que vende", text: "Escolha produtos e serviços no catálogo de compras do governo e diga onde você atende." },
  { title: "Receba as compatíveis", text: "Cada compra aberta ganha uma nota e o motivo. Você decide: me interessa ou não é pra mim." },
] as const

export const COMPAT_REASONS = [
  { at: 30, label: "Item do catálogo que você escolheu" },
  { at: 55, label: "Exclusiva para ME/EPP" },
  { at: 80, label: "Na sua cidade" },
] as const

export const FAQ = [
  { q: "Preciso já ter vendido para o governo?", a: "Não. O Publikou foi pensado para quem nunca participou. Explicamos cada termo técnico na própria tela." },
  { q: "De onde vêm as compras?", a: "Do Portal Nacional de Contratações Públicas (PNCP), que reúne as compras de prefeituras, estados e órgãos federais." },
  { q: "O Publikou participa da licitação por mim?", a: "Não. Nós encontramos e explicamos; o “Quero participar” leva você à página da compra no PNCP, e “Ver proposta original”, ao sistema do órgão, onde a proposta é enviada." },
  { q: "Meu CNPJ tem letras. Funciona?", a: "Sim. O CNPJ alfanumérico é aceito no cadastro." },
]

/** Used only when GET /public/plan is unavailable (no API URL configured or the request failed). Mirrors docs/fluxos/planos.md. */
export const FALLBACK_PLANS: Plan[] = [
  plan("free", "Free", null, 1, 1, 4, false, false, false, true, "A experiência completa, com buscas manuais."),
  plan("pro", "Pro", 29.9, 5, null, null, true, true, true, false, "Busca automática todo dia, para até 5 empresas."),
  plan("premium", "Premium", null, null, null, null, true, true, true, false, "Empresas ilimitadas, para quem atende muitos CNPJs."),
]

function plan(
  code: Plan["code"], name: string, price: number | null, maxSuppliers: number | null, week: number | null, month: number | null,
  auto: boolean, alerts: boolean, exportable: boolean, isDefault: boolean, description: string
): Plan {
  return {
    id_plan: `pln_${code}`, code, name, description, price, max_suppliers: maxSuppliers,
    manual_match_per_week: week, manual_match_per_month: month, auto_match: auto,
    opportunity_alerts: alerts, opportunity_export: exportable, is_default: isDefault,
    created_at: "2026-01-01T00:00:00Z", updated_at: null, removed_at: null,
  }
}
