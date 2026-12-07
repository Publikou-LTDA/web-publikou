import { Hono } from "hono"
import { bodyLimit } from "hono/body-limit"
import { contextStorage } from "hono/context-storage"
import { render } from "@/entry-server"
import { sessionRedirect } from "@/lib/session-redirect"
import { actions } from "./actions"
import { api } from "./api"
import { getPublicPlans } from "./lib/plans"
import { hasSession } from "./lib/session"

/** `template` answers index.html ready to be filled (transformed by Vite in development, built in production). */
export function createApp(template: (url: string) => Promise<string>) {
  const app = new Hono()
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
    return c.html(
      // Functions, so `$` in the content is not read as a replacement pattern.
      html
        .replace("<!--app-head-->", () => page.head)
        .replace("<!--app-html-->", () => page.html)
        .replace("<!--app-data-->", () => page.data),
      page.status,
      { "Cache-Control": page.shared ? "public, max-age=0, s-maxage=3600, stale-while-revalidate=86400" : "private, no-cache" }
    )
  })
  return app
}
