import { StrictMode } from "react"
import { renderToString } from "react-dom/server"
import { createStaticHandler, createStaticRouter, StaticRouterProvider } from "react-router"
import interExt from "@fontsource-variable/inter/files/inter-latin-ext-wght-normal.woff2?url"
import inter from "@fontsource-variable/inter/files/inter-latin-wght-normal.woff2?url"
import jetbrains from "@fontsource-variable/jetbrains-mono/files/jetbrains-mono-latin-wght-normal.woff2?url"
import outfitExt from "@fontsource-variable/outfit/files/outfit-latin-ext-wght-normal.woff2?url"
import outfit from "@fontsource-variable/outfit/files/outfit-latin-wght-normal.woff2?url"
import { pageMeta } from "@/lib/page-meta"
import { THEME_SCRIPT } from "@/lib/theme"
import { routes, type ServerContext } from "@/routes"

const handler = createStaticHandler(routes)

const fonts = [inter, interExt, outfit, outfitExt, jetbrains].map((href) => `<link rel="preload" href="${href}" as="font" type="font/woff2" crossorigin />`)
const escapeHtml = (text: string) => text.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;")

/** The pieces of index.html for this address, or the redirect a route asked for. */
export async function render(request: Request, plans: ServerContext["plans"]) {
  const context = await handler.query(request, { requestContext: { plans } satisfies ServerContext })
  if (context instanceof Response) return context

  const html = renderToString(
    <StrictMode>
      <StaticRouterProvider router={createStaticRouter(handler.dataRoutes, context)} context={context} hydrate={false} />
    </StrictMode>
  )
  const { title, description, noindex, status, shared } = pageMeta(context.matches.map((m) => m.route))
  // Read by createBrowserRouter when the page starts.
  const data = JSON.stringify({ loaderData: context.loaderData, actionData: null, errors: null }).replace(/</g, "\\u003c")
  return {
    status: (context.statusCode === 200 ? status : context.statusCode) as 200,
    shared,
    html,
    // React writes one, to replay a form sent before the page starts. Text from data is always escaped.
    scripts: [THEME_SCRIPT, ...[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map((match) => match[1])],
    head: [`<script>${THEME_SCRIPT}</script>`, `<title>${escapeHtml(title)}</title>`, `<meta name="description" content="${escapeHtml(description)}" />`, ...(noindex ? ['<meta name="robots" content="noindex" />'] : []), ...fonts].join("\n    "),
    data: `window.__staticRouterHydrationData = ${data}`,
  }
}
