"use client"

import type { ReactNode } from "react"
import { Building2Icon, ChartColumnIcon, CircleUserIcon, CreditCardIcon, FileUpIcon, LayoutGridIcon, ListChecksIcon, RefreshCwIcon, Settings2Icon, TargetIcon } from "lucide-react"
import { useApp } from "./app-provider"

export type NavItem = { href: string; match: RegExp; label: string; icon: ReactNode }

/** Sidebar and ⌘K entries; the administration ones only for `user.type = adm`. */
export function useNav() {
  const { active, isAdmin } = useApp()
  const user: NavItem[] = [
    { href: active ? `/empresas/${active.id_supplier}/oportunidades` : "/empresas", match: /^\/empresas\/[^/]+\/oportunidades/, label: "Oportunidades", icon: <TargetIcon /> },
    { href: "/empresas", match: /^\/empresas(?!\/[^/]+\/oportunidades)/, label: "Empresas", icon: <Building2Icon /> },
    { href: "/plano", match: /^\/plano/, label: "Meu plano", icon: <CreditCardIcon /> },
    { href: "/conta", match: /^\/conta/, label: "Perfil", icon: <CircleUserIcon /> },
  ]
  const admin: NavItem[] = isAdmin
    ? [
        { href: "/admin", match: /^\/admin$/, label: "Visão geral", icon: <LayoutGridIcon /> },
        { href: "/admin/sincronizacoes", match: /^\/admin\/sincronizacoes/, label: "Sincronizações", icon: <RefreshCwIcon /> },
        { href: "/admin/classificacao", match: /^\/admin\/classificacao$/, label: "Classificação", icon: <ChartColumnIcon /> },
        { href: "/admin/conferencia", match: /^\/admin\/conferencia/, label: "Conferência", icon: <ListChecksIcon /> },
        { href: "/admin/classificacao-externa", match: /^\/admin\/classificacao-externa/, label: "Classificação externa", icon: <FileUpIcon /> },
        { href: "/admin/planos", match: /^\/admin\/planos/, label: "Planos e usuários", icon: <Settings2Icon /> },
      ]
    : []
  return { user, admin }
}

