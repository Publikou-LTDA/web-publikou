import { useLocation } from "react-router"
import type { ReactNode } from "react"
import { Building2Icon, ChartColumnIcon, CircleUserIcon, CreditCardIcon, FileUpIcon, LayoutGridIcon, ListChecksIcon, RefreshCwIcon, Settings2Icon, TargetIcon } from "lucide-react"
import { useRemote } from "@/hooks/use-remote"
import { internalGet } from "@/lib/internal"
import type { Opportunity, Paginated, Sync } from "@/types/api"
import { useApp } from "./app-provider"
import { PAID_PLANS } from "@/lib/launch"

export type NavItem = { href: string; match: RegExp; label: string; icon: ReactNode; count?: number }

/** "admin" for administrators (they only use the administration area) and under /admin; "user" for suppliers. */
export function useView() {
  const { isAdmin } = useApp()
  const { pathname } = useLocation()
  return isAdmin || pathname.startsWith("/admin") ? "admin" : "user"
}

/** New (unanswered) open opportunities of a company: everything open minus the answered and the e-mailed ones. */
export function useFreshCount(idSupplier: string | undefined) {
  const total = (query: Record<string, string>) => (signal: AbortSignal) => internalGet<Paginated<Opportunity>>(`/supplier/${idSupplier}/opportunity`, { ...query, page: 1, page_size: 1 }, { signal }).then((r) => r.total)
  const all = useRemote(idSupplier ? `opps:${idSupplier}:count:all:false` : null, total({}))
  const interested = useRemote(idSupplier ? `opps:${idSupplier}:count:interested:false` : null, total({ status: "interested" }))
  const sent = useRemote(idSupplier ? `opps:${idSupplier}:count:sent:false` : null, total({ status: "sent" }))
  if (all.data === undefined || interested.data === undefined || sent.data === undefined) return undefined
  return Math.max(0, all.data - interested.data - sent.data)
}

export function useNav() {
  const { active, isAdmin } = useApp()
  const fresh = useFreshCount(active?.id_supplier)
  const running = useRemote(isAdmin ? "admin:syncs:running-count" : null, (signal) => internalGet<Paginated<Sync>>("/sync", { status: "running", page: 1, page_size: 1 }, { signal }).then((r) => r.total))
  const user: NavItem[] = [
    { href: active ? `/empresas/${active.id_supplier}/oportunidades` : "/empresas", match: /^\/empresas\/[^/]+\/oportunidades/, label: "Oportunidades", icon: <TargetIcon />, count: fresh },
    { href: "/empresas", match: /^\/empresas(?!\/[^/]+\/oportunidades)/, label: "Empresas", icon: <Building2Icon /> },
    ...(PAID_PLANS ? [{ href: "/plano", match: /^\/plano/, label: "Meu plano", icon: <CreditCardIcon /> }] : []),
    { href: "/conta", match: /^\/conta/, label: "Perfil", icon: <CircleUserIcon /> },
  ]
  const admin: NavItem[] = isAdmin
    ? [
        { href: "/admin", match: /^\/admin$/, label: "Visão geral", icon: <LayoutGridIcon /> },
        { href: "/admin/sincronizacoes", match: /^\/admin\/sincronizacoes/, label: "Sincronizações", icon: <RefreshCwIcon />, count: running.data },
        { href: "/admin/classificacao", match: /^\/admin\/classificacao$/, label: "Classificação", icon: <ChartColumnIcon /> },
        { href: "/admin/conferencia", match: /^\/admin\/conferencia/, label: "Conferência", icon: <ListChecksIcon /> },
        { href: "/admin/classificacao-externa", match: /^\/admin\/classificacao-externa/, label: "Classificação externa", icon: <FileUpIcon /> },
        { href: "/admin/planos", match: /^\/admin\/planos/, label: "Planos e usuários", icon: <Settings2Icon /> },
        { href: "/conta", match: /^\/conta/, label: "Perfil", icon: <CircleUserIcon /> },
      ]
    : []
  return { user, admin }
}

const TITLES: [RegExp, string][] = [
  [/^\/empresas\/[^/]+\/oportunidades/, "Oportunidades"],
  [/^\/empresas\/[^/]+/, "Empresa"],
  [/^\/empresas/, "Empresas"],
  [/^\/plano/, "Meu plano"],
  [/^\/conta/, "Perfil"],
  [/^\/admin\/sincronizacoes/, "Sincronizações"],
  [/^\/admin\/classificacao-externa/, "Classificação externa"],
  [/^\/admin\/classificacao/, "Classificação"],
  [/^\/admin\/conferencia/, "Conferência"],
  [/^\/admin\/planos/, "Planos e usuários"],
  [/^\/admin/, "Visão geral"],
]

export function usePageTitle() {
  const { pathname } = useLocation()
  return TITLES.find(([re]) => re.test(pathname))?.[1] ?? ""
}
