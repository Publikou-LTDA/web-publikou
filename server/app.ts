import { Hono } from "hono"
import { bodyLimit } from "hono/body-limit"
import { contextStorage } from "hono/context-storage"
import { render } from "@/entry-server"
import { sessionRedirect } from "@/lib/session-redirect"
import { actions } from "./actions"
import { api } from "./api"
import { getPublicPlans } from "./lib/plans"
import { contentSecurityPolicy, securityHeaders } from "./lib/security"
import { hasSession } from "./lib/session"

/**
 * `template` answers index.html ready to be filled (transformed by Vite in development, built in production).
 * Vite adds its own inline scripts in development, so `csp` is off there.
 */
export function createApp(template: (url: string) => Promise<string>, { csp = true } = {}) {
  const app = new Hono()
  app.use(securityHeaders())
  // Lets the session and the backend client read the current request without passing it around.
  app.use(contextStorage())

  app.use("/api/*", bodyLimit({ maxSize: 1024 * 1024 }))
  app.route("/api/actions", actions)
  app.route("/api", api)
  app.all("/api/*", (c) => c.json({ code: "error.not_found" }, 404))

  app.get("*", async (c) => {
    const { pathname, search } = new URL(c.req.url)
    // One address per page: /planos/ is /planos. Repeated slashes collapse, so this never leaves the site.
    if (pathname !== "/" && pathname.endsWith("/")) return c.redirect(`/${pathname.split("/").filter(Boolean).join("/")}${search}`, 308)

    const target = sessionRedirect(pathname, search, hasSession())
    if (target) return c.redirect(target, 307)

    const page = await render(c.req.raw, getPublicPlans)
    if (page instanceof Response) return page
    const html = await template(pathname + search)
    if (csp) c.header("Content-Security-Policy", contentSecurityPolicy([...page.scripts, page.data]))
    return c.html(
      // Functions, so `$` in the content is not read as a replacement pattern.
      html
        .replace("<!--app-head-->", () => page.head)
        .replace("<!--app-html-->", () => page.html)
        .replace("<!--app-data-->", () => `<script>${page.data}</script>`),
      page.status,
      { "Cache-Control": page.shared ? "public, max-age=0, s-maxage=3600, stale-while-revalidate=86400" : "private, no-cache" }
    )
  })
  return app
}
