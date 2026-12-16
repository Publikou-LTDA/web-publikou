import type { ComponentType } from "react"
import { redirect, type LoaderFunctionArgs, type RouteObject } from "react-router"
import { AdminLayout } from "@/layouts/admin-layout"
import { AppLayout } from "@/layouts/app-layout"
import { AuthLayout } from "@/layouts/auth-layout"
import { CompanyLayout } from "@/layouts/company-layout"
import { RootLayout } from "@/layouts/root-layout"
import type { PageMeta } from "@/lib/page-meta"
import { getPlans } from "@/lib/plans"
import { sessionRedirect } from "@/lib/session-redirect"
import { ErrorPage } from "@/pages/error"
import type { Plan } from "@/types/api"
import { PAID_PLANS } from "@/lib/launch"

/** What the server hands to the loaders while it renders a page. */
export type ServerContext = { plans: () => Promise<Plan[]> }

/** A page with its own JavaScript file, loaded when it is opened. */
function page(path: string, load: () => Promise<{ default: ComponentType }>, handle: PageMeta = {}, loader?: RouteObject["loader"]): RouteObject {
  return { path, caseSensitive: true, handle, loader, lazy: async () => ({ Component: (await load()).default }) }
}

/** Between pages. On page loads the server has already checked the session cookie (server/app.ts). */
function checkSession({ request }: LoaderFunctionArgs) {
  if (import.meta.env.SSR) return null
  const { pathname, search } = new URL(request.url)
  // The session cookie is httpOnly; the one with the name is created and removed along with it.
  const target = sessionRedirect(pathname, search, /(?:^|;\s*)pk_name=/.test(document.cookie))
  return target ? redirect(target) : null
}

const plans = ({ context }: LoaderFunctionArgs) => (import.meta.env.SSR ? (context as ServerContext).plans() : getPlans())

export const routes: RouteObject[] = [
  {
    Component: RootLayout,
    ErrorBoundary: ErrorPage,
    loader: checkSession,
    shouldRevalidate: () => true,
    children: [
      page("/", () => import("@/pages/landing"), { shared: true }, plans),
      // Planos pagos ainda não lançados (src/lib/launch.ts): /planos leva à página inicial.
      PAID_PLANS
        ? page("/planos", () => import("@/pages/plans"), { title: "Planos", description: "Comece grátis. Os planos pagos acompanham mais empresas e buscam sozinhos todo dia.", shared: true }, plans)
        : { path: "/planos", caseSensitive: true, loader: () => redirect("/", 307) },
      page("/termos", () => import("@/pages/terms"), { title: "Termos de Uso", description: "As regras para usar o Publikou.", shared: true }),
      page("/privacidade", () => import("@/pages/privacy"), { title: "Política de Privacidade", description: "Quais dados o Publikou usa, para quê e quais são os seus direitos.", shared: true }),
      {
        Component: AuthLayout,
        children: [
          page("/entrar", () => import("@/pages/auth/login"), { title: "Entrar" }),
          page("/criar-conta", () => import("@/pages/auth/signup"), { title: "Criar conta" }),
          page("/confirmar-email", () => import("@/pages/auth/confirm-email"), { title: "Confirmar e-mail", noindex: true }),
          page("/esqueci-senha", () => import("@/pages/auth/forgot-password"), { title: "Esqueci a senha" }),
          page("/redefinir-senha", () => import("@/pages/auth/reset-password"), { title: "Redefinir senha", noindex: true }),
        ],
      },
      page("/empresas/nova", () => import("@/pages/companies/new"), { title: "Cadastrar empresa", noindex: true }),
      {
        Component: AppLayout,
        children: [
          page("/inicio", () => import("@/pages/home"), { title: "Início" }),
          page("/conta", () => import("@/pages/account"), { title: "Perfil" }),
          // Planos pagos ainda não lançados: /plano leva ao início da área logada.
          PAID_PLANS ? page("/plano", () => import("@/pages/my-plan"), { title: "Meu plano" }, plans) : { path: "/plano", caseSensitive: true, loader: () => redirect("/inicio", 307) },
          page("/empresas", () => import("@/pages/companies/list"), { title: "Empresas" }),
          {
            Component: CompanyLayout,
            children: [
              page("/empresas/:id", () => import("@/pages/companies/interests")),
              page("/empresas/:id/dados", () => import("@/pages/companies/data")),
              page("/empresas/:id/oportunidades", () => import("@/pages/companies/opportunities")),
              // Editing what the company sells is a dialog on the company page now.
              { path: "/empresas/:id/o-que-eu-vendo", caseSensitive: true, loader: ({ params }) => redirect(`/empresas/${encodeURIComponent(params.id ?? "")}?editar=1`, 307) },
            ],
          },
          {
            Component: AdminLayout,
            children: [
              page("/admin", () => import("@/pages/admin/home"), { title: "Administração" }),
              page("/admin/sincronizacoes", () => import("@/pages/admin/syncs"), { title: "Sincronizações" }),
              page("/admin/classificacao", () => import("@/pages/admin/classification"), { title: "Classificação" }),
              page("/admin/conferencia", () => import("@/pages/admin/review"), { title: "Conferência" }),
              page("/admin/classificacao-externa", () => import("@/pages/admin/external"), { title: "Classificação externa" }),
              page("/admin/planos", () => import("@/pages/admin/plans"), { title: "Planos e usuários" }),
            ],
          },
        ],
      },
      page("*", () => import("@/pages/not-found"), { noindex: true, status: 404 }),
    ],
  },
]
